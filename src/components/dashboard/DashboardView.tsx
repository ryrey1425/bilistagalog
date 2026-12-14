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
  RotateCw,
  Volume2,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES } from '../../data/modules';
import { getDueCards, createSRSCard } from '../../engine/srs';
import { playRecordedAudio } from '../../engine/audio';
import { todayISO } from '../../engine/storage';

interface FlipWord {
  word: string;
  stressed: string;
  root: string;
  segments: { text: string; kind: 'affix' | 'root' }[];
  pos: string;
  meaning: string;
  exampleTL: string;
  exampleTLStressed: string;
  exampleEN: string;
}

const INTERACTIVE_DECK: FlipWord[] = [
  {
    word: 'pasalubong',
    stressed: 'pasalúbong',
    root: 'salubong',
    segments: [
      { text: 'pa-', kind: 'affix' },
      { text: 'salubong', kind: 'root' },
    ],
    pos: 'noun',
    meaning: 'Homecoming gift brought back from a trip',
    exampleTL: 'May pasalubong ako para sa pamilya mo.',
    exampleTLStressed: 'May pasalúbong akó pára sa pamílya mo.',
    exampleEN: 'I brought homecoming treats for your family.',
  },
  {
    word: 'kilig',
    stressed: 'kilíg',
    root: 'kilig',
    segments: [{ text: 'kilig', kind: 'root' }],
    pos: 'noun',
    meaning: 'Romantic butterflies or sudden giddiness',
    exampleTL: 'Grabe ang kilig ko sa kuwento mo!',
    exampleTLStressed: 'Grábe ang kilíg ko sa kuwénto mo!',
    exampleEN: 'Your story gave me major butterflies!',
  },
  {
    word: 'kumain',
    stressed: 'kumáin',
    root: 'kain',
    segments: [
      { text: 'k', kind: 'root' },
      { text: '-um-', kind: 'affix' },
      { text: 'ain', kind: 'root' },
    ],
    pos: 'verb · actor focus',
    meaning: 'to eat / ate (actor focus)',
    exampleTL: 'Kumain ka na ba, mahal?',
    exampleTLStressed: 'Kumáin ka na ba, mahál?',
    exampleEN: 'Have you eaten yet, love?',
  },
  {
    word: 'sulit',
    stressed: 'sulít',
    root: 'sulit',
    segments: [{ text: 'sulit', kind: 'root' }],
    pos: 'adjective',
    meaning: 'Worth every penny; great value',
    exampleTL: 'Sobrang sulit ang kain natin dito!',
    exampleTLStressed: 'Sóbrang sulít ang káin nátin díto!',
    exampleEN: 'Our meal here was totally worth it!',
  },
  {
    word: 'gigil',
    stressed: 'gígil',
    root: 'gigil',
    segments: [{ text: 'gigil', kind: 'root' }],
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
    segments: [{ text: 'lambing', kind: 'root' }],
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
    segments: [
      { text: 'bahala', kind: 'root' },
      { text: 'na', kind: 'affix' },
    ],
    pos: 'idiom',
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

const WAVE_HEIGHTS = [
  24, 42, 68, 48, 86, 60, 96, 74, 52, 92, 64, 82, 46, 76, 56, 88, 44, 62, 34, 50,
];

const ProgressRing: React.FC<{
  percent: number;
  size?: number;
  stroke?: number;
  colorClass?: string;
}> = ({ percent, size = 36, stroke = 3.5, colorClass = 'text-[#0A84FF]' }) => {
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

  const daySeed = new Date().getDate() % INTERACTIVE_DECK.length;
  const [wordIdx, setWordIdx] = useState(daySeed);
  const [flipped, setFlipped] = useState(false);
  const [wavePlaying, setWavePlaying] = useState(false);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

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

  const activeWord = INTERACTIVE_DECK[wordIdx % INTERACTIVE_DECK.length];
  const activeWordHasVoice = Boolean(findVoiceForPhrase(activeWord.word));

  const triggerWavePulse = () => {
    setWavePlaying(true);
    window.setTimeout(() => setWavePlaying(false), 2600);
  };

  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -y * 3.5, ry: x * 4.5 });
  };

  const cycleWord = (dir: -1 | 1, e: React.MouseEvent) => {
    e.stopPropagation();
    setFlipped(false);
    setWordIdx((i) => (i + dir + INTERACTIVE_DECK.length) % INTERACTIVE_DECK.length);
  };

  // Concentric Activity Rings math
  const outerR = 26;
  const innerR = 18;
  const outerC = 2 * Math.PI * outerR;
  const innerC = 2 * Math.PI * innerR;
  const outerOffset = outerC - (Math.max(10, xpPercent) / 100) * outerC;
  const innerOffset = innerC - (Math.max(8, coursePercent) / 100) * innerC;

  return (
    <div className="space-y-7">
      {/* Large Spatial Title */}
      <div className="spatial-enter flex flex-wrap items-end justify-between gap-3 pt-1">
        <div>
          <div className="text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#8E8E93]">
            {todayLabel}
          </div>
          <h1 className="mt-0.5 text-[34px] font-bold leading-none text-balance text-[#1D1D1F] sm:text-[40px] dark:text-white">
            Today
          </h1>
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
          <span className="rounded-full border border-black/[0.07] bg-black/[0.04] px-3 py-1 dark:border-white/[0.1] dark:bg-white/[0.06]">
            <strong className="font-semibold text-[#1D1D1F] dark:text-white">
              {completedLessons}/{totalLessons}
            </strong>{' '}
            lessons
          </span>
          <span className="rounded-full border border-black/[0.07] bg-black/[0.04] px-3 py-1 dark:border-white/[0.1] dark:bg-white/[0.06]">
            <strong className="font-semibold text-[#1D1D1F] dark:text-white">
              {dueCards.length}
            </strong>{' '}
            due cards
          </span>
        </div>
      </div>

      {/* Row 1: Spatial Hero (7 cols) + 3D Flippable Tagalog Card & Activity Rings (5 cols) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Full-Bleed 3D Spatial Editorial Hero */}
        <section
          onMouseMove={handleHeroMove}
          onMouseLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
          style={{
            transform: `perspective(1200px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="spatial-enter relative flex min-h-[372px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#101D28] shadow-[0_26px_64px_rgba(0,0,0,0.42)] ring-1 ring-inset ring-white/20 lg:col-span-7"
        >
          <img
            src="./art/hero-today.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full scale-[1.02] object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,rgba(7,12,18,0.82)_0%,rgba(7,12,18,0.52)_52%,rgba(7,12,18,0.08)_100%)]"
          />

          <div className="relative z-10 max-w-lg p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[11px] font-semibold uppercase text-white backdrop-blur-xl">
                <Zap className="size-3 fill-current text-[#5AC8FA]" /> Daily 15-Minute Track
              </span>
              {fastTrackDoneToday && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#30D158]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <CheckCircle2 className="size-3" /> Done today
                </span>
              )}
            </div>

            <h2 className="mt-5 text-[30px] font-bold leading-[1.08] text-balance text-white sm:text-[36px]">
              Speak Tagalog with natural rhythm
            </h2>

            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-pretty text-white/80">
              Active typing recall, root decoding, and a 60-second sprint chained into one smooth flow.
            </p>

            {/* Interactive Stage Chips */}
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('srs')}
                className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/20"
              >
                1 · {Math.min(dueCards.length, 5)} Flashcards
              </button>
              <button
                type="button"
                onClick={() => navigate('learn', nextLessonEntry.lesson.id)}
                className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/20"
              >
                2 · {nextLessonEntry.lesson.title}
              </button>
              <button
                type="button"
                onClick={() => navigate('exams')}
                className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/20"
              >
                3 · 60s Sprint
              </button>
            </div>
          </div>

          {/* Liquid Glass Bottom Action Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-black/45 px-6 py-4 backdrop-blur-2xl sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#0A84FF] text-[13px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
                U{nextLessonEntry.mod.number}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold text-white">
                  {nextLessonEntry.lesson.title}
                </div>
                <div className="truncate text-[12px] text-white/70">
                  Unit {nextLessonEntry.mod.number} · {nextLessonEntry.lesson.estimatedMinutes} min · {nextLessonEntry.lesson.drills.length} drills
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('learn', nextLessonEntry.lesson.id)}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-xl transition-colors hover:bg-white/20"
              >
                Lesson
              </button>
              <button
                type="button"
                onClick={() => navigate('fast-track')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-[#1D1D1F] shadow-[0_8px_24px_rgba(255,255,255,0.22)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Play className="size-3.5 fill-current" />
                Start Session
              </button>
            </div>
          </div>
        </section>

        {/* Right 5 Cols: Real Interactive 3D Flippable Tagalog Card + Compact Activity Rings */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Interactive 3D Flip Card */}
          <div
            className="spatial-enter flip-scene min-h-[268px] flex-1"
            style={{ animationDelay: '70ms' }}
          >
            <div
              role="button"
              tabIndex={0}
              aria-label={`Interactive Tagalog flashcard for ${activeWord.word}. Click to flip.`}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`flip-card-inner cursor-pointer select-none ${flipped ? 'is-flipped' : ''}`}
            >
              {/* FRONT FACE */}
              <div className="flip-card-face apple-card flex flex-col justify-between p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#8E8E93]">
                    <RotateCw className="size-3 text-[#0A84FF]" /> Tap card to flip
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Previous word"
                      onClick={(e) => cycleWord(-1, e)}
                      className="rounded-full p-1 text-[#86868B] hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:hover:bg-white/[0.1] dark:hover:text-white"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <span className="font-mono text-[11px] text-[#86868B] tabular-nums">
                      {(wordIdx % INTERACTIVE_DECK.length) + 1}/{INTERACTIVE_DECK.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next word"
                      onClick={(e) => cycleWord(1, e)}
                      className="rounded-full p-1 text-[#86868B] hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:hover:bg-white/[0.1] dark:hover:text-white"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="my-auto py-3 text-center">
                  <div className="inline-block rounded-full border border-black/[0.07] bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73] dark:border-white/[0.1] dark:bg-white/[0.07] dark:text-[#A1A1AA]">
                    {activeWord.pos}
                  </div>
                  <div className="mt-2.5 text-[36px] font-bold leading-tight text-[#1D1D1F] dark:text-white">
                    {activeWord.stressed}
                  </div>
                  <div className="mt-1 font-mono text-[12px] text-[#86868B]">
                    root: {activeWord.root}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.09]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(activeWord.word);
                      }}
                      aria-label={`Play pronunciation of ${activeWord.word}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                        activeWordHasVoice
                          ? 'bg-[#FF2D55] text-white'
                          : 'bg-[#0071E3]/12 text-[#0071E3] hover:bg-[#0071E3]/20 dark:bg-[#0A84FF]/20 dark:text-[#66B2FF]'
                      }`}
                    >
                      {activeWordHasVoice ? (
                        <Heart className="size-3.5 fill-current" />
                      ) : (
                        <Volume2 className="size-3.5" />
                      )}
                      Listen
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openQuickVoiceRecorder({
                          tagalog: activeWord.word,
                          tagalogStressed: activeWord.stressed,
                          english: activeWord.meaning,
                          explanation: activeWord.exampleEN,
                        });
                      }}
                      aria-label={`Record her voice for ${activeWord.word}`}
                      title="Record her real voice"
                      className="flex size-8 items-center justify-center rounded-full border border-black/[0.08] bg-black/[0.04] text-[#FF375F] transition-colors hover:bg-[#FF2D55] hover:text-white dark:border-white/[0.12] dark:bg-white/[0.08]"
                    >
                      <Mic className="size-3.5" />
                    </button>
                  </div>

                  <span className="text-[12px] font-medium text-[#6E6E73] dark:text-[#8E8E93]">
                    Reveal meaning →
                  </span>
                </div>
              </div>

              {/* BACK FACE */}
              <div className="flip-card-face flip-card-back apple-card flex flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase text-[#0A84FF]">
                    {activeWord.stressed} · Meaning
                  </span>
                  <div className="flex items-center gap-1">
                    {activeWord.segments.map((seg, i) => (
                      <span
                        key={i}
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                          seg.kind === 'affix'
                            ? 'bg-[#0A84FF]/20 text-[#0071E3] dark:text-[#66B2FF]'
                            : 'bg-black/[0.06] text-[#1D1D1F] dark:bg-white/[0.1] dark:text-white'
                        }`}
                      >
                        {seg.text}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="my-auto space-y-2.5 py-2">
                  <div className="text-[19px] font-semibold leading-snug text-[#1D1D1F] dark:text-white">
                    {activeWord.meaning}
                  </div>
                  <div className="rounded-[14px] border border-black/[0.06] bg-black/[0.035] p-3 dark:border-white/[0.08] dark:bg-white/[0.05]">
                    <div className="text-[13px] font-medium text-[#1D1D1F] dark:text-white">
                      &ldquo;{activeWord.exampleTLStressed}&rdquo;
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                      {activeWord.exampleEN}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-black/[0.06] pt-3 dark:border-white/[0.09]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addSRSCard(
                        createSRSCard({
                          id: `flip-${activeWord.word}`,
                          frontEN: activeWord.meaning,
                          backTL: activeWord.word,
                          backTLStressed: activeWord.stressed,
                          root: activeWord.root,
                          grammarNote: `${activeWord.exampleTLStressed} (${activeWord.exampleEN})`,
                          acceptedAnswers: [activeWord.word],
                        })
                      );
                    }}
                    className="apple-pill-get inline-flex items-center gap-1 px-3 py-1 text-[12px]"
                  >
                    <Plus className="size-3.5" /> Save Card
                  </button>
                  <span className="text-[12px] font-medium text-[#6E6E73] dark:text-[#8E8E93]">
                    ← Flip back
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sleek Dual Apple Activity Ring Telemetry Bar */}
          <section
            className="spatial-enter apple-card flex items-center justify-between gap-4 px-5 py-3.5"
            style={{ animationDelay: '130ms' }}
          >
            <div className="flex items-center gap-3.5">
              <div className="relative flex size-16 shrink-0 items-center justify-center">
                <svg width="64" height="64" className="-rotate-90" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={outerR}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    className="text-[#0A84FF]/20"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={outerR}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    strokeDasharray={outerC}
                    strokeDashoffset={outerOffset}
                    strokeLinecap="round"
                    className="text-[#0A84FF]"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={innerR}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    className="text-[#30D158]/20"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={innerR}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    strokeDasharray={innerC}
                    strokeDashoffset={innerOffset}
                    strokeLinecap="round"
                    className="text-[#30D158]"
                  />
                </svg>
                <span className="absolute font-mono text-[11px] font-bold text-[#1D1D1F] tabular-nums dark:text-white">
                  L{level}
                </span>
              </div>

              <div className="space-y-1 text-[12px] tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#0A84FF]" />
                  <span className="text-[#6E6E73] dark:text-[#98989D]">XP</span>
                  <span className="font-semibold text-[#1D1D1F] dark:text-white">
                    {xpIntoLevel}/250
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#30D158]" />
                  <span className="text-[#6E6E73] dark:text-[#98989D]">Course</span>
                  <span className="font-semibold text-[#1D1D1F] dark:text-white">
                    {coursePercent}%
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-right tabular-nums">
              <div>
                <div className="inline-flex items-center gap-1 text-[14px] font-bold text-[#1D1D1F] dark:text-white">
                  <Flame className="size-3.5 text-[#FF9F0A]" /> {progress.streakDays}d
                </div>
                <div className="text-[11px] text-[#86868B]">Streak</div>
              </div>
              <div className="h-7 w-px bg-black/[0.08] dark:bg-white/[0.1]" />
              <div>
                <div className="text-[14px] font-bold text-[#1D1D1F] dark:text-white">
                  {avgWpm > 0 ? avgWpm : '—'}
                </div>
                <div className="text-[11px] text-[#86868B]">WPM</div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Row 2: Live Audio Waveform Voice Studio Feature Card */}
      <section
        className="spatial-enter relative overflow-hidden rounded-[28px] bg-[#19131E] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/15"
        style={{ animationDelay: '180ms' }}
      >
        <img
          src="./art/voice-studio.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(14,10,19,0.86)_0%,rgba(14,10,19,0.56)_54%,rgba(14,10,19,0.34)_100%)]"
        />

        <div className="relative z-10 grid gap-6 p-6 sm:p-7 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[#FF6B8A]">
              <Mic className="size-3.5" /> Turo ni Mahal · Real Voice Audio
            </div>

            <h2 className="text-[24px] font-bold leading-snug text-white sm:text-[28px]">
              {voiceRecordings.length > 0
                ? `${voiceRecordings[0].speakerName}’s Voice Notes (${voiceRecordings.length})`
                : 'Learn Tagalog in her real voice'}
            </h2>

            <p className="max-w-lg text-[13px] leading-relaxed text-pretty text-white/80">
              Record phrases together with her notes. Every recording automatically replaces computer speech across lessons, flashcards, and games.
            </p>

            {/* Live Acoustic Waveform Strip */}
            <div className="flex items-center gap-3 pt-1">
              <div
                aria-hidden="true"
                className="flex h-9 items-center gap-[3px] rounded-full border border-white/15 bg-black/35 px-3.5 backdrop-blur-xl"
              >
                {WAVE_HEIGHTS.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${Math.round((h / 100) * 24)}px`,
                      animationDelay: `${(i % 7) * 0.14}s`,
                    }}
                    className={`w-[2.5px] rounded-full ${
                      wavePlaying
                        ? 'audio-bar-active bg-[#FF6B8A]'
                        : 'audio-bar bg-white/55'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate('voice-studio')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-[#1D1D1F] shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Mic className="size-3.5 text-[#FF2D55]" />
                Voice Studio
              </button>
            </div>
          </div>

          {/* Right Frosted Interactive Voice Tray */}
          <div className="rounded-[20px] border border-white/15 bg-black/40 p-4 backdrop-blur-2xl lg:col-span-6">
            {voiceRecordings.length > 0 ? (
              <div className="divide-y divide-white/10">
                {voiceRecordings.slice(0, 3).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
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
                      onClick={() => {
                        triggerWavePulse();
                        playRecordedAudio(rec.audioDataUrl, 1.0);
                      }}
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
                <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase text-white/65">
                  <span>Tap a phrase to record her voice</span>
                  <span>1-tap studio</span>
                </div>
                <div className="divide-y divide-white/10">
                  {QUICK_VOICE_STARTERS.map((item) => (
                    <div
                      key={item.tagalog}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          triggerWavePulse();
                          speak(item.tagalog);
                        }}
                        className="min-w-0 text-left hover:opacity-85"
                      >
                        <div className="truncate text-[13px] font-semibold text-white">
                          {item.tagalog}
                        </div>
                        <div className="truncate text-[11px] text-white/65">
                          {item.english}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => openQuickVoiceRecorder(item)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/12 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#FF2D55]"
                      >
                        <Mic className="size-3" /> Record
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Row 3: Spatial Practice Bento Grid */}
      <section className="spatial-enter space-y-3.5" style={{ animationDelay: '220ms' }}>
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[20px] font-bold text-[#1D1D1F] dark:text-white">
            Practice Modes
          </h2>
          <button
            type="button"
            onClick={() => navigate('exams')}
            className="text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#66B2FF]"
          >
            All Games &amp; Tests
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Word Match */}
          <button
            type="button"
            onClick={() => navigate('exams', 'match-mania')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[12px] bg-[#FF9F0A] text-white shadow-[0_6px_16px_rgba(255,159,10,0.35)]">
                  <Gamepad2 className="size-5" />
                </div>
                <span className="apple-pill-get">Play</span>
              </div>

              <div className="mt-4 space-y-1.5 rounded-[14px] border border-black/[0.05] bg-black/[0.035] p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
                <div className="flex items-center justify-between rounded-[9px] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1D1D1F] shadow-sm dark:bg-white/[0.08] dark:text-white">
                  <span>Salámat pô</span>
                  <CheckCircle2 className="size-3.5 text-[#30D158]" />
                </div>
                <div className="flex items-center justify-between rounded-[9px] bg-[#0A84FF]/15 px-2.5 py-1.5 text-[11px] font-medium text-[#0071E3] dark:text-[#66B2FF]">
                  <span>Thank you</span>
                  <span className="font-mono text-[10px]">+8 XP</span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">
                Word Match
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Pair Tagalog phrases fast
              </div>
            </div>
          </button>

          {/* Conversations */}
          <button
            type="button"
            onClick={() => navigate('roleplay')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[12px] bg-[#30D158] text-white shadow-[0_6px_16px_rgba(48,209,88,0.35)]">
                  <MessageCircle className="size-5" />
                </div>
                <span className="apple-pill-get">Open</span>
              </div>

              <div className="mt-4 space-y-1.5 rounded-[14px] border border-black/[0.05] bg-black/[0.035] p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
                <div className="w-fit rounded-[12px] rounded-bl-[4px] bg-black/[0.08] px-2.5 py-1 text-[11px] font-medium text-[#1D1D1F] dark:bg-white/[0.12] dark:text-white">
                  Anong ulam ngayon?
                </div>
                <div className="ml-auto w-fit rounded-[12px] rounded-br-[4px] bg-[#0A84FF] px-2.5 py-1 text-[11px] font-medium text-white">
                  Adobo po, Ate!
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">
                Conversations
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                6 real Filipino scenes
              </div>
            </div>
          </button>

          {/* Word Builder */}
          <button
            type="button"
            onClick={() => navigate('affix-lab')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[12px] bg-[#5E5CE6] text-white shadow-[0_6px_16px_rgba(94,92,230,0.38)]">
                  <FlaskConical className="size-5" />
                </div>
                <span className="apple-pill-get">Open</span>
              </div>

              <div className="mt-4 rounded-[14px] border border-black/[0.05] bg-black/[0.035] p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
                <div className="flex items-center gap-1 font-mono text-[11px]">
                  <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#1D1D1F] shadow-sm dark:bg-white/[0.1] dark:text-white">
                    k
                  </span>
                  <span className="rounded bg-[#5E5CE6]/25 px-1.5 py-0.5 font-semibold text-[#5E5CE6] dark:text-[#B4B3FF]">
                    -um-
                  </span>
                  <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#1D1D1F] shadow-sm dark:bg-white/[0.1] dark:text-white">
                    ain
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                  kumáin · ate (actor focus)
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">
                Word Builder
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Explore 49 Tagalog roots
              </div>
            </div>
          </button>

          {/* Flashcards */}
          <button
            type="button"
            onClick={() => navigate('srs')}
            className="apple-card apple-card-hover flex flex-col justify-between p-5 text-left"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-[12px] bg-[#0A84FF] text-white shadow-[0_6px_16px_rgba(10,132,255,0.38)]">
                  <Layers className="size-5" />
                </div>
                <span className="apple-pill-get">Review</span>
              </div>

              <div className="mt-4 rounded-[14px] border border-black/[0.05] bg-black/[0.035] p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
                <div className="truncate text-[12px] font-semibold text-[#1D1D1F] dark:text-white">
                  {dueCards[0]?.frontEN ?? 'All caught up'}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
                  <span>Active typing</span>
                  <span className="font-semibold text-[#0A84FF] dark:text-[#66B2FF]">
                    {dueCards.length} due
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">
                Flashcards
              </div>
              <div className="mt-0.5 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Spaced repetition deck
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Row 4: Course Chapters */}
      <section className="spatial-enter space-y-3.5" style={{ animationDelay: '260ms' }}>
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[20px] font-bold text-[#1D1D1F] dark:text-white">
            Course Units
          </h2>
          <button
            type="button"
            onClick={() => navigate('learn')}
            className="text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#66B2FF]"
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
                    <h3 className="mt-0.5 text-[15px] font-semibold leading-snug text-balance text-[#1D1D1F] dark:text-white">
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
                      colorClass={allDone ? 'text-[#30D158]' : 'text-[#0A84FF]'}
                    />
                    <span className="absolute font-mono text-[10px] font-semibold text-[#1D1D1F] tabular-nums dark:text-white">
                      {doneCount}/{mod.lessons.length}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
                  {mod.lessons.map((lesson, li) => {
                    const isDone = progress.completedLessonIds.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => navigate('learn', lesson.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-black/[0.04] px-3 py-1 text-[12px] font-medium text-[#1D1D1F] transition-colors hover:border-[#0A84FF] hover:bg-[#0A84FF] hover:text-white dark:border-white/[0.08] dark:bg-white/[0.07] dark:text-[#F5F5F7] dark:hover:bg-[#0A84FF]"
                      >
                        {isDone ? (
                          <CheckCircle2 className="size-3 text-[#30D158]" />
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
                    className="ml-auto inline-flex items-center gap-0.5 text-[12px] font-medium text-[#0071E3] hover:underline dark:text-[#66B2FF]"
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
