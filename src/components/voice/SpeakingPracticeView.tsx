import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Heart,
  Keyboard,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  gradeSpokenAnswer,
  isSpeechRecognitionSupported,
  startSpeechCapture,
  type SpeechCaptureHandle,
  type SpokenGradeReport,
} from '../../engine/speechInput';
import { playSfx } from '../../engine/audio';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { DiffDisplay } from '../shared/DiffDisplay';
import { cn } from '../../utils/cn';

interface SpeakPrompt {
  id: string;
  english: string;
  tagalog: string;
  stressed: string;
  accepted?: string[];
  tip: string;
}

const SPEAK_DECKS: { id: string; label: string; prompts: SpeakPrompt[] }[] = [
  {
    id: 'beginner',
    label: 'Beginner Basics',
    prompts: [
      {
        id: 'sp-b1',
        english: 'How are you? (polite)',
        tagalog: 'Kumusta po kayo?',
        stressed: 'Kumustá pô kayó?',
        accepted: ['Kamusta po kayo?'],
        tip: 'Keep all vowels short and crisp: ku-mus-TÁ pô ka-YÓ.',
      },
      {
        id: 'sp-b2',
        english: 'Thank you very much (polite)',
        tagalog: 'Maraming salamat po',
        stressed: 'Maráming salámat pô',
        tip: 'Stress lands on "-rá-" and "-lá-". Tap the "r" lightly.',
      },
      {
        id: 'sp-b3',
        english: 'Good morning (polite)',
        tagalog: 'Magandang umaga po',
        stressed: 'Magandáng umága pô',
        tip: 'Smoothly connect "magandáng" into "umága".',
      },
      {
        id: 'sp-b4',
        english: 'Sorry / Excuse me (polite)',
        tagalog: 'Pasensya na po',
        stressed: 'Pasénsya na pô',
        accepted: ['Pasensiya na po'],
        tip: 'Warm everyday apology — stress on "sén".',
      },
      {
        id: 'sp-b5',
        english: 'I do not know (polite)',
        tagalog: 'Hindi ko po alam',
        stressed: 'Hindî ko pô alám',
        accepted: ["'Di ko po alam", 'Di ko po alam'],
        tip: '"Hindî" ends with a quick glottal stop, and "alám" stresses the end.',
      },
      {
        id: 'sp-b6',
        english: 'Take care going home!',
        tagalog: 'Ingat ka pauwi',
        stressed: 'Íngat ka pauwî',
        tip: 'Stress the first syllable "Í-ngat", with "ng" like in "singer".',
      },
    ],
  },
  {
    id: 'everyday',
    label: 'Food & Daily Life',
    prompts: [
      {
        id: 'sp-e1',
        english: 'Have you eaten yet?',
        tagalog: 'Kumain ka na ba?',
        stressed: 'Kumáin ka na ba?',
        tip: 'Pronounce "ku-MÁ-in" clearly as 3 syllables (not "kumen").',
      },
      {
        id: 'sp-e2',
        english: 'This is so delicious!',
        tagalog: 'Ang sarap nito',
        stressed: 'Ang saráp nitó',
        tip: 'Stress the final syllables: sa-RÁP ni-TÓ.',
      },
      {
        id: 'sp-e3',
        english: 'Excuse me, I would like to buy water',
        tagalog: 'Pabili po ng tubig',
        stressed: 'Pabilí pô ng túbig',
        tip: 'Remember "ng" is pronounced "nang", and stress "TÚ-big".',
      },
      {
        id: 'sp-e4',
        english: 'How much is everything?',
        tagalog: 'Magkano po lahat?',
        stressed: 'Magkáno pô lahát?',
        tip: 'Stress "KÁ" in magkáno and "HÁT" in lahát.',
      },
      {
        id: 'sp-e5',
        english: 'Here is my fare, please!',
        tagalog: 'Bayad po',
        stressed: 'Báyad pô',
        tip: 'Say it clearly and loudly enough for the jeepney driver!',
      },
      {
        id: 'sp-e6',
        english: 'Pull over on the side, please!',
        tagalog: 'Para po sa tabi',
        stressed: 'Pára pô sa tabí',
        tip: 'Stress "PÁ-ra" and "ta-BÍ".',
      },
    ],
  },
  {
    id: 'natural',
    label: 'Sweet & Natural',
    prompts: [
      {
        id: 'sp-n1',
        english: 'Have you eaten yet, love?',
        tagalog: 'Kumain ka na ba, mahal?',
        stressed: 'Kumáin ka na ba, mahál?',
        tip: 'Stress the end of "ma-HÁL" softly and warmly.',
      },
      {
        id: 'sp-n2',
        english: 'Take care always, okay?',
        tagalog: 'Ingat ka palagi ha',
        stressed: 'Íngat ka palági ha',
        tip: 'Keep "pa-LÁ-gi" smooth and add a gentle "ha".',
      },
      {
        id: 'sp-n3',
        english: 'I miss you so much!',
        tagalog: 'Miss na kita sobra',
        stressed: 'Miss na kitá sóbra',
        tip: '"kitá" means "I to you" — stress the second syllable.',
      },
      {
        id: 'sp-n4',
        english: 'Come on, let us eat!',
        tagalog: 'Tara, kain tayo',
        stressed: 'Tará, káin táyo',
        tip: 'Short, upbeat rhythm: ta-RÁ, KÁ-in TÁ-yo.',
      },
      {
        id: 'sp-n5',
        english: 'Your cooking is so good!',
        tagalog: 'Ang sarap ng luto mo',
        stressed: 'Ang saráp ng lútò mo',
        tip: '"lútò" ends in a clean glottal stop after "to".',
      },
      {
        id: 'sp-n6',
        english: 'Come what may tomorrow!',
        tagalog: 'Bahala na bukas',
        stressed: 'Bahálà na búkas',
        tip: 'Stress "HÁ" in bahálà and "BÚ" in búkas.',
      },
    ],
  },
];

