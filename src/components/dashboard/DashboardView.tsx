import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  FlaskConical,
  Gamepad2,
  Heart,
  Layers,
  MessageCircle,
  Mic,
  Play,
  Plus,
  Volume2,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { getDueCards, createSRSCard } from '../../engine/srs';
import { playRecordedAudio } from '../../engine/audio';
import { todayISO } from '../../engine/storage';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';

const DAILY_WORDS = [
  {
    word: 'kilig',
    stressed: 'kilíg',
    root: 'kilig',
    pos: 'noun',
    meaning: 'Romantic butterflies or sudden giddiness',
    exampleTL: 'Grabe ang kilig ko sa kwento mo!',
    exampleTLStressed: 'Grábe ang kilíg ko sa kuwénto mo!',
    exampleEN: 'Your story gave me major butterflies!',
  },
  {
    word: 'sulit',
    stressed: 'sulít',
    root: 'sulit',
    pos: 'adjective',
    meaning: 'Worth every penny; great value',
    exampleTL: 'Sobrang sulit ang kain natin dito!',
    exampleTLStressed: 'Sóbrang sulít ang káin nátin díto!',
    exampleEN: 'Our meal here was totally worth it!',
  },
  {
    word: 'pasalubong',
    stressed: 'pasalúbong',
    root: 'salubong',
    pos: 'noun',
    meaning: 'Homecoming gift brought back from a trip',
    exampleTL: 'May pasalubong ako para sa pamilya mo.',
    exampleTLStressed: 'May pasalúbong akó pára sa pamílya mo.',
    exampleEN: 'I brought homecoming treats for your family.',
  },
  {
    word: 'gigil',
    stressed: 'gígil',
    root: 'gigil',
    pos: 'noun',
    meaning: 'Urge to squeeze something unbearably cute',
    exampleTL: 'Ang cute ng tuta, nakakagigil!',
    exampleTLStressed: 'Ang cute ng túta, nakakagígil!',
    exampleEN: 'The puppy is so cute I want to squeeze it!',
  },
  {
    word: 'lambing',
    stressed: 'lambíng',
    root: 'lambing',
    pos: 'noun',
    meaning: 'Tender affection and sweet warmth',
    exampleTL: 'Ang lambing mo naman ngayon.',
    exampleTLStressed: 'Ang lambíng mo namán ngayón.',
    exampleEN: 'You are being so sweet and affectionate today.',
  },
  {
    word: 'bahala na',
    stressed: 'bahálà na',
    root: 'bahala',
    pos: 'phrase',
    meaning: 'Come what may; leave it to fate and go for it',
    exampleTL: 'Nag-aral naman ako, bahala na bukas!',
    exampleTLStressed: 'Nag-áral namán akó, bahálà na búkas!',
    exampleEN: 'I studied hard, come what may tomorrow!',
  },
];

const QUICK_VOICE_STARTERS = [
  {
    tagalog: 'Kumain ka na ba, mahal?',
    tagalogStressed: 'Kumáin ka na ba, mahál?',
    english: 'Have you eaten yet, love?',
    explanation: 'Warm everyday Filipino check-in around mealtime.',
  },
  {
    tagalog: 'Ingat ka palagi ha!',
    tagalogStressed: 'Íngat ka palági ha!',
    english: 'Take care always, okay?',
    explanation: 'Adding "ha" at the end softens it and sounds caring.',
  },
  {
    tagalog: 'Miss na kita sobra!',
    tagalogStressed: 'Miss na kitá sóbra!',
    english: 'I miss you so much!',
    explanation: '"kita" means "I to you", so you drop "ako".',
  },
];

const ProgressRing: React.FC<{
  percent: number;
  size?: number;
  stroke?: number;
  colorClass?: string;
}> = ({ percent, size = 34, stroke = 3.5, colorClass = 'text-[#0071E3] dark:text-[#0A84FF]' }) => {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0" aria-hidden="true">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-black/[0.08] dark:text-white/[0.12]"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className={colorClass}
      />
    </svg>
  );
};

