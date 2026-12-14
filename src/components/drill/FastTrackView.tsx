import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Layers,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_LESSONS } from '../../data/modules';
import { getDueCards } from '../../engine/srs';
import { DrillSessionView } from './DrillSessionView';
import { SpeedBlitzView } from '../exams/SpeedBlitzView';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import type { DrillItem } from '../../types';
import { cn } from '../../utils/cn';

type Stage = 'srs' | 'lesson' | 'speed' | 'complete';

export const FastTrackView: React.FC = () => {
  const {
    srsCards,
    progress,
    markLessonCompleted,
    markFastTrackDoneToday,
    navigate,
  } = useApp();

  const [stage, setStage] = useState<Stage>('srs');
  const [lessonMode, setLessonMode] = useState<'brief' | 'drills'>('brief');

  const srsDrills: DrillItem[] = useMemo(() => {
    const due = getDueCards(srsCards);
    const pool = (due.length > 0 ? due : srsCards).slice(0, 5);
    return pool.map((card) => ({
      id: `ft-srs-${card.id}`,
      type: 'en_to_tl',
      prompt: card.frontEN,
      targetTL: card.backTL,
      targetTLStressed: card.backTLStressed,
      acceptedAnswers: card.acceptedAnswers,
      englishTranslation: card.frontEN,
      hint: `Root: ${card.root}`,
      root: card.root,
      grammarNote: card.grammarNote,
      skillAxis: card.skillAxis,
    }));
  }, [srsCards]);

  const targetLesson = useMemo(() => {
    return (
      ALL_LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ??
      ALL_LESSONS[0]
    );
  }, [progress.completedLessonIds]);

  const steps: { id: Stage; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'srs', label: '1. Due SRS Reviews', icon: Layers },
    { id: 'lesson', label: '2. Micro-Lesson', icon: BookOpen },
    { id: 'speed', label: '3. Quick Speed Drill', icon: Zap },
  ];

  const stageOrder: Stage[] = ['srs', 'lesson', 'speed', 'complete'];
  const currentIdx = stageOrder.indexOf(stage);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Header + 3-Stage Apple Stepper */}
      <div className="apple-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
              Daily 15-Minute Session
            </div>
            <h1 className="mt-0.5 text-[24px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Warmup, Lesson &amp; Sprint
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
          >
            Done
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.08]">
          {steps.map((st, idx) => {
            const Icon = st.icon;
            const done = currentIdx > idx;
            const active = currentIdx === idx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStage(st.id)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all',
                  done
                    ? 'text-[#248A3D] dark:text-[#30D158]'
                    : active
                      ? 'bg-white text-[#1D1D1F] shadow-sm dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                      : 'text-[#6E6E73] dark:text-[#98989D]'
                )}
              >
                {done ? <CheckCircle2 className="size-3.5" /> : <Icon className="size-3.5" />}
                <span className="truncate">{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage 1: Due SRS Typing Warmup */}
      {stage === 'srs' && (
        <DrillSessionView
          title="Stage 1 of 3 · Due SRS Active Recall Warmup"
          drills={srsDrills}
          secondaryAction={{
            label: 'Continue to Stage 2: Micro-Lesson',
            onClick: () => {
              setStage('lesson');
              setLessonMode('brief');
            },
          }}
        />
      )}

      {/* Stage 2: Curated Micro-Lesson */}
      {stage === 'lesson' && lessonMode === 'brief' && (
        <div className="space-y-4 rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
          <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
            Stage 2 of 3 · Micro-Lesson Focus
          </div>
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
            {targetLesson.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{targetLesson.subtitle}</p>

          <div className="space-y-3 rounded-xl bg-ivory-50 p-4 dark:bg-midnight-950">
            {targetLesson.conceptBlocks.map((cb, idx) => (
              <div key={idx}>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {cb.heading}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
                  {cb.body}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {targetLesson.examples.slice(0, 4).map((ex, i) => (
              <div
                key={i}
                className="rounded-xl border border-ivory-200 p-3 dark:border-slate-800"
              >
                <div className="text-sm font-bold">
                  <InteractiveTagalogText plain={ex.tl} stressed={ex.tlStressed} />
                </div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{ex.en}</div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setLessonMode('drills')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Type 5 Focused Lesson Drills
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {stage === 'lesson' && lessonMode === 'drills' && (
        <DrillSessionView
          title={`Stage 2 of 3 · ${targetLesson.title}`}
          drills={targetLesson.drills.slice(0, 5)}
          sourceModuleId={targetLesson.moduleId}
          onComplete={() => markLessonCompleted(targetLesson.id)}
          secondaryAction={{
            label: 'Continue to Stage 3: 60-Second Speed Drill',
            onClick: () => setStage('speed'),
          }}
        />
      )}

      {/* Stage 3: Quick Speed Drill */}
      {stage === 'speed' && (
        <SpeedBlitzView
          mode="blitz"
          embedded
          onFinishEmbedded={() => {
            markFastTrackDoneToday();
            setStage('complete');
          }}
        />
      )}

      {/* Completion Trophy */}
      {stage === 'complete' && (
        <div className="rounded-2xl border border-emerald-300 bg-white p-8 text-center shadow-sm dark:border-emerald-800 dark:bg-midnight-900">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Trophy className="size-8" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
            Napakagaling! Today&apos;s Fast-Track Complete!
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            You chained SRS active recall, a micro-lesson, and a live speed sprint — earning a{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">+100 XP</strong> daily bonus!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Sparkles className="size-4" />
              Back to Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('roleplay')}
              className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200"
            >
              Try a Roleplay Chat →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
