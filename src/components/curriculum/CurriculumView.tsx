import React from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { cn } from '../../utils/cn';

export const CurriculumView: React.FC = () => {
  const { progress, examResults, navigate } = useApp();

  const firstIncompleteModuleIdx = MODULES.findIndex((m) =>
    m.lessons.some((l) => !progress.completedLessonIds.includes(l.id))
  );
  const activeModIdx = firstIncompleteModuleIdx === -1 ? 0 : firstIncompleteModuleIdx;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      {/* Editorial Header Banner */}
      <section className="relative overflow-hidden rounded-[26px] bg-[#162733] p-6 shadow-[0_12px_32px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-black/10 sm:p-7 dark:ring-white/15">
        <img
          src="./art/hero-today.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(10,18,26,0.82)_0%,rgba(10,18,26,0.56)_55%,rgba(10,18,26,0.18)_100%)]"
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-[11px] font-semibold uppercase text-white/75">
              8 Units · 16 Interactive Lessons
            </div>
            <h1 className="mt-1 text-[28px] font-bold leading-tight text-balance text-white sm:text-[34px]">
              Tagalog Curriculum
            </h1>
            <p className="mt-1.5 max-w-xl text-[14px] text-pretty text-white/85">
              Every unit is unlocked with deep linguistic explanations, stress pairs, and active typing drills.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('exams', 'exam-placement')}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-[#1D1D1F] shadow-sm transition-transform hover:bg-white/90 active:scale-[0.98] sm:self-auto"
          >
            <ClipboardCheck className="size-4 text-[#0071E3]" />
            Take Placement Test
          </button>
        </div>
      </section>

      {/* Apple Books / Courses Style Unit Cards */}
      <div className="space-y-4">
        {MODULES.map((mod, idx) => {
          const doneCount = mod.lessons.filter((l) =>
            progress.completedLessonIds.includes(l.id)
          ).length;
          const examId = `exam-m${mod.number}`;
          const latestExam = examResults.find((r) => r.examId === examId);
          const isCurrent = idx === activeModIdx;

          return (
            <section key={mod.id} className="apple-card overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 px-6 pt-5 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase text-[#86868B]">
                      Unit {String(mod.number).padStart(2, '0')}
                    </span>
                    <span className="text-[#D1D1D6] dark:text-[#48484A]">·</span>
                    <span className="text-[12px] font-medium text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                      {doneCount} of {mod.lessons.length} completed
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]">
                        Up Next
                      </span>
                    )}
                  </div>
                  <h2 className="text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {mod.title}
                  </h2>
                  <p className="max-w-2xl text-[13px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
                    {mod.tagline}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('exams', examId)}
                  className="apple-pill-get shrink-0"
                >
                  {latestExam ? `Quiz · ${latestExam.scorePercent}%` : `Unit ${mod.number} Quiz`}
                </button>
              </div>

              {/* Clean Apple Grouped Inset Lesson Rows */}
              <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.08] dark:border-white/[0.08]">
                {mod.lessons.map((lesson, li) => {
                  const isDone = progress.completedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => navigate('learn', lesson.id)}
                      className="group flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04]"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div
                          className={cn(
                            'flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold',
                            isDone
                              ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                              : 'bg-black/[0.05] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#98989D]'
                          )}
                        >
                          {isDone ? <CheckCircle2 className="size-4" /> : `${mod.number}.${li + 1}`}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] dark:text-[#F5F5F7] dark:group-hover:text-[#409CFF]">
                            {lesson.title}
                          </div>
                          <div className="mt-0.5 truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                            {lesson.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 text-[12px] text-[#86868B] tabular-nums">
                        <span className="hidden items-center gap-1 sm:inline-flex">
                          <Clock className="size-3" /> {lesson.estimatedMinutes}m · {lesson.drills.length} drills
                        </span>
                        <ChevronRight className="size-4 text-[#C7C7CC] dark:text-[#48484A]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
