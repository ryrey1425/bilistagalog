import React, { useEffect, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Upload, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isRecording) closeQuickVoiceRecorder();
      }}
    >
      <div
        role="dialog"
        aria-label="Record real voice for this Tagalog phrase"
        className="w-full max-w-md rounded-[24px] border border-black/[0.08] bg-white p-6 shadow-2xl dark:border-white/[0.1] dark:bg-[#1C1C1E]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-[12px] bg-[#FF2D55] text-white">
              <Mic className="size-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Record voice
              </h2>
              <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Replaces computer audio everywhere this phrase appears
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeQuickVoiceRecorder}
            aria-label="Close voice recorder"
            className="rounded-full p-1.5 text-[#86868B] hover:bg-black/[0.05] hover:text-[#1D1D1F] dark:hover:bg-white/[0.1]"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Phrase Display */}
        <div className="mt-4 rounded-[16px] bg-ivory-50 p-4 text-center dark:bg-[#2C2C2E]">
          <div className="text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {quickVoiceTarget.tagalogStressed ?? quickVoiceTarget.tagalog}
          </div>
          <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
            &ldquo;{quickVoiceTarget.english}&rdquo;
          </div>
        </div>

        {/* Apple Voice Memos Record Button */}
        <div className="mt-5 flex flex-col items-center gap-3">
          {!isRecording ? (
            <button
              type="button"
              onClick={() => void startRecording()}
              className="flex size-[68px] items-center justify-center rounded-full border-4 border-black/[0.1] bg-[#FF3B30] text-white shadow-sm transition-transform hover:scale-105 active:scale-95 dark:border-white/[0.16]"
              aria-label="Start recording voice"
            >
              <Mic className="size-7" />
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="flex size-[68px] animate-pulse items-center justify-center rounded-full border-4 border-[#FF3B30]/30 bg-[#FF3B30] text-white"
              aria-label="Stop recording voice"
            >
              <Square className="size-6 fill-current" />
            </button>
          )}

          <div className="text-[12px] font-medium text-[#6E6E73] tabular-nums dark:text-[#98989D]">
            {isRecording
              ? `Recording 0:${String(elapsedSec).padStart(2, '0')} · tap to stop`
              : audioDataUrl
                ? `Recorded · 0:${String(elapsedSec).padStart(2, '0')}`
                : 'Tap to record'}
          </div>

          {audioDataUrl && !isRecording && (
            <div className="flex flex-wrap items-center justify-center gap-2">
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
                className="apple-btn-secondary px-2.5 py-1.5 text-[12px]"
              >
                <RotateCcw className="size-3.5" /> Redo
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
          >
            <Upload className="size-3.5" />
            Upload audio file (.mp3, .m4a, .wav)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={(e) => void handleFileUpload(e)}
            className="hidden"
          />

          {micError && (
            <p className="rounded-[12px] bg-[#FF3B30]/10 px-3 py-2 text-center text-[12px] text-[#FF3B30]">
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
            placeholder="Speaker name (e.g., Mahal)"
            className="w-full rounded-[12px] border border-black/[0.09] bg-ivory-50 px-3.5 py-2 text-[13px] text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
          />
          <textarea
            rows={2}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Add a quick tip on pronunciation or when to say this (optional)"
            className="w-full rounded-[12px] border border-black/[0.09] bg-ivory-50 px-3.5 py-2 text-[13px] text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
          />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeQuickVoiceRecorder}
            className="apple-btn-secondary px-4 py-2 text-[13px]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!audioDataUrl || isRecording}
            onClick={handleSave}
            className="apple-btn-primary px-5 py-2 text-[13px]"
          >
            Save Recording
          </button>
        </div>
      </div>
    </div>
  );
};