interface SpeakingPracticeViewProps {
  onBack?: () => void;
}

export const SpeakingPracticeView: React.FC<SpeakingPracticeViewProps> = ({ onBack }) => {
  const { settings, speak, addXp, fireConfetti, voiceRecordings, findVoiceForPhrase } = useApp();

  const allDecks = useMemo<{ id: string; label: string; prompts: SpeakPrompt[] }[]>(() => {
    if (voiceRecordings.length > 0) {
      return [
        {
          id: 'her-voice',
          label: `${voiceRecordings[0].speakerName}’s Phrases`,
          prompts: voiceRecordings.map((r) => ({
            id: `v-${r.id}`,
            english: r.english,
            tagalog: r.tagalog,
            stressed: r.tagalogStressed ?? r.tagalog,
            tip: r.explanation,
          })),
        },
        ...SPEAK_DECKS,
      ];
    }
    return SPEAK_DECKS;
  }, [voiceRecordings]);

  const [deckId, setDeckId] = useState(allDecks[0].id);
  const [quizMode, setQuizMode] = useState<'repeat' | 'quiz'>('repeat');
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [report, setReport] = useState<SpokenGradeReport | null>(null);
  const [showTypeFallback, setShowTypeFallback] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const captureRef = useRef<SpeechCaptureHandle | null>(null);
  const supported = isSpeechRecognitionSupported();

  const activeDeck = allDecks.find((d) => d.id === deckId) ?? allDecks[0];
  const current = activeDeck.prompts[idx] ?? activeDeck.prompts[0];

  useEffect(() => {
    return () => captureRef.current?.abort();
  }, []);

  const resetDeck = (nextDeckId = deckId) => {
    captureRef.current?.abort();
    setDeckId(nextDeckId);
    setIdx(0);
    setListening(false);
    setInterim('');
    setSpeechError(null);
    setReport(null);
    setTypedText('');
    setCorrectCount(0);
    setDone(false);
  };

  const evaluateAlts = (alts: string[]) => {
    const res = gradeSpokenAnswer(alts, current.tagalog, current.accepted ?? [], {
      strictFormal: settings.strictFormalGrading,
      targetStressed: current.stressed,
    });
    setReport(res);
    if (res.grade.isCorrect) {
      setCorrectCount((c) => c + 1);
      addXp(15);
      playSfx('correct', settings.soundEnabled);
    } else if (res.scorePercent >= 65) {
      playSfx('near-miss', settings.soundEnabled);
    } else {
      playSfx('error', settings.soundEnabled);
    }
  };

  const handleToggleMic = () => {
    if (listening) {
      captureRef.current?.stop();
      setListening(false);
      return;
    }
    setSpeechError(null);
    setInterim('');
    setReport(null);

    if (!supported) {
      setSpeechError(
        'Microphone speech check requires Chrome, Safari, or Edge. You can tap "Type instead" below.'
      );
      setShowTypeFallback(true);
      return;
    }

    setListening(true);
    const handle = startSpeechCapture({
      lang: 'fil-PH',
      onInterim: (t) => setInterim(t),
      onFinal: (_t, alts) => {
        setListening(false);
        setInterim('');
        evaluateAlts(alts);
      },
      onError: (msg) => {
        setListening(false);
        setSpeechError(msg);
      },
      onEnd: () => {
        setListening(false);
      },
    });
    if (!handle) {
      setListening(false);
    } else {
      captureRef.current = handle;
    }
  };

  const handleNext = () => {
    captureRef.current?.abort();
    if (idx + 1 >= activeDeck.prompts.length) {
      setDone(true);
      fireConfetti();
      playSfx('exam-pass', settings.soundEnabled);
    } else {
      setIdx((i) => i + 1);
      setReport(null);
      setInterim('');
      setSpeechError(null);
      setTypedText('');
    }
  };

  const handleTryAgain = () => {
    setReport(null);
    setInterim('');
    setSpeechError(null);
    setTypedText('');
  };

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim()) return;
    evaluateAlts([typedText.trim()]);
  };

  const hasPartnerVoice = Boolean(findVoiceForPhrase(current.tagalog));

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#66B2FF]"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>
      )}

      {/* Header + Mode Switch */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-[11px] font-semibold uppercase text-[#FF375F]">
            Microphone Pronunciation Coach
          </div>
          <h1 className="mt-0.5 text-[26px] font-bold leading-tight text-[#1D1D1F] sm:text-[30px] dark:text-white">
            Speak &amp; Correct
          </h1>
          <p className="mt-1 text-[13px] text-[#6E6E73] dark:text-[#98989D]">
            Tap the mic, speak the Tagalog out loud, and get instant word-by-word correction.
          </p>
        </div>

        {/* Repeat vs Speak Quiz Segmented Control */}
        <div className="inline-flex shrink-0 self-start rounded-full bg-black/[0.06] p-1 dark:bg-white/[0.09]">
          <button
            type="button"
            onClick={() => {
              setQuizMode('repeat');
              handleTryAgain();
            }}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all',
              quizMode === 'repeat'
                ? 'bg-white text-[#1D1D1F] shadow-sm dark:bg-white/[0.18] dark:text-white'
                : 'text-[#6E6E73] dark:text-[#98989D]'
            )}
          >
            Read &amp; Repeat
          </button>
          <button
            type="button"
            onClick={() => {
              setQuizMode('quiz');
              handleTryAgain();
            }}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all',
              quizMode === 'quiz'
                ? 'bg-white text-[#1D1D1F] shadow-sm dark:bg-white/[0.18] dark:text-white'
                : 'text-[#6E6E73] dark:text-[#98989D]'
            )}
          >
            Memory Quiz
          </button>
        </div>
      </div>

      {/* Swipeable Deck Selector */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {allDecks.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => resetDeck(d.id)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[12px] font-semibold transition-colors',
              d.id === deckId
                ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                : 'border border-black/[0.07] bg-white/70 text-[#6E6E73] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#A1A1AA]'
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Main Speak Card */}
      {done ? (
        <section className="apple-card p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#30D158]/20 text-[#30D158]">
            <CheckCircle2 className="size-7" />
          </div>
          <h2 className="mt-4 text-[22px] font-bold text-[#1D1D1F] dark:text-white">
            Speaking round complete
          </h2>
          <p className="mt-1 text-[14px] text-[#6E6E73] dark:text-[#98989D]">
            You nailed{' '}
            <strong className="text-[#1D1D1F] dark:text-white">
              {correctCount} of {activeDeck.prompts.length}
            </strong>{' '}
            phrases out loud.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => resetDeck(deckId)}
              className="apple-btn-primary px-6 py-2.5"
            >
              <RotateCcw className="size-4" /> Practice Again
            </button>
            <button
              type="button"
              onClick={() => {
                setQuizMode(quizMode === 'repeat' ? 'quiz' : 'repeat');
                resetDeck(deckId);
              }}
              className="apple-btn-secondary px-5 py-2.5"
            >
              Try {quizMode === 'repeat' ? 'Memory Quiz' : 'Read & Repeat'}
            </button>
          </div>
        </section>
      ) : (
        <section className="apple-card space-y-5 p-5 sm:p-7">
          {/* Progress row */}
          <div className="flex items-center justify-between text-[12px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
            <span>{quizMode === 'repeat' ? 'Listen & say it out loud' : 'Say the Tagalog from memory'}</span>
            <span className="font-mono font-semibold">
              {idx + 1} / {activeDeck.prompts.length}
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.1]">
            <div
              className="h-full rounded-full bg-[#0A84FF] transition-all"
              style={{
                width: `${Math.round(((idx + (report ? 1 : 0)) / activeDeck.prompts.length) * 100)}%`,
              }}
            />
          </div>

          {/* Prompt Surface */}
          <div className="rounded-[20px] border border-black/[0.06] bg-black/[0.03] p-5 text-center dark:border-white/[0.09] dark:bg-white/[0.04]">
            <div className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
              {quizMode === 'quiz' ? 'How do you say this in Tagalog?' : 'English meaning'}
            </div>
            <div className="mt-1 text-[18px] font-semibold text-[#1D1D1F] dark:text-white">
              &ldquo;{current.english}&rdquo;
            </div>

            {(quizMode === 'repeat' || report) && (
              <div className="mt-3 text-[26px] font-bold leading-snug text-[#0071E3] sm:text-[30px] dark:text-[#66B2FF]">
                <InteractiveTagalogText plain={current.tagalog} stressed={current.stressed} />
              </div>
            )}

            {/* Listen Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => speak(current.tagalog, 1.0)}
                className={cn(
                  'inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-all active:scale-[0.97]',
                  hasPartnerVoice
                    ? 'bg-[#FF2D55] text-white'
                    : 'bg-black/[0.06] text-[#1D1D1F] hover:bg-black/[0.1] dark:bg-white/[0.1] dark:text-white dark:hover:bg-white/[0.16]'
                )}
              >
                {hasPartnerVoice ? (
                  <Heart className="size-3.5 fill-current" />
                ) : (
                  <Volume2 className="size-4" />
                )}
                {hasPartnerVoice ? 'Hear Her Voice' : 'Listen 1.0x'}
              </button>
              <button
                type="button"
                onClick={() => speak(current.tagalog, 0.75)}
                className="apple-btn-secondary min-h-[42px] px-4 py-2 text-[12px]"
              >
                0.75x Slow
              </button>
            </div>
          </div>

          {/* Giant Thumb-Friendly Microphone Stage */}
          <div className="flex flex-col items-center gap-3 py-1">
            <button
              type="button"
              onClick={handleToggleMic}
              aria-label={listening ? 'Stop microphone' : 'Tap to speak Tagalog'}
              className={cn(
                'flex size-20 items-center justify-center rounded-full border-4 text-white shadow-lg transition-all active:scale-95',
                listening
                  ? 'animate-pulse border-[#FF3B30]/35 bg-[#FF3B30]'
                  : 'border-[#0A84FF]/25 bg-[#0071E3] hover:scale-105 hover:bg-[#0077ED] dark:bg-[#0A84FF]'
              )}
            >
              {listening ? <Square className="size-7 fill-current" /> : <Mic className="size-9" />}
            </button>

            <div className="min-h-[22px] text-center text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D]">
              {listening
                ? interim
                  ? `Hearing: "${interim}"`
                  : 'Listening in Tagalog... speak clearly'
                : report
                  ? 'Tap mic to try saying it again'
                  : 'Tap the microphone and speak'}
            </div>

            {speechError && (
              <p className="max-w-md rounded-[14px] bg-[#FF3B30]/12 px-4 py-2 text-center text-[12px] text-[#FF3B30] dark:text-[#FF6961]">
                {speechError}
              </p>
            )}
          </div>

          {/* Instant Voice Correction Feedback */}
          {report && (
            <div
              className={cn(
                'space-y-3 rounded-[20px] border p-4 sm:p-5',
                report.grade.isCorrect
                  ? 'border-[#30D158]/35 bg-[#30D158]/10'
                  : report.scorePercent >= 65
                    ? 'border-[#FF9F0A]/35 bg-[#FF9F0A]/10'
                    : 'border-[#FF3B30]/35 bg-[#FF3B30]/10'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[15px] font-bold">
                  {report.grade.isCorrect ? (
                    <CheckCircle2 className="size-5 text-[#30D158]" />
                  ) : (
                    <XCircle className="size-5 text-[#FF3B30]" />
                  )}
                  <span className="text-[#1D1D1F] dark:text-white">
                    {report.grade.isCorrect
                      ? 'Great pronunciation!'
                      : report.scorePercent >= 65
                        ? 'Almost! Check the highlighted words'
                        : 'Let’s fix a couple words'}
                  </span>
                </div>
                <span className="rounded-full bg-black/[0.08] px-3 py-0.5 font-mono text-[13px] font-bold text-[#1D1D1F] tabular-nums dark:bg-white/[0.14] dark:text-white">
                  {report.scorePercent}%
                </span>
              </div>

              <div className="rounded-[14px] bg-white/85 p-3 dark:bg-[#10121B]/80">
                <div className="text-[11px] font-semibold uppercase text-[#86868B]">
                  Heard vs. Target
                </div>
                <div className="mt-1">
                  <DiffDisplay tokens={report.grade.diffTokens} />
                </div>
              </div>

              <p className="text-[13px] leading-relaxed text-[#1D1D1F]/85 dark:text-white/85">
                {report.pronunciationTip}
              </p>
              <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Tip: {current.tip}
              </p>

              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="apple-btn-secondary min-h-[44px] flex-1"
                >
                  <RotateCcw className="size-4" /> Try Again
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="apple-btn-primary min-h-[44px] flex-1"
                >
                  {idx + 1 >= activeDeck.prompts.length ? 'Finish Round' : 'Next Phrase'}
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </div>
          )}

          {/* Optional Quiet Type Fallback */}
          <div className="border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
            {!showTypeFallback ? (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowTypeFallback(true)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white"
                >
                  <Keyboard className="size-3.5" /> Can’t speak right now? Type instead
                </button>
                {!report && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="text-[12px] font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white"
                  >
                    Skip →
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleTypedSubmit} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder="Type your Tagalog answer..."
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="min-h-[44px] flex-1 rounded-full border border-black/[0.1] bg-white px-4 py-2 text-base text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none dark:border-white/[0.14] dark:bg-white/[0.07] dark:text-white sm:text-[14px]"
                />
                <button type="submit" className="apple-btn-primary min-h-[44px] px-5">
                  Check
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
