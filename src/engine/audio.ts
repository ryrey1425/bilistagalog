import { stripDiacritics } from '../utils/diacritics';

let audioCtx: AudioContext | null = null;
let cachedVoice: SpeechSynthesisVoice | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playSfx(
  kind: 'correct' | 'near-miss' | 'error' | 'streak' | 'exam-pass',
  enabled: boolean
): void {
  if (!enabled) return;
  try {
    switch (kind) {
      case 'correct':
        playTone(587.33, 0.11, 'triangle', 0.08, 0);
        playTone(880, 0.16, 'triangle', 0.09, 0.075);
        break;
      case 'near-miss':
        playTone(440, 0.1, 'sine', 0.06, 0);
        playTone(493.88, 0.12, 'sine', 0.05, 0.08);
        break;
      case 'error':
        playTone(230, 0.14, 'sawtooth', 0.04, 0);
        playTone(196, 0.16, 'sawtooth', 0.04, 0.09);
        break;
      case 'streak':
        playTone(523.25, 0.09, 'triangle', 0.08, 0);
        playTone(659.25, 0.09, 'triangle', 0.08, 0.065);
        playTone(783.99, 0.09, 'triangle', 0.08, 0.13);
        playTone(1046.5, 0.22, 'triangle', 0.1, 0.195);
        break;
      case 'exam-pass':
        playTone(523.25, 0.12, 'triangle', 0.09, 0);
        playTone(659.25, 0.12, 'triangle', 0.09, 0.1);
        playTone(783.99, 0.14, 'triangle', 0.09, 0.2);
        playTone(1046.5, 0.32, 'triangle', 0.11, 0.31);
        break;
    }
  } catch {
    // AudioContext may be blocked until first user gesture; fail gracefully.
  }
}

export function detectTagalogVoice(): {
  voice: SpeechSynthesisVoice | null;
  label: string;
  isNativeTagalog: boolean;
} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: null, label: 'Web Speech unavailable', isNativeTagalog: false };
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    return { voice: cachedVoice, label: cachedVoice ? `${cachedVoice.name} (${cachedVoice.lang})` : 'System default (loading voices...)', isNativeTagalog: false };
  }

  const exactFil = voices.find((v) => /^(fil|tl)(-PH)?$/i.test(v.lang));
  if (exactFil) {
    cachedVoice = exactFil;
    return { voice: exactFil, label: `${exactFil.name} (${exactFil.lang})`, isNativeTagalog: true };
  }

  const nameMatch = voices.find((v) => /filipino|tagalog|philippines/i.test(v.name));
  if (nameMatch) {
    cachedVoice = nameMatch;
    return { voice: nameMatch, label: `${nameMatch.name} (${nameMatch.lang})`, isNativeTagalog: true };
  }

  // Fallback to Indonesian/Malay/Spanish phonetic vowels before English, since vowel values match Tagalog closely
  const phoneticFallback =
    voices.find((v) => /^(id|ms|es)(-|$)/i.test(v.lang)) ??
    voices.find((v) => /^en-PH$/i.test(v.lang)) ??
    voices.find((v) => v.default) ??
    voices[0];

  cachedVoice = phoneticFallback ?? null;
  return {
    voice: cachedVoice,
    label: cachedVoice ? `${cachedVoice.name} (${cachedVoice.lang}) — fallback` : 'Browser default',
    isNativeTagalog: false,
  };
}

let activeVoiceAudio: HTMLAudioElement | null = null;

export function playRecordedAudio(dataUrl: string, rate: 0.75 | 1.0 = 1.0): boolean {
  if (typeof window === 'undefined' || !dataUrl) return false;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (activeVoiceAudio) {
      activeVoiceAudio.pause();
      activeVoiceAudio.currentTime = 0;
    }
    const audio = new Audio(dataUrl);
    audio.playbackRate = rate;
    activeVoiceAudio = audio;
    void audio.play();
    return true;
  } catch {
    return false;
  }
}

export function speakTagalog(text: string, rate: 0.75 | 1.0 = 1.0): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    if (activeVoiceAudio) {
      activeVoiceAudio.pause();
      activeVoiceAudio.currentTime = 0;
    }
    window.speechSynthesis.cancel();
    // Strip diacritics so non-Tagalog TTS engines don't misread acute/grave accents as foreign letters
    const cleanText = stripDiacritics(text).replace(/'(?=[a-z])/gi, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const { voice, isNativeTagalog } = detectTagalogVoice();

    if (voice) {
      utterance.voice = voice;
      utterance.lang = isNativeTagalog ? voice.lang : 'fil-PH';
    } else {
      utterance.lang = 'fil-PH';
    }

    utterance.rate = rate;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
