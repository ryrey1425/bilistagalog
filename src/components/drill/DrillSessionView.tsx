import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Mic,
  Plus,
  RotateCcw,
  StickyNote,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { DrillItem, GradeResult } from '../../types';
import { useApp } from '../../context/AppContext';
import { gradeAnswer } from '../../engine/grader';
import { playSfx } from '../../engine/audio';
import { createSRSCard } from '../../engine/srs';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { DiffDisplay } from '../shared/DiffDisplay';
import { SpeakAnswerButton } from '../shared/SpeakAnswerButton';
import { gradeSpokenAnswer } from '../../engine/speechInput';
import { cn } from '../../utils/cn';

interface DrillSessionViewProps {
  title: string;
  drills: DrillItem[];
  sourceModuleId?: string;
  onComplete?: (stats: { accuracy: number; wpm: number; correctCount: number; total: number }) => void;
  secondaryAction?: { label: string; onClick: () => void };
}

const DRILL_TYPE_BADGE: Record<DrillItem['type'], string> = {
  en_to_tl: 'Active Typing (EN → TL)',
  tl_to_en: 'Comprehension (TL → EN)',
  conjugation: 'Verb Conjugation Builder',
  marker_slot: 'Marker & Linker Precision',
  dictation: 'Audio Listening Dictation',
  scramble: 'Sentence Scramble (Type or Click)',
};