export const DashboardView: React.FC = () => {
  const {
    progress,
    srsCards,
    voiceRecordings,
    navigate,
    speak,
    addSRSCard,
    openQuickVoiceRecorder,
    findVoiceForPhrase,
  } = useApp();

  const daySeed = new Date().getDate() % DAILY_WORDS.length;
  const [wordIdx, setWordIdx] = useState(daySeed);

  const dueCards = getDueCards(srsCards);
  const fastTrackDoneToday = progress.dailyFastTrackCompletedDate === todayISO();

  const nextLessonEntry =
    MODULES.flatMap((m) => m.lessons.map((l) => ({ mod: m, lesson: l }))).find(
      ({ lesson }) => !progress.completedLessonIds.includes(lesson.id)
    ) ?? { mod: MODULES[0], lesson: MODULES[0].lessons[0] };

  const level = Math.floor(progress.xp / 250) + 1;
  const xpIntoLevel = progress.xp % 250;
  const xpPercent = Math.round((xpIntoLevel / 250) * 100);
  const completedLessons = progress.completedLessonIds.length;
  const totalLessons = MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const coursePercent = Math.round((completedLessons / Math.max(1, totalLessons)) * 100);

  const avgWpm =
    progress.wpmHistory.length > 0
      ? Math.round(
          progress.wpmHistory.reduce((acc, h) => acc + h.wpm, 0) /
            progress.wpmHistory.length
        )
      : 0;

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const dailyWord = DAILY_WORDS[wordIdx % DAILY_WORDS.length];
  const dailyWordHasVoice = Boolean(findVoiceForPhrase(dailyWord.word));

  // Dual concentric Apple Activity Ring math
  const outerR = 35;
  const innerR = 25;
  const outerC = 2 * Math.PI * outerR;
  const innerC = 2 * Math.PI * innerR;
  const outerOffset = outerC - (Math.max(8, xpPercent) / 100) * outerC;
  const innerOffset = innerC - (Math.max(6, coursePercent) / 100) * innerC;

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-16">
      {/* Apple App Store Large Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[12px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
            {todayLabel}
          </div>
          <h1 className="mt-0.5 text-[32px] font-bold leading-none text-balance text-[#1D1D1F] sm:text-[36px] dark:text-[#F5F5F7]">
            Today
          </h1>
        </div>

        <div className="flex items-center gap-3 text-[13px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
          <span>
            <strong className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {completedLessons}/{totalLessons}
            </strong>{' '}
            lessons
          </span>
          <span className="text-[#D1D1D6] dark:text-[#48484A]">·</span>
          <span>
            <strong className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {dueCards.length}
            </strong>{' '}
            due cards
          </span>
        </div>
      </div>

      {/* Top Bento Row: Full-Bleed App Store Editorial Hero + Activity Ring & Word of the Day */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* 8-Col Full-Bleed Editorial Hero Card */}
        <section className="relative flex min-h-[348px] flex-col justify-between overflow-hidden rounded-[26px] bg-[#162733] shadow-[0_14px_38px_rgba(0,0,0,0.12)] ring-1 ring-inset ring-black/10 lg:col-span-8 dark:ring-white/15">
          <img
            src="./art/hero-today.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full object-cover object-center"
          />
          {/* Subtle atmospheric left scrim for effortless white text legibility while preserving sunlit bay on right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(10,18,26,0.78)_0%,rgba(10,18,26,0.52)_48%,rgba(10,18,26,0.08)_100%)]"
          />

          <div className="relative z-10 max-w-lg p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase text-white backdrop-blur-md">
                <Zap className="size-3 fill-current" /> Daily 15-Minute Track
              </span>
              {fastTrackDoneToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#34C759]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <CheckCircle2 className="size-3" /> Done today
                </span>
              )}
            </div>

            <h2 className="mt-4 text-[28px] font-bold leading-[1.12] text-balance text-white sm:text-[34px]">
              Speak Tagalog a little faster today
            </h2>

            <p className="mt-2.5 text-[14px] leading-relaxed text-pretty text-white/85">
              One focused loop combining memory recall, real grammar patterns, and a timed sprint.
            </p>

            {/* Clear 3-Step Routine Chips */}
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
                1 · {Math.min(dueCards.length, 5)} Flashcards
              </span>
              <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
                2 · {nextLessonEntry.lesson.title}
              </span>
              <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
                3 · 60s Sprint
              </span>
            </div>
          </div>

          {/* App Store Frosted Glass Bottom Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-black/45 px-6 py-4 backdrop-blur-xl sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-[#0071E3] text-[13px] font-bold text-white shadow-sm">
                U{nextLessonEntry.mod.number}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold text-white">
                  {nextLessonEntry.lesson.title}
                </div>
                <div className="truncate text-[12px] text-white/75">
                  Unit {nextLessonEntry.mod.number} · ~{nextLessonEntry.lesson.estimatedMinutes} min · {nextLessonEntry.lesson.drills.length} interactive drills
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('learn', nextLessonEntry.lesson.id)}
                className="rounded-full bg-white/15 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25"
              >
                Lesson Only
              </button>
              <button
                type="button"
                onClick={() => navigate('fast-track')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-[#1D1D1F] shadow-sm transition-transform hover:bg-white/90 active:scale-[0.98]"
              >
                <Play className="size-3.5 fill-current" />
                Start Session
              </button>
            </div>
          </div>
        </section>

        {/* 4-Col Right Bento Stack: Activity Rings + Interactive Word of the Day */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* Apple Activity Rings Progress Card */}
          <section className="apple-card flex items-center gap-4 p-5">
            <div className="relative flex size-[86px] shrink-0 items-center justify-center">
              <svg width="86" height="86" className="-rotate-90" aria-hidden="true">
                <circle
                  cx="43"
                  cy="43"
                  r={outerR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-[#0071E3]/15 dark:text-[#0A84FF]/20"
                />
                <circle
                  cx="43"
                  cy="43"
                  r={outerR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeDasharray={outerC}
                  strokeDashoffset={outerOffset}
                  strokeLinecap="round"
                  className="text-[#0071E3] dark:text-[#0A84FF]"
                />
                <circle
                  cx="43"
                  cy="43"
                  r={innerR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-[#34C759]/15 dark:text-[#30D158]/20"
                />
                <circle
                  cx="43"
                  cy="43"
                  r={innerR}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeDasharray={innerC}
                  strokeDashoffset={innerOffset}
                  strokeLinecap="round"
                  className="text-[#34C759] dark:text-[#30D158]"
                />
              </svg>
              <div className="absolute text-center tabular-nums">
                <div className="text-[13px] font-bold leading-none text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Lv {level}
                </div>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5 text-[12px] tabular-nums">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#6E6E73] dark:text-[#98989D]">
                  <span className="size-2 rounded-full bg-[#0071E3] dark:bg-[#0A84FF]" />
                  Level XP
                </span>
                <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {xpIntoLevel}/250
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#6E6E73] dark:text-[#98989D]">
                  <span className="size-2 rounded-full bg-[#34C759]" />
                  Course
                </span>
                <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {coursePercent}%
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-black/[0.06] pt-1.5 dark:border-white/[0.08]">
                <span className="inline-flex items-center gap-1 font-medium text-[#6E6E73] dark:text-[#98989D]">
                  <Flame className="size-3.5 text-[#FF9500]" />
                  {progress.streakDays}d streak
                </span>
                <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {avgWpm > 0 ? `${avgWpm} WPM` : 'Ready'}
                </span>
              </div>
            </div>
          </section>

          {/* Interactive Word of the Day Card */}
          <section className="apple-card flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
                  Word of the Day
                </span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Previous word"
                    onClick={() =>
                      setWordIdx((i) => (i - 1 + DAILY_WORDS.length) % DAILY_WORDS.length)
                    }
                    className="rounded-full p-1 text-[#86868B] hover:bg-black/[0.05] hover:text-[#1D1D1F] dark:hover:bg-white/[0.09] dark:hover:text-[#F5F5F7]"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next word"
                    onClick={() => setWordIdx((i) => (i + 1) % DAILY_WORDS.length)}
                    className="rounded-full p-1 text-[#86868B] hover:bg-black/[0.05] hover:text-[#1D1D1F] dark:hover:bg-white/[0.09] dark:hover:text-[#F5F5F7]"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-[24px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <InteractiveTagalogText
                      plain={dailyWord.word}
                      stressed={dailyWord.stressed}
                    />
                  </span>
                  <span className="text-[11px] font-medium text-[#86868B]">
                    {dailyWord.pos}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speak(dailyWord.word)}
                    aria-label={`Pronounce ${dailyWord.word}`}
                    className={`flex size-8 items-center justify-center rounded-full transition-colors ${
                      dailyWordHasVoice
                        ? 'bg-[#FF2D55]/15 text-[#FF2D55]'
                        : 'bg-black/[0.05] text-[#1D1D1F] hover:bg-[#0071E3] hover:text-white dark:bg-white/[0.09] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {dailyWordHasVoice ? (
                      <Heart className="size-3.5 fill-current" />
                    ) : (
                      <Volume2 className="size-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openQuickVoiceRecorder({
                        tagalog: dailyWord.word,
                        tagalogStressed: dailyWord.stressed,
                        english: dailyWord.meaning,
                        explanation: dailyWord.exampleEN,
                      })
                    }
                    aria-label={`Record voice for ${dailyWord.word}`}
                    title="Record her voice for this word"
                    className="flex size-8 items-center justify-center rounded-full bg-black/[0.05] text-[#FF2D55] transition-colors hover:bg-[#FF2D55] hover:text-white dark:bg-white/[0.09]"
                  >
                    <Mic className="size-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-1 text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                {dailyWord.meaning}
              </p>
              <p className="mt-1.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                &ldquo;{dailyWord.exampleTLStressed}&rdquo; — {dailyWord.exampleEN}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
              <span className="font-mono text-[11px] text-[#86868B]">
                root: {dailyWord.root}
              </span>
              <button
                type="button"
                onClick={() =>
                  addSRSCard(
                    createSRSCard({
                      id: `wotd-${dailyWord.word}`,
                      frontEN: dailyWord.meaning,
                      backTL: dailyWord.word,
                      backTLStressed: dailyWord.stressed,
                      root: dailyWord.root,
                      grammarNote: `${dailyWord.exampleTLStressed} (${dailyWord.exampleEN})`,
                      acceptedAnswers: [dailyWord.word],
                    })
                  )
                }
                className="apple-pill-get inline-flex items-center gap-1 px-3 py-1 text-[11px]"
              >
                <Plus className="size-3" /> Add to Deck
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Full-Bleed Editorial Voice Studio Feature Card (Apple Music / Voice Memos Aesthetic) */}
      <section className="relative overflow-hidden rounded-[26px] bg-[#211A24] shadow-[0_12px_34px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-white/10">
        <img
          src="./art/voice-studio.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(20,15,24,0.82)_0%,rgba(20,15,24,0.48)_55%,rgba(20,15,24,0.32)_100%)]"
        />

        <div className="relative z-10 grid gap-5 p-6 sm:p-7 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[#FF6B8A]">
              <Mic className="size-3.5" /> Turo ni Mahal · Real Voice Audio
            </div>
            <h2 className="text-[22px] font-bold leading-snug text-white sm:text-[26px]">
              {voiceRecordings.length > 0
                ? `${voiceRecordings[0].speakerName}’s Voice Notes (${voiceRecordings.length})`
                : 'Learn Tagalog in her real voice'}
            </h2>
            <p className="max-w-lg text-[13px] leading-relaxed text-pretty text-white/80">
              Record phrases together with her pronunciation tips. Every phrase saved here replaces computer speech across lessons, flashcards, and games.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('voice-studio')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-[#1D1D1F] shadow-sm transition-transform hover:bg-white/90 active:scale-[0.98]"
              >
                <Mic className="size-3.5 text-[#FF2D55]" />
                {voiceRecordings.length > 0 ? 'Open Voice Studio' : 'Open Voice Studio'}
              </button>
            </div>
          </div>

          {/* Right Frosted Interactive Voice Strip */}
          <div className="rounded-[18px] border border-white/15 bg-black/35 p-4 backdrop-blur-xl lg:col-span-6">
            {voiceRecordings.length > 0 ? (
              <div className="divide-y divide-white/10">
                {voiceRecordings.slice(0, 3).map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-semibold text-white">
                        {rec.tagalog}
                      </div>
                      <div className="truncate text-[12px] text-white/70">
                        {rec.english}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playRecordedAudio(rec.audioDataUrl, 1.0)}
                      aria-label={`Play ${rec.speakerName}'s recording for ${rec.tagalog}`}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FF2D55] text-white shadow-sm transition-transform hover:scale-105"
                    >
                      <Play className="size-3.5 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <div className="mb-2.5 text-[11px] font-semibold uppercase text-white/65">
                  Tap a phrase to record her voice now
                </div>
                <div className="divide-y divide-white/10">
                  {QUICK_VOICE_STARTERS.map((item) => (
                    <button
                      key={item.tagalog}
                      type="button"
                      onClick={() => openQuickVoiceRecorder(item)}
                      className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors first:pt-0 last:pb-0 hover:opacity-90"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold text-white">
                          {item.tagalog}
                        </div>
                        <div className="truncate text-[11px] text-white/70">
                          {item.english}
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                        <Mic className="size-3 text-[#FF6B8A]" /> Record
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Practice Bento Grid (Rich Mini-UI Previews Inside Each Card) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[20px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Practice Modes
          </h2>
          <button
            type="button"
            onClick={() => navigate('exams')}
            className="text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
          >
            All Games &amp; Tests
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Word Match Card with Live Mini Tile Preview */}
          <button
            type="button"
            onClick={() => navigate('exams', 'match-mania')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[11px] bg-[#FF9500] text-white shadow-sm">
                  <Gamepad2 className="size-5" />
                </div>
                <span className="apple-pill-get">Play</span>
              </div>

              {/* Mini Match Preview */}
              <div className="mt-4 space-y-1.5 rounded-[14px] bg-ivory-50 p-3 dark:bg-[#2C2C2E]">
                <div className="flex items-center justify-between rounded-[9px] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1D1D1F] shadow-sm dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
                  <span>Salámat pô</span>
                  <CheckCircle2 className="size-3.5 text-[#34C759]" />
                </div>
                <div className="flex items-center justify-between rounded-[9px] bg-[#0071E3]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]">
                  <span>Thank you</span>
                  <span className="font-mono text-[10px]">+8 XP</span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Word Match
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Pair Tagalog phrases fast
              </div>
            </div>
          </button>

          {/* Conversations Card with Authentic Mini iMessage Preview */}
          <button
            type="button"
            onClick={() => navigate('roleplay')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[11px] bg-[#34C759] text-white shadow-sm">
                  <MessageCircle className="size-5" />
                </div>
                <span className="apple-pill-get">Open</span>
              </div>

              {/* Mini iMessage Bubbles */}
              <div className="mt-4 space-y-1.5 rounded-[14px] bg-ivory-50 p-3 dark:bg-[#2C2C2E]">
                <div className="w-fit rounded-[12px] rounded-bl-[4px] bg-[#E5E5EA] px-2.5 py-1 text-[11px] font-medium text-[#1D1D1F] dark:bg-[#3A3A3C] dark:text-[#F5F5F7]">
                  Anong ulam ngayon?
                </div>
                <div className="ml-auto w-fit rounded-[12px] rounded-br-[4px] bg-[#0071E3] px-2.5 py-1 text-[11px] font-medium text-white dark:bg-[#0A84FF]">
                  Adobo po, Ate!
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Conversations
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                6 everyday Filipino scenes
              </div>
            </div>
          </button>

          {/* Word Builder Card with Live Morpheme Breakdown Preview */}
          <button
            type="button"
            onClick={() => navigate('affix-lab')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[11px] bg-[#5856D6] text-white shadow-sm">
                  <FlaskConical className="size-5" />
                </div>
                <span className="apple-pill-get">Open</span>
              </div>

              {/* Mini Affix Pill Breakdown */}
              <div className="mt-4 rounded-[14px] bg-ivory-50 p-3 dark:bg-[#2C2C2E]">
                <div className="flex items-center gap-1 font-mono text-[11px]">
                  <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#1D1D1F] shadow-sm dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
                    k
                  </span>
                  <span className="rounded bg-[#5856D6]/15 px-1.5 py-0.5 font-semibold text-[#5856D6] dark:text-[#A5A4FF]">
                    -um-
                  </span>
                  <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#1D1D1F] shadow-sm dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
                    ain
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                  kumáin · ate (actor focus)
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Word Builder
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Explore 49 Tagalog roots
              </div>
            </div>
          </button>

          {/* Flashcards Card with Live Due Deck Preview */}
          <button
            type="button"
            onClick={() => navigate('srs')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[11px] bg-[#0071E3] text-white shadow-sm dark:bg-[#0A84FF]">
                  <Layers className="size-5" />
                </div>
                <span className="apple-pill-get">Review</span>
              </div>

              {/* Mini Stacked Flashcard Preview */}
              <div className="mt-4 rounded-[14px] bg-ivory-50 p-3 dark:bg-[#2C2C2E]">
                <div className="truncate text-[12px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {dueCards[0]?.frontEN ?? 'All caught up'}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                  <span>Type from memory</span>
                  <span className="font-semibold text-[#0071E3] dark:text-[#409CFF]">
                    {dueCards.length} due
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                Flashcards
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Spaced typing recall
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Course Chapters (Full Untruncated Titles, SVG Progress Rings, Direct Lesson Pills) */}
      <section className="space-y-3.5">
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

        <div className="grid gap-3.5 md:grid-cols-2">
          {MODULES.map((mod) => {
            const doneCount = mod.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;
            const pct = Math.round((doneCount / Math.max(1, mod.lessons.length)) * 100);
            const allDone = doneCount === mod.lessons.length;

            return (
              <div key={mod.id} className="apple-card flex flex-col justify-between p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] font-semibold uppercase text-[#86868B]">
                      Unit {String(mod.number).padStart(2, '0')}
                    </div>
                    <h3 className="mt-0.5 text-[15px] font-semibold leading-snug text-balance text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {mod.title}
                    </h3>
                    <p className="mt-1 text-[12px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
                      {mod.tagline}
                    </p>
                  </div>

                  <div className="relative flex size-9 shrink-0 items-center justify-center">
                    <ProgressRing
                      percent={pct}
                      size={36}
                      stroke={3.5}
                      colorClass={
                        allDone
                          ? 'text-[#34C759]'
                          : 'text-[#0071E3] dark:text-[#0A84FF]'
                      }
                    />
                    <span className="absolute font-mono text-[10px] font-semibold text-[#1D1D1F] tabular-nums dark:text-[#F5F5F7]">
                      {doneCount}/{mod.lessons.length}
                    </span>
                  </div>
                </div>

                {/* Direct Lesson Launch Chips */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
                  {mod.lessons.map((lesson, li) => {
                    const isDone = progress.completedLessonIds.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => navigate('learn', lesson.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.045] px-3 py-1 text-[12px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#0071E3] hover:text-white dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-[#0A84FF]"
                      >
                        {isDone ? (
                          <CheckCircle2 className="size-3 text-[#34C759]" />
                        ) : (
                          <span className="font-mono text-[10px] opacity-60">
                            {mod.number}.{li + 1}
                          </span>
                        )}
                        <span className="max-w-[180px] truncate">{lesson.title}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => navigate('exams', `exam-m${mod.number}`)}
                    className="ml-auto inline-flex items-center gap-0.5 text-[12px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
                  >
                    Quiz <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
