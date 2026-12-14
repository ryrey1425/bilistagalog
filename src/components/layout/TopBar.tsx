import React from 'react';
import { BookMarked, Flame, Menu, Mic, Search } from 'lucide-react';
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
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-black/[0.06] bg-ivory-50/85 px-5 backdrop-blur-xl lg:px-10 dark:border-white/[0.08] dark:bg-midnight-950/85">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-[#1D1D1F] hover:bg-black/[0.05] lg:hidden dark:text-[#F5F5F7] dark:hover:bg-white/[0.08]"
        >
          <Menu className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => openDictionaryModal('')}
          className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-black/[0.05] px-3.5 py-1.5 text-[12px] font-medium text-[#6E6E73] transition-colors hover:bg-black/[0.08] hover:text-[#1D1D1F] sm:inline-flex dark:bg-white/[0.08] dark:text-[#98989D] dark:hover:bg-white/[0.12] dark:hover:text-[#F5F5F7]"
        >
          <Search className="size-3.5 shrink-0" />
          <span>Search dictionary</span>
          <kbd className="ml-1 font-mono text-[10px] opacity-65">Ctrl+K</kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => navigate('voice-studio')}
          title="Voice Notes"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.05] dark:text-[#F5F5F7] dark:hover:bg-white/[0.08]"
        >
          <Mic className="size-3.5 shrink-0 text-[#FF2D55]" />
          <span className="hidden md:inline">Voice</span>
          <span className="text-[11px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
            {voiceRecordings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setNotesDrawerOpen(!notesDrawerOpen)}
          title="Quick Notes (Alt+N)"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.05] dark:text-[#F5F5F7] dark:hover:bg-white/[0.08]"
        >
          <BookMarked className="size-3.5 shrink-0 text-[#6E6E73] dark:text-[#98989D]" />
          <span className="hidden sm:inline">Notes</span>
          <span className="text-[11px] text-[#6E6E73] tabular-nums dark:text-[#98989D]">
            {notes.length}
          </span>
        </button>

        <div className="mx-1 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

        <div
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-black/[0.045] px-3 py-1 text-[12px] font-medium text-[#1D1D1F] tabular-nums dark:bg-white/[0.08] dark:text-[#F5F5F7]"
          title="Daily streak and XP"
        >
          <span className="inline-flex items-center gap-1">
            <Flame className="size-3.5 shrink-0 text-[#FF9500]" />
            {progress.streakDays}d
          </span>
          <span className="text-[#86868B]">·</span>
          <span className="text-[#6E6E73] dark:text-[#98989D]">
            Lv {level} · {progress.xp} XP
          </span>
        </div>
      </div>
    </header>
  );
};
