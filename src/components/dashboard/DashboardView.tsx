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
  Sparkles,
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
  { name: 'Manila Bay', emoji: '🌅', bg: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800' },
  { name: 'Makati Cafe', emoji: '☕', bg: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800' },
  { name: 'Baguio Pines', emoji: '🌲', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800' },
  { name: 'Cebu Coast', emoji: '🏝️', bg: 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800' },
  { name: 'Palawan Lagoon', emoji: '🛶', bg: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800' },
  { name: 'Intramuros', emoji: '🏛️', bg: 'bg-yellow-100 text-yellow-900 border-yellow-300 dark:bg-yellow-950/60 dark:text-yellow-200 dark:border-yellow-800' },
  { name: 'Banaue Terraces', emoji: '⛰️', bg: 'bg-lime-100 text-lime-900 border-lime-300 dark:bg-lime-950/60 dark:text-lime-200 dark:border-lime-800' },
  { name: 'Siargao Sunset', emoji: '🏄', bg: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800' },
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
      {/* Sunny Welcoming Hero with Tarsi Mascot */}
      <section className="rounded-3xl border-2 border-amber-300/80 bg-white p-6 shadow-sm dark:border-amber-900/50 dark:bg-midnight-900">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <TarsiMascot mood={fastTrackDoneToday ? 'proud' : 'cheering'} size="lg" />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                ☀️ Tara na! Let&apos;s play Tagalog!
                {fastTrackDoneToday && (
                  <span className="ml-1 inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-300">
                    · <CheckCircle2 className="size-3.5" /> Quest Done!
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl font-bold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                Magandang araw! Ready for a fun 15-minute Tagalog quest?
              </h1>
              <p className="max-w-xl text-sm font-medium text-pretty text-slate-600 dark:text-slate-300">
                No boring textbooks — warm up with{' '}
                <strong className="text-teal-700 dark:text-teal-300">
                  {Math.min(dueCards.length, 5)} quick cards
                </strong>
                , learn <strong className="text-slate-900 dark:text-slate-100">{nextLesson.title}</strong>,
                and race a 60-second sprint!
              </p>

              {/* Cheerful Level Bar */}
              <div className="flex max-w-sm items-center gap-2.5 pt-1">
                <span className="rounded-lg bg-teal-100 px-2 py-0.5 font-mono text-xs font-extrabold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                  Lv {level}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ivory-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all"
                    style={{ width: `${Math.max(8, Math.round((xpIntoLevel / 250) * 100))}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-slate-500 tabular-nums dark:text-slate-400">
                  {xpIntoLevel}/250 XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col">
            <button
              type="button"
              onClick={() => navigate('fast-track')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-sm transition-transform hover:bg-teal-600 active:translate-y-0.5"
            >
              <Zap className="size-4 fill-current" />
              Play 15-Min Quest
              <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('exams', 'match-mania')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-amber-400 bg-amber-100 px-5 py-2.5 text-xs font-extrabold text-amber-950 transition-transform hover:bg-amber-200 active:translate-y-0.5 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200"
            >
              <Gamepad2 className="size-4" />
              Play Tap-to-Match Game!
            </button>
          </div>
        </div>
      </section>

      {/* Dedicated Girlfriend Voice Corner ("Turo ni Mahal") */}
      <section className="rounded-3xl border-2 border-rose-200 bg-rose-50/70 p-6 shadow-sm dark:border-rose-900/60 dark:bg-rose-950/25">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-b-4 border-rose-600 bg-rose-500 text-white shadow-sm">
              <Mic className="size-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-rose-600 shadow-sm dark:bg-midnight-900 dark:text-rose-300">
                <Heart className="size-3 fill-current" /> Turo ni Mahal · Real Voice Lessons
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                {voiceRecordings.length > 0
                  ? `${voiceRecordings[0].speakerName} recorded ${voiceRecordings.length} voice lesson${voiceRecordings.length === 1 ? '' : 's'} for you!`
                  : 'Let your girlfriend teach you in her own real voice!'}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-pretty text-slate-600 dark:text-slate-300">
                She can record any phrase + her personal explanation in 1 tap — or record over any lesson example so you always hear her instead of a robot!
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('voice-studio')}
              className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-rose-700 bg-rose-500 px-5 py-3 text-xs font-extrabold text-white shadow-sm transition-transform hover:bg-rose-600 active:translate-y-0.5"
            >
              <Mic className="size-4" />
              {voiceRecordings.length > 0 ? 'Open Voice Studio' : 'Record Her First Phrase ♥'}
            </button>
          </div>
        </div>

        {/* Preview strip of her latest recorded voice notes */}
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
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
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

      {/* 4 Big Joyful Ways to Play & Practice */}
      <section>
        <h2 className="mb-3 font-display text-xl font-bold text-slate-900 dark:text-slate-50">
          🎮 Pick a Fun Way to Practice Right Now
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => navigate('exams', 'match-mania')}
            className="group flex flex-col justify-between rounded-3xl border-2 border-b-4 border-amber-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-amber-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl dark:bg-amber-950">
                🎯
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Tap-to-Match Mania
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                Fast tile-matching game with spoken audio &amp; combos — even works with her voice clips!
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 dark:text-amber-400">
              Play Now <ArrowRight className="size-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('roleplay')}
            className="group flex flex-col justify-between rounded-3xl border-2 border-b-4 border-sky-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-sky-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                <MessageCircleHeart className="size-6" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Story Roleplays
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                Chat with Tito &amp; Tita, order at a carinderia, ride a jeepney, or haggle at the market!
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-sky-700 dark:text-sky-400">
              6 Real Stories <ArrowRight className="size-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('affix-lab')}
            className="group flex flex-col justify-between rounded-3xl border-2 border-b-4 border-emerald-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-emerald-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <FlaskConical className="size-6" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Affix Playground
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                Snap colorful prefixes &amp; infixes onto 49 roots like LEGO bricks to watch Tagalog verbs transform.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
              Experiment <ArrowRight className="size-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('srs')}
            className="group flex flex-col justify-between rounded-3xl border-2 border-b-4 border-violet-300 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0 dark:border-violet-800 dark:bg-midnight-900"
          >
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                <Layers className="size-6" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Smart Flashcards
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                {dueCards.length > 0
                  ? `${dueCards.length} cards ready to practice right now!`
                  : 'All caught up! Run a quick refresher anytime.'}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-violet-700 dark:text-violet-400">
              Practice Deck <ArrowRight className="size-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* 8-Island Philippine Adventure Journey */}
      <section className="rounded-3xl border-2 border-amber-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="size-5 text-teal-600 dark:text-teal-400" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              🏝️ Your 8-Island Tagalog Adventure
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('learn')}
            className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-extrabold text-teal-700 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300"
          >
            Open Full Island Map →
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
                    <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold', island.bg)}>
                      {island.emoji} {island.name}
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

                <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-slate-500 tabular-nums dark:text-slate-400">
                  <span>
                    {doneCount}/{mod.lessons.length} stops
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-teal-700 dark:text-teal-400">
                    <Sparkles className="size-3" /> Play
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
