import React, { useEffect, useRef, useState } from 'react';
import { Heart, Mic, Play, RotateCcw, Square, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { normalizeTagalog } from '../../utils/diacritics';
import { playRecordedAudio } from '../../engine/audio';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Instant inline Voice Recorder modal so your girlfriend can record her real voice
 * right over ANY Tagalog phrase, lesson example, or dictionary word in 2 seconds!
 */
export const VoiceRecorderModal: React.FC = () => {
  const {
    quickVoiceTarget,
    closeQuickVoiceRecorder,
    saveVoiceRecording,
    findVoiceForPhrase,
  } = useApp();

  const [speakerName, setSpeakerName] = useState('Mahal');
  const [explanation, setExplanation] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (quickVoiceTarget) {
      const existing = findVoiceForPhrase(quickVoiceTarget.tagalog);
      setExplanation(existing?.explanation ?? quickVoiceTarget.explanation ?? '');
      setSpeakerName(existing?.speakerName ?? 'Mahal');
      setAudioDataUrl(existing?.audioDataUrl ?? null);
      setElapsedSec(existing?.durationSec ?? 0);
      setMicError(null);
      setIsRecording(false);
    }
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [quickVoiceTarget, findVoiceForPhrase]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  if (!quickVoiceTarget) return null;

  const startRecording = async () => {
    setMicError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('Microphone access is unavailable in this browser. Try uploading a voice file instead!');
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
      setMicError('Could not access microphone — allow mic permission or upload a voice memo (.mp3 / .m4a / .wav).');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleSave = () => {
    if (!audioDataUrl) return;
    const phraseKey = normalizeTagalog(quickVoiceTarget.tagalog);
    const existing = findVoiceForPhrase(quickVoiceTarget.tagalog);
    saveVoiceRecording({
      id: existing?.id ?? `voice-${Date.now()}`,
      phraseKey,
      tagalog: quickVoiceTarget.tagalog,
      tagalogStressed: quickVoiceTarget.tagalogStressed,
      english: quickVoiceTarget.english,
      explanation: explanation.trim() || 'Recorded personally to help you sound natural!',
      speakerName: speakerName.trim() || 'Mahal',
      category: existing?.category ?? 'everyday',
      audioDataUrl,
      durationSec: Math.max(1, elapsedSec),
      createdAt: Date.now(),
    });
    closeQuickVoiceRecorder();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isRecording) closeQuickVoiceRecorder();
      }}
    >
      <div
        role="dialog"
        aria-label="Record real voice for this Tagalog phrase"
        className="w-full max-w-md rounded-3xl border-2 border-rose-200 bg-white p-6 shadow-2xl dark:border-rose-900/60 dark:bg-midnight-900"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
              <Heart className="size-5 fill-current" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Record Real Voice!
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Replaces robotic TTS with her real voice across the whole app
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeQuickVoiceRecorder}
            aria-label="Close voice recorder"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-slate-800"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Phrase Display */}
        <div className="mt-4 rounded-2xl border-2 border-amber-200/80 bg-amber-50/70 p-4 text-center dark:border-amber-900/50 dark:bg-amber-950/30">
          <div className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
            {quickVoiceTarget.tagalogStressed ?? quickVoiceTarget.tagalog}
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            &ldquo;{quickVoiceTarget.english}&rdquo;
          </div>
        </div>

        {/* Big Friendly Recorder Controls */}
        <div className="mt-5 flex flex-col items-center gap-3">
          {!isRecording ? (
            <button
              type="button"
              onClick={() => void startRecording()}
              className="flex size-20 items-center justify-center rounded-full border-b-4 border-rose-700 bg-rose-500 text-white shadow-lg transition-transform hover:scale-105 hover:bg-rose-600 active:translate-y-0.5"
              aria-label="Start recording voice"
            >
              <Mic className="size-9" />
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="flex size-20 animate-pulse items-center justify-center rounded-full border-b-4 border-rose-900 bg-rose-600 text-white shadow-lg"
              aria-label="Stop recording voice"
            >
              <Square className="size-8 fill-current" />
            </button>
          )}

          <div className="text-xs font-bold text-slate-700 tabular-nums dark:text-slate-300">
            {isRecording
              ? `Recording... 0:${String(elapsedSec).padStart(2, '0')} — Tap to Stop`
              : audioDataUrl
                ? `Voice ready! (0:${String(elapsedSec).padStart(2, '0')})`
                : 'Tap the mic and read the Tagalog phrase naturally'}
          </div>

          {audioDataUrl && !isRecording && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => playRecordedAudio(audioDataUrl, 1.0)}
                className="inline-flex items-center gap-1.5 rounded-xl border-b-2 border-teal-700 bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
              >
                <Play className="size-3.5 fill-current" /> Play 1.0x
              </button>
              <button
                type="button"
                onClick={() => playRecordedAudio(audioDataUrl, 0.75)}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
              >
                0.75x Slow
              </button>
              <button
                type="button"
                onClick={() => setAudioDataUrl(null)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="size-3.5" /> Redo
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 underline-offset-2 hover:text-rose-600 hover:underline dark:text-slate-400"
          >
            <Upload className="size-3.5" />
            Or upload a voice memo (.mp3, .m4a, .wav)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={(e) => void handleFileUpload(e)}
            className="hidden"
          />

          {micError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {micError}
            </p>
          )}
        </div>

        {/* Optional personal note */}
        <div className="mt-4 space-y-2.5">
          <input
            type="text"
            value={speakerName}
            onChange={(e) => setSpeakerName(e.target.value)}
            placeholder="Speaker name (e.g., Mahal, Babe, Bea)"
            className="w-full rounded-xl border-2 border-amber-200/70 bg-ivory-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-rose-400 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
          />
          <textarea
            rows={2}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Her quick tip / explanation (optional — e.g., say this with a warm tone!)"
            className="w-full rounded-xl border-2 border-amber-200/70 bg-ivory-50 px-3 py-2 text-xs text-slate-800 focus:border-rose-400 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
          />
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeQuickVoiceRecorder}
            className="rounded-2xl border-2 border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!audioDataUrl || isRecording}
            onClick={handleSave}
            className="rounded-2xl border-b-4 border-rose-700 bg-rose-500 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-600 disabled:opacity-45"
          >
            Save Her Voice ♥
          </button>
        </div>
      </div>
    </div>
  );
};
