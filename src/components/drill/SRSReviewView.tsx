import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  computeCardMastery,
  computeRootMasteryMap,
  createSRSCard,
  getDueCards,
  getLeechCards,
  previewNextInterval,
} from '../../engine/srs';
import { gradeAnswer } from '../../engine/grader';
import { playSfx } from '../../engine/audio';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { DiffDisplay } from '../shared/DiffDisplay';
import type { GradeResult, SRSCard, SRSRating } from '../../types';
import { cn } from '../../utils/cn';

const RATING_BUTTONS: { rating: SRSRating; key: string; label: string; color: string }[] = [
  { rating: 1, key: '1', label: 'Again', color: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300' },
  { rating: 2, key: '2', label: 'Hard', color: 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  { rating: 3, key: '3', label: 'Good', color: 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
  { rating: 4, key: '4', label: 'Easy', color: 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300' },
];

export const SRSReviewView: React.FC = () => {
  const {
    srsCards,
    rateSRSCard,
    addSRSCard,
    removeSRSCard,
    settings,
    speak,
    addXp,
    remedialCardsQueue,
    setRemedialCardsQueue,
  } = useApp();

  const dueCards = useMemo(() => getDueCards(srsCards), [srsCards]);
  const leechCards = useMemo(() => getLeechCards(srsCards), [srsCards]);
  const rootMastery = useMemo(() => computeRootMasteryMap(srsCards), [srsCards]);

  const [tab, setTab] = useState<'review' | 'deck' | 'roots'>('review');
  const [activeQueue, setActiveQueue] = useState<SRSCard[] | null>(null);
  const [queueIdx, setQueueIdx] = useState(0);
  const [input, setInput] = useState('');
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom card form state
  const [newEN, setNewEN] = useState('');
  const [newTL, setNewTL] = useState('');
  const [newStressed, setNewStressed] = useState('');
  const [newRoot, setNewRoot] = useState('');
  const [newNote, setNewNote] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-start if user arrived via "Launch 3-Minute Remedial Drill" from an exam report
  useEffect(() => {
    if (remedialCardsQueue && remedialCardsQueue.length > 0) {
      setActiveQueue(remedialCardsQueue);
      setQueueIdx(0);
      setInput('');
      setGrade(null);
      setTab('review');
      setRemedialCardsQueue(null);
    }
  }, [remedialCardsQueue, setRemedialCardsQueue]);

  const currentCard = activeQueue ? activeQueue[queueIdx] ?? null : null;

  // Keyboard shortcuts 1-4 for rating after grading!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentCard || !grade) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key) as SRSRating);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speak(currentCard.backTL);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const startQueue = (cards: SRSCard[]) => {
    if (!cards.length) return;
    setActiveQueue(cards);
    setQueueIdx(0);
    setInput('');
    setGrade(null);
    setTab('review');
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCard || grade) return;
    const res = gradeAnswer(input, currentCard.backTL, currentCard.acceptedAnswers, {
      strictFormal: settings.strictFormalGrading,
      targetStressed: currentCard.backTLStressed,
    });
    setGrade(res);
    playSfx(res.isCorrect ? 'correct' : res.isNearMiss ? 'near-miss' : 'error', settings.soundEnabled);
    speak(currentCard.backTL);
    inputRef.current?.blur();
  };

  const handleRate = (rating: SRSRating) => {
    if (!currentCard || !activeQueue) return;
    rateSRSCard(currentCard.id, rating);
    addXp(rating >= 3 ? 12 : 5);
    if (queueIdx + 1 >= activeQueue.length) {
      setActiveQueue(null);
      setQueueIdx(0);
    } else {
      setQueueIdx((i) => i + 1);
    }
    setInput('');
    setGrade(null);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEN.trim() || !newTL.trim()) return;
    addSRSCard(
      createSRSCard({
        id: `custom-srs-${Date.now()}`,
        frontEN: newEN.trim(),
        backTL: newTL.trim(),
        backTLStressed: newStressed.trim() || newTL.trim(),
        root: newRoot.trim() || newTL.trim().split(' ')[0],
        grammarNote: newNote.trim() || 'Custom user SRS card.',
        acceptedAnswers: [newTL.trim()],
      })
    );
    setNewEN('');
    setNewTL('');
    setNewStressed('');
    setNewRoot('');
    setNewNote('');
    setShowAddForm(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
            Adaptive SRS Typing Deck
          </h1>
          <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
            SM-2/FSRS-inspired active typing recall with root mastery tracking and Leech rescue (3+ misses). Use keys <kbd className="rounded bg-ivory-200 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">Enter</kbd> and <kbd className="rounded bg-ivory-200 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">1–4</kbd> hands-free.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
        >
          <Plus className="size-4" />
          Add Custom Card
        </button>
      </div>

      {/* Custom Card Modal-like Inline Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustom}
          className="grid gap-3 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:grid-cols-2 dark:border-emerald-900/60 dark:bg-midnight-900"
        >
          <div className="sm:col-span-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            Create Custom Tagalog SRS Typing Card
          </div>
          <input
            required
            type="text"
            value={newEN}
            onChange={(e) => setNewEN(e.target.value)}
            placeholder="English prompt (e.g., May I borrow a pen?)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            required
            type="text"
            value={newTL}
            onChange={(e) => setNewTL(e.target.value)}
            placeholder="Target Tagalog (e.g., Puwede ba akong humiram ng bolpen?)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={newStressed}
            onChange={(e) => setNewStressed(e.target.value)}
            placeholder="Stressed form (optional, e.g., Puwéde ba akóng humirám...)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={newRoot}
            onChange={(e) => setNewRoot(e.target.value)}
            placeholder="Root word (e.g., hiram)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Grammar / cultural explanation..."
            className="sm:col-span-2 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
            >
              Save to Deck
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-ivory-200 pb-3 dark:border-slate-800">
        {[
          { id: 'review', label: `Active Review (${dueCards.length} due)` },
          { id: 'deck', label: `All Cards (${srsCards.length})` },
          { id: 'roots', label: `Root Mastery (${rootMastery.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'review' | 'deck' | 'roots')}
            className={cn(
              'rounded-xl px-4 py-2 text-xs font-semibold transition-colors',
              tab === t.id
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'border border-ivory-200 bg-white text-slate-700 hover:bg-ivory-100 dark:border-slate-800 dark:bg-midnight-900 dark:text-slate-300'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Active Review */}
      {tab === 'review' && (
        <div>
          {currentCard ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
              <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-ivory-100 px-2 py-0.5 font-mono font-semibold dark:bg-slate-800">
                    root: {currentCard.root}
                  </span>
                  {currentCard.isLeech && (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                      <AlertTriangle className="size-3" /> Leech ({currentCard.lapses} lapses)
                    </span>
                  )}
                </div>
                <span>
                  Card {queueIdx + 1} of {activeQueue?.length}
                </span>
              </div>

              <div className="mt-5 rounded-xl bg-ivory-50 p-5 dark:bg-midnight-950">
                <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Type in Tagalog
                </div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
                  {currentCard.frontEN}
                </div>
              </div>

              <form onSubmit={handleCheck} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  disabled={Boolean(grade)}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type Tagalog from memory and press Enter..."
                  className="flex-1 rounded-xl border border-ivory-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  autoComplete="off"
                />
                {!grade && (
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    Reveal ↵
                  </button>
                )}
              </form>

              {grade && (
                <div className="mt-4 space-y-4">
                  <div
                    className={cn(
                      'rounded-xl border p-4',
                      grade.isCorrect
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/30'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {grade.isCorrect ? (
                          <CheckCircle2 className="size-5 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <XCircle className="size-5 text-rose-600 dark:text-rose-400" />
                        )}
                        <InteractiveTagalogText
                          plain={currentCard.backTL}
                          stressed={currentCard.backTLStressed}
                          className="text-lg font-bold text-slate-900 dark:text-slate-50"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(currentCard.backTL)}
                        aria-label="Replay audio"
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-midnight-900"
                      >
                        <Volume2 className="size-4" />
                      </button>
                    </div>

                    {!grade.isCorrect && (
                      <div className="mt-2.5 rounded-lg bg-white/90 p-2.5 dark:bg-midnight-900/90">
                        <DiffDisplay tokens={grade.diffTokens} />
                      </div>
                    )}

                    {grade.diagnosticHint && (
                      <div className="mt-2 rounded-lg bg-amber-100/80 px-2.5 py-1.5 text-xs font-medium text-amber-950 dark:bg-amber-950/60 dark:text-amber-200">
                        {grade.diagnosticHint}
                      </div>
                    )}

                    <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                      {currentCard.grammarNote}
                    </p>
                  </div>

                  {/* 1-4 SRS Rating Buttons */}
                  <div>
                    <div className="mb-2 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Rate recall speed (press keys 1–4):
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {RATING_BUTTONS.map((btn) => (
                        <button
                          key={btn.rating}
                          type="button"
                          onClick={() => handleRate(btn.rating)}
                          className={cn(
                            'flex flex-col items-center rounded-xl border px-2 py-2.5 text-xs font-bold transition-colors',
                            btn.color
                          )}
                        >
                          <span>
                            [{btn.key}] {btn.label}
                          </span>
                          <span className="mt-0.5 font-mono text-[11px] font-normal opacity-80">
                            {previewNextInterval(currentCard, btn.rating)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-900/60 dark:bg-midnight-900">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <Layers className="size-5" />
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Due Queue ({dueCards.length} cards)
                  </h2>
                </div>
                <p className="mt-1.5 text-xs text-pretty text-slate-600 dark:text-slate-300">
                  {dueCards.length > 0
                    ? 'Active typing reviews scheduled right before your memory curve drops.'
                    : 'All caught up for now! You can still run a bonus refresher across your entire deck.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {dueCards.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => startQueue(dueCards)}
                      className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Start {dueCards.length} Due Reviews
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startQueue(srsCards.slice(0, 10))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      <Sparkles className="size-4" />
                      Bonus Practice (10 Cards)
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-rose-200/80 bg-white p-6 shadow-sm dark:border-rose-900/50 dark:bg-midnight-900">
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                  <AlertTriangle className="size-5" />
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Leech Rescue ({leechCards.length} flagged)
                  </h2>
                </div>
                <p className="mt-1.5 text-xs text-pretty text-slate-600 dark:text-slate-300">
                  Cards missed 3+ times are automatically flagged as Leeches for focused root & affix repair.
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={leechCards.length === 0}
                    onClick={() => startQueue(leechCards)}
                    className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                  >
                    {leechCards.length > 0
                      ? `Drill ${leechCards.length} Leech Cards`
                      : 'Zero Leeches — Clean Deck!'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: All Cards Browser */}
      {tab === 'deck' && (
        <div className="space-y-2.5">
          {srsCards.map((card) => {
            const mastery = computeCardMastery(card);
            const isDue = card.dueDate <= Date.now();
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-ivory-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-midnight-900"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <InteractiveTagalogText
                      plain={card.backTL}
                      stressed={card.backTLStressed}
                      className="text-base font-bold text-slate-900 dark:text-slate-50"
                    />
                    <span className="rounded bg-ivory-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      root: {card.root}
                    </span>
                    {card.isLeech && (
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                        Leech
                      </span>
                    )}
                    {isDue && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                        Due now
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    {card.frontEN}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {card.grammarNote}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="text-right font-mono text-xs tabular-nums">
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">
                      {mastery}% mastery
                    </div>
                    <div className="text-[11px] text-slate-500">
                      ease {card.easeFactor} · {card.intervalDays}d
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(card.backTL)}
                    aria-label={`Speak ${card.backTL}`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-ivory-100 dark:hover:bg-slate-800"
                  >
                    <Volume2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSRSCard(card.id)}
                    aria-label={`Remove ${card.backTL}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab: Root Mastery Map */}
      {tab === 'roots' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rootMastery.map((rm) => (
            <div
              key={rm.root}
              className="rounded-xl border border-ivory-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-midnight-900"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                  {rm.root}
                </span>
                <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                  {rm.masteryPercent}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ivory-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${rm.masteryPercent}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {rm.cardCount} card{rm.cardCount === 1 ? '' : 's'}
                </span>
                {rm.leechCount > 0 && (
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    {rm.leechCount} leech
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
