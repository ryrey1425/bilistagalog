import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Flame,
  Gamepad2,
  History,
  Mic,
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
  const { examResults, progress, navigate } = useApp();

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

  const games = [
    {
      id: 'match' as const,
      title: 'Word Match',
      subtitle: 'Pair Tagalog phrases with English. Includes her voice clips once 3+ are saved.',
      meta: 'Tap to pair',
      icon: Gamepad2,
      iconBg: 'bg-[#FF2D55]',
      action: 'Play',
    },
    {
      id: 'blitz' as const,
      title: '60-Second Sprint',
      subtitle: 'Type everyday phrases fast and beat your personal WPM record.',
      meta: `Best · ${progress.speedBlitzBest.score} pts · ${progress.speedBlitzBest.wpm} WPM`,
      icon: Zap,
      iconBg: 'bg-[#FF9500]',
      action: 'Play',
    },
    {
      id: 'gauntlet' as const,
      title: 'Verb Challenge',
      subtitle: 'Timed conjugation drill across -um-, mag-, ma-, -in, i-, and -an.',
      meta: `Best · ${progress.gauntletBest.score} pts · ${progress.gauntletBest.wpm} WPM`,
      icon: Flame,
      iconBg: 'bg-[#0071E3]',
      action: 'Play',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      <div>
        <h1 className="text-[28px] font-bold leading-tight text-balance text-[#1D1D1F] sm:text-[32px] dark:text-[#F5F5F7]">
          Games &amp; Tests
        </h1>
        <p className="mt-1 text-[14px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
          Play quick matching and speed drills, or take a graded test to see which areas need practice.
        </p>
      </div>

      {/* App Store Style Game List */}
      <section className="space-y-3">
        <h2 className="px-1 text-[18px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Quick Games
        </h2>
        <div className="apple-card divide-y divide-black/[0.06] overflow-hidden dark:divide-white/[0.08]">
          <button
            type="button"
            onClick={() => navigate('speak')}
            className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#30D158] text-white shadow-sm">
                <Mic className="size-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Speak &amp; Correct Quiz
                </div>
                <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                  Speak Tagalog answers into your mic and get instant word-by-word correction.
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[#86868B]">
                  Voice pronunciation · Phone friendly
                </div>
              </div>
            </div>
            <span className="apple-pill-get shrink-0">Speak</span>
          </button>
          {games.map((g) => {
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setArcadeMode(g.id)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className={`flex size-11 shrink-0 items-center justify-center rounded-[12px] text-white shadow-sm ${g.iconBg}`}>
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {g.title}
                    </div>
                    <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                      {g.subtitle}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#86868B] tabular-nums">
                      {g.meta}
                    </div>
                  </div>
                </div>
                <span className="apple-pill-get shrink-0">{g.action}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Diagnostic & Capstone Tests */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="apple-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
                Placement · 15 Questions
              </span>
              {progress.placementLevel && (
                <span className="rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]">
                  {progress.placementLevel}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {PLACEMENT_EXAM.title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-pretty text-[#6E6E73] dark:text-[#98989D]">
              {PLACEMENT_EXAM.description}
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[12px] text-[#86868B]">
              <Clock className="size-3.5" /> 15 min or untimed
            </span>
            <button
              type="button"
              onClick={() => setActiveExam(PLACEMENT_EXAM)}
              className="apple-btn-primary px-4 py-2 text-[13px]"
            >
              Start Test
            </button>
          </div>
        </div>

        <div className="apple-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
                Fluency Mock · 12 Questions
              </span>
              {bestForExam(FLUENCY_MOCK_EXAM.id) && (
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#248A3D] dark:text-[#30D158]">
                  <Trophy className="size-3.5" /> {bestForExam(FLUENCY_MOCK_EXAM.id)!.scorePercent}%
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {FLUENCY_MOCK_EXAM.title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-pretty text-[#6E6E73] dark:text-[#98989D]">
              {FLUENCY_MOCK_EXAM.description}
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[12px] text-[#86868B]">
              <Award className="size-3.5" /> Pass target: {FLUENCY_MOCK_EXAM.passingScore}%
            </span>
            <button
              type="button"
              onClick={() => setActiveExam(FLUENCY_MOCK_EXAM)}
              className="apple-btn-secondary px-4 py-2 text-[13px]"
            >
              Start Mock
            </button>
          </div>
        </div>
      </section>

      {/* 8 Unit Quizzes Grouped List */}
      <section className="space-y-3">
        <h2 className="px-1 text-[18px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Unit Quizzes
        </h2>
        <div className="apple-card grid divide-y divide-black/[0.06] overflow-hidden md:grid-cols-2 md:divide-y-0 dark:divide-white/[0.08]">
          {MODULE_EXAMS.map((exam, i) => {
            const best = bestForExam(exam.id);
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => setActiveExam(exam)}
                className={cn(
                  'flex items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04]',
                  i >= 2 && 'md:border-t md:border-black/[0.06] dark:md:border-white/[0.08]',
                  i % 2 === 1 && 'md:border-l md:border-black/[0.06] dark:md:border-white/[0.08]'
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#86868B]">
                      UNIT {String(exam.moduleNumber).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] text-[#86868B]">
                      · {exam.questions.length} questions
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {exam.title.replace(/^Module \d+ Mastery Exam:\s*/, '')}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {best && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-0.5 font-mono text-[12px] font-semibold tabular-nums',
                        best.passed
                          ? 'text-[#248A3D] dark:text-[#30D158]'
                          : 'text-[#FF9500]'
                      )}
                    >
                      {best.passed && <CheckCircle2 className="size-3.5" />}
                      {best.scorePercent}%
                    </span>
                  )}
                  <ChevronRight className="size-4 text-[#C7C7CC] dark:text-[#48484A]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Test History */}
      <section className="apple-card p-6">
        <div className="mb-3 flex items-center gap-2">
          <History className="size-4 text-[#86868B]" />
          <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Recent Results ({examResults.length})
          </h2>
        </div>

        {examResults.length === 0 ? (
          <div className="rounded-[14px] bg-ivory-50 p-6 text-center dark:bg-[#2C2C2E]">
            <ClipboardCheck className="mx-auto size-5 text-[#86868B]" />
            <p className="mt-2 text-[13px] text-[#6E6E73] dark:text-[#98989D]">
              No completed tests yet. Take the Placement Test above to see your strengths across 5 skill areas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {examResults.map((res) => (
              <div
                key={res.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {res.examTitle}
                  </div>
                  <div className="text-[12px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                    {new Date(res.timestamp).toLocaleString()} · {Math.round(res.durationSeconds / 60)}m ·{' '}
                    {res.strictMode ? 'Strict Mode' : 'Standard'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-mono text-[12px] font-semibold tabular-nums',
                      res.passed
                        ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                        : 'bg-[#FF9500]/15 text-[#B25000] dark:text-[#FF9F0A]'
                    )}
                  >
                    {res.scorePercent}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewingReport(res)}
                    className="apple-pill-get"
                  >
                    Report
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