export const DrillSessionView: React.FC<DrillSessionViewProps> = ({
  title,
  drills,
  sourceModuleId,
  onComplete,
  secondaryAction,
}) => {
  const {
    settings,
    speak,
    addXp,
    recordTypingStats,
    addSRSCard,
    quickCaptureToNotes,
    openQuickVoiceRecorder,
    fireConfetti,
    showToast,
  } = useApp();

  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [finished, setFinished] = useState(false);
  const [usedScrambleIdx, setUsedScrambleIdx] = useState<number[]>([]);
  const startTimeRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  const current = drills[index];

  // Reset per item
  useEffect(() => {
    setInput('');
    setShowHint(false);
    setGrade(null);
    setUsedScrambleIdx([]);
    if (current?.type === 'dictation') {
      const t = window.setTimeout(() => speak(current.targetTL), 180);
      return () => window.clearTimeout(t);
    }
    inputRef.current?.focus();
  }, [index, current, speak]);

  // Keyboard shortcuts during feedback or Alt+R / Alt+H while typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || !current) return;

      if (e.altKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speak(current.type === 'tl_to_en' ? current.prompt : current.targetTL);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setShowHint(true);
        return;
      }

      if (grade) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNext();
        } else if (e.key.toLowerCase() === 'r' && document.activeElement !== inputRef.current) {
          e.preventDefault();
          speak(current.type === 'tl_to_en' ? current.prompt : current.targetTL);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const applyGradeResult = (rawInput: string, result: GradeResult) => {
    setGrade(result);
    setTypedChars((c) => c + rawInput.trim().length);

    if (result.isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((c) => c + 1);
      addXp(10);
      playSfx(nextCombo > 0 && nextCombo % 4 === 0 ? 'streak' : 'correct', settings.soundEnabled);
    } else if (result.isNearMiss) {
      setCombo(0);
      playSfx('near-miss', settings.soundEnabled);
    } else {
      setCombo(0);
      playSfx('error', settings.soundEnabled);
    }

    // Blur input so Enter advances cleanly without re-submitting form
    inputRef.current?.blur();
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!current || grade) return;

    const result = gradeAnswer(input, current.targetTL, current.acceptedAnswers, {
      strictFormal: settings.strictFormalGrading,
      targetStressed: current.type === 'tl_to_en' ? undefined : current.targetTLStressed,
    });
    applyGradeResult(input, result);
  };

  const handleSpokenResult = (_transcript: string, alternatives: string[]) => {
    if (!current || grade) return;
    const report = gradeSpokenAnswer(alternatives, current.targetTL, current.acceptedAnswers, {
      strictFormal: settings.strictFormalGrading,
      targetStressed: current.type === 'tl_to_en' ? undefined : current.targetTLStressed,
    });
    setInput(report.transcript);
    applyGradeResult(report.transcript, report.grade);
  };

  const handleNext = () => {
    if (index + 1 >= drills.length) {
      const elapsedMin = Math.max((Date.now() - startTimeRef.current) / 60000, 0.15);
      const wpm = Math.max(5, Math.round((typedChars / 5) / elapsedMin));
      const accuracy = Math.round((correctCount / Math.max(1, drills.length)) * 100);
      recordTypingStats(wpm, accuracy);
      setFinished(true);
      fireConfetti();
      onComplete?.({ accuracy, wpm, correctCount, total: drills.length });
    } else {
      setIndex((i) => i + 1);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setCorrectCount(0);
    setCombo(0);
    setTypedChars(0);
    setFinished(false);
    setGrade(null);
    startTimeRef.current = Date.now();
  };

  const handleScrambleTokenClick = (token: string, tokenIdx: number) => {
    if (grade) return;
    if (usedScrambleIdx.includes(tokenIdx)) return;
    setUsedScrambleIdx((prev) => [...prev, tokenIdx]);
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${token}` : token));
    inputRef.current?.focus();
  };

  if (!drills.length) {
    return (
      <div className="rounded-2xl border border-ivory-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-midnight-900">
        <p className="text-sm text-slate-600 dark:text-slate-300">No drills available in this set.</p>
      </div>
    );
  }

  if (finished) {
    const elapsedMin = Math.max((Date.now() - startTimeRef.current) / 60000, 0.15);
    const wpm = Math.max(5, Math.round((typedChars / 5) / elapsedMin));
    const accuracy = Math.round((correctCount / drills.length) * 100);

    return (
      <div className="apple-card p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#34C759]/15 text-[#34C759]">
          <CheckCircle2 className="size-6" />
        </div>
        <h2 className="mt-4 text-[22px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Session complete
        </h2>
        <p className="mt-1 text-[14px] text-[#6E6E73] dark:text-[#98989D]">{title}</p>

        <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 tabular-nums">
          <div className="rounded-[14px] bg-ivory-50 p-3.5 dark:bg-[#2C2C2E]">
            <div className="text-[22px] font-bold text-[#248A3D] dark:text-[#30D158]">
              {accuracy}%
            </div>
            <div className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">Accuracy</div>
          </div>
          <div className="rounded-[14px] bg-ivory-50 p-3.5 dark:bg-[#2C2C2E]">
            <div className="text-[22px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {correctCount}/{drills.length}
            </div>
            <div className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">Correct</div>
          </div>
          <div className="rounded-[14px] bg-ivory-50 p-3.5 dark:bg-[#2C2C2E]">
            <div className="text-[22px] font-bold text-[#0071E3] dark:text-[#409CFF]">{wpm}</div>
            <div className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">WPM</div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleRestart}
            className="apple-btn-secondary px-5 py-2.5 text-[13px]"
          >
            <RotateCcw className="size-4" />
            Practice Again
          </button>
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="apple-btn-primary px-5 py-2.5 text-[13px]"
            >
              {secondaryAction.label}
              <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const pct = Math.round(((index + (grade ? 1 : 0)) / drills.length) * 100);

  return (
    <div className="apple-card p-6">
      {/* Header + Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {DRILL_TYPE_BADGE[current.type]}
          </div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h2>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
          {combo >= 2 && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
              {combo}x Combo
            </span>
          )}
          <span className="text-slate-500 dark:text-slate-400">
            {index + 1} / {drills.length}
          </span>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ivory-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Prompt Card */}
      <div className="mt-6 rounded-xl bg-ivory-50 p-5 dark:bg-midnight-950">
        {current.type === 'conjugation' && (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {current.root && (
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                Root: {current.root}
              </span>
            )}
            {current.affix && (
              <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-xs font-bold text-sky-900 dark:bg-sky-950 dark:text-sky-300">
                Affix: {current.affix}
              </span>
            )}
            {current.aspect && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold uppercase text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                {current.aspect}
              </span>
            )}
          </div>
        )}

        <div className="text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-50">
          {current.type === 'tl_to_en' ? (
            <InteractiveTagalogText plain={current.prompt} stressed={current.prompt} />
          ) : (
            current.prompt
          )}
        </div>

        {current.promptSubtext && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{current.promptSubtext}</p>
        )}

        {current.type === 'marker_slot' && current.slotSentence && (
          <div className="mt-3 rounded-lg border border-ivory-200 bg-white p-3.5 text-base font-semibold text-slate-900 dark:border-slate-800 dark:bg-midnight-900 dark:text-slate-100">
            {current.slotSentence.split('___').map((part, i, arr) => (
              <React.Fragment key={i}>
                <InteractiveTagalogText plain={part} />
                {i < arr.length - 1 && (
                  <span className="mx-1 inline-block min-w-[52px] rounded border-b-2 border-emerald-600 bg-emerald-50 px-2 py-0.5 text-center font-mono text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {input.trim() || '___'}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {current.type === 'dictation' && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speak(current.targetTL, 1.0)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              <Volume2 className="size-4" />
              Play Audio (1.0x)
            </button>
            <button
              type="button"
              onClick={() => speak(current.targetTL, 0.75)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
            >
              <Volume2 className="size-3.5" />
              0.75x Slow
            </button>
          </div>
        )}

        {current.type === 'scramble' && current.scrambleTokens && (
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap gap-2">
              {current.scrambleTokens.map((tok, ti) => {
                const used = usedScrambleIdx.includes(ti);
                return (
                  <button
                    key={ti}
                    type="button"
                    disabled={used || Boolean(grade)}
                    onClick={() => handleScrambleTokenClick(tok, ti)}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors',
                      used
                        ? 'border-ivory-200 bg-ivory-100 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900'
                        : 'border-ivory-300 bg-white text-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100 dark:hover:border-emerald-500'
                    )}
                  >
                    {tok}
                  </button>
                );
              })}
              {usedScrambleIdx.length > 0 && !grade && (
                <button
                  type="button"
                  onClick={() => {
                    setUsedScrambleIdx([]);
                    setInput('');
                  }}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:text-rose-600"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Typing + Voice Speak Form */}
      <form onSubmit={handleSubmit} className="mt-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              disabled={Boolean(grade)}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                current.type === 'tl_to_en'
                  ? 'Type or speak in English...'
                  : 'Type or tap mic to speak Tagalog...'
              }
              className="min-h-[46px] min-w-0 flex-1 rounded-full border border-black/[0.1] bg-white px-4 py-2.5 text-base text-[#1D1D1F] shadow-sm focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 disabled:opacity-75 dark:border-white/[0.14] dark:bg-white/[0.07] dark:text-white sm:text-[15px]"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            {!grade && (
              <SpeakAnswerButton
                lang={current.type === 'tl_to_en' ? 'en-US' : 'fil-PH'}
                onInterim={(t) => setInput(t)}
                onResult={handleSpokenResult}
                onError={(msg) => showToast(msg)}
              />
            )}
          </div>
          {!grade ? (
            <button
              type="submit"
              className="apple-btn-primary min-h-[46px] px-6 text-[14px]"
            >
              Check
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="apple-btn-primary min-h-[46px] px-6 text-[14px]"
            >
              Next
              <ArrowRight className="size-4" />
            </button>
          )}
        </div>

        {/* Keyboard helper row */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 font-medium hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              <HelpCircle className="size-3.5" />
              {showHint ? 'Hide Hint' : 'Show Root/Affix Hint (Alt+H)'}
            </button>
            <button
              type="button"
              onClick={() =>
                speak(current.type === 'tl_to_en' ? current.prompt : current.targetTL)
              }
              className="inline-flex items-center gap-1 font-medium hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              <Volume2 className="size-3.5" />
              Audio (Alt+R)
            </button>
          </div>
          <span className="font-mono text-[11px]">
            Enter: Submit/Next · Accents optional
          </span>
        </div>
      </form>

      {/* Hint panel */}
      {showHint && !grade && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Hint:</strong> {current.hint}
        </div>
      )}

      {/* Detailed Grader Feedback */}
      {grade && (
        <div
          className={cn(
            'mt-4 rounded-xl border p-4',
            grade.isCorrect
              ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
              : grade.isNearMiss
                ? 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
                : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/30'
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {grade.isCorrect ? (
                <CheckCircle2 className="size-5 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <XCircle className="size-5 text-rose-600 dark:text-rose-400" />
              )}
              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                {grade.isCorrect
                  ? 'Tama! Correct'
                  : grade.isNearMiss
                    ? 'Almost there! (Near-miss typo)'
                    : 'Not quite — inspect the diff & explanation below'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => speak(current.targetTL)}
                className="inline-flex items-center gap-1 rounded-xl border border-ivory-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
              >
                <Volume2 className="size-3.5" />
                Listen
              </button>
              {current.type !== 'tl_to_en' && (
                <button
                  type="button"
                  onClick={() =>
                    openQuickVoiceRecorder({
                      tagalog: current.targetTL,
                      tagalogStressed: current.targetTLStressed,
                      english: current.englishTranslation,
                      explanation: current.grammarNote,
                    })
                  }
                  title="Record girlfriend's real voice for this phrase"
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <Mic className="size-3.5" />
                  Her Voice
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  addSRSCard(
                    createSRSCard({
                      id: `drill-${current.id}`,
                      frontEN: current.englishTranslation,
                      backTL: current.type === 'tl_to_en' ? current.prompt : current.targetTL,
                      backTLStressed:
                        current.type === 'tl_to_en' ? current.prompt : current.targetTLStressed,
                      root: current.root ?? current.targetTL.split(' ')[0],
                      affixes: current.affix ? [current.affix] : [],
                      grammarNote: current.grammarNote,
                      acceptedAnswers: current.acceptedAnswers,
                      sourceModuleId,
                      skillAxis: current.skillAxis,
                    })
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-midnight-900 dark:text-emerald-300"
              >
                <Plus className="size-3.5" />
                SRS
              </button>
              <button
                type="button"
                onClick={() =>
                  quickCaptureToNotes(
                    current.type === 'tl_to_en' ? current.prompt : current.targetTL,
                    `Tagalog: ${current.targetTLStressed}\nEnglish: ${current.englishTranslation}\nWhy: ${current.grammarNote}`,
                    [sourceModuleId ?? 'drill', current.root ?? 'tagalog'],
                    title
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
              >
                <StickyNote className="size-3.5" />
                Note
              </button>
            </div>
          </div>

          {/* Inline Diff */}
          {!grade.isCorrect && (
            <div className="mt-3 rounded-lg bg-white/90 p-3 dark:bg-midnight-900/90">
              <div className="mb-1 text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                Word Diff Comparison
              </div>
              <DiffDisplay tokens={grade.diffTokens} />
            </div>
          )}

          {/* Target Stressed Display */}
          <div className="mt-3 text-sm text-slate-800 dark:text-slate-100">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Answer: </span>
            {current.type === 'tl_to_en' ? (
              <span className="font-bold">{current.targetTL}</span>
            ) : (
              <InteractiveTagalogText
                plain={current.targetTL}
                stressed={current.targetTLStressed}
                className="font-bold"
              />
            )}
            <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
              — {current.englishTranslation}
            </span>
          </div>

          {grade.diacriticNote && (
            <div className="mt-1 font-mono text-xs text-emerald-800 dark:text-emerald-300">
              {grade.diacriticNote}
            </div>
          )}

          {grade.diagnosticHint && (
            <div className="mt-2 rounded-lg border border-amber-300/70 bg-amber-100/70 px-3 py-2 text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
              {grade.diagnosticHint}
            </div>
          )}

          <p className="mt-2 text-xs leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
            <strong>Explanation:</strong> {current.grammarNote}
          </p>
        </div>
      )}
    </div>
  );
};
