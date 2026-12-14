import React from 'react';
import { BookMarked, Flame, Heart, Menu, Mic, Search, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    progress,
    openDictionaryModal,
    notesDrawerOpen,
    setNotesDrawerOpen,
    notes,
    voiceRecordings,
    navigate,
  } = useApp();

  const level = Math.floor(progress.xp / 250) + 1;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b-2 border-amber-200/60 bg-ivory-50/95 px-4 py-2.5 backdrop-blur-sm lg:px-8 dark:border-slate-800 dark:bg-midnight-950/95">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-xl border-2 border-amber-200 bg-white p-2 text-slate-700 lg:hidden dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
        >
          <Menu className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => openDictionaryModal('')}
          className="hidden items-center gap-2 whitespace-nowrap rounded-2xl border-2 border-amber-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-500 transition-colors hover:border-teal-400 hover:text-slate-800 sm:inline-flex dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-400"
        >
          <Search className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
          <span>Search 980+ words</span>
          <kbd className="rounded-lg bg-ivory-100 px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-800">
            Ctrl+K
          </kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {/* Quick jump to Mahal's Voice Studio */}
        <button
          type="button"
          onClick={() => navigate('voice-studio')}
          title="Open Mahal's Voice Studio"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <Mic className="size-3.5 shrink-0" />
          <span className="hidden md:inline">Mahal&apos;s Voice</span>
          <span className="inline-flex items-center gap-0.5 font-mono text-[11px] tabular-nums">
            <Heart className="size-3 fill-current" /> {voiceRecordings.length}
          </span>
        </button>

        {/* Quick Notes Scratchpad */}
        <button
          type="button"
          onClick={() => setNotesDrawerOpen(!notesDrawerOpen)}
          title="Open Quick Study Notes Scratchpad (Alt+N)"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-amber-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:border-teal-400 hover:text-teal-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
        >
          <BookMarked className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
          <span className="hidden sm:inline">Notes</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-300">
            {notes.length}
          </span>
        </button>

        {/* Streak */}
        <div
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-amber-300 bg-amber-100 px-2.5 py-1.5 text-xs font-extrabold text-amber-900 tabular-nums dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
          title="Daily learning streak"
        >
          <Flame className="size-3.5 shrink-0 fill-amber-500 text-amber-600" />
          <span>{progress.streakDays}d</span>
        </div>

        {/* XP */}
        <div
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-teal-300 bg-teal-50 px-2.5 py-1.5 text-xs font-extrabold text-teal-900 tabular-nums dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
          title="Level and XP"
        >
          <Sparkles className="size-3.5 shrink-0 text-teal-600 dark:text-teal-300" />
          <span>Lv {level}</span>
          <span className="opacity-50">·</span>
          <span>{progress.xp} XP</span>
        </div>
      </div>
    </header>
  );
};
