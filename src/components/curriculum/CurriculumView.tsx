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
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-[12px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
            8 Units · 16 Lessons
          </div>
          <h1 className="mt-0.5 text-[28px] font-bold leading-tight text-balance text-[#1D1D1F] sm:text-[32px] dark:text-[#F5F5F7]">
            Lessons
          </h1>
          <p className="mt-1 text-[14px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
            All 8 units are unlocked. Go in order or jump straight to what you need today.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('exams', 'exam-placement')}
          className="apple-btn-secondary shrink-0 self-start sm:self-auto"
        >
          <ClipboardCheck className="size-4 text-[#0071E3] dark:text-[#409CFF]" />
          Placement Test
        </button>
      </div>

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
