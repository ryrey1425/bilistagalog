import React from 'react';
import type { DiffToken } from '../../types';
import { cn } from '../../utils/cn';

interface DiffDisplayProps {
  tokens: DiffToken[];
  className?: string;
}

export const DiffDisplay: React.FC<DiffDisplayProps> = ({ tokens, className }) => {
  if (!tokens.length) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5 font-mono text-sm', className)}>
      {tokens.map((tok, i) => {
        if (tok.status === 'equal') {
          return (
            <span
              key={i}
              className="rounded bg-emerald-100/80 px-1.5 py-0.5 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200"
            >
              {tok.text}
            </span>
          );
        }
        if (tok.status === 'replace') {
          return (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded bg-amber-100/90 px-1.5 py-0.5 text-amber-950 dark:bg-amber-950/70 dark:text-amber-200"
            >
              <span className="line-through opacity-70">{tok.text}</span>
              <span aria-hidden="true">→</span>
              <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                {tok.expected}
              </span>
            </span>
          );
        }
        if (tok.status === 'insert') {
          return (
            <span
              key={i}
              className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-800 line-through dark:bg-rose-950/70 dark:text-rose-300"
              title="Extra word typed"
            >
              {tok.text}
            </span>
          );
        }
        return (
          <span
            key={i}
            className="rounded border border-dashed border-rose-400 bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            title="Missing expected word"
          >
            +{tok.text}
          </span>
        );
      })}
    </div>
  );
};
