import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  Gamepad2,
  Heart,
  Layers,
  MessageCircleHeart,
  Mic,
  Play,
  Volume2,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { getDueCards } from '../../engine/srs';
import { playRecordedAudio } from '../../engine/audio';
import { TarsiMascot } from '../shared/TarsiMascot';
import { todayISO } from '../../engine/storage';
import { cn } from '../../utils/cn';

const ISLANDS = [
  { name: 'Manila Bay', tag: 'Unit 1', bg: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800' },
  { name: 'Makati', tag: 'Unit 2', bg: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800' },
  { name: 'Baguio', tag: 'Unit 3', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800' },
  { name: 'Cebu', tag: 'Unit 4', bg: 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800' },
  { name: 'Palawan', tag: 'Unit 5', bg: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800' },
  { name: 'Intramuros', tag: 'Unit 6', bg: 'bg-yellow-100 text-yellow-900 border-yellow-300 dark:bg-yellow-950/60 dark:text-yellow-200 dark:border-yellow-800' },
  { name: 'Banaue', tag: 'Unit 7', bg: 'bg-lime-100 text-lime-900 border-lime-300 dark:bg-lime-950/60 dark:text-lime-200 dark:border-lime-800' },
  { name: 'Siargao', tag: 'Unit 8', bg: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800' },
];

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

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      {/* Main Welcome Card */}
      <section className="rounded-3xl border-2 border-amber-300/80 bg-white p-6 shadow-sm dark:border-amber-900/50 dark:bg-midnight-900">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <TarsiMascot mood={fastTrackDoneToday ? 'proud' : 'happy'} size="lg" />
            <div className="space-y-1.5">
              {fastTrackDoneToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                  <CheckCircle2 className="size-3.5" /> Done for today
                </span>
              )}
              <h1 className="font-display text-2xl font-bold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                Kumusta! Up for a quick Tagalog session?
              </h1>
              <p className="max-w-xl text-sm text-pretty text-slate-600 dark:text-slate-300">
                Up next: {Math.min(dueCards.length, 5)} review cards,{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{nextLesson.title}</span>,
                and a quick 60-second round.
              </p>

              <div className="flex max-w-sm items-center gap-2.5 pt-1">
                <span className="rounded-lg bg-teal-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                  Lv {level}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ivory-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all"
                    style={{ width: `${Math.max(8, Math.round((xpIntoLevel / 250) * 100))}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {xpIntoLevel}/250 XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col">
            <button
              type="button"
              onClick={() => navigate('fast-track')}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-b-4 border-teal-800 bg-teal-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-transform hover:bg-teal-700 active:translate-y-0.5"
            >
              <Zap className="size-4 fill-current" />
              Start 15-Min Practice
              <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('exams', 'match-mania')}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-b-4 border-amber-400 bg-amber-100 px-5 py-2.5 text-xs font-bold text-amber-950 transition-transform hover:bg-amber-200 active:translate-y-0.5 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200"
            >
              <Gamepad2 className="size-4" />
              Play Word Match
            </button>
          </div>
        </div>
      </section>

      {/* Girlfriend Voice Corner */}
      <section className="rounded-3xl border-2 border-rose-200 bg-rose-50/70 p-6 shadow-sm dark:border-rose-900/60 dark:bg-rose-950/25">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border-b-4 border-rose-600 bg-rose-500 text-white shadow-sm">
              <Mic className="size-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-300">
                <Heart className="size-3.5 fill-current" /> Her Voice Notes
              </div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                {voiceRecordings.length > 0
                  ? `${voiceRecordings[0].speakerName} recorded ${voiceRecordings.length} phrase${voiceRecordings.length === 1 ? '' : 's'} for you`
                  : 'Have your girlfriend teach you in her own voice'}
              </h2>
              <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
                Record phrases with her notes here, or tap the mic next to any lesson line so you hear her voice instead of the computer voice.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('voice-studio')}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-b-4 border-rose-700 bg-rose-500 px-5 py-3 text-xs font-bold text-white shadow-sm transition-transform hover:bg-rose-600 active:translate-y-0.5"
          >
            <Mic className="size-4" />
            {voiceRecordings.length > 0 ? 'Open Voice Notes' : 'Record a Phrase'}
          </button>
        </div>

        {voiceRecordings.length > 0 && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {voiceRecordings.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-2 rounded-2xl border-2 border-rose-200/80 bg-white px-3.5 py-2.5 shadow-sm dark:border-rose-900/50 dark:bg-midnight-900"
              >
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    {rec.tagalog}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {rec.english}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playRecordedAudio(rec.audioDataUrl, 1.0)}
                  aria-label={`Play ${rec.speakerName}'s voice for ${rec.tagalog}`}
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-500 hover:text-white dark:bg-rose-950 dark:text-rose-300"
                >
                  <Volume2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Practice Modes */}
      <section>
        <h2 className="mb-3 font-display text-xl font-bold text-slate-900 dark:text-slate-50">
          Jump into practice
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => navigate('exams', 'match-mania')}
            className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-amber-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-amber-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                <Gamepad2 className="size-5" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Word Match
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Pair Tagalog phrases with English fast. Works with her voice clips too.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400">
              Play <ArrowRight className="size-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('roleplay')}
            className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-sky-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-sky-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                <MessageCircleHeart className="size-5" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Roleplay Chats
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Practice ordering food, riding a jeepney, haggling, and meeting her family.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-400">
              6 scenes <ArrowRight className="size-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('affix-lab')}
            className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-emerald-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-emerald-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <FlaskConical className="size-5" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Word Builder
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Swap affixes onto 49 roots to see how Tagalog verbs change meaning.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Explore <ArrowRight className="size-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('srs')}
            className="flex flex-col justify-between rounded-3xl border-2 border-b-4 border-violet-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-violet-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                <Layers className="size-5" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Flashcards
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {dueCards.length > 0
                  ? `${dueCards.length} card${dueCards.length === 1 ? '' : 's'} due for review.`
                  : 'All caught up for now. Review anytime.'}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-violet-700 dark:text-violet-400">
              Open deck <ArrowRight className="size-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* 8 Units Roadmap */}
      <section className="rounded-3xl border-2 border-amber-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="size-5 text-teal-600 dark:text-teal-400" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              8-Unit Tagalog Path
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('learn')}
            className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300"
          >
            See all lessons →
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((mod, i) => {
            const island = ISLANDS[i] ?? ISLANDS[0];
            const doneCount = mod.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;
            const allDone = doneCount === mod.lessons.length;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => navigate('learn', mod.lessons[0].id)}
                className="flex flex-col justify-between rounded-2xl border-2 border-amber-200/60 bg-ivory-50/70 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:bg-white dark:border-slate-800 dark:bg-midnight-950/60 dark:hover:border-teal-600"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', island.bg)}>
                      {island.tag} · {island.name}
                    </span>
                    {allDone ? (
                      <CheckCircle2 className="size-5 text-emerald-500" />
                    ) : (
                      <Play className="size-4 text-teal-600 dark:text-teal-400" />
                    )}
                  </div>
                  <h3 className="mt-2.5 font-display text-sm font-bold text-slate-900 line-clamp-2 dark:text-slate-100">
                    {mod.title}
                  </h3>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                  <span>
                    {doneCount}/{mod.lessons.length} done
                  </span>
                  <span className="text-teal-700 dark:text-teal-400">Open →</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
