import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Plus, Search, Sparkles, Volume2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  getExternalDictionaryLinks,
  searchDictionary,
} from '../../engine/dictionaryService';
import { createSRSCard } from '../../engine/srs';

export const DictionaryModal: React.FC = () => {
  const {
    dictionaryModalOpen,
    setDictionaryModalOpen,
    dictionaryModalQuery,
    customDictionary,
    speak,
    addSRSCard,
    navigate,
  } = useApp();

  const [query, setQuery] = useState(dictionaryModalQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dictionaryModalOpen) {
      setQuery(dictionaryModalQuery);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [dictionaryModalOpen, dictionaryModalQuery]);

  const res = useMemo(
    () => searchDictionary(query, customDictionary),
    [query, customDictionary]
  );
  const extLinks = useMemo(() => getExternalDictionaryLinks(query), [query]);

  if (!dictionaryModalOpen) return null;

  const combined = [...res.exactMatches, ...res.rootFamily, ...res.fuzzyMatches].slice(0, 12);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-[10dvh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setDictionaryModalOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-label="Universal Tagalog Dictionary Quick Lookup"
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-2xl dark:border-slate-700 dark:bg-midnight-900"
      >
        {/* Search Input */}
        <div className="flex items-center gap-2 border-b border-ivory-200 px-4 py-3 dark:border-slate-800">
          <Search className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search Tagalog, English, or inflected verbs ("magsusulat", "kinain", "sulatan")...'
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => {
              setDictionaryModalOpen(false);
              navigate('dictionary');
            }}
            className="hidden rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 sm:inline dark:text-emerald-400 dark:hover:bg-emerald-950/50"
          >
            Full Hub
          </button>
          <button
            type="button"
            onClick={() => setDictionaryModalOpen(false)}
            aria-label="Close dictionary search"
            className="rounded-lg p-1 text-slate-400 hover:bg-ivory-100 dark:hover:bg-slate-800"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Inflected Morphology Banner */}
        {res.morphology && query.trim().length >= 3 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-200 bg-emerald-50/60 px-4 py-2 text-xs dark:border-slate-800 dark:bg-emerald-950/25">
            <div className="flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-mono font-semibold text-emerald-900 dark:text-emerald-200">
                {res.morphology.segments.map((s) => s.text).join(' · ')}
              </span>
              {res.morphology.aspect && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {res.morphology.aspect}
                </span>
              )}
            </div>
            <span className="font-mono text-emerald-800 dark:text-emerald-300">
              root: <strong>{res.morphology.root}</strong>
            </span>
          </div>
        )}

        {/* Result List */}
        <div className="max-h-[52dvh] divide-y divide-ivory-200 overflow-y-auto dark:divide-slate-800">
          {combined.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-ivory-50 dark:hover:bg-midnight-800/50"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-slate-50">
                    {entry.stressedForm}
                  </span>
                  <span className="rounded bg-ivory-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {entry.partOfSpeech}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    root: {entry.root}
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                  {entry.englishGlosses.join(' · ')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {entry.exampleTLStressed} — <em>{entry.exampleEN}</em>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => speak(entry.word)}
                  aria-label={`Pronounce ${entry.word}`}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-ivory-200 dark:hover:bg-slate-800"
                >
                  <Volume2 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addSRSCard(
                      createSRSCard({
                        id: `cmdk-${entry.id}`,
                        frontEN: entry.englishGlosses.join('; '),
                        backTL: entry.word,
                        backTLStressed: entry.stressedForm,
                        root: entry.root,
                        affixes: entry.affixes,
                        grammarNote: entry.notes,
                        acceptedAnswers: [entry.word],
                      })
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                >
                  <Plus className="size-3" />
                  SRS
                </button>
              </div>
            </div>
          ))}
          {combined.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No local entry matched &ldquo;{query}&rdquo;. Launch an external Tagalog reference below!
            </div>
          )}
        </div>

        {/* External Links Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ivory-200 bg-ivory-50 px-4 py-2.5 dark:border-slate-800 dark:bg-midnight-950">
          <div className="flex flex-wrap items-center gap-1.5">
            {extLinks.map((l) => (
              <a
                key={l.name}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-800 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-300"
              >
                {l.shortLabel}
                <ExternalLink className="size-2.5 opacity-60" />
              </a>
            ))}
          </div>
          <span className="font-mono text-[10px] text-slate-400">ESC to close</span>
        </div>
      </div>
    </div>
  );
};
