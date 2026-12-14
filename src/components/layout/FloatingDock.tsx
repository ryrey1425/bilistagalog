import React from 'react';
import {
  BookOpen,
  Compass,
  FlaskConical,
  Gamepad2,
  Home,
  Layers,
  MessageCircle,
  Mic,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDueCards } from '../../engine/srs';
import type { RouteName } from '../../types';
import { cn } from '../../utils/cn';

export const FloatingDock: React.FC = () => {
  const { route, navigate, srsCards, voiceRecordings } = useApp();
  const dueCount = getDueCards(srsCards).length;

  const items: {
    id: RouteName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    accent?: 'rose';
  }[] = [
    { id: 'dashboard', label: 'Today', icon: Home },
    { id: 'learn', label: 'Lessons', icon: Compass },
    {
      id: 'voice-studio',
      label: 'Voice',
      icon: Mic,
      badge: voiceRecordings.length > 0 ? voiceRecordings.length : undefined,
      accent: 'rose',
    },
    { id: 'exams', label: 'Play', icon: Gamepad2 },
    { id: 'roleplay', label: 'Chat', icon: MessageCircle },
    { id: 'srs', label: 'Cards', icon: Layers, badge: dueCount > 0 ? dueCount : undefined },
    { id: 'affix-lab', label: 'Lab', icon: FlaskConical },
    { id: 'dictionary', label: 'Dict', icon: BookOpen },
  ];

  return (
    <nav
      aria-label="Primary app navigation"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3"
    >
      <div className="liquid-glass-pill pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1.5 sm:gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            route === item.id ||
            (item.id === 'dashboard' && route === 'fast-track');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[12px] font-semibold transition-all duration-200 sm:px-3.5',
                active
                  ? item.accent === 'rose'
                    ? 'bg-[#FF2D55] text-white shadow-[0_6px_18px_rgba(255,45,85,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]'
                    : 'bg-[#0071E3] text-white shadow-[0_6px_18px_rgba(0,113,227,0.4),inset_0_1px_0_rgba(255,255,255,0.35)] dark:bg-white/[0.18] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_8px_22px_rgba(0,0,0,0.4)]'
                  : 'text-[#6E6E73] hover:bg-black/[0.05] hover:text-[#1D1D1F] dark:text-[#A1A1AA] dark:hover:bg-white/[0.08] dark:hover:text-white'
              )}
            >
              <Icon
                className={cn(
                  'size-[15px] shrink-0',
                  !active && item.accent === 'rose' && 'text-[#FF375F]'
                )}
              />
              <span className="hidden md:inline">{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tabular-nums',
                    active
                      ? 'bg-white/25 text-white'
                      : item.accent === 'rose'
                        ? 'bg-[#FF2D55]/20 text-[#FF375F]'
                        : 'bg-black/[0.07] text-[#1D1D1F] dark:bg-white/[0.12] dark:text-[#F5F5F7]'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
