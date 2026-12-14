import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Dumbbell,
  MessageCircle,
  Mic,
  Play,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { cn } from '../../utils/cn';

interface PathStep {
  stepNumber: number;
  id: string;
  stageIndex: number; // 0..3
  kind: 'lesson' | 'quiz' | 'capstone';
  title: string;
  subtitle: string;
  minutes: number;
  done: boolean;
  onStart: () => void;
}

interface StageMeta {
  index: number;
  levelCode: string;
  title: string;
  goal: string;
  milestoneLabel: string;
  milestoneAction: () => void;
}

export const DashboardView: React.FC = () => {
  const { progress, examResults, voiceRecordings, navigate } = useApp();

  const passedExamIds = useMemo(
    () => new Set(examResults.filter((r) => r.passed).map((r) => r.examId)),
    [examResults]
  );

  // Build the exact linear 25-step path from Zero (A0) to Fluent (B1+)
  const allSteps: PathStep[] = useMemo(() => {
    const steps: PathStep[] = [];
    let num = 1;

    MODULES.forEach((mod) => {
      const stageIndex = Math.min(3, Math.floor((mod.number - 1) / 2));

      mod.lessons.forEach((lesson) => {
        steps.push({
          stepNumber: num++,
          id: lesson.id,
          stageIndex,
          kind: 'lesson',
          title: lesson.title,
          subtitle: lesson.subtitle,
          minutes: lesson.estimatedMinutes,
          done: progress.completedLessonIds.includes(lesson.id),
          onStart: () => navigate('learn', lesson.id),
        });
      });

      const examId = `exam-m${mod.number}`;
      const best = examResults
        .filter((r) => r.examId === examId)
        .sort((a, b) => b.scorePercent - a.scorePercent)[0];

      steps.push({
        stepNumber: num++,
        id: examId,
        stageIndex,
        kind: 'quiz',
        title: `Unit ${mod.number} Quiz`,
        subtitle: best
          ? `Best score: ${best.scorePercent}% · Review or retake anytime`
          : `Short check-in on Unit ${mod.number} before moving on`,
        minutes: 5,
        done: passedExamIds.has(examId),
        onStart: () => navigate('exams', examId),
      });
    });

    // Final Step 25: Conversational Fluency Mock Exam
    const fluencyBest = examResults
      .filter((r) => r.examId === 'exam-fluency')
      .sort((a, b) => b.scorePercent - a.scorePercent)[0];

    steps.push({
      stepNumber: num++,
      id: 'exam-fluency',
      stageIndex: 3,
      kind: 'capstone',
      title: 'Final Fluency Check',
      subtitle: fluencyBest
        ? `Best score: ${fluencyBest.scorePercent}% · Full Tagalog benchmark`
        : 'Put everything together — speaking, grammar, verbs, and everyday Filipino',
      minutes: 15,
      done: passedExamIds.has('exam-fluency'),
      onStart: () => navigate('exams', 'exam-fluency'),
    });

    return steps;
  }, [progress.completedLessonIds, examResults, passedExamIds, navigate]);

  const completedStepsCount = allSteps.filter((s) => s.done).length;
  const overallPercent = Math.round((completedStepsCount / allSteps.length) * 100);

  // First uncompleted step is ALWAYS the clear "Start Here / Up Next" step
  const currentStep = allSteps.find((s) => !s.done) ?? allSteps[allSteps.length - 1];
  const activeStageIndex = currentStep.stageIndex;

  // Keep only the user's current stage expanded by default so beginners never feel overwhelmed
  const [expandedStages, setExpandedStages] = useState<Record<number, boolean>>(() => ({
    0: activeStageIndex === 0,
    1: activeStageIndex === 1,
    2: activeStageIndex === 2,
    3: activeStageIndex === 3,
  }));

  const stages: StageMeta[] = [
    {
      index: 0,
      levelCode: 'Stage 1 · A0',
      title: 'Complete Beginner',
      goal: 'Pronunciation, polite phrases (po/opo), core markers, and pronouns',
      milestoneLabel: 'Warm up with Word Match',
      milestoneAction: () => navigate('exams', 'match-mania'),
    },
    {
      index: 1,
      levelCode: 'Stage 2 · A1',
      title: 'Building Real Sentences',
      goal: 'Core Tagalog verbs, past/present/future, and speaking like a native',
      milestoneLabel: 'Practice in Conversations',
      milestoneAction: () => navigate('roleplay'),
    },
    {
      index: 2,
      levelCode: 'Stage 3 · A2',
      title: 'Everyday Life',
      goal: 'Natural filler words, ordering food, numbers, time, jeepneys & directions',
      milestoneLabel: 'Practice Ordering & Jeepney Chats',
      milestoneAction: () => navigate('roleplay'),
    },
    {
      index: 3,
      levelCode: 'Stage 4 · B1+',
      title: 'Fluent & Natural Filipino',
      goal: 'Complex sentences, street contractions, idioms (kilig, gigil, bahala na) & Fluency Exam',
      milestoneLabel: 'Explore the 49-Root Word Builder',
      milestoneAction: () => navigate('affix-lab'),
    },
  ];

  const currentStageMeta = stages[activeStageIndex] ?? stages[0];

  const toggleStage = (idx: number) => {
    setExpandedStages((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="mx-auto max-w-[880px] space-y-6">
      {/* 1. SINGLE CLEAR "START HERE / NEXT STEP" HERO */}
      <section className="spatial-enter relative overflow-hidden rounded-[28px] bg-[#101D28] shadow-[0_24px_60px_rgba(0,0,0,0.38)] ring-1 ring-inset ring-white/15">
        <img
          src="./art/hero-today.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(7,12,18,0.88)_0%,rgba(7,12,18,0.64)_56%,rgba(7,12,18,0.22)_100%)]"
        />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[11px] font-semibold uppercase text-white backdrop-blur-xl">
              {currentStageMeta.levelCode} · {currentStageMeta.title}
            </span>
            <span className="font-mono text-[12px] font-medium text-white/75 tabular-nums">
              Step {currentStep.stepNumber} of {allSteps.length}
            </span>
          </div>

          <h1 className="mt-4 max-w-xl text-[28px] font-bold leading-[1.12] text-balance text-white sm:text-[34px]">
            {completedStepsCount === 0
              ? `Start here: ${currentStep.title}`
              : `Next up: ${currentStep.title}`}
          </h1>

          <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-pretty text-white/80">
            {currentStep.subtitle} · about {currentStep.minutes} min.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={currentStep.onStart}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-[14px] font-semibold text-[#1D1D1F] shadow-[0_8px_24px_rgba(255,255,255,0.22)] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:w-auto"
            >
              <Play className="size-4 fill-current" />
              {completedStepsCount === 0
                ? 'Start Step 1'
                : `Continue · Step ${currentStep.stepNumber}`}
              <ArrowRight className="size-4" />
            </button>

            {!progress.placementLevel && (
              <button
                type="button"
                onClick={() => navigate('exams', 'exam-placement')}
                className="min-h-[44px] w-full rounded-full border border-white/20 bg-black/30 px-4 py-2.5 text-center text-[13px] font-medium text-white/90 backdrop-blur-xl transition-colors hover:bg-white/15 sm:w-auto"
              >
                Not a beginner? Check my level
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. SIMPLE 4-STAGE ROADMAP BAR: ZERO → FLUENT */}
      <section className="spatial-enter apple-card p-5" style={{ animationDelay: '60ms' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">
              Your path from Zero to Fluent
            </h2>
            <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
              Follow the 4 stages in order — everything stays unlocked if you want to peek ahead.
            </p>
          </div>
          <span className="font-mono text-[13px] font-semibold text-[#0071E3] tabular-nums dark:text-[#66B2FF]">
            {overallPercent}% complete
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {stages.map((st) => {
            const stageSteps = allSteps.filter((s) => s.stageIndex === st.index);
            const stageDone = stageSteps.filter((s) => s.done).length;
            const stagePct = Math.round((stageDone / Math.max(1, stageSteps.length)) * 100);
            const isCurrent = st.index === activeStageIndex;
            const isComplete = stageDone === stageSteps.length;

            return (
              <button
                key={st.index}
                type="button"
                onClick={() => {
                  setExpandedStages((prev) => ({ ...prev, [st.index]: true }));
                  document
                    .getElementById(`stage-${st.index}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={cn(
                  'rounded-[16px] border p-3 text-left transition-all',
                  isCurrent
                    ? 'border-[#0071E3]/50 bg-[#0071E3]/[0.08] dark:border-[#0A84FF]/50 dark:bg-[#0A84FF]/15'
                    : 'border-black/[0.06] bg-black/[0.025] hover:bg-black/[0.05] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.07]'
                )}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                  <span
                    className={
                      isComplete
                        ? 'text-[#248A3D] dark:text-[#30D158]'
                        : isCurrent
                          ? 'text-[#0071E3] dark:text-[#66B2FF]'
                          : 'text-[#86868B]'
                    }
                  >
                    {st.levelCode}
                  </span>
                  <span className="font-mono text-[10px] text-[#86868B] tabular-nums">
                    {stageDone}/{stageSteps.length}
                  </span>
                </div>
                <div className="mt-1 truncate text-[13px] font-semibold text-[#1D1D1F] dark:text-white">
                  {st.title}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.12]">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      isComplete ? 'bg-[#30D158]' : 'bg-[#0A84FF]'
                    )}
                    style={{ width: `${stagePct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. GUIDED STEP-BY-STEP VERTICAL PATH (COLLAPSIBLE BY STAGE) */}
      <div className="space-y-3.5">
        {stages.map((st) => {
          const stageSteps = allSteps.filter((s) => s.stageIndex === st.index);
          const stageDone = stageSteps.filter((s) => s.done).length;
          const isOpen = Boolean(expandedStages[st.index]);
          const isCurrentStage = st.index === activeStageIndex;
          const isAllDone = stageDone === stageSteps.length;

          return (
            <section
              key={st.index}
              id={`stage-${st.index}`}
              className="apple-card overflow-hidden scroll-mt-20"
            >
              {/* Stage Header Toggle */}
              <button
                type="button"
                onClick={() => toggleStage(st.index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-black/[0.02] sm:px-6 dark:hover:bg-white/[0.03]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase text-[#86868B]">
                      {st.levelCode}
                    </span>
                    {isCurrentStage && (
                      <span className="rounded-full bg-[#0071E3]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#0071E3] dark:bg-[#0A84FF]/25 dark:text-[#66B2FF]">
                        You are here
                      </span>
                    )}
                    {isAllDone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#30D158]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#248A3D] dark:text-[#30D158]">
                        <CheckCircle2 className="size-3" /> Complete
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-[17px] font-semibold text-[#1D1D1F] dark:text-white">
                    {st.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                    {st.goal}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-[12px] font-medium text-[#86868B] tabular-nums">
                    {stageDone}/{stageSteps.length}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="size-4 text-[#86868B]" />
                  ) : (
                    <ChevronRight className="size-4 text-[#86868B]" />
                  )}
                </div>
              </button>

              {/* Ordered Steps Inside This Stage */}
              {isOpen && (
                <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {stageSteps.map((step) => {
                    const isNext = step.id === currentStep.id;
                    const Icon =
                      step.kind === 'lesson'
                        ? BookOpen
                        : step.kind === 'capstone'
                          ? Award
                          : ClipboardCheck;

                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={step.onStart}
                        className={cn(
                          'flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors sm:px-6',
                          isNext
                            ? 'bg-[#0071E3]/[0.06] hover:bg-[#0071E3]/[0.1] dark:bg-[#0A84FF]/[0.12] dark:hover:bg-[#0A84FF]/[0.18]'
                            : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.04]'
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div
                            className={cn(
                              'flex size-9 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-bold',
                              step.done
                                ? 'bg-[#30D158]/20 text-[#248A3D] dark:text-[#30D158]'
                                : isNext
                                  ? 'bg-[#0071E3] text-white shadow-[0_4px_14px_rgba(0,113,227,0.45)] dark:bg-[#0A84FF]'
                                  : 'bg-black/[0.06] text-[#6E6E73] dark:bg-white/[0.09] dark:text-[#98989D]'
                            )}
                          >
                            {step.done ? (
                              <CheckCircle2 className="size-4" />
                            ) : (
                              step.stepNumber
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#86868B]">
                                <Icon className="size-3" />
                                {step.kind === 'lesson'
                                  ? 'Lesson'
                                  : step.kind === 'capstone'
                                    ? 'Final Exam'
                                    : 'Quiz'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#86868B] tabular-nums">
                                · <Clock className="size-3" /> {step.minutes}m
                              </span>
                            </div>
                            <div className="mt-0.5 text-[15px] font-semibold text-[#1D1D1F] dark:text-white">
                              {step.title}
                            </div>
                            <div className="mt-0.5 truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                              {step.subtitle}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isNext ? (
                            <span className="apple-btn-primary px-4 py-1.5 text-[12px]">
                              Start
                            </span>
                          ) : step.done ? (
                            <span className="text-[12px] font-medium text-[#248A3D] dark:text-[#30D158]">
                              Review
                            </span>
                          ) : (
                            <ChevronRight className="size-4 text-[#86868B]" />
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {/* Quiet Optional Stage Practice Milestone */}
                  <div className="flex items-center justify-between gap-3 bg-black/[0.02] px-5 py-3 sm:px-6 dark:bg-white/[0.02]">
                    <span className="inline-flex items-center gap-2 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                      <MessageCircle className="size-3.5 text-[#0A84FF]" />
                      Extra practice for this stage:
                    </span>
                    <button
                      type="button"
                      onClick={st.milestoneAction}
                      className="text-[12px] font-semibold text-[#0071E3] hover:underline dark:text-[#66B2FF]"
                    >
                      {st.milestoneLabel} →
                    </button>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* 4. QUIET HELPER SHORTCUTS AT THE BOTTOM (NEVER CLUTTERING STEP 1) */}
      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => navigate('speak')}
          className="apple-card apple-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#0071E3] text-white dark:bg-[#0A84FF]">
              <Mic className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-white">
                Speak &amp; Correct
              </div>
              <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Speak answers with your mic
              </div>
            </div>
          </div>
          <ChevronRight className="size-4 shrink-0 text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('voice-studio')}
          className="apple-card apple-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#FF2D55] text-white">
              <Mic className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-white">
                Her Voice Notes
              </div>
              <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                {voiceRecordings.length > 0
                  ? `${voiceRecordings.length} recorded phrase${voiceRecordings.length === 1 ? '' : 's'}`
                  : 'Record her voice'}
              </div>
            </div>
          </div>
          <ChevronRight className="size-4 shrink-0 text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('fast-track')}
          className="apple-card apple-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#30D158] text-white">
              <Dumbbell className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-white">
                15-Min Daily Mix
              </div>
              <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Cards + lesson + sprint
              </div>
            </div>
          </div>
          <ChevronRight className="size-4 shrink-0 text-[#86868B]" />
        </button>
      </div>
    </div>
  );
};
