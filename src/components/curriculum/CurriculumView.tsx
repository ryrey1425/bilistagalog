import React from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { TarsiMascot } from '../shared/TarsiMascot';
import { cn } from '../../utils/cn';

const ISLAND_THEMES = [
  { name: 'Island 1 · Manila Bay', emoji: '🌅', ring: 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/25', pill: 'bg-amber-500 border-amber-700' },
  { name: 'Island 2 · Makati Cafe', emoji: '☕', ring: 'border-orange-300 bg-orange-50/60 dark:border-orange-800 dark:bg-orange-950/25', pill: 'bg-orange-500 border-orange-700' },
  { name: 'Island 3 · Baguio Pines', emoji: '🌲', ring: 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/25', pill: 'bg-emerald-500 border-emerald-700' },
  { name: 'Island 4 · Cebu Coast', emoji: '🏝️', ring: 'border-teal-300 bg-teal-50/60 dark:border-teal-800 dark:bg-teal-950/25', pill: 'bg-teal-500 border-teal-700' },
  { name: 'Island 5 · Palawan Lagoon', emoji: '🛶', ring: 'border-sky-300 bg-sky-50/60 dark:border-sky-800 dark:bg-sky-950/25', pill: 'bg-sky-500 border-sky-700' },
  { name: 'Island 6 · Intramuros', emoji: '🏛️', ring: 'border-yellow-300 bg-yellow-50/60 dark:border-yellow-800 dark:bg-yellow-950/25', pill: 'bg-yellow-500 border-yellow-700' },
  { name: 'Island 7 · Banaue Terraces', emoji: '⛰️', ring: 'border-lime-300 bg-lime-50/60 dark:border-lime-800 dark:bg-lime-950/25', pill: 'bg-lime-600 border-lime-800' },
  { name: 'Island 8 · Siargao Sunset', emoji: '🏄', ring: 'border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/25', pill: 'bg-rose-500 border-rose-700' },
];

export const CurriculumView: React.FC = () => {
  const { progress, examResults, navigate } = useApp();

  const firstIncompleteModuleIdx = MODULES.findIndex((m) =>
    m.lessons.some((l) => !progress.completedLessonIds.includes(l.id))
  );
  const activeModIdx = firstIncompleteModuleIdx === -1 ? 0 : firstIncompleteModuleIdx;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-teal-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-teal-900/60 dark:bg-midnight-900">
        <div className="flex items-center gap-4">
          <TarsiMascot mood="happy" size="md" />
          <div>
            <h1 className="font-display text-2xl font-bold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
              🏝️ Tagalog Island Adventure Path
            </h1>
            <p className="mt-0.5 text-sm font-medium text-pretty text-slate-600 dark:text-slate-300">
              Every island is unlocked! Hop step-by-step from survival greetings to natural street Tagalog, complete with deep &ldquo;why it works&rdquo; notes &amp; interactive typing play.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('exams', 'exam-placement')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border-2 border-b-4 border-teal-300 bg-teal-50 px-4 py-2.5 text-xs font-extrabold text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
        >
          <ClipboardCheck className="size-4" />
          Check My Level
        </button>
      </div>

      {/* Winding Stepping-Stone Island Cards */}
      <div className="relative space-y-5">
        {MODULES.map((mod, idx) => {
          const theme = ISLAND_THEMES[idx] ?? ISLAND_THEMES[0];
          const doneCount = mod.lessons.filter((l) =>
            progress.completedLessonIds.includes(l.id)
          ).length;
          const examId = `exam-m${mod.number}`;
          const latestExam = examResults.find((r) => r.examId === examId);
          const isCurrent = idx === activeModIdx;

          return (
            <section
              key={mod.id}
              className={cn(
                'relative rounded-3xl border-2 p-6 shadow-sm transition-all',
                theme.ring
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border-b-2 px-3 py-0.5 text-xs font-extrabold text-white shadow-sm',
                        theme.pill
                      )}
                    >
                      {theme.emoji} {theme.name}
                    </span>
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold text-slate-700 tabular-nums dark:bg-midnight-900 dark:text-slate-300">
                      {doneCount}/{mod.lessons.length} completed
                    </span>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                        <Sparkles className="size-3" /> You are here!
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                    {mod.title}
                  </h2>
                  <p className="max-w-2xl text-sm font-medium text-pretty text-slate-700 dark:text-slate-300">
                    {mod.tagline}
                  </p>
                </div>

                {isCurrent && <TarsiMascot mood="cheering" size="sm" />}
              </div>

              {/* Stepping Stone Lesson Nodes */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {mod.lessons.map((lesson, li) => {
                  const isDone = progress.completedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => navigate('learn', lesson.id)}
                      className="group flex items-center gap-3.5 rounded-2xl border-2 border-b-4 border-white/80 bg-white p-4 text-left shadow-sm transition-transform hover:-translate-y-0.5 hover:border-teal-400 active:translate-y-0 dark:border-slate-800 dark:bg-midnight-900 dark:hover:border-teal-500"
                    >
                      <div
                        className={cn(
                          'flex size-12 shrink-0 items-center justify-center rounded-2xl border-b-4 font-display text-lg font-bold text-white shadow-sm',
                          isDone
                            ? 'border-emerald-700 bg-emerald-500'
                            : theme.pill
                        )}
                      >
                        {isDone ? <CheckCircle2 className="size-6" /> : `${mod.number}.${li + 1}`}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-base font-bold text-slate-900 group-hover:text-teal-700 dark:text-slate-50 dark:group-hover:text-teal-300">
                          {lesson.title}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                          {lesson.subtitle}
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] font-bold text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" /> {lesson.estimatedMinutes}m
                          </span>
                          <span>· {lesson.drills.length} interactive games</span>
                        </div>
                      </div>
                      <Play className="size-5 shrink-0 text-teal-600 transition-transform group-hover:scale-110 dark:text-teal-400" />
                    </button>
                  );
                })}
              </div>

              {/* Footer strip: takeaways + Boss Quiz */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-3.5 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Lightbulb className="size-4 shrink-0 text-amber-500" />
                  <span className="line-clamp-1">{mod.keyTakeaways[0]}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('exams', examId)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-amber-300 bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-800 shadow-sm hover:border-teal-500 hover:text-teal-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100"
                >
                  <ClipboardCheck className="size-3.5 text-amber-600" />
                  {latestExam
                    ? `Island Quiz Best: ${latestExam.scorePercent}%`
                    : `Take Island ${mod.number} Quiz`}
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
