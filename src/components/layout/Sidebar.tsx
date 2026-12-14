import React from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  FlaskConical,
  Gamepad2,
  Heart,
  Home,
  Layers,
  MessageCircleHeart,
  Mic,
  Moon,
  Palette,
  Search,
  Settings,
  Sparkles,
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
import { TarsiMascot } from '../shared/TarsiMascot';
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

  const playItems: {
    id: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
    tone: string;
    activeTone: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: Home,
      tone: 'text-teal-600 bg-teal-100/80 dark:bg-teal-950/70 dark:text-teal-300',
      activeTone: 'bg-teal-500 border-teal-700 text-white',
    },
    {
      id: 'learn',
      label: 'Island Path',
      icon: Compass,
      tone: 'text-emerald-600 bg-emerald-100/80 dark:bg-emerald-950/70 dark:text-emerald-300',
      activeTone: 'bg-emerald-500 border-emerald-700 text-white',
    },
    {
      id: 'voice-studio',
      label: "Mahal's Voice",
      icon: Mic,
      badge: voiceRecordings.length > 0 ? `${voiceRecordings.length} ♥` : 'NEW',
      tone: 'text-rose-600 bg-rose-100/90 dark:bg-rose-950/70 dark:text-rose-300',
      activeTone: 'bg-rose-500 border-rose-700 text-white',
    },
    {
      id: 'fast-track',
      label: '15-Min Quest',
      icon: Zap,
      tone: 'text-amber-600 bg-amber-100/90 dark:bg-amber-950/70 dark:text-amber-300',
      activeTone: 'bg-amber-500 border-amber-700 text-white',
    },
    {
      id: 'exams',
      label: 'Games & Quizzes',
      icon: Gamepad2,
      tone: 'text-orange-600 bg-orange-100/90 dark:bg-orange-950/70 dark:text-orange-300',
      activeTone: 'bg-orange-500 border-orange-700 text-white',
    },
    {
      id: 'roleplay',
      label: 'Story Roleplay',
      icon: MessageCircleHeart,
      tone: 'text-sky-600 bg-sky-100/90 dark:bg-sky-950/70 dark:text-sky-300',
      activeTone: 'bg-sky-500 border-sky-700 text-white',
    },
  ];

  const toolItems: {
    id: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
  }[] = [
    { id: 'affix-lab', label: 'Affix Playground', icon: FlaskConical },
    { id: 'srs', label: 'Flashcard Deck', icon: Layers, badge: dueCount > 0 ? dueCount : undefined },
    { id: 'dictionary', label: 'Dictionary', icon: BookOpen },
    { id: 'notes', label: 'My Notebook', icon: BookMarked, badge: notes.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (id: RouteName) => {
    navigate(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-white px-3.5 py-4 dark:bg-midnight-900">
      <div>
        {/* Cheerful Mascot Brand */}
        <div className="flex items-center justify-between pb-4">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <TarsiMascot mood="happy" size="sm" />
            <div>
              <div className="font-display text-xl font-bold leading-none text-slate-900 dark:text-slate-50">
                Bilis<span className="text-teal-600 dark:text-teal-400">Tagalog</span>
              </div>
              <div className="mt-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                Play &amp; Speak Filipino!
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-amber-50 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Playful Search Bar */}
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            openDictionaryModal('');
          }}
          className="mb-4 flex w-full items-center justify-between rounded-2xl border-2 border-amber-200/80 bg-ivory-50 px-3 py-2 text-xs font-semibold text-slate-500 transition-colors hover:border-teal-400 hover:text-slate-800 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-400"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5 text-teal-600 dark:text-teal-400" />
            Look up any word...
          </span>
          <kbd className="rounded-lg bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
            Ctrl K
          </kbd>
        </button>

        {/* Section 1: Play & Learn */}
        <div className="mb-1.5 px-2 text-[11px] font-extrabold uppercase text-amber-700/80 dark:text-amber-400/80">
          Play &amp; Learn
        </div>
        <nav className="space-y-1" aria-label="Play and learn navigation">
          {playItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-2xl border-2 px-2.5 py-2 text-sm font-bold transition-all duration-150',
                  active
                    ? cn('border-b-4 shadow-sm', item.activeTone)
                    : 'border-transparent text-slate-700 hover:bg-ivory-100/80 dark:text-slate-200 dark:hover:bg-midnight-800/80'
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span
                    className={cn(
                      'flex size-7 shrink-0 items-center justify-center rounded-xl',
                      active ? 'bg-white/25 text-white' : item.tone
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-extrabold',
                      active
                        ? 'bg-white/25 text-white'
                        : item.id === 'voice-studio'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200'
                          : 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Section 2: Toolkit */}
        <div className="mb-1.5 mt-4 px-2 text-[11px] font-extrabold uppercase text-slate-400">
          Playground &amp; Tools
        </div>
        <nav className="space-y-0.5" aria-label="Toolkit navigation">
          {toolItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-bold transition-colors',
                  active
                    ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-200'
                    : 'text-slate-600 hover:bg-ivory-100/70 dark:text-slate-300 dark:hover:bg-midnight-800/70'
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-amber-900 tabular-nums dark:bg-amber-950 dark:text-amber-200">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Friendly Quick Controls */}
      <div className="mt-4 space-y-2 rounded-2xl border-2 border-amber-200/70 bg-ivory-50 p-2.5 dark:border-slate-800 dark:bg-midnight-950">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
            Quick Switches
          </span>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-500">
            <Heart className="size-2.5 fill-current" /> {voiceRecordings.length} clips
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() =>
              updateSettings({
                diacriticMode: settings.diacriticMode === 'learner' ? 'native' : 'learner',
              })
            }
            className={cn(
              'flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-colors',
              settings.diacriticMode === 'learner'
                ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                : 'border-amber-200/70 bg-white text-slate-600 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-300'
            )}
          >
            <Type className="size-3" />
            {settings.diacriticMode === 'learner' ? 'á Stress' : 'Plain'}
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ colorGrammar: !settings.colorGrammar })}
            className={cn(
              'flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-colors',
              settings.colorGrammar
                ? 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200'
                : 'border-amber-200/70 bg-white text-slate-600 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-300'
            )}
          >
            <Palette className="size-3" />
            {settings.colorGrammar ? 'Colors' : 'Hard'}
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({
                registerMode: settings.registerMode === 'colloquial' ? 'formal' : 'colloquial',
              })
            }
            className="flex items-center justify-center gap-1 rounded-xl border border-amber-200/70 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
          >
            <Sparkles className="size-3 text-amber-500" />
            {settings.registerMode === 'colloquial' ? 'Street' : 'Formal'}
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({ speechRate: settings.speechRate === 1.0 ? 0.75 : 1.0 })
            }
            className="flex items-center justify-center gap-1 rounded-xl border border-amber-200/70 bg-white px-2 py-1.5 font-mono text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
          >
            {settings.speechRate === 0.75 ? '🐢 0.75x' : '⚡ 1.0x'}
          </button>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-amber-200/70 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
          >
            {settings.soundEnabled ? (
              <>
                <Volume2 className="size-3 text-teal-600" /> SFX
              </>
            ) : (
              <>
                <VolumeX className="size-3 text-slate-400" /> Muted
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            aria-label="Toggle dark or light mode"
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-amber-200/70 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="size-3 text-amber-400" /> Sunny
              </>
            ) : (
              <>
                <Moon className="size-3 text-indigo-500" /> Night
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r-2 border-amber-200/60 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-dvh">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-72 max-w-[85vw] shadow-2xl">{content}</div>
          <button
            type="button"
            aria-label="Close mobile menu backdrop"
            onClick={onCloseMobile}
            className="flex-1 bg-slate-950/45"
          />
        </div>
      )}
    </>
  );
};
