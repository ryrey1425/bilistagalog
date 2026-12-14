import React from 'react';
import { BookOpen, Compass, Dumbbell, Mic } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RouteName } from '../../types';
import { cn } from '../../utils/cn';

type DockTabId = 'path' | 'practice' | 'voice' | 'dictionary';

export const FloatingDock: React.FC = () => {
  const { route, navigate, voiceRecordings } = useApp();

  const activeTab: DockTabId =
    route === 'dashboard' || route === 'learn'
      ? 'path'
      : route === 'voice-studio'
        ? 'voice'
        : route === 'dictionary' || route === 'notes'
          ? 'dictionary'
          : route === 'settings'
            ? 'path'
            : 'practice';

  const tabs: {
    id: DockTabId;
    targetRoute: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    rose?: boolean;
  }[] = [
    { id: 'path', targetRoute: 'dashboard', label: 'Path', icon: Compass },
    { id: 'practice', targetRoute: 'exams', label: 'Practice', icon: Dumbbell },
    {
      id: 'voice',
      targetRoute: 'voice-studio',
      label: 'Her Voice',
      icon: Mic,
      badge: voiceRecordings.length > 0 ? voiceRecordings.length : undefined,
      rose: true,
    },
    { id: 'dictionary', targetRoute: 'dictionary', label: 'Dictionary', icon: BookOpen },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4"
    >
      <div className="liquid-glass-pill pointer-events-auto inline-flex items-center gap-1 rounded-full p-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.targetRoute)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200 sm:px-5',
                active
                  ? tab.rose
                    ? 'bg-[#FF2D55] text-white shadow-[0_6px_18px_rgba(255,45,85,0.42),inset_0_1px_0_rgba(255,255,255,0.35)]'
                    : 'bg-[#0071E3] text-white shadow-[0_6px_18px_rgba(0,113,227,0.38),inset_0_1px_0_rgba(255,255,255,0.35)] dark:bg-white/[0.18] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_20px_rgba(0,0,0,0.4)]'
                  : 'text-[#6E6E73] hover:bg-black/[0.05] hover:text-[#1D1D1F] dark:text-[#A1A1AA] dark:hover:bg-white/[0.08] dark:hover:text-white'
              )}
            >
              <Icon
                className={cn(
                  'size-[16px] shrink-0',
                  !active && tab.rose && 'text-[#FF375F]'
                )}
              />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tabular-nums',
                    active ? 'bg-white/25 text-white' : 'bg-[#FF2D55]/20 text-[#FF375F]'
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
