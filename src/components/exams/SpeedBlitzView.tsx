import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, Play, RotateCcw, SkipForward, Timer, Trophy, Zap } from 'lucide-react';
import { SPEED_BLITZ_POOL, VERB_GAUNTLET_POOL } from '../../data/exams';
import { useApp } from '../../context/AppContext';
import { gradeAnswer } from '../../engine/grader';
import { playSfx } from '../../engine/audio';
import { cn } from '../../utils/cn';

interface SpeedBlitzViewProps {
  mode: 'blitz' | 'gauntlet';
  onBack?: () => void;
  embedded?: boolean;
  onFinishEmbedded?: () => void;
}

export const SpeedBlitzView: React.FC<SpeedBlitzViewProps> = ({
  mode,
  onBack,
  embedded = false,
  onFinishEmbedded,
}) => {
  const { settings, progress, updateSpeedBest, addXp, recordTypingStats } = useApp();

  const [phase, setPhase] = useState<'ready' | 'running' | 'done'>('ready');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [flash, setFlash] = useState<'hit' | 'miss' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [order, setOrder] = useState<number[]>(() => {
    const len = mode === 'blitz' ? SPEED_BLITZ_POOL.length : VERB_GAUNTLET_POOL.length;
    return Array.from({ length: len }, (_, i) => i);
  });

  const startRound = () => {
    const len = mode === 'blitz' ? SPEED_BLITZ_POOL.length : VERB_GAUNTLET_POOL.length;
    const shuffled = Array.from({ length: len }, (_, i) => i).sort(() => Math.random() - 0.5);
    setOrder(shuffled);
    setIdx(0);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setHits(0);
    setAttempts(0);
    setTypedChars(0);
    setInput('');
    setSecondsLeft(60);
    setPhase('running');
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      const wpm = Math.round(typedChars / 5);
      const acc = attempts > 0 ? Math.round((hits / attempts) * 100) : 0;
      updateSpeedBest(mode, { score, wpm, combo: maxCombo });
      if (attempts > 0) recordTypingStats(wpm, acc);
      addXp(Math.max(15, Math.round(score / 4)));
      playSfx('exam-pass', settings.soundEnabled);
      setPhase('done');
      return;
    }
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [phase, secondsLeft, typedChars, attempts, hits, score, maxCombo, mode, updateSpeedBest, recordTypingStats, addXp, settings.soundEnabled]);

  const itemIndex = order[idx % order.length] ?? 0;
  const blitzItem = SPEED_BLITZ_POOL[itemIndex];
  const gauntletItem = VERB_GAUNTLET_POOL[itemIndex];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'running') return;

    const target = mode === 'blitz' ? blitzItem.target : gauntletItem.target;
    const accepted = mode === 'blitz' ? blitzItem.accepted : [gauntletItem.target];
    const g = gradeAnswer(input, target, accepted, { strictFormal: false });

    setAttempts((a) => a + 1);
    if (g.isCorrect) {
      const nextCombo = combo + 1;
      const mult = Math.min(4, 1 + Math.floor(nextCombo / 3));
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setHits((h) => h + 1);
      setScore((s) => s + 10 * mult);
      setTypedChars((c) => c + input.trim().length);
      setFlash('hit');
      playSfx(nextCombo % 4 === 0 ? 'streak' : 'correct', settings.soundEnabled);
      setIdx((i) => i + 1);
      setInput('');
    } else {
      setCombo(0);
      setFlash('miss');
      playSfx('error', settings.soundEnabled);
    }
    window.setTimeout(() => setFlash(null), 260);
  };

  const handleSkip = () => {
    setCombo(0);
    setAttempts((a) => a + 1);
    setIdx((i) => i + 1);
    setInput('');
    inputRef.current?.focus();
  };

  const best = mode === 'blitz' ? progress.speedBlitzBest : progress.gauntletBest;
  const multiplier = Math.min(4, 1 + Math.floor(combo / 3));

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
      {!embedded && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
        >
          <ArrowLeft className="size-3.5" />
          Back to Exam Center
        </button>
      )}

      {phase === 'ready' && (
        <div className="py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Zap className="size-7" />
          </div>
          <h2 className="mt-3 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
            {mode === 'blitz' ? '60-Second Tagalog Speed Blitz' : '60-Second Verb Conjugation Gauntlet'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-pretty text-slate-600 dark:text-slate-300">
            {mode === 'blitz'
              ? 'Type high-frequency Tagalog survival sentences as fast as possible. Chain streaks for up to 4x combo multipliers!'
              : 'Rapid-fire root + affix + aspect conjugation across -um-, mag-, ma-, -in, i-, and -an verbs!'}
          </p>

          <div className="mx-auto mt-5 flex max-w-sm justify-center gap-4 rounded-xl bg-ivory-50 p-3 text-xs tabular-nums dark:bg-midnight-950">
            <div>
              <div className="font-bold text-slate-900 dark:text-slate-100">{best.score}</div>
              <div className="text-slate-500">Best Score</div>
            </div>
            <div>
              <div className="font-bold text-emerald-700 dark:text-emerald-400">{best.wpm} WPM</div>
              <div className="text-slate-500">Peak WPM</div>
            </div>
            <div>
              <div className="font-bold text-amber-700 dark:text-amber-400">{best.combo}x</div>
              <div className="text-slate-500">Best Streak</div>
            </div>
          </div>

          <button
            type="button"
            onClick={startRound}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-600"
          >
            <Play className="size-4" />
            Start 60-Second Sprint
          </button>
        </div>
      )}

      {phase === 'running' && (
        <div className="space-y-4">
          {/* HUD */}
          <div className="flex items-center justify-between rounded-xl bg-ivory-50 px-4 py-3 tabular-nums dark:bg-midnight-950">
            <div className="flex items-center gap-2 font-mono text-lg font-extrabold text-slate-900 dark:text-slate-50">
              <Timer className={cn('size-5', secondsLeft <= 10 ? 'text-rose-600' : 'text-emerald-600')} />
              <span>{secondsLeft}s</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                <Flame className="size-3.5" /> {combo} streak ({multiplier}x)
              </span>
              <span className="font-mono text-base text-emerald-700 dark:text-emerald-400">
                {score} pts
              </span>
            </div>
          </div>

          {/* Active Prompt */}
          <div
            className={cn(
              'rounded-xl border-2 p-5 transition-colors duration-150',
              flash === 'hit'
                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                : flash === 'miss'
                  ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40'
                  : 'border-ivory-200 bg-ivory-50/70 dark:border-slate-800 dark:bg-midnight-950'
            )}
          >
            {mode === 'blitz' ? (
              <>
                <span className="rounded bg-ivory-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {blitzItem.tag}
                </span>
                <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {blitzItem.prompt}
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    Root: {gauntletItem.root}
                  </span>
                  <span className="rounded bg-sky-100 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-900 dark:bg-sky-950 dark:text-sky-300">
                    Affix: {gauntletItem.affix}
                  </span>
                  <span className="rounded bg-amber-100 px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                    {gauntletItem.aspect}
                  </span>
                </div>
                <div className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">
                  &ldquo;{gauntletItem.english}&rdquo;
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pattern: {gauntletItem.ruleHint}
                </div>
              </>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type fast & hit Enter..."
              className="flex-1 rounded-xl border border-ivory-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={handleSkip}
              title="Skip item"
              className="inline-flex items-center gap-1 rounded-xl border border-ivory-300 px-3.5 text-xs font-semibold text-slate-600 hover:bg-ivory-100 dark:border-slate-700 dark:text-slate-300"
            >
              <SkipForward className="size-4" />
              Skip
            </button>
          </form>

          {flash === 'miss' && (
            <div className="text-center font-mono text-xs font-semibold text-rose-700 dark:text-rose-400">
              Target: {mode === 'blitz' ? blitzItem.targetStressed : gauntletItem.targetStressed}
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <Trophy className="size-7" />
          </div>
          <h2 className="mt-3 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
            Time&apos;s Up! Solid Reflexes
          </h2>
          <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3 tabular-nums">
            <div className="rounded-xl bg-ivory-50 p-3 dark:bg-midnight-950">
              <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {score}
              </div>
              <div className="text-xs text-slate-500">Score</div>
            </div>
            <div className="rounded-xl bg-ivory-50 p-3 dark:bg-midnight-950">
              <div className="text-2xl font-extrabold text-sky-700 dark:text-sky-400">
                {Math.round(typedChars / 5)}
              </div>
              <div className="text-xs text-slate-500">WPM</div>
            </div>
            <div className="rounded-xl bg-ivory-50 p-3 dark:bg-midnight-950">
              <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-400">
                {hits}/{attempts}
              </div>
              <div className="text-xs text-slate-500">Hits</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startRound}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200"
            >
              <RotateCcw className="size-4" />
              Run Again
            </button>
            {embedded && onFinishEmbedded && (
              <button
                type="button"
                onClick={onFinishEmbedded}
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Complete Fast-Track (+100 XP) →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
