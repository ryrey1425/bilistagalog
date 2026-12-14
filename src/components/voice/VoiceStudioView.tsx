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

const CATEGORIES: { id: VoiceCategory; label: string }[] = [
  { id: 'sweet', label: 'Sweet' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'food', label: 'Food' },
  { id: 'family', label: 'Family' },
  { id: 'slang', label: 'Slang' },
  { id: 'pronunciation', label: 'Pronunciation' },
];

const STARTER_IDEAS = [
  { tl: 'Kumain ka na ba, mahal?', en: 'Have you eaten yet, love?', tip: 'How Filipinos check in on each other around mealtime.', cat: 'sweet' as VoiceCategory },
  { tl: 'Ingat ka palagi ha!', en: 'Take care always, okay?', tip: 'Adding "ha" at the end makes it sound warm and caring.', cat: 'sweet' as VoiceCategory },
  { tl: 'Miss na kita sobra!', en: 'I miss you so much!', tip: '"kita" means "I to you", so you do not need "ako".', cat: 'sweet' as VoiceCategory },
  { tl: 'Magandang hapon po, Tita!', en: 'Good afternoon, Auntie!', tip: 'Greet her mom like this when you visit.', cat: 'family' as VoiceCategory },
  { tl: 'Ang sarap ng luto mo!', en: 'Your cooking is so good!', tip: 'Always lands well at dinner.', cat: 'food' as VoiceCategory },
  { tl: 'Tara, kain tayo sa labas!', en: 'Come on, let us eat out!', tip: '"tara" = let us go; "tayo" = we (you and me).', cat: 'food' as VoiceCategory },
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
        setMicError('Mic is not available here. You can upload a voice memo file below instead.');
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
      setMicError('Allow microphone permission, or upload a voice memo (.mp3 / .m4a / .wav).');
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
      setMicError('Could not read that audio file.');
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
      explanation: explanation.trim() || `Recorded by ${speakerName.trim() || 'Mahal'}.`,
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
      showToast('Record at least one phrase first.');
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
    a.download = `voice-pack-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported voice pack (.json).');
  };

  const handleImportVoicePack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text()) as { recordings?: VoiceLessonRecording[] };
      if (!Array.isArray(raw.recordings)) throw new Error('Invalid voice pack file');
      importVoicePack(raw.recordings);
    } catch {
      showToast('Could not import that voice pack file.');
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
      <section className="relative overflow-hidden rounded-[26px] bg-[#211A24] p-6 shadow-[0_12px_32px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-white/10 sm:p-7">
        <img
          src="./art/voice-studio.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(20,15,24,0.84)_0%,rgba(20,15,24,0.52)_55%,rgba(20,15,24,0.22)_100%)]"
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[#FF6B8A]">
              <Heart className="size-3.5 fill-current" /> Turo ni Mahal
            </div>
            <h1 className="mt-1 text-[28px] font-bold leading-tight text-balance text-white sm:text-[32px]">
              Voice Notes Studio
            </h1>
            <p className="mt-1.5 max-w-xl text-[14px] text-pretty text-white/80">
              Record phrases directly with the mic or upload voice memos. Any phrase saved here plays in her real voice throughout the app.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {mode === 'studio' ? (
              <button
                type="button"
                disabled={voiceRecordings.length === 0}
                onClick={startQuiz}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-[#1D1D1F] shadow-sm transition-transform hover:bg-white/90 active:scale-[0.98] disabled:opacity-45"
              >
                <Sparkles className="size-3.5 text-[#FF2D55]" />
                Listening Quiz ({voiceRecordings.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('studio')}
                className="rounded-full bg-white/15 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md hover:bg-white/25"
              >
                Back to Recordings
              </button>
            )}
          </div>
        </div>
      </section>

      {mode === 'quiz' && (
        <section className="apple-card mx-auto max-w-2xl p-6">
          {quizDone ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#34C759]/15 text-[#34C759]">
                <CheckCircle2 className="size-6" />
              </div>
              <h2 className="mt-3 text-[22px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Session complete
              </h2>
              <p className="mt-1 text-[14px] text-[#6E6E73] dark:text-[#98989D]">
                You got <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">{quizScore} of {voiceRecordings.length}</strong> right.
              </p>
              <div className="mt-5 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={startQuiz}
                  className="apple-btn-primary"
                >
                  <RotateCcw className="size-3.5" /> Practice Again
                </button>
                <button
                  type="button"
                  onClick={() => setMode('studio')}
                  className="apple-btn-secondary"
                >
                  Done
                </button>
              </div>
            </div>
          ) : currentQuizCard ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                <span className="inline-flex items-center gap-1.5 text-[#FF2D55]">
                  <Heart className="size-3.5 fill-current" />
                  {currentQuizCard.speakerName}&apos;s recording
                </span>
                <span>
                  {quizIdx + 1} of {voiceRecordings.length}
                </span>
              </div>

              <div className="flex flex-col items-center gap-3 rounded-[16px] bg-ivory-50 p-6 text-center dark:bg-[#2C2C2E]">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => playRecordedAudio(currentQuizCard.audioDataUrl, 1.0)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FF2D55] px-5 py-2.5 text-[13px] font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
                  >
                    <Volume2 className="size-4" />
                    Play 1.0x
                  </button>
                  <button
                    type="button"
                    onClick={() => playRecordedAudio(currentQuizCard.audioDataUrl, 0.75)}
                    className="apple-btn-secondary px-4 py-2.5 text-[13px]"
                  >
                    0.75x Slow
                  </button>
                </div>
                <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                  &ldquo;{currentQuizCard.english}&rdquo;
                </p>
              </div>

              <form onSubmit={handleQuizSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={quizInput}
                  disabled={Boolean(quizResult)}
                  onChange={(e) => setQuizInput(e.target.value)}
                  placeholder="Type what you heard in Tagalog..."
                  className="flex-1 rounded-[14px] border border-black/[0.1] bg-ivory-50 px-4 py-2.5 text-[15px] text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                  autoComplete="off"
                />
                {!quizResult ? (
                  <button type="submit" className="apple-btn-primary px-6">
                    Check
                  </button>
                ) : (
                  <button type="button" onClick={handleNextQuiz} className="apple-btn-primary px-6">
                    Next
                  </button>
                )}
              </form>

              {quizResult && (
                <div
                  className={cn(
                    'rounded-[16px] border p-4',
                    quizResult.isCorrect
                      ? 'border-[#34C759]/30 bg-[#34C759]/10'
                      : 'border-[#FF3B30]/25 bg-[#FF3B30]/10'
                  )}
                >
                  <div className="flex items-center gap-2 text-[14px] font-semibold">
                    {quizResult.isCorrect ? (
                      <CheckCircle2 className="size-4 text-[#248A3D] dark:text-[#30D158]" />
                    ) : (
                      <XCircle className="size-4 text-[#FF3B30]" />
                    )}
                    <span>{quizResult.isCorrect ? 'Tama!' : 'Check the spelling:'}</span>
                  </div>
                  {!quizResult.isCorrect && (
                    <div className="mt-2 rounded-[10px] bg-white p-2.5 dark:bg-[#1C1C1E]">
                      <DiffDisplay tokens={quizResult.diffTokens} />
                    </div>
                  )}
                  <div className="mt-2 text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <InteractiveTagalogText plain={currentQuizCard.tagalog} />
                  </div>
                  <p className="mt-1 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                    <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {currentQuizCard.speakerName}:
                    </span>{' '}
                    {currentQuizCard.explanation}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </section>
      )}

      {mode === 'studio' && (
        <>
          <form onSubmit={handleSaveLesson} className="apple-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Record a new phrase
                </h2>
                <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                  Tap record, say it naturally, and add a short note on how to use it.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                  Speaker
                </label>
                <input
                  type="text"
                  value={speakerName}
                  onChange={(e) => setSpeakerName(e.target.value)}
                  className="w-28 rounded-[10px] border border-black/[0.09] bg-ivory-50 px-3 py-1 text-[13px] font-medium text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] text-[#86868B]">Suggestions:</span>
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
                  className="rounded-full bg-black/[0.045] px-3 py-1 text-[12px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-white/[0.14]"
                >
                  {idea.tl}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-12">
              {/* Apple Voice Memos Recorder Surface */}
              <div className="flex flex-col items-center justify-center rounded-[18px] bg-ivory-50 p-6 text-center lg:col-span-5 dark:bg-[#2C2C2E]/70">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    className="flex size-[76px] items-center justify-center rounded-full border-4 border-black/[0.1] bg-[#FF3B30] text-white shadow-sm transition-transform hover:scale-105 active:scale-95 dark:border-white/[0.18]"
                    aria-label="Start recording microphone"
                  >
                    <Mic className="size-8" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex size-[76px] animate-pulse items-center justify-center rounded-full border-4 border-[#FF3B30]/35 bg-[#FF3B30] text-white"
                    aria-label="Stop recording microphone"
                  >
                    <Square className="size-7 fill-current" />
                  </button>
                )}

                <div className="mt-3 text-[13px] font-medium text-[#1D1D1F] tabular-nums dark:text-[#F5F5F7]">
                  {isRecording
                    ? `Recording 0:${String(elapsedSec).padStart(2, '0')} · tap to stop`
                    : audioDataUrl
                      ? `Recorded · 0:${String(elapsedSec).padStart(2, '0')}`
                      : 'Tap to record'}
                </div>

                {audioDataUrl && !isRecording && (
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => playRecordedAudio(audioDataUrl, 1.0)}
                      className="apple-btn-primary px-3.5 py-1.5 text-[12px]"
                    >
                      <Play className="size-3.5 fill-current" /> Play 1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => playRecordedAudio(audioDataUrl, 0.75)}
                      className="apple-btn-secondary px-3 py-1.5 text-[12px]"
                    >
                      0.75x Slow
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioDataUrl(null)}
                      className="apple-btn-secondary px-3 py-1.5 text-[12px]"
                    >
                      Redo
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => audioUploadRef.current?.click()}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
                >
                  <Upload className="size-3.5" />
                  Upload audio file (.mp3 / .m4a / .wav)
                </button>
                <input
                  ref={audioUploadRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => void handleAudioUpload(e)}
                  className="hidden"
                />

                {micError && (
                  <p className="mt-2.5 rounded-[12px] bg-[#FF3B30]/10 px-3 py-1.5 text-[12px] text-[#FF3B30]">
                    {micError}
                  </p>
                )}
              </div>

              <div className="space-y-3.5 lg:col-span-7">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                    Tagalog phrase
                  </label>
                  <input
                    required
                    type="text"
                    value={tagalog}
                    onChange={(e) => setTagalog(e.target.value)}
                    placeholder="Kumain ka na ba, mahal?"
                    className="w-full rounded-[12px] border border-black/[0.09] bg-ivory-50 px-3.5 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                    English meaning
                  </label>
                  <input
                    required
                    type="text"
                    value={english}
                    onChange={(e) => setEnglish(e.target.value)}
                    placeholder="Have you eaten yet, love?"
                    className="w-full rounded-[12px] border border-black/[0.09] bg-ivory-50 px-3.5 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                    Note or pronunciation tip
                  </label>
                  <textarea
                    rows={3}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="When to say it, tone, or pronunciation note..."
                    className="w-full rounded-[12px] border border-black/[0.09] bg-ivory-50 px-3.5 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        'rounded-full px-3 py-1 text-[12px] font-medium transition-colors',
                        category === c.id
                          ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                          : 'bg-black/[0.05] text-[#6E6E73] hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#98989D]'
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={!audioDataUrl || !tagalog.trim() || !english.trim() || isRecording}
                    className="apple-btn-primary px-6 py-2.5"
                  >
                    Save Recording
                  </button>
                </div>
              </div>
            </div>
          </form>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[20px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Saved ({voiceRecordings.length})
                </h2>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setFilterCat('all')}
                    className={cn(
                      'rounded-full px-3 py-1 text-[12px] font-medium transition-colors',
                      filterCat === 'all'
                        ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                        : 'bg-black/[0.05] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#98989D]'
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
                        'rounded-full px-3 py-1 text-[12px] font-medium transition-colors',
                        filterCat === c.id
                          ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                          : 'bg-black/[0.05] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#98989D]'
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportVoicePack}
                  className="apple-btn-secondary px-3.5 py-1.5 text-[12px]"
                >
                  <Download className="size-3.5" /> Export Pack
                </button>
                <button
                  type="button"
                  onClick={() => packImportRef.current?.click()}
                  className="apple-btn-secondary px-3.5 py-1.5 text-[12px]"
                >
                  <Upload className="size-3.5" /> Import Pack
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
              <div className="apple-card p-10 text-center">
                <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-black/[0.05] text-[#86868B] dark:bg-white/[0.08]">
                  <Mic className="size-5" />
                </div>
                <h3 className="mt-3 text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  No recordings yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                  Pick a suggestion above or type any phrase she wants to teach you, then tap record.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {visibleRecordings.map((rec) => {
                  const catInfo = CATEGORIES.find((c) => c.id === rec.category) ?? CATEGORIES[0];
                  return (
                    <article key={rec.id} className="apple-card p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FF2D55]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF2D55]">
                            <Heart className="size-3 fill-current" /> {rec.speakerName}
                          </span>
                          <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#98989D]">
                            {catInfo.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteVoiceRecording(rec.id)}
                          aria-label={`Delete ${rec.tagalog}`}
                          className="rounded-full p-1 text-[#86868B] hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-3 text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <InteractiveTagalogText plain={rec.tagalog} stressed={rec.tagalogStressed} />
                      </div>
                      <div className="mt-0.5 text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                        {rec.english}
                      </div>

                      <p className="mt-2.5 rounded-[12px] bg-ivory-50 p-3 text-[12px] leading-relaxed text-[#6E6E73] dark:bg-[#2C2C2E] dark:text-[#98989D]">
                        {rec.explanation}
                      </p>

                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playRecordedAudio(rec.audioDataUrl, 1.0)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2D55] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:opacity-90"
                        >
                          <Volume2 className="size-3.5" /> Play
                        </button>
                        <button
                          type="button"
                          onClick={() => playRecordedAudio(rec.audioDataUrl, 0.75)}
                          className="apple-btn-secondary px-3 py-1.5 text-[12px]"
                        >
                          0.75x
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
                                grammarNote: `${rec.speakerName}: ${rec.explanation}`,
                                acceptedAnswers: [rec.tagalog],
                              })
                            )
                          }
                          className="apple-pill-get inline-flex items-center gap-1 px-3 py-1.5 text-[12px]"
                        >
                          <Plus className="size-3.5" /> Flashcard
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            quickCaptureToNotes(
                              `${rec.speakerName}: ${rec.tagalog}`,
                              `Tagalog: ${rec.tagalog}\nEnglish: ${rec.english}\nNote: ${rec.explanation}`,
                              ['voice-note', rec.category],
                              'Her Voice Notes'
                            )
                          }
                          className="apple-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-[12px]"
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
