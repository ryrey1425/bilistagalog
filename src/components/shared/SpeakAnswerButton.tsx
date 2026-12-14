import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import {
  isSpeechRecognitionSupported,
  startSpeechCapture,
  type SpeechCaptureHandle,
} from '../../engine/speechInput';
import { cn } from '../../utils/cn';

interface SpeakAnswerButtonProps {
  lang?: 'fil-PH' | 'en-US';
  disabled?: boolean;
  onInterim?: (transcript: string) => void;
  onResult: (transcript: string, alternatives: string[]) => void;
  onError?: (msg: string) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Reusable thumb-friendly Microphone button for speaking Tagalog answers into any quiz,
 * typing drill, flashcard, or roleplay chat.
 */
export const SpeakAnswerButton: React.FC<SpeakAnswerButtonProps> = ({
  lang = 'fil-PH',
  disabled = false,
  onInterim,
  onResult,
  onError,
  compact = false,
  className,
}) => {
  const [listening, setListening] = useState(false);
  const handleRef = useRef<SpeechCaptureHandle | null>(null);
  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      handleRef.current?.abort();
    };
  }, []);

  const toggleListen = () => {
    if (disabled) return;
    if (listening) {
      handleRef.current?.stop();
      setListening(false);
      return;
    }

    if (!supported) {
      onError?.('Voice recognition works in Chrome, Safari, or Edge. You can still type your answer.');
      return;
    }

    setListening(true);
    const handle = startSpeechCapture({
      lang,
      onInterim: (t) => onInterim?.(t),
      onFinal: (transcript, alts) => {
        setListening(false);
        onResult(transcript, alts);
      },
      onError: (msg) => {
        setListening(false);
        onError?.(msg);
      },
      onEnd: () => {
        setListening(false);
      },
    });
    if (!handle) {
      setListening(false);
    } else {
      handleRef.current = handle;
    }
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={toggleListen}
      aria-label={listening ? 'Stop listening' : 'Speak your answer with microphone'}
      title={
        supported
          ? listening
            ? 'Tap to stop listening'
            : 'Speak your answer with microphone'
          : 'Voice input requires Chrome, Safari, or Edge'
      }
      className={cn(
        'inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold transition-all active:scale-[0.97] disabled:opacity-40',
        compact ? 'min-w-[44px] px-3' : 'px-4 py-2.5 text-[13px]',
        listening
          ? 'animate-pulse bg-[#FF3B30] text-white shadow-[0_6px_20px_rgba(255,59,48,0.45)]'
          : 'border border-black/[0.08] bg-black/[0.05] text-[#1D1D1F] hover:bg-[#0071E3] hover:text-white dark:border-white/[0.12] dark:bg-white/[0.09] dark:text-[#F5F5F7] dark:hover:bg-[#0A84FF]',
        className
      )}
    >
      {listening ? (
        <>
          <Square className="size-3.5 fill-current" />
          {!compact && <span className="hidden sm:inline">Listening...</span>}
        </>
      ) : (
        <>
          <Mic className="size-4" />
          {!compact && <span className="hidden sm:inline">Speak</span>}
        </>
      )}
    </button>
  );
};
