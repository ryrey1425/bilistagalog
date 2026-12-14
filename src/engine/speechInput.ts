import { gradeAnswer } from './grader';
import type { GradeResult } from '../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export interface SpeechCaptureOptions {
  lang?: 'fil-PH' | 'tl-PH' | 'en-US';
  onInterim?: (transcript: string) => void;
  onFinal: (transcript: string, alternatives: string[]) => void;
  onError?: (friendlyMessage: string) => void;
  onEnd?: () => void;
}

export interface SpeechCaptureHandle {
  stop: () => void;
  abort: () => void;
}

/**
 * Starts native Web Speech Recognition (Tagalog/Filipino `fil-PH` by default).
 * Works on iPhone Safari, Android Chrome, and Desktop Chrome/Edge with zero API keys.
 */
export function startSpeechCapture(options: SpeechCaptureOptions): SpeechCaptureHandle | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onError?.(
      'Voice recognition is not supported in this browser. Try Chrome, Edge, or Safari on your phone.'
    );
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = options.lang ?? 'fil-PH';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 4;

  let finalized = false;
  let lastInterim = '';

  recognition.onresult = (event) => {
    let interimText = '';
    const finalAlts: string[] = [];

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (!res) continue;
      if (res.isFinal) {
        for (let a = 0; a < res.length; a++) {
          const t = res[a]?.transcript?.trim();
          if (t && !finalAlts.includes(t)) finalAlts.push(t);
        }
      } else {
        const t = res[0]?.transcript?.trim();
        if (t) interimText += (interimText ? ' ' : '') + t;
      }
    }

    if (interimText) {
      lastInterim = interimText;
      options.onInterim?.(interimText);
    }

    if (finalAlts.length > 0 && !finalized) {
      finalized = true;
      options.onFinal(finalAlts[0], finalAlts);
    }
  };

  recognition.onerror = (event) => {
    const code = event.error;
    if (code === 'no-speech') {
      options.onError?.('No voice detected. Hold your phone closer and try again.');
    } else if (code === 'not-allowed' || code === 'service-not-allowed') {
      options.onError?.('Microphone permission blocked. Allow mic access in browser settings.');
    } else if (code === 'network') {
      options.onError?.('Speech recognition needs an internet connection on this device.');
    } else if (code !== 'aborted') {
      options.onError?.(`Could not recognize speech (${code}). Try again.`);
    }
  };

  recognition.onend = () => {
    if (!finalized && lastInterim) {
      finalized = true;
      options.onFinal(lastInterim, [lastInterim]);
    }
    options.onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    options.onError?.('Microphone is busy. Wait a moment and tap again.');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore if already stopped
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        // ignore
      }
    },
  };
}

export interface SpokenGradeReport {
  transcript: string;
  grade: GradeResult;
  scorePercent: number;
  pronunciationTip: string;
}

/**
 * Evaluates all top speech recognition alternatives against the target Tagalog sentence,
 * choosing the best valid transcript while still flagging genuine word/pronunciation errors.
 */
export function gradeSpokenAnswer(
  alternatives: string[],
  target: string,
  accepted: string[] = [],
  options?: { strictFormal?: boolean; targetStressed?: string }
): SpokenGradeReport {
  const candidates = alternatives.filter((a) => a.trim().length > 0);
  if (candidates.length === 0) {
    const empty = gradeAnswer('', target, accepted, options);
    return {
      transcript: '',
      grade: empty,
      scorePercent: 0,
      pronunciationTip: 'Tap the mic and say the full phrase out loud clearly.',
    };
  }

  let bestTranscript = candidates[0];
  let bestGrade = gradeAnswer(candidates[0], target, accepted, options);
  let bestScore = computeTokenMatchScore(bestGrade);

  for (let i = 1; i < candidates.length; i++) {
    const g = gradeAnswer(candidates[i], target, accepted, options);
    const s = computeTokenMatchScore(g);
    if (
      (g.isCorrect && !bestGrade.isCorrect) ||
      (g.isCorrect === bestGrade.isCorrect && s > bestScore)
    ) {
      bestTranscript = candidates[i];
      bestGrade = g;
      bestScore = s;
    }
  }

  const finalScore = bestGrade.isCorrect ? 100 : bestScore;
  const pronunciationTip = buildPronunciationCoaching(bestGrade, target, options?.targetStressed);

  return {
    transcript: bestTranscript,
    grade: bestGrade,
    scorePercent: finalScore,
    pronunciationTip,
  };
}

function computeTokenMatchScore(grade: GradeResult): number {
  if (grade.isCorrect) return 100;
  const tokens = grade.diffTokens;
  if (!tokens.length) return Math.round(grade.score * 100);
  let matched = 0;
  let totalTarget = 0;
  let extra = 0;
  for (const t of tokens) {
    if (t.status === 'equal') {
      matched++;
      totalTarget++;
    } else if (t.status === 'delete' || t.status === 'replace') {
      totalTarget++;
    } else if (t.status === 'insert') {
      extra++;
    }
  }
  if (totalTarget === 0) return 0;
  const tokenPct = Math.round((matched / totalTarget) * 100) - extra * 8;
  const scorePct = Math.round(grade.score * 100);
  return Math.max(0, Math.min(99, Math.max(tokenPct, scorePct)));
}

function buildPronunciationCoaching(
  grade: GradeResult,
  target: string,
  stressed?: string
): string {
  if (grade.isCorrect) {
    return stressed && stressed !== target
      ? `Clear pronunciation! Watch the stress on "${stressed}" to sound even more natural.`
      : 'Clear, accurate pronunciation — sounded great!';
  }
  if (grade.diagnosticHint) {
    return grade.diagnosticHint;
  }

  const missedWords = grade.diffTokens
    .filter((t) => t.status === 'delete' || t.status === 'replace')
    .map((t) => t.expected ?? t.text);

  if (missedWords.some((w) => w.toLowerCase() === 'po' || w.toLowerCase() === 'pô')) {
    return 'You skipped "po" — add a soft, clear "po" for politeness.';
  }
  if (missedWords.some((w) => w.toLowerCase() === 'ng')) {
    return 'Pronounce "ng" clearly as "nang" (not "eng") between the verb and noun.';
  }
  if (missedWords.length > 0) {
    const firstMissed = missedWords.slice(0, 2).join('" and "');
    return `Listen at 0.75x slow speed and try pronouncing "${firstMissed}" more crisply.`;
  }
  return 'Listen to the target phrase once at 0.75x speed, then speak each syllable evenly (a-e-i-o-u).';
}
