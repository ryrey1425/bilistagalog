import React from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  FlaskConical,
  Gamepad2,
  Home,
  Layers,
  MessageCircle,
  Mic,
  Moon,
  Palette,
  Search,
  Settings,
  Sun,
  Type,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDueCards } from '../../engine/srs';
import type { RouteName } from '../../types';
import { cn } from '../../utils/cn';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const {
    route,
    navigate,
    settings,
    updateSettings,
    srsCards,
    notes,
    voiceRecordings,
    openDictionaryModal,
  } = useApp();

  const dueCount = getDueCards(srsCards).length;

  const mainItems: {
    id: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Today', icon: Home },
    { id: 'learn', label: 'Lessons', icon: Compass },
    { id: 'fast-track', label: 'Daily 15 Min', icon: Zap },
    {
      id: 'voice-studio',
      label: 'Voice Notes',
      icon: Mic,
      badge: voiceRecordings.length > 0 ? voiceRecordings.length : undefined,
    },
    { id: 'exams', label: 'Games & Tests', icon: Gamepad2 },
    { id: 'roleplay', label: 'Conversations', icon: MessageCircle },
  ];

  const referenceItems: {
    id: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'srs', label: 'Flashcards', icon: Layers, badge: dueCount > 0 ? dueCount : undefined },
    { id: 'affix-lab', label: 'Word Builder', icon: FlaskConical },
    { id: 'dictionary', label: 'Dictionary', icon: BookOpen },
    { id: 'notes', label: 'Notes', icon: BookMarked, badge: notes.length > 0 ? notes.length : undefined },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (id: RouteName) => {
    navigate(id);
    onCloseMobile();
  };

  const renderNavItem = (item: {
    id: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }) => {
    const Icon = item.icon;
    const active = route === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNav(item.id)}
        className={cn(
          'flex w-full items-center justify-between rounded-[10px] px-2.5 py-[7px] text-[13px] font-medium transition-colors',
          active
            ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
            : 'text-[#1D1D1F]/85 hover:bg-black/[0.045] dark:text-[#F5F5F7]/85 dark:hover:bg-white/[0.07]'
        )}
      >
        <span className="flex items-center gap-2.5 truncate">
          <Icon
            className={cn(
              'size-[16px] shrink-0',
              active ? 'text-white' : 'text-[#0071E3] dark:text-[#0A84FF]'
            )}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge !== undefined && (
          <span
            className={cn(
              'min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold tabular-nums',
              active
                ? 'bg-white/20 text-white'
                : 'bg-black/[0.06] text-[#6E6E73] dark:bg-white/[0.1] dark:text-[#98989D]'
            )}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const content = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-[#FBFBFD] px-3 py-4 dark:bg-[#161618]">
      <div>
        {/* Minimal Apple-style App Mark */}
        <div className="flex items-center justify-between px-1.5 pb-4">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex size-8 items-center justify-center rounded-[9px] bg-[#0071E3] text-[14px] font-bold text-white shadow-sm dark:bg-[#0A84FF]">
              BT
            </div>
            <div>
              <div className="text-[14px] font-semibold leading-none text-[#1D1D1F] dark:text-[#F5F5F7]">
                BilisTagalog
              </div>
              <div className="mt-0.5 text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                Tagalog
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#6E6E73] hover:bg-black/[0.05] lg:hidden dark:text-[#98989D] dark:hover:bg-white/[0.08]"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Spotlight-style Search Trigger */}
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            openDictionaryModal('');
          }}
          className="mb-4 flex w-full items-center justify-between rounded-[10px] bg-black/[0.045] px-2.5 py-1.5 text-[12px] text-[#6E6E73] transition-colors hover:bg-black/[0.075] dark:bg-white/[0.07] dark:text-[#98989D] dark:hover:bg-white/[0.11]"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5" />
            <span>Search</span>
          </span>
          <kbd className="font-mono text-[10px] opacity-75">⌘K</kbd>
        </button>

        {/* Primary Navigation */}
        <div className="mb-1 px-2.5 text-[11px] font-semibold text-[#86868B] dark:text-[#6E6E73]">
          Learn
        </div>
        <nav className="space-y-0.5" aria-label="Learn navigation">
          {mainItems.map(renderNavItem)}
        </nav>

        {/* Reference Navigation */}
        <div className="mb-1 mt-5 px-2.5 text-[11px] font-semibold text-[#86868B] dark:text-[#6E6E73]">
          Library
        </div>
        <nav className="space-y-0.5" aria-label="Library navigation">
          {referenceItems.map(renderNavItem)}
        </nav>
      </div>

      {/* Quiet Compact Control Strip */}
      <div className="mt-5 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() =>
              updateSettings({
                diacriticMode: settings.diacriticMode === 'learner' ? 'native' : 'learner',
              })
            }
            className={cn(
              'flex items-center justify-center gap-1 rounded-[8px] px-2 py-1.5 text-[11px] font-medium transition-colors',
              settings.diacriticMode === 'learner'
                ? 'bg-[#0071E3]/[0.1] text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]'
                : 'bg-black/[0.04] text-[#6E6E73] hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-[#98989D]'
            )}
          >
            <Type className="size-3" />
            {settings.diacriticMode === 'learner' ? 'Accents' : 'Plain'}
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ colorGrammar: !settings.colorGrammar })}
            className={cn(
              'flex items-center justify-center gap-1 rounded-[8px] px-2 py-1.5 text-[11px] font-medium transition-colors',
              settings.colorGrammar
                ? 'bg-[#0071E3]/[0.1] text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]'
                : 'bg-black/[0.04] text-[#6E6E73] hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-[#98989D]'
            )}
          >
            <Palette className="size-3" />
            {settings.colorGrammar ? 'Grammar' : 'Minimal'}
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({
                registerMode: settings.registerMode === 'colloquial' ? 'formal' : 'colloquial',
              })
            }
            className="flex items-center justify-center rounded-[8px] bg-black/[0.04] px-2 py-1.5 text-[11px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-[#F5F5F7]"
          >
            {settings.registerMode === 'colloquial' ? 'Spoken' : 'Formal'}
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({ speechRate: settings.speechRate === 1.0 ? 0.75 : 1.0 })
            }
            className="flex items-center justify-center rounded-[8px] bg-black/[0.04] px-2 py-1.5 font-mono text-[11px] font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-[#F5F5F7]"
          >
            {settings.speechRate === 0.75 ? '0.75x' : '1.0x'}
          </button>
        </div>

        <div className="mt-1.5 flex gap-1.5">
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="flex flex-1 items-center justify-center gap-1 rounded-[8px] bg-black/[0.04] px-2 py-1.5 text-[11px] font-medium text-[#6E6E73] transition-colors hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-[#98989D]"
          >
            {settings.soundEnabled ? (
              <>
                <Volume2 className="size-3" /> Sound
              </>
            ) : (
              <>
                <VolumeX className="size-3" /> Muted
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            aria-label="Toggle dark or light mode"
            className="flex flex-1 items-center justify-center gap-1 rounded-[8px] bg-black/[0.04] px-2 py-1.5 text-[11px] font-medium text-[#6E6E73] transition-colors hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-[#98989D]"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="size-3" /> Light
              </>
            ) : (
              <>
                <Moon className="size-3" /> Dark
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[236px] shrink-0 border-r border-black/[0.06] lg:block dark:border-white/[0.08]">
        <div className="sticky top-0 h-dvh">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-[260px] max-w-[85vw] shadow-2xl">{content}</div>
          <button
            type="button"
            aria-label="Close mobile menu backdrop"
            onClick={onCloseMobile}
            className="flex-1 bg-black/30 backdrop-blur-[2px]"
          />
        </div>
      )}
    </>
  );
};
