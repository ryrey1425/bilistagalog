import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  Gamepad2,
  History,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  FLUENCY_MOCK_EXAM,
  getExamById,
  MODULE_EXAMS,
  PLACEMENT_EXAM,
} from '../../data/exams';
import type { Exam, ExamResult } from '../../types';
import { ExamRunnerView } from './ExamRunnerView';
import { ExamReportView } from './ExamReportView';
import { SpeedBlitzView } from './SpeedBlitzView';
import { WordMatchGameView } from '../games/WordMatchGameView';
import { cn } from '../../utils/cn';

interface ExamHubViewProps {
  initialExamId?: string | null;
}

export const ExamHubView: React.FC<ExamHubViewProps> = ({ initialExamId }) => {
  const { examResults, progress } = useApp();

  const [activeExam, setActiveExam] = useState<Exam | null>(() =>
    initialExamId && initialExamId !== 'match-mania' ? getExamById(initialExamId) ?? null : null
  );
  const [viewingReport, setViewingReport] = useState<ExamResult | null>(null);
  const [arcadeMode, setArcadeMode] = useState<'blitz' | 'gauntlet' | 'match' | null>(() =>
    initialExamId === 'match-mania' ? 'match' : null
  );

  useEffect(() => {
    if (initialExamId === 'match-mania') {
      setArcadeMode('match');
      setActiveExam(null);
      setViewingReport(null);
    } else if (initialExamId) {
      const found = getExamById(initialExamId);
      if (found) {
        setActiveExam(found);
        setViewingReport(null);
        setArcadeMode(null);
      }
    }
  }, [initialExamId]);

  if (viewingReport) {
    return (
      <ExamReportView
        result={viewingReport}
        onBack={() => setViewingReport(null)}
      />
    );
  }

  if (activeExam) {
    return (
      <ExamRunnerView
        exam={activeExam}
        onCancel={() => setActiveExam(null)}
        onFinish={(res) => {
          setActiveExam(null);
          setViewingReport(res);
        }}
      />
    );
  }

  if (arcadeMode === 'match') {
    return <WordMatchGameView onBack={() => setArcadeMode(null)} />;
  }

  if (arcadeMode) {
    return (
      <SpeedBlitzView
        mode={arcadeMode}
        onBack={() => setArcadeMode(null)}
      />
    );
  }

  const bestForExam = (examId: string) =>
    examResults.filter((r) => r.examId === examId).sort((a, b) => b.scorePercent - a.scorePercent)[0];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-14">
      <div>
        <h1 className="font-display text-2xl font-bold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
          🎮 Mini-Games &amp; Mastery Quizzes
        </h1>
        <p className="mt-1 text-sm font-medium text-pretty text-slate-600 dark:text-slate-300">
          Play fun Tagalog tile-matching and 60-second combo sprints—or test your level with full diagnostic exams and 1-click flashcard remediation.
        </p>
      </div>

      {/* Fun Arcade & Mini-Games Row FIRST! */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => setArcadeMode('match')}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-rose-300 bg-white p-5 text-left shadow-sm transition-transform hover:-translate-y-0.5 dark:border-rose-800 dark:bg-midnight-900"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
              <Gamepad2 className="size-6" />
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Tap-to-Match Mania
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              Match Tagalog &amp; English tiles with instant audio &amp; Mahal&apos;s Voice pack support!
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-rose-600 dark:text-rose-300">
            Play Match Game →
          </span>
        </button>

        <button
          type="button"
          onClick={() => setArcadeMode('blitz')}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-amber-300 bg-white p-5 text-left shadow-sm transition-transform hover:-translate-y-0.5 dark:border-amber-800 dark:bg-midnight-900"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <Zap className="size-6" />
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              60-Second Speed Blitz
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              Fast phrase sprint with up to 4x combo multipliers &amp; WPM records.
            </p>
          </div>
          <div className="mt-3 font-mono text-[11px] font-bold text-amber-700 tabular-nums dark:text-amber-300">
            PB: {progress.speedBlitzBest.score} pts · {progress.speedBlitzBest.wpm} WPM
          </div>
        </button>

        <button
          type="button"
          onClick={() => setArcadeMode('gauntlet')}
          className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-teal-300 bg-white p-5 text-left shadow-sm transition-transform hover:-translate-y-0.5 dark:border-teal-800 dark:bg-midnight-900"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
              <Flame className="size-6" />
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Verb Gauntlet
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              Rapid-fire 4-aspect conjugation challenge across all verb affixes.
            </p>
          </div>
          <div className="mt-3 font-mono text-[11px] font-bold text-teal-700 tabular-nums dark:text-teal-300">
            PB: {progress.gauntletBest.score} pts · {progress.gauntletBest.wpm} WPM
          </div>
        </button>
      </section>

      {/* Top Row: Placement + Fluency Mock */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-midnight-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                DIAGNOSTIC · 15 QUESTIONS
              </span>
              {progress.placementLevel && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {progress.placementLevel}
                </span>
              )}
            </div>
            <h2 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
              {PLACEMENT_EXAM.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
              {PLACEMENT_EXAM.description}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="size-3.5" /> 15 min (or untimed)
            </span>
            <button
              type="button"
              onClick={() => setActiveExam(PLACEMENT_EXAM)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Launch Placement
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-5 shadow-sm dark:border-amber-900/50 dark:bg-midnight-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md bg-amber-100 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                CAPSTONE · 12 QUESTIONS
              </span>
              {bestForExam(FLUENCY_MOCK_EXAM.id) && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <Trophy className="size-3.5" /> Best: {bestForExam(FLUENCY_MOCK_EXAM.id)!.scorePercent}%
                </span>
              )}
            </div>
            <h2 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
              {FLUENCY_MOCK_EXAM.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
              {FLUENCY_MOCK_EXAM.description}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Award className="size-3.5" /> Pass target: {FLUENCY_MOCK_EXAM.passingScore}%
            </span>
            <button
              type="button"
              onClick={() => setActiveExam(FLUENCY_MOCK_EXAM)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-600 dark:hover:bg-amber-500"
            >
              Start Fluency Mock
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 8 Module Mastery Exams Grid */}
      <section>
        <h2 className="mb-3 font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
          8 Module Mastery Exams
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULE_EXAMS.map((exam) => {
            const best = bestForExam(exam.id);
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => setActiveExam(exam)}
                className="flex flex-col justify-between rounded-2xl border border-ivory-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-emerald-400 dark:border-slate-800 dark:bg-midnight-900 dark:hover:border-emerald-600"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-ivory-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Module {exam.moduleNumber}
                    </span>
                    {best && (
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 font-mono text-xs font-bold tabular-nums',
                          best.passed
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        )}
                      >
                        {best.passed && <CheckCircle2 className="size-3.5" />}
                        {best.scorePercent}%
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 line-clamp-2 dark:text-slate-100">
                    {exam.title.replace(/^Module \d+ Mastery Exam:\s*/, '')}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">
                    {exam.description}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>{exam.questions.length} questions</span>
                  <span>Take Exam →</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Persistent Exam History */}
      <section className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="mb-3 flex items-center gap-2">
          <History className="size-4 text-slate-500" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Exam History & Diagnostic Reports ({examResults.length})
          </h2>
        </div>

        {examResults.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ivory-300 p-6 text-center dark:border-slate-700">
            <ClipboardCheck className="mx-auto size-6 text-slate-400" />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              No exams completed yet. Take the 15-Question Placement Diagnostic to map your 5-axis Tagalog profile!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-ivory-200 dark:divide-slate-800">
            {examResults.map((res) => (
              <div
                key={res.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {res.examTitle}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {new Date(res.timestamp).toLocaleString()} · {Math.round(res.durationSeconds / 60)}m ·{' '}
                    {res.strictMode ? 'Strict Hard Mode' : 'Standard Mode'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums',
                      res.passed
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                    )}
                  >
                    {res.scorePercent}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewingReport(res)}
                    className="rounded-lg border border-ivory-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-800 dark:border-slate-700 dark:text-slate-200"
                  >
                    Open Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
