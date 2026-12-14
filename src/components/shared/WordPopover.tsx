import React, { useEffect, useMemo, useRef } from 'react';
import { BookOpen, ExternalLink, Heart, Mic, Plus, StickyNote, Volume2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { lookupSingleWord } from '../../engine/dictionaryService';
import { createSRSCard } from '../../engine/srs';
import { cn } from '../../utils/cn';

const SEGMENT_COLORS: Record<string, string> = {
  prefix: 'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800',
  infix: 'bg-violet-100 text-violet-900 border-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-800',
  reduplication: 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800',
  root: 'bg-emerald-100 text-emerald-950 border-emerald-300 font-bold dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700',
  suffix: 'bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800',
  hyphen: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

export const WordPopover: React.FC = () => {
  const {
    wordPopover,
    closeWordPopover,
    customDictionary,
    speak,
    addSRSCard,
    openDictionaryModal,
    quickCaptureToNotes,
    openQuickVoiceRecorder,
    findVoiceForPhrase,
  } = useApp();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wordPopover) return;
    const onOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        closeWordPopover();
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [wordPopover, closeWordPopover]);

  const data = useMemo(() => {
    if (!wordPopover) return null;
    return lookupSingleWord(wordPopover.word, customDictionary);
  }, [wordPopover, customDictionary]);

  if (!wordPopover || !data) return null;

  const { primary, rootEntry, morphology, family } = data;
  const entry = primary ?? rootEntry;

  // Smart viewport positioning: bottom sheet on mobile phones, anchored popover on desktop
  const popWidth = 340;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const isMobile = vw < 640;
  const left = Math.max(12, Math.min(wordPopover.anchorRect.left, vw - popWidth - 16));
  const showAbove = wordPopover.anchorRect.bottom + 310 > vh && wordPopover.anchorRect.top > 310;
  const top = showAbove
    ? Math.max(12, wordPopover.anchorRect.top - 300)
    : Math.min(vh - 300, wordPopover.anchorRect.bottom + 8);

  const handleAddSRS = () => {
    const targetWord = entry?.word ?? wordPopover.word;
    const stressed = entry?.stressedForm ?? wordPopover.word;
    const gloss = entry?.englishGlosses.join(', ') ?? `Root: ${morphology.root}`;
    addSRSCard(
      createSRSCard({
        id: `pop-${targetWord.toLowerCase()}-${Date.now()}`,
        frontEN: gloss,
        backTL: targetWord,
        backTLStressed: stressed,
        root: entry?.root ?? morphology.root,
        affixes: entry?.affixes ?? morphology.affixes,
        grammarNote: entry?.notes ?? morphology.explanation,
        acceptedAnswers: [targetWord, wordPopover.word],
      })
    );
  };

  const handleSaveToNotes = () => {
    const title = `${entry?.stressedForm ?? wordPopover.word} (${entry?.englishGlosses[0] ?? morphology.root})`;
    const body = [
      `Word: ${entry?.stressedForm ?? wordPopover.word} (root: ${entry?.root ?? morphology.root})`,
      entry?.affixes.length ? `Affixes: ${entry.affixes.join(', ')}` : null,
      `Meaning: ${entry?.englishGlosses.join('; ') ?? morphology.explanation}`,
      entry?.notes ? `Explanation: ${entry.notes}` : `Morphology: ${morphology.explanation}`,
      entry?.exampleTL ? `Example: ${entry.exampleTLStressed} — "${entry.exampleEN}"` : null,
    ]
      .filter(Boolean)
      .join('\n');
    quickCaptureToNotes(title, body, [entry?.root ?? morphology.root, 'vocab'], 'Word Popover');
  };

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={`Word breakdown for ${wordPopover.word}`}
      style={isMobile ? undefined : { top, left, width: popWidth }}
      className={cn(
        'liquid-glass-pill fixed z-50 rounded-[22px] p-4',
        isMobile && 'inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] max-h-[65dvh] overflow-y-auto'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {entry?.stressedForm ?? wordPopover.word}
            </span>
            {entry && (
              <span className="rounded-md bg-ivory-100 px-1.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {entry.partOfSpeech}
              </span>
            )}
            {morphology.aspect && (
              <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {morphology.aspect}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            {entry ? entry.englishGlosses.join(' · ') : morphology.explanation}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => speak(entry?.word ?? wordPopover.word)}
            aria-label="Play Tagalog pronunciation"
            className={cn(
              'rounded-lg p-1.5',
              findVoiceForPhrase(entry?.word ?? wordPopover.word)
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300'
                : 'text-slate-500 hover:bg-ivory-100 hover:text-emerald-700 dark:text-slate-400 dark:hover:bg-slate-800'
            )}
          >
            {findVoiceForPhrase(entry?.word ?? wordPopover.word) ? (
              <Heart className="size-4 fill-current" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              openQuickVoiceRecorder({
                tagalog: entry?.word ?? wordPopover.word,
                tagalogStressed: entry?.stressedForm ?? wordPopover.word,
                english: entry?.englishGlosses.join(', ') ?? morphology.explanation,
                explanation: entry?.notes ?? morphology.explanation,
              })
            }
            aria-label="Record girlfriend's real voice for this word"
            title="Record her voice for this word!"
            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/60"
          >
            <Mic className="size-4" />
          </button>
          <button
            type="button"
            onClick={closeWordPopover}
            aria-label="Close word popover"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-ivory-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Morphological segment pills */}
      <div className="mt-3 rounded-lg bg-ivory-50 p-2.5 dark:bg-midnight-950">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
          <span>Root & Affix Breakdown</span>
          <span className="font-mono text-emerald-700 dark:text-emerald-400">
            root: {entry?.root ?? morphology.root}
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          {morphology.segments.map((seg, i) => (
            <span
              key={i}
              title={seg.label}
              className={cn(
                'rounded border px-1.5 py-0.5 font-mono text-xs',
                SEGMENT_COLORS[seg.kind] ?? SEGMENT_COLORS.root
              )}
            >
              {seg.text}
            </span>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 text-pretty">
          {entry?.notes ?? morphology.explanation}
        </p>
      </div>

      {/* Root family chips */}
      {family.length > 1 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Family:</span>
          {family.slice(0, 5).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => openDictionaryModal(f.word)}
              className="rounded bg-ivory-100 px-1.5 py-0.5 text-xs text-slate-700 hover:bg-emerald-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-950"
            >
              {f.word}
            </button>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-3 flex items-center gap-1.5 border-t border-ivory-200 pt-2.5 dark:border-slate-800">
        <button
          type="button"
          onClick={handleAddSRS}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <Plus className="size-3.5" />
          Add to SRS
        </button>
        <button
          type="button"
          onClick={handleSaveToNotes}
          title="Save to personal Study Notes"
          className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-800 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <StickyNote className="size-3.5" />
          Note
        </button>
        <button
          type="button"
          onClick={() => openDictionaryModal(wordPopover.word)}
          title="Open full dictionary view"
          className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-800 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <BookOpen className="size-3.5" />
          Full
          <ExternalLink className="size-3 opacity-60" />
        </button>
      </div>
    </div>
  );
};
