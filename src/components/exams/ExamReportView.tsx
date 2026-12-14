import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  Plus,
  StickyNote,
  Trophy,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import type { ExamResult, SkillAxis, SRSCard } from '../../types';
import { useApp } from '../../context/AppContext';
import { createSRSCard } from '../../engine/srs';
import { determinePlacementRecommendation } from '../../data/exams';
import { MODULES } from '../../data/modules';
import { DiffDisplay } from '../shared/DiffDisplay';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { cn } from '../../utils/cn';

interface ExamReportViewProps {
  result: ExamResult;
  onBack: () => void;
}

const AXIS_LABELS: Record<SkillAxis, string> = {
  vocabulary: 'Vocabulary & Idioms',
  markers: 'Focus & Markers (Ang/Ng/Sa)',
  aspects: 'Verb Aspects & Morphology',
  enclitics: 'Enclitics & Linkers',
  listening: 'Listening & Spelling',
};

export const ExamReportView: React.FC<ExamReportViewProps> = ({ result, onBack }) => {
  const {
    addSRSCardsBulk,
    setRemedialCardsQueue,
    navigate,
    speak,
    quickCaptureToNotes,
  } = useApp();

  const missedItems = result.questionResults.filter((r) => !r.isCorrect);

  const buildMissedCards = (): SRSCard[] => {
    return missedItems.map((m) =>
      createSRSCard({
        id: `exam-rem-${m.questionId}-${Date.now()}`,
        frontEN: m.question.englishGloss || m.question.prompt,
        backTL: m.question.targetAnswer,
        backTLStressed: m.question.targetStressed || m.question.targetAnswer,
        root: m.question.root || m.question.conjugationRoot || 'tagalog',
        affixes: m.question.conjugationAffix ? [m.question.conjugationAffix] : [],
        grammarNote: m.question.explanation,
        acceptedAnswers: m.question.acceptedAnswers ?? [m.question.targetAnswer],
        sourceModuleId: `m${m.question.moduleNumber}`,
        skillAxis: m.question.skillAxis,
      })
    );
  };

  const handleAddMissedToSRS = () => {
    if (!missedItems.length) return;
    addSRSCardsBulk(buildMissedCards());
  };

  const handleLaunchRemedial = () => {
    const cards = buildMissedCards();
    if (!cards.length) return;
    addSRSCardsBulk(cards);
    setRemedialCardsQueue(cards);
    navigate('srs');
  };

  const placementRec =
    result.category === 'placement'
      ? determinePlacementRecommendation(result.scorePercent)
      : null;

  const recModule = placementRec
    ? MODULES.find((m) => m.number === placementRec.recommendedModuleNumber)
    : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 dark:text-slate-300"
      >
        <ArrowLeft className="size-3.5" />
        Back to Exam Center
      </button>

      {/* Score Banner */}
      <section className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'rounded-full px-3 py-0.5 text-xs font-bold',
                  result.passed
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-300'
                )}
              >
                {result.passed ? 'Passed · Mastery Achieved' : 'Diagnostic Complete · Ready to Remediate'}
              </span>
              {result.strictMode && (
                <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Strict Hard Mode
                </span>
              )}
            </div>
            <h1 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
              {result.examTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Completed in {Math.floor(result.durationSeconds / 60)}m {result.durationSeconds % 60}s ·{' '}
              {result.questionResults.filter((r) => r.isCorrect).length}/{result.questionResults.length}{' '}
              full-credit answers
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-20 flex-col items-center justify-center rounded-2xl border-2 border-emerald-500 bg-emerald-50 tabular-nums dark:bg-emerald-950/60">
              <span className="text-2xl font-extrabold text-emerald-800 dark:text-emerald-300">
                {result.scorePercent}%
              </span>
              <span className="text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                Score
              </span>
            </div>
          </div>
        </div>

        {/* Placement Recommendation Card */}
        {placementRec && recModule && (
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center dark:border-amber-900/50 dark:bg-amber-950/30">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-900 dark:text-amber-300">
                <Trophy className="size-4" /> Estimated Level: {placementRec.level}
              </div>
              <p className="mt-1 text-xs text-pretty text-amber-950/90 dark:text-amber-200">
                {placementRec.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('learn', recModule.lessons[0].id)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Start Module {recModule.number}
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        )}

        {/* 1-Click Remediation Buttons */}
        {missedItems.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-ivory-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={handleAddMissedToSRS}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <Plus className="size-4" />
              Add All {missedItems.length} Missed Questions to SRS Deck
            </button>
            <button
              type="button"
              onClick={handleLaunchRemedial}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              <Zap className="size-4" />
              Launch 3-Minute Remedial Drill
            </button>
          </div>
        )}
      </section>

      {/* 5-Axis Diagnostic Skill Breakdown */}
      <section className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="mb-4 flex items-center gap-2">
          <Layers className="size-4 text-emerald-700 dark:text-emerald-400" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            5-Axis Linguistic Diagnostic Breakdown
          </h2>
        </div>

        <div className="space-y-3">
          {(Object.keys(AXIS_LABELS) as SkillAxis[]).map((axis) => {
            const stat = result.axisScores[axis];
            const tested = stat && stat.total > 0;
            const pct = tested ? Math.round((stat.correct / stat.total) * 100) : null;
            return (
              <div key={axis}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">{AXIS_LABELS[axis]}</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {tested
                      ? `${pct}% (${stat.correct.toFixed(stat.correct % 1 === 0 ? 0 : 1)}/${stat.total})`
                      : 'Not tested'}
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-ivory-200 dark:bg-slate-800">
                  {pct !== null && (
                    <div
                      className={cn(
                        'h-full rounded-full',
                        pct >= 80
                          ? 'bg-emerald-600'
                          : pct >= 55
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      )}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full Question-by-Question Diff & Deep Explanation Review */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
          Question-by-Question Diff & Linguistic Review
        </h2>
        {result.questionResults.map((qr, idx) => (
          <article
            key={qr.questionId}
            className={cn(
              'rounded-2xl border p-5 shadow-sm',
              qr.isCorrect
                ? 'border-emerald-200 bg-white dark:border-emerald-900/50 dark:bg-midnight-900'
                : 'border-rose-200 bg-white dark:border-rose-900/50 dark:bg-midnight-900'
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {qr.isCorrect ? (
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="size-5 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Q{idx + 1}: {qr.question.prompt}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => speak(qr.question.audioText ?? qr.question.targetAnswer)}
                  aria-label="Play audio"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-ivory-100 dark:hover:bg-slate-800"
                >
                  <Volume2 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    quickCaptureToNotes(
                      `Exam Review: ${qr.question.targetAnswer}`,
                      `Prompt: ${qr.question.prompt}\nTarget: ${qr.question.targetStressed ?? qr.question.targetAnswer}\nExplanation: ${qr.question.explanation}`,
                      [`m${qr.question.moduleNumber}`, qr.question.skillAxis, 'exam-review'],
                      result.examTitle
                    )
                  }
                  aria-label="Save explanation to notes"
                  title="Save to Study Notes"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-ivory-100 dark:hover:bg-slate-800"
                >
                  <StickyNote className="size-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2 text-sm">
              {qr.subDetails ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {qr.subDetails.map((sd, si) => (
                    <div
                      key={si}
                      className={cn(
                        'rounded-lg border px-3 py-2 text-xs',
                        sd.correct
                          ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                          : 'border-rose-200 bg-rose-50/60 dark:border-rose-900/50 dark:bg-rose-950/30'
                      )}
                    >
                      <div className="font-semibold text-slate-500 dark:text-slate-400">
                        {sd.label}
                      </div>
                      <div className="mt-0.5 font-mono">
                        <span className={sd.correct ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-700 line-through dark:text-rose-400'}>
                          {sd.user}
                        </span>
                        {!sd.correct && (
                          <span className="ml-2 font-bold text-emerald-800 dark:text-emerald-300">
                            → {sd.expected}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {!qr.isCorrect && (
                    <div className="rounded-lg bg-ivory-50 p-2.5 dark:bg-midnight-950">
                      <div className="mb-1 text-[11px] font-semibold uppercase text-slate-500">
                        Your Answer vs. Expected Diff
                      </div>
                      <DiffDisplay tokens={qr.diffTokens} />
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Target Answer:{' '}
                    </span>
                    {qr.question.type === 'reading' ? (
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {qr.question.targetAnswer}
                      </span>
                    ) : (
                      <InteractiveTagalogText
                        plain={qr.question.targetAnswer}
                        stressed={qr.question.targetStressed}
                        className="font-bold text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>
                </>
              )}

              {qr.diagnosticHint && (
                <div className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-950 dark:bg-amber-950/40 dark:text-amber-200">
                  {qr.diagnosticHint}
                </div>
              )}

              <p className="rounded-lg bg-ivory-50 p-3 text-xs leading-relaxed text-pretty text-slate-700 dark:bg-midnight-950 dark:text-slate-300">
                <strong>Linguistic Explanation:</strong> {qr.question.explanation}
              </p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};
