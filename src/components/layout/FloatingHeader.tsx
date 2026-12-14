import React, { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  Flame,
  Moon,
  Palette,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';

export const FloatingHeader: React.FC = () => {
  const {
    progress,
    settings,
    updateSettings,
    openDictionaryModal,
    notesDrawerOpen,
    setNotesDrawerOpen,
    navigate,
  } = useApp();

  const [controlsOpen, setControlsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!controlsOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setControlsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setControlsOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [controlsOpen]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-30 px-3 sm:px-6">
      <div className="pointer-events-auto mx-auto flex max-w-[960px] items-center justify-between gap-3">
        {/* Left: Clean Brand Pill */}
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="liquid-glass-pill inline-flex shrink-0 items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 transition-transform hover:scale-[1.01] active:scale-[0.98]"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-[#0071E3] text-[12px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] dark:bg-[#0A84FF]">
            BT
          </span>
          <span className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            BilisTagalog
          </span>
        </button>

        {/* Right: Minimal Utility Pill (Search icon, Notes icon, Streak, Dark/White, Settings) */}
        <div className="relative flex shrink-0 items-center" ref={popoverRef}>
          <div className="liquid-glass-pill inline-flex items-center gap-0.5 rounded-full p-1">
            <button
              type="button"
              onClick={() => openDictionaryModal('')}
              aria-label="Search Tagalog dictionary"
              title="Search dictionary (Ctrl+K)"
              className="rounded-full p-1.5 text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:bg-white/[0.1] dark:hover:text-white"
            >
              <Search className="size-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setNotesDrawerOpen(!notesDrawerOpen)}
              aria-label="Quick study notes"
              title="Quick Notes (Alt+N)"
              className="rounded-full p-1.5 text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:bg-white/[0.1] dark:hover:text-white"
            >
              <BookMarked className="size-3.5" />
            </button>

            <div className="mx-1 h-3.5 w-px bg-black/[0.08] dark:bg-white/[0.14]" />

            <div
              className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 text-[12px] font-semibold text-[#1D1D1F] tabular-nums dark:text-[#F5F5F7]"
              title="Daily streak"
            >
              <Flame className="size-3.5 text-[#FF9F0A]" />
              <span>{progress.streakDays}d</span>
            </div>

            <div className="mx-1 h-3.5 w-px bg-black/[0.08] dark:bg-white/[0.14]" />

            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label={
                settings.theme === 'dark'
                  ? 'Switch to light white mode'
                  : 'Switch to spatial dark mode'
              }
              title={settings.theme === 'dark' ? 'Light (White) mode' : 'Dark mode'}
              className="rounded-full p-1.5 text-[#1D1D1F] transition-colors hover:bg-black/[0.06] dark:text-[#F5F5F7] dark:hover:bg-white/[0.1]"
            >
              {settings.theme === 'dark' ? (
                <Sun className="size-3.5 text-[#FF9F0A]" />
              ) : (
                <Moon className="size-3.5 text-[#5856D6]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setControlsOpen((o) => !o)}
              aria-label="Display options and settings"
              aria-expanded={controlsOpen}
              className={cn(
                'rounded-full p-1.5 transition-colors',
                controlsOpen
                  ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                  : 'text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:bg-white/[0.1] dark:hover:text-white'
              )}
            >
              <SlidersHorizontal className="size-3.5" />
            </button>
          </div>

          {controlsOpen && (
            <div
              role="dialog"
              aria-label="Display options"
              className="liquid-glass-pill absolute right-0 top-12 w-[min(18rem,calc(100vw-1.5rem))] rounded-[24px] p-4"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase text-[#6E6E73] dark:text-[#98989D]">
                  Display &amp; Audio
                </span>
                <span className="font-mono text-[11px] text-[#86868B] tabular-nums">
                  {progress.xp} XP
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({
                      diacriticMode: settings.diacriticMode === 'learner' ? 'native' : 'learner',
                    })
                  }
                  className={cn(
                    'flex flex-col items-start gap-1 rounded-[16px] border p-3 text-left transition-colors',
                    settings.diacriticMode === 'learner'
                      ? 'border-[#0A84FF]/40 bg-[#0A84FF]/15 text-[#0071E3] dark:text-[#66B2FF]'
                      : 'border-black/[0.06] bg-black/[0.04] text-[#6E6E73] dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-[#98989D]'
                  )}
                >
                  <Type className="size-4" />
                  <div className="text-[12px] font-semibold">
                    {settings.diacriticMode === 'learner' ? 'Accents On' : 'Plain Text'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => updateSettings({ colorGrammar: !settings.colorGrammar })}
                  className={cn(
                    'flex flex-col items-start gap-1 rounded-[16px] border p-3 text-left transition-colors',
                    settings.colorGrammar
                      ? 'border-[#34C759]/40 bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                      : 'border-black/[0.06] bg-black/[0.04] text-[#6E6E73] dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-[#98989D]'
                  )}
                >
                  <Palette className="size-4" />
                  <div className="text-[12px] font-semibold">
                    {settings.colorGrammar ? 'Grammar Colors' : 'Plain Colors'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateSettings({
                      registerMode: settings.registerMode === 'colloquial' ? 'formal' : 'colloquial',
                    })
                  }
                  className="flex flex-col items-start gap-1 rounded-[16px] border border-black/[0.06] bg-black/[0.04] p-3 text-left text-[#1D1D1F] transition-colors hover:bg-black/[0.08] dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-[#F5F5F7] dark:hover:bg-white/[0.1]"
                >
                  <span className="text-[10px] font-semibold uppercase text-[#86868B]">Style</span>
                  <div className="text-[12px] font-semibold">
                    {settings.registerMode === 'colloquial' ? 'Everyday Spoken' : 'Formal Filipino'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateSettings({ speechRate: settings.speechRate === 1.0 ? 0.75 : 1.0 })
                  }
                  className="flex flex-col items-start gap-1 rounded-[16px] border border-black/[0.06] bg-black/[0.04] p-3 text-left text-[#1D1D1F] transition-colors hover:bg-black/[0.08] dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-[#F5F5F7] dark:hover:bg-white/[0.1]"
                >
                  <span className="text-[10px] font-semibold uppercase text-[#86868B]">Speed</span>
                  <div className="font-mono text-[12px] font-semibold">
                    {settings.speechRate === 0.75 ? '0.75x Slow' : '1.0x Normal'}
                  </div>
                </button>
              </div>

              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px] border border-black/[0.06] bg-black/[0.04] py-2 text-[12px] font-medium text-[#1D1D1F] dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-[#F5F5F7]"
                >
                  {settings.soundEnabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
                  {settings.soundEnabled ? 'Sound On' : 'Muted'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setControlsOpen(false);
                    navigate('settings');
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px] border border-black/[0.06] bg-black/[0.04] py-2 text-[12px] font-semibold text-[#1D1D1F] dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-white"
                >
                  <Settings className="size-3.5" />
                  Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
