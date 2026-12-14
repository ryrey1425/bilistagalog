import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Heart,
  Mic,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  StickyNote,
  Trash2,
  Upload,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { VoiceCategory, VoiceLessonRecording } from '../../types';
import { normalizeTagalog } from '../../utils/diacritics';
import { playRecordedAudio, playSfx } from '../../engine/audio';
import { gradeAnswer } from '../../engine/grader';
import { createSRSCard } from '../../engine/srs';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { TarsiMascot } from '../shared/TarsiMascot';
import { DiffDisplay } from '../shared/DiffDisplay';
import { cn } from '../../utils/cn';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const CATEGORIES: { id: VoiceCategory; label: string; emoji: string; pill: string }[] = [
  { id: 'sweet', label: 'Sweet & Love', emoji: '💖', pill: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800' },
  { id: 'everyday', label: 'Everyday Chat', emoji: '☀️', pill: 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800' },
  { id: 'food', label: 'Food & Dates', emoji: '🍜', pill: 'bg-orange-100 text-orange-900 border-orange-200 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800' },
  { id: 'family', label: 'Tito & Tita', emoji: '🏡', pill: 'bg-teal-100 text-teal-900 border-teal-200 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800' },
  { id: 'slang', label: 'Pinoy Slang', emoji: '🔥', pill: 'bg-violet-100 text-violet-900 border-violet-200 dark:bg-violet-950/60 dark:text-violet-200 dark:border-violet-800' },
  { id: 'pronunciation', label: 'Pronunciation', emoji: '🎙️', pill: 'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800' },
];

const STARTER_IDEAS = [
  { tl: 'Kumain ka na ba, mahal?', en: 'Have you eaten yet, love?', tip: 'Classic caring Filipino check-in! "mahal" means love/dear.', cat: 'sweet' as VoiceCategory },
  { tl: 'Ingat ka palagi ha!', en: 'Take care always, okay!', tip: 'Soft "ha" at the end adds warm affection.', cat: 'sweet' as VoiceCategory },
  { tl: 'Miss na kita sobra!', en: 'I miss you so much!', tip: 'Uses "kita" (I → you) + "na" (already) + "sobra" (super).', cat: 'sweet' as VoiceCategory },
  { tl: 'Magandang hapon po, Tita!', en: 'Good afternoon, Auntie!', tip: 'Say this warmly with a smile when greeting her mom!', cat: 'family' as VoiceCategory },
  { tl: 'Ang sarap ng luto mo!', en: 'Your cooking is so delicious!', tip: 'Instant way to win over her whole family at dinner.', cat: 'food' as VoiceCategory },
  { tl: 'Tara, kain tayo sa labas!', en: 'Come on, let\'s eat out!', tip: '"tara" = let\'s go, "tayo" = inclusive we (you + me).', cat: 'food' as VoiceCategory },
];

export const VoiceStudioView: React.FC = () => {
  const {
    voiceRecordings,
    saveVoiceRecording,
    importVoicePack,
    deleteVoiceRecording,
    addSRSCard,
    quickCaptureToNotes,
    settings,
    addXp,
    fireConfetti,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'studio' | 'quiz'>('studio');

  // Studio Recorder Form State
  const [speakerName, setSpeakerName] = useState('Mahal');
  const [tagalog, setTagalog] = useState('');
  const [english, setEnglish] = useState('');
  const [explanation, setExplanation] = useState('');
  const [category, setCategory] = useState<VoiceCategory>('sweet');
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<VoiceCategory | 'all'>('all');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioUploadRef = useRef<HTMLInputElement>(null);
  const packImportRef = useRef<HTMLInputElement>(null);

  // Interactive Quiz Mode State
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizInput, setQuizInput] = useState('');
  const [quizResult, setQuizResult] = useState<ReturnType<typeof gradeAnswer> | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    if (!isRecording) return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('Mic API unavailable in this browser. Use "Upload Voice Note" below instead!');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = await blobToDataUrl(blob);
        setAudioDataUrl(url);
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      setElapsedSec(0);
      setAudioDataUrl(null);
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone permission blocked or missing. Allow mic access, or upload any audio clip (.mp3 / .m4a / .wav)!');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMicError(null);
    try {
      const url = await blobToDataUrl(file);
      setAudioDataUrl(url);
      setElapsedSec(Math.max(1, Math.round(file.size / 16000)));
    } catch {
      setMicError('Could not read audio file.');
    }
    e.target.value = '';
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagalog.trim() || !english.trim() || !audioDataUrl) return;
    const rec: VoiceLessonRecording = {
      id: `voice-${Date.now()}`,
      phraseKey: normalizeTagalog(tagalog),
      tagalog: tagalog.trim(),
      english: english.trim(),
      explanation: explanation.trim() || `Taught personally by ${speakerName.trim() || 'Mahal'}!`,
      speakerName: speakerName.trim() || 'Mahal',
      category,
      audioDataUrl,
      durationSec: Math.max(1, elapsedSec),
      createdAt: Date.now(),
    };
    saveVoiceRecording(rec);
    fireConfetti();
    setTagalog('');
    setEnglish('');
    setExplanation('');
    setAudioDataUrl(null);
    setElapsedSec(0);
  };

  const handleExportVoicePack = () => {
    if (!voiceRecordings.length) {
      showToast('Record at least 1 voice lesson first!');
      return;
    }
    const payload = JSON.stringify(
      { type: 'bilistagalog-voice-pack', version: 1, exportedAt: new Date().toISOString(), recordings: voiceRecordings },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahal-voice-pack-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported shareable Voice Pack (.json)!');
  };

  const handleImportVoicePack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text()) as { recordings?: VoiceLessonRecording[] };
      if (!Array.isArray(raw.recordings)) throw new Error('Invalid voice pack file');
      importVoicePack(raw.recordings);
    } catch {
      showToast('Invalid voice pack JSON file.');
    }
    e.target.value = '';
  };

  const startQuiz = () => {
    if (!voiceRecordings.length) return;
    setQuizIdx(0);
    setQuizInput('');
    setQuizResult(null);
    setQuizScore(0);
    setQuizDone(false);
    setMode('quiz');
    window.setTimeout(() => playRecordedAudio(voiceRecordings[0].audioDataUrl, settings.speechRate), 250);
  };

  const currentQuizCard = voiceRecordings[quizIdx];

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuizCard || quizResult) return;
    const g = gradeAnswer(quizInput, currentQuizCard.tagalog, [currentQuizCard.tagalog], {
      strictFormal: false,
    });
    setQuizResult(g);
    if (g.isCorrect) {
      setQuizScore((s) => s + 1);
      addXp(15);
      playSfx('correct', settings.soundEnabled);
    } else {
      playSfx('near-miss', settings.soundEnabled);
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 >= voiceRecordings.length) {
      setQuizDone(true);
      fireConfetti();
      playSfx('exam-pass', settings.soundEnabled);
    } else {
      const next = quizIdx + 1;
      setQuizIdx(next);
      setQuizInput('');
      setQuizResult(null);
      window.setTimeout(() => playRecordedAudio(voiceRecordings[next].audioDataUrl, settings.speechRate), 200);
    }
  };

  const visibleRecordings =
    filterCat === 'all'
      ? voiceRecordings
      : voiceRecordings.filter((r) => r.category === filterCat);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      {/* Warm Cozy Hero Banner */}
      <section className="rounded-3xl border-2 border-rose-200 bg-white p-6 shadow-sm dark:border-rose-900/50 dark:bg-midnight-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <TarsiMascot mood="love" size="lg" />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                <Heart className="size-3.5 fill-current" />
                Turo ni Mahal · Real Voice Studio
              </span>
              <h1 className="mt-1.5 font-display text-2xl font-bold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                Learn Tagalog Straight From Her Voice
              </h1>
              <p className="mt-1 max-w-xl text-sm text-pretty text-slate-600 dark:text-slate-300">
                Your girlfriend can tap the mic, record real phrases &amp; explanations in her own natural tone, or upload voice notes—and her voice automatically replaces robotic audio anywhere those phrases appear!
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {mode === 'studio' ? (
              <button
                type="button"
                disabled={voiceRecordings.length === 0}
                onClick={startQuiz}
                className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition-transform hover:bg-teal-600 active:translate-y-0.5 disabled:opacity-45"
              >
                <Sparkles className="size-4" />
                Play Her Voice Quiz ({voiceRecordings.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('studio')}
                className="rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
              >
                ← Back to Voice Studio
              </button>
            )}
          </div>
        </div>
      </section>

      {mode === 'quiz' && (
        <section className="mx-auto max-w-2xl rounded-3xl border-2 border-teal-200 bg-white p-6 shadow-sm dark:border-teal-900/50 dark:bg-midnight-900">
          {quizDone ? (
            <div className="py-6 text-center">
              <TarsiMascot mood="proud" size="lg" className="mx-auto" />
              <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
                Ang galing mo! Voice Quiz Complete!
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                You nailed <strong className="text-teal-700 dark:text-teal-300">{quizScore} / {voiceRecordings.length}</strong> of {voiceRecordings[0]?.speakerName}&apos;s recordings!
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-teal-700 bg-teal-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-600"
                >
                  <RotateCcw className="size-4" /> Play Again
                </button>
                <button
                  type="button"
                  onClick={() => setMode('studio')}
                  className="rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Record More Phrases
                </button>
              </div>
            </div>
          ) : currentQuizCard ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 tabular-nums">
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                  <Heart className="size-3.5 fill-current" />
                  Listen to {currentQuizCard.speakerName}&apos;s Voice
                </span>
                <span>
                  {quizIdx + 1} / {voiceRecordings.length}
                </span>
              </div>

              <div className="flex flex-col items-center gap-3 rounded-2xl bg-rose-50/70 p-6 text-center dark:bg-rose-950/25">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => playRecordedAudio(currentQuizCard.audioDataUrl, 1.0)}
                    className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-rose-700 bg-rose-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-rose-600 active:translate-y-0.5"
                  >
                    <Volume2 className="size-5" />
                    Play Her Voice (1.0x)
                  </button>
                  <button
                    type="button"
                    onClick={() => playRecordedAudio(currentQuizCard.audioDataUrl, 0.75)}
                    className="rounded-2xl border-2 border-rose-300 bg-white px-4 py-3 text-xs font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-midnight-900 dark:text-rose-300"
                  >
                    🐢 0.75x Slow
                  </button>
                </div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Meaning hint: &ldquo;{currentQuizCard.english}&rdquo;
                </p>
              </div>

              <form onSubmit={handleQuizSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={quizInput}
                  disabled={Boolean(quizResult)}
                  onChange={(e) => setQuizInput(e.target.value)}
                  placeholder="Type the Tagalog you heard her say..."
                  className="flex-1 rounded-2xl border-2 border-amber-200 bg-ivory-50 px-4 py-3 text-base font-semibold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  autoComplete="off"
                />
                {!quizResult ? (
                  <button
                    type="submit"
                    className="rounded-2xl border-b-4 border-teal-700 bg-teal-500 px-6 py-3 text-sm font-bold text-white hover:bg-teal-600"
                  >
                    Check ↵
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-6 py-3 text-sm font-bold text-amber-950 hover:bg-amber-500"
                  >
                    Next →
                  </button>
                )}
              </form>

              {quizResult && (
                <div
                  className={cn(
                    'rounded-2xl border-2 p-4',
                    quizResult.isCorrect
                      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
                      : 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40'
                  )}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {quizResult.isCorrect ? (
                      <CheckCircle2 className="size-5 text-emerald-600" />
                    ) : (
                      <XCircle className="size-5 text-rose-600" />
                    )}
                    <span>{quizResult.isCorrect ? 'Tama! You got her phrase!' : 'Almost! Check the wording:'}</span>
                  </div>
                  {!quizResult.isCorrect && (
                    <div className="mt-2 rounded-xl bg-white p-2.5 dark:bg-midnight-900">
                      <DiffDisplay tokens={quizResult.diffTokens} />
                    </div>
                  )}
                  <div className="mt-2 text-base font-bold text-slate-900 dark:text-slate-50">
                    <InteractiveTagalogText plain={currentQuizCard.tagalog} />
                  </div>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                    <strong>{currentQuizCard.speakerName}&apos;s Note:</strong> {currentQuizCard.explanation}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </section>
      )}

      {mode === 'studio' && (
        <>
          {/* Record New Teaching Card */}
          <form
            onSubmit={handleSaveLesson}
            className="rounded-3xl border-2 border-amber-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                  🎙️ Record a New Teaching Moment
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hand her the mic or drop in a voice memo — add her explanation so you remember *how* and *when* to say it!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Teacher Name:
                </label>
                <input
                  type="text"
                  value={speakerName}
                  onChange={(e) => setSpeakerName(e.target.value)}
                  className="w-28 rounded-xl border-2 border-rose-200 bg-rose-50/50 px-2.5 py-1 text-xs font-bold text-rose-900 focus:border-rose-400 focus:outline-none dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                />
              </div>
            </div>

            {/* Starter Phrase Ideas */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Quick starter ideas for her to record:
              </span>
              {STARTER_IDEAS.map((idea) => (
                <button
                  key={idea.tl}
                  type="button"
                  onClick={() => {
                    setTagalog(idea.tl);
                    setEnglish(idea.en);
                    setExplanation(idea.tip);
                    setCategory(idea.cat);
                  }}
                  className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-950 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  {idea.tl}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              {/* Left: Big Tactile Mic Pad */}
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/50 p-5 text-center lg:col-span-5 dark:border-rose-900/60 dark:bg-rose-950/20">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    className="flex size-24 items-center justify-center rounded-full border-b-4 border-rose-700 bg-rose-500 text-white shadow-md transition-transform hover:scale-105 hover:bg-rose-600 active:translate-y-0.5"
                    aria-label="Start recording microphone"
                  >
                    <Mic className="size-10" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex size-24 animate-pulse items-center justify-center rounded-full border-b-4 border-rose-900 bg-rose-600 text-white shadow-md"
                    aria-label="Stop recording microphone"
                  >
                    <Square className="size-9 fill-current" />
                  </button>
                )}

                <div className="mt-3 text-sm font-bold text-slate-800 tabular-nums dark:text-slate-100">
                  {isRecording
                    ? `Recording... 0:${String(elapsedSec).padStart(2, '0')}`
                    : audioDataUrl
                      ? `Recorded! (0:${String(elapsedSec).padStart(2, '0')})`
                      : 'Tap Mic to Record Her Voice'}
                </div>

                {audioDataUrl && !isRecording && (
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => playRecordedAudio(audioDataUrl, 1.0)}
                      className="inline-flex items-center gap-1 rounded-xl border-b-2 border-teal-700 bg-teal-500 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Play className="size-3.5 fill-current" /> Play 1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => playRecordedAudio(audioDataUrl, 0.75)}
                      className="rounded-xl border-2 border-teal-200 bg-white px-3 py-1.5 text-xs font-bold text-teal-800 dark:border-teal-800 dark:bg-midnight-900 dark:text-teal-300"
                    >
                      🐢 0.75x Slow
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioDataUrl(null)}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-300"
                    >
                      Redo
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => audioUploadRef.current?.click()}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:underline dark:text-rose-300"
                >
                  <Upload className="size-3.5" />
                  Or upload a voice memo (.mp3 / .m4a / .wav)
                </button>
                <input
                  ref={audioUploadRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => void handleAudioUpload(e)}
                  className="hidden"
                />

                {micError && (
                  <p className="mt-2 rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-rose-700 dark:bg-midnight-900 dark:text-rose-300">
                    {micError}
                  </p>
                )}
              </div>

              {/* Right: Phrase & Rich Explanation Fields */}
              <div className="space-y-3 lg:col-span-7">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                    Tagalog Phrase She Said
                  </label>
                  <input
                    required
                    type="text"
                    value={tagalog}
                    onChange={(e) => setTagalog(e.target.value)}
                    placeholder='e.g., "Kumain ka na ba, mahal?" or "Pabili po ng taho!"'
                    className="w-full rounded-2xl border-2 border-amber-200/80 bg-ivory-50 px-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                    English Meaning
                  </label>
                  <input
                    required
                    type="text"
                    value={english}
                    onChange={(e) => setEnglish(e.target.value)}
                    placeholder='e.g., "Have you eaten yet, love?"'
                    className="w-full rounded-2xl border-2 border-amber-200/80 bg-ivory-50 px-4 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                    Her Explanation, Tone Tip &amp; Context
                  </label>
                  <textarea
                    rows={3}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Why do locals say this? Any sweet tone tip, family etiquette, or pronunciation secret?"
                    className="w-full rounded-2xl border-2 border-amber-200/80 bg-ivory-50 px-4 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs font-bold transition-transform',
                        category === c.id
                          ? 'scale-105 border-slate-900 bg-slate-900 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950'
                          : c.pill
                      )}
                    >
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={!audioDataUrl || !tagalog.trim() || !english.trim() || isRecording}
                    className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-rose-700 bg-rose-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-rose-600 active:translate-y-0.5 disabled:opacity-45"
                  >
                    <Heart className="size-4 fill-current" />
                    Save Voice Lesson
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Saved Voice Collection + Shareable Pack Export/Import */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                  Saved Voice Lessons ({voiceRecordings.length})
                </h2>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setFilterCat('all')}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-xs font-bold',
                      filterCat === 'all'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-slate-600 dark:bg-midnight-900 dark:text-slate-300'
                    )}
                  >
                    All
                  </button>
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFilterCat(c.id)}
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-bold',
                        filterCat === c.id
                          ? 'bg-teal-600 text-white'
                          : 'bg-white text-slate-600 dark:bg-midnight-900 dark:text-slate-300'
                      )}
                    >
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportVoicePack}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
                >
                  <Download className="size-3.5" /> Export Voice Pack
                </button>
                <button
                  type="button"
                  onClick={() => packImportRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
                >
                  <Upload className="size-3.5" /> Import Voice Pack
                </button>
                <input
                  ref={packImportRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleImportVoicePack(e)}
                  className="hidden"
                />
              </div>
            </div>

            {visibleRecordings.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-rose-200 bg-white p-10 text-center dark:border-rose-900/50 dark:bg-midnight-900">
                <TarsiMascot mood="listening" size="md" className="mx-auto" />
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  No voice lessons recorded yet!
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Click one of the starter ideas above, tap the big coral microphone button, and let your girlfriend teach you her favorite Tagalog phrases in her real voice.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {visibleRecordings.map((rec) => {
                  const catInfo = CATEGORIES.find((c) => c.id === rec.category) ?? CATEGORIES[0];
                  return (
                    <article
                      key={rec.id}
                      className="rounded-3xl border-2 border-rose-200/70 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-midnight-900"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                            <Heart className="size-3 fill-current" /> {rec.speakerName}
                          </span>
                          <span className={cn('rounded-full border px-2 py-0.5 text-[11px] font-bold', catInfo.pill)}>
                            {catInfo.emoji} {catInfo.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteVoiceRecording(rec.id)}
                          aria-label={`Delete ${rec.tagalog}`}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                        <InteractiveTagalogText plain={rec.tagalog} stressed={rec.tagalogStressed} />
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-teal-700 dark:text-teal-300">
                        &ldquo;{rec.english}&rdquo;
                      </div>

                      <p className="mt-2 rounded-2xl bg-amber-50/70 p-3 text-xs leading-relaxed text-slate-700 dark:bg-midnight-950 dark:text-slate-300">
                        <strong>{rec.speakerName}&apos;s Tip:</strong> {rec.explanation}
                      </p>

                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playRecordedAudio(rec.audioDataUrl, 1.0)}
                          className="inline-flex items-center gap-1.5 rounded-xl border-b-2 border-rose-700 bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-600"
                        >
                          <Volume2 className="size-3.5" /> Play 1.0x
                        </button>
                        <button
                          type="button"
                          onClick={() => playRecordedAudio(rec.audioDataUrl, 0.75)}
                          className="rounded-xl border-2 border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                        >
                          🐢 0.75x
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            addSRSCard(
                              createSRSCard({
                                id: `voice-srs-${rec.id}`,
                                frontEN: rec.english,
                                backTL: rec.tagalog,
                                backTLStressed: rec.tagalogStressed ?? rec.tagalog,
                                root: rec.tagalog.split(' ')[0].toLowerCase(),
                                grammarNote: `${rec.speakerName}'s tip: ${rec.explanation}`,
                                acceptedAnswers: [rec.tagalog],
                              })
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border-2 border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
                        >
                          <Plus className="size-3.5" /> SRS Deck
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            quickCaptureToNotes(
                              `${rec.speakerName}: ${rec.tagalog}`,
                              `Tagalog: ${rec.tagalog}\nEnglish: ${rec.english}\n${rec.speakerName}'s Note: ${rec.explanation}`,
                              ['mahal-voice', rec.category],
                              'Mahal Voice Studio'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border-2 border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                        >
                          <StickyNote className="size-3.5" /> Note
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
