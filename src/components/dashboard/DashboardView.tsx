import React from 'react';
import {
  CheckCircle2,
  ChevronRight,
  FlaskConical,
  Gamepad2,
  Layers,
  MessageCircle,
  Mic,
  Play,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { getDueCards } from '../../engine/srs';
import { playRecordedAudio } from '../../engine/audio';
import { todayISO } from '../../engine/storage';

export const DashboardView: React.FC = () => {
  const { progress, srsCards, voiceRecordings, navigate } = useApp();

  const dueCards = getDueCards(srsCards);
  const fastTrackDoneToday = progress.dailyFastTrackCompletedDate === todayISO();

  const nextLesson =
    MODULES.flatMap((m) => m.lessons).find(
      (l) => !progress.completedLessonIds.includes(l.id)
    ) ?? MODULES[0].lessons[0];

  const level = Math.floor(progress.xp / 250) + 1;
  const xpIntoLevel = progress.xp % 250;
  const completedLessons = progress.completedLessonIds.length;
  const totalLessons = MODULES.reduce((acc, m) => acc + m.lessons.length, 0);

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const practiceApps = [
    {
      title: 'Word Match',
      subtitle: 'Pair Tagalog phrases with English quickly',
      action: 'Play',
      icon: Gamepad2,
      iconBg: 'bg-[#FF9500]',
      onClick: () => navigate('exams', 'match-mania'),
    },
    {
      title: 'Conversations',
      subtitle: 'Order food, ride a jeepney, meet family',
      action: 'Open',
      icon: MessageCircle,
      iconBg: 'bg-[#34C759]',
      onClick: () => navigate('roleplay'),
    },
    {
      title: 'Word Builder',
      subtitle: 'Explore affixes across 49 Tagalog roots',
      action: 'Open',
      icon: FlaskConical,
      iconBg: 'bg-[#5856D6]',
      onClick: () => navigate('affix-lab'),
    },
    {
      title: 'Flashcards',
      subtitle:
        dueCards.length > 0
          ? `${dueCards.length} card${dueCards.length === 1 ? '' : 's'} due for review`
          : 'All caught up · practice anytime',
      action: 'Review',
      icon: Layers,
      iconBg: 'bg-[#0071E3]',
      onClick: () => navigate('srs'),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      {/* Apple App Store Large Title Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[12px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
            {todayLabel}
          </div>
          <h1 className="mt-0.5 text-[30px] font-bold leading-tight text-balance text-[#1D1D1F] sm:text-[34px] dark:text-[#F5F5F7]">
            Today
          </h1>
        </div>
        <div className="text-right text-[12px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {completedLessons} of {totalLessons}
          </span>{' '}
          lessons completed
        </div>
      </div>

      {/* Featured Daily Session Card */}
      <section className="apple-card p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
              <span>Daily Session · 15 Min</span>
              {fastTrackDoneToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#34C759]/15 px-2 py-0.5 text-[11px] font-semibold normal-case text-[#248A3D] dark:text-[#30D158]">
                  <CheckCircle2 className="size-3" /> Completed
                </span>
              )}
            </div>

            <h2 className="text-[22px] font-semibold leading-snug text-balance text-[#1D1D1F] sm:text-[26px] dark:text-[#F5F5F7]">
              Continue learning Tagalog
            </h2>

            <p className="text-[14px] leading-relaxed text-pretty text-[#6E6E73] dark:text-[#98989D]">
              Up next: {Math.min(dueCards.length, 5)} review cards,{' '}
              <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                {nextLesson.title}
              </span>
              , and a 60-second sprint.
            </p>

            <div className="flex max-w-xs items-center gap-3 pt-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.12]">
                <div
                  className="h-full rounded-full bg-[#0071E3] transition-all dark:bg-[#0A84FF]"
                  style={{ width: `${Math.max(6, Math.round((xpIntoLevel / 250) * 100))}%` }}
                />
              </div>
              <span className="text-[12px] font-medium text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                Lv {level} · {xpIntoLevel}/250 XP
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('fast-track')}
              className="apple-btn-primary px-6 py-2.5 text-[14px]"
            >
              <Play className="size-3.5 fill-current" />
              Start Session
            </button>
            <button
              type="button"
              onClick={() => navigate('learn', nextLesson.id)}
              className="apple-btn-secondary px-5 py-2.5 text-[14px]"
            >
              Open Lesson
            </button>
          </div>
        </div>
      </section>

      {/* Voice Notes (Apple Voice Memos-style Feature Card) */}
      <section className="apple-card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#FF2D55] text-white shadow-sm">
              <Mic className="size-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {voiceRecordings.length > 0
                  ? `${voiceRecordings[0].speakerName}’s Voice Notes (${voiceRecordings.length})`
                  : 'Her Voice Notes'}
              </h2>
              <p className="mt-0.5 text-[13px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
                Record phrases with her pronunciation and tips, or tap the mic next to any sentence to replace the computer voice.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('voice-studio')}
            className="apple-pill-get shrink-0 px-4 py-1.5 text-[13px]"
          >
            {voiceRecordings.length > 0 ? 'Open' : 'Record'}
          </button>
        </div>

        {voiceRecordings.length > 0 && (
          <div className="mt-4 divide-y divide-black/[0.06] border-t border-black/[0.06] pt-2 dark:divide-white/[0.08] dark:border-white/[0.08]">
            {voiceRecordings.slice(0, 3).map((rec) => (
              <div key={rec.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {rec.tagalog}
                  </div>
                  <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                    {rec.english}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playRecordedAudio(rec.audioDataUrl, 1.0)}
                  aria-label={`Play ${rec.speakerName}'s voice for ${rec.tagalog}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-[#1D1D1F] transition-colors hover:bg-[#FF2D55] hover:text-white dark:bg-white/[0.09] dark:text-[#F5F5F7]"
                >
                  <Volume2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Practice Apps (Classic Apple App Store App-Row Grid) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[20px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Practice
          </h2>
          <button
            type="button"
            onClick={() => navigate('exams')}
            className="text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
          >
            All Games & Tests
          </button>
        </div>

        <div className="apple-card grid divide-y divide-black/[0.06] overflow-hidden sm:grid-cols-2 sm:divide-y-0 dark:divide-white/[0.08]">
          {practiceApps.map((app, idx) => {
            const Icon = app.icon;
            return (
              <button
                key={app.title}
                type="button"
                onClick={app.onClick}
                className={`flex items-center justify-between gap-3.5 p-4 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04] ${
                  idx >= 2 ? 'sm:border-t sm:border-black/[0.06] dark:sm:border-white/[0.08]' : ''
                } ${
                  idx % 2 === 1 ? 'sm:border-l sm:border-black/[0.06] dark:sm:border-white/[0.08]' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-[12px] text-white shadow-sm ${app.iconBg}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {app.title}
                    </div>
                    <div className="truncate text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                      {app.subtitle}
                    </div>
                  </div>
                </div>
                <span className="apple-pill-get shrink-0">{app.action}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curriculum Units (Clean Apple Grouped Inset List) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[20px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Course Units
          </h2>
          <button
            type="button"
            onClick={() => navigate('learn')}
            className="text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
          >
            See All
          </button>
        </div>

        <div className="apple-card grid divide-y divide-black/[0.06] overflow-hidden md:grid-cols-2 md:divide-y-0 dark:divide-white/[0.08]">
          {MODULES.map((mod, i) => {
            const doneCount = mod.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;
            const allDone = doneCount === mod.lessons.length;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => navigate('learn', mod.lessons[0].id)}
                className={`flex items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.04] ${
                  i >= 2 ? 'md:border-t md:border-black/[0.06] dark:md:border-white/[0.08]' : ''
                } ${
                  i % 2 === 1 ? 'md:border-l md:border-black/[0.06] dark:md:border-white/[0.08]' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="w-6 shrink-0 font-mono text-[12px] font-medium text-[#86868B] tabular-nums">
                    {String(mod.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {mod.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                      {doneCount} of {mod.lessons.length} lessons
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {allDone && <CheckCircle2 className="size-4 text-[#34C759]" />}
                  <ChevronRight className="size-4 text-[#C7C7CC] dark:text-[#48484A]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
