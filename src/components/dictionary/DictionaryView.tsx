import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Globe,
  Heart,
  Mic,
  Plus,
  Search,
  Sparkles,
  StickyNote,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchWiktionaryTagalog,
  getAllDictionaryEntries,
  getExternalDictionaryLinks,
  searchDictionary,
  type WiktionaryEnrichment,
} from '../../engine/dictionaryService';
import { createSRSCard } from '../../engine/srs';
import type { DictionaryEntry } from '../../types';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { cn } from '../../utils/cn';

const SEGMENT_STYLES: Record<string, string> = {
  prefix: 'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800',
  infix: 'bg-violet-100 text-violet-900 border-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-800',
  reduplication: 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800',
  root: 'bg-emerald-100 text-emerald-950 border-emerald-300 font-bold dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700',
  suffix: 'bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800',
  hyphen: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

const QUICK_EXAMPLES = ['magsusulat', 'kinakain', 'bibilhin', 'niluto', 'pinuntahan', 'kilig', 'salamat', 'wala'];

export const DictionaryView: React.FC = () => {
  const {
    customDictionary,
    addCustomDictionaryEntry,
    addSRSCard,
    speak,
    quickCaptureToNotes,
    openQuickVoiceRecorder,
    findVoiceForPhrase,
  } = useApp();

  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState<string>('all');
  const [wiktionary, setWiktionary] = useState<WiktionaryEnrichment | null>(null);
  const [loadingOnline, setLoadingOnline] = useState(false);
  const [showCaptureForm, setShowCaptureForm] = useState(false);

  // Custom word capture state
  const [capWord, setCapWord] = useState('');
  const [capStressed, setCapStressed] = useState('');
  const [capRoot, setCapRoot] = useState('');
  const [capEnglish, setCapEnglish] = useState('');
  const [capExampleTL, setCapExampleTL] = useState('');
  const [capExampleEN, setCapExampleEN] = useState('');
  const [capNotes, setCapNotes] = useState('');

  const totalCount = useMemo(
    () => getAllDictionaryEntries(customDictionary).length,
    [customDictionary]
  );

  const searchRes = useMemo(
    () => searchDictionary(query, customDictionary),
    [query, customDictionary]
  );

  const externalLinks = useMemo(() => getExternalDictionaryLinks(query), [query]);

  // Debounced live Wiktionary enrichment (graceful offline fallback)
  useEffect(() => {
    const clean = query.trim();
    if (!clean || clean.includes(' ') || clean.length < 3) {
      setWiktionary(null);
      setLoadingOnline(false);
      return;
    }

    let cancelled = false;
    setLoadingOnline(true);
    const timer = window.setTimeout(() => {
      void fetchWiktionaryTagalog(clean).then((res) => {
        if (!cancelled) {
          setWiktionary(res);
          setLoadingOnline(false);
        }
      });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const filterByPos = (list: DictionaryEntry[]) =>
    posFilter === 'all' ? list : list.filter((e) => e.partOfSpeech === posFilter);

  const exactList = filterByPos(searchRes.exactMatches);
  const familyList = filterByPos(searchRes.rootFamily);
  const fuzzyList = filterByPos(searchRes.fuzzyMatches);

  const handleSaveEntryToSRS = (entry: DictionaryEntry) => {
    addSRSCard(
      createSRSCard({
        id: `dict-${entry.id}`,
        frontEN: entry.englishGlosses.join('; '),
        backTL: entry.word,
        backTLStressed: entry.stressedForm,
        root: entry.root,
        affixes: entry.affixes,
        grammarNote: `${entry.notes} Example: ${entry.exampleTL} (${entry.exampleEN})`,
        acceptedAnswers: [entry.word, ...(entry.colloquialVariant ? [entry.colloquialVariant] : [])],
      })
    );
  };

  const handleCaptureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capWord.trim() || !capEnglish.trim()) return;
    const entry: DictionaryEntry = {
      id: `custom-${Date.now()}`,
      word: capWord.trim(),
      stressedForm: capStressed.trim() || capWord.trim(),
      root: capRoot.trim() || capWord.trim(),
      affixes: [],
      partOfSpeech: 'phrase',
      englishGlosses: capEnglish
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      register: 'neutral',
      exampleTL: capExampleTL.trim() || capWord.trim(),
      exampleTLStressed: capExampleTL.trim() || capWord.trim(),
      exampleEN: capExampleEN.trim() || capEnglish.trim(),
      notes: capNotes.trim() || 'Captured personally from external dictionary or study.',
      relatedFamily: [],
      isCustom: true,
    };
    addCustomDictionaryEntry(entry);
    setCapWord('');
    setCapStressed('');
    setCapRoot('');
    setCapEnglish('');
    setCapExampleTL('');
    setCapExampleEN('');
    setCapNotes('');
    setShowCaptureForm(false);
  };

  const renderEntryCard = (entry: DictionaryEntry) => (
    <article
      key={entry.id}
      className="rounded-2xl border border-ivory-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-midnight-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {entry.stressedForm}
            </span>
            {entry.stressedForm !== entry.word && (
              <span className="font-mono text-xs text-slate-400">({entry.word})</span>
            )}
            <span className="rounded-md bg-ivory-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {entry.partOfSpeech}
            </span>
            {entry.focus && (
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {entry.focus}-focus
              </span>
            )}
            {entry.register !== 'neutral' && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                {entry.register}
              </span>
            )}
            {entry.isCustom && (
              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                Personal
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-semibold text-emerald-900 dark:text-emerald-300">
            {entry.englishGlosses.join(' · ')}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => speak(entry.word)}
            aria-label={`Play pronunciation of ${entry.word}`}
            className={cn(
              'rounded-xl p-1.5',
              findVoiceForPhrase(entry.word)
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300'
                : 'text-slate-500 hover:bg-ivory-100 hover:text-teal-700 dark:hover:bg-slate-800'
            )}
          >
            {findVoiceForPhrase(entry.word) ? (
              <Heart className="size-4 fill-current" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              openQuickVoiceRecorder({
                tagalog: entry.word,
                tagalogStressed: entry.stressedForm,
                english: entry.englishGlosses.join('; '),
                explanation: entry.notes,
              })
            }
            aria-label={`Record girlfriend's voice for ${entry.word}`}
            title="Let your girlfriend record her real voice for this word!"
            className="rounded-xl p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/60"
          >
            <Mic className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSaveEntryToSRS(entry)}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <Plus className="size-3.5" />
            SRS
          </button>
          <button
            type="button"
            onClick={() =>
              quickCaptureToNotes(
                `${entry.stressedForm} — ${entry.englishGlosses[0]}`,
                `Root: ${entry.root}\nAffixes: ${entry.affixes.join(', ') || 'none'}\nMeaning: ${entry.englishGlosses.join('; ')}\nExplanation: ${entry.notes}\nExample: ${entry.exampleTLStressed} ("${entry.exampleEN}")`,
                [entry.root, entry.partOfSpeech],
                'Tagalog Dictionary'
              )
            }
            aria-label={`Save ${entry.word} to notes`}
            title="Save to Study Notes"
            className="rounded-lg border border-ivory-200 p-1.5 text-slate-500 hover:bg-ivory-100 hover:text-slate-900 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <StickyNote className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Root & Affix metadata */}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => setQuery(entry.root)}
          className="rounded bg-ivory-100 px-2 py-0.5 font-mono font-semibold text-slate-700 hover:bg-emerald-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-950"
        >
          root: {entry.root}
        </button>
        {entry.affixes.map((af) => (
          <span
            key={af}
            className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
          >
            {af}
          </span>
        ))}
        {entry.colloquialVariant && (
          <span className="text-slate-500 dark:text-slate-400">
            Spoken: <strong className="font-mono text-amber-800 dark:text-amber-300">{entry.colloquialVariant}</strong>
          </span>
        )}
      </div>

      {/* Example sentence */}
      <div className="mt-3 rounded-xl bg-ivory-50 p-3 text-sm dark:bg-midnight-950">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              <InteractiveTagalogText plain={entry.exampleTL} stressed={entry.exampleTLStressed} />
            </div>
            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {entry.exampleEN}
            </div>
          </div>
          <button
            type="button"
            onClick={() => speak(entry.exampleTL)}
            aria-label="Speak example sentence"
            className="rounded p-1 text-slate-400 hover:text-emerald-700"
          >
            <Volume2 className="size-3.5" />
          </button>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-pretty text-slate-600 dark:text-slate-400">
        {entry.notes}
      </p>

      {entry.relatedFamily.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1">
          <span className="text-[11px] font-medium text-slate-400">Related:</span>
          {entry.relatedFamily.map((rf) => (
            <button
              key={rf}
              type="button"
              onClick={() => setQuery(rf)}
              className="rounded bg-ivory-100 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-emerald-100 hover:text-emerald-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-950"
            >
              {rf}
            </button>
          ))}
        </div>
      )}
    </article>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
            Universal Tagalog Dictionary & Root Explorer
          </h1>
          <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
            <strong className="tabular-nums">{totalCount}</strong> curated offline entries with automatic inflected-verb affix stripping, Root Word Family Trees, Wiktionary live enrichment, and 5 external dictionaries.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCapWord(query.trim());
            setShowCaptureForm((s) => !s);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
        >
          <Plus className="size-4" />
          Capture Custom Word → SRS
        </button>
      </div>

      {/* Custom Word Capture Form */}
      {showCaptureForm && (
        <form
          onSubmit={handleCaptureSubmit}
          className="grid gap-3 rounded-2xl border border-emerald-300 bg-white p-5 shadow-sm sm:grid-cols-2 dark:border-emerald-800 dark:bg-midnight-900"
        >
          <div className="sm:col-span-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            Save a Discovered Word Directly to Personal Dictionary & SRS Deck
          </div>
          <input
            required
            type="text"
            value={capWord}
            onChange={(e) => setCapWord(e.target.value)}
            placeholder="Tagalog word (e.g., pasalubong)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            required
            type="text"
            value={capEnglish}
            onChange={(e) => setCapEnglish(e.target.value)}
            placeholder="English meaning(s), comma separated"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={capStressed}
            onChange={(e) => setCapStressed(e.target.value)}
            placeholder="Stressed form (optional, e.g., pasalúbong)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={capRoot}
            onChange={(e) => setCapRoot(e.target.value)}
            placeholder="Root word (e.g., salubong)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={capExampleTL}
            onChange={(e) => setCapExampleTL(e.target.value)}
            placeholder="Example Tagalog sentence (optional)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={capExampleEN}
            onChange={(e) => setCapExampleEN(e.target.value)}
            placeholder="Example English translation (optional)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <input
            type="text"
            value={capNotes}
            onChange={(e) => setCapNotes(e.target.value)}
            placeholder="Usage or cultural note..."
            className="sm:col-span-2 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-midnight-950"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCaptureForm(false)}
              className="rounded-xl border border-ivory-300 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
            >
              Save & Add to SRS
            </button>
          </div>
        </form>
      )}

      {/* Search Bar + Quick Inflected Verb Chips */}
      <div className="rounded-2xl border border-ivory-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search English, root ("sulat"), or inflected verb ("magsusulat", "sinulat", "bibilhin")...'
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
            />
          </div>
          <select
            aria-label="Filter by part of speech"
            value={posFilter}
            onChange={(e) => setPosFilter(e.target.value)}
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200"
          >
            <option value="all">All Parts of Speech</option>
            <option value="verb">Verbs</option>
            <option value="noun">Nouns</option>
            <option value="adjective">Adjectives</option>
            <option value="marker">Markers</option>
            <option value="pronoun">Pronouns</option>
            <option value="enclitic">Enclitics</option>
            <option value="phrase">Phrases & Idioms</option>
            <option value="number">Numbers</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Try inflected lookup:</span>
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setQuery(ex)}
              className="rounded-lg bg-ivory-100 px-2 py-0.5 font-mono text-xs text-slate-700 hover:bg-emerald-100 hover:text-emerald-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-950"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Live Morphological Decomposer Card (for inflected queries) */}
      {searchRes.morphology && query.trim().length >= 3 && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-emerald-700 dark:text-emerald-400" />
              <span className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300">
                Automatic Affix Decomposer
              </span>
              {searchRes.morphology.aspect && (
                <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {searchRes.morphology.aspect}
                </span>
              )}
              {searchRes.morphology.focus && (
                <span className="rounded bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-sky-900 dark:bg-sky-950 dark:text-sky-300">
                  {searchRes.morphology.focus}-focus
                </span>
              )}
            </div>
            <span className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Stripped Root → {searchRes.morphology.root}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {searchRes.morphology.segments.map((seg, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-center font-mono text-sm',
                  SEGMENT_STYLES[seg.kind] ?? SEGMENT_STYLES.root
                )}
              >
                <div>{seg.text}</div>
                <div className="font-sans text-[10px] opacity-80">{seg.kind}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
            {searchRes.morphology.explanation}
          </p>
        </section>
      )}

      {/* One-Click External Multi-Dictionary Launcher */}
      <section className="rounded-2xl border border-ivory-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
            <Globe className="size-4 text-sky-600 dark:text-sky-400" />
            Multi-Source External Tagalog Lookup {query.trim() ? `for "${query.trim()}"` : ''}
          </div>
          {loadingOnline && (
            <span className="text-[11px] text-slate-400">Checking Wiktionary live...</span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {externalLinks.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={link.description}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-900 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200 dark:hover:border-emerald-600"
            >
              {link.shortLabel}
              <ExternalLink className="size-3 opacity-60" />
            </a>
          ))}
        </div>

        {/* Live Wiktionary Enrichment Panel */}
        {wiktionary && (
          <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 text-xs dark:border-sky-900/50 dark:bg-sky-950/20">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-900 dark:text-sky-300">
                Wiktionary Live Tagalog Enrichment: &ldquo;{wiktionary.word}&rdquo;
              </span>
              <a
                href={wiktionary.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-700 hover:underline dark:text-sky-400"
              >
                Open Wiktionary →
              </a>
            </div>
            <div className="mt-2 space-y-1.5 text-slate-700 dark:text-slate-300">
              {wiktionary.definitions.map((blk, i) => (
                <div key={i}>
                  <span className="font-semibold capitalize text-sky-800 dark:text-sky-300">
                    {blk.partOfSpeech}:{' '}
                  </span>
                  {blk.definitions.join(' · ')}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Results: Exact, Root Family Tree, Fuzzy */}
      <div className="space-y-6">
        {exactList.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
              {query.trim() ? `Direct Matches (${exactList.length})` : 'Curated Core Entries'}
            </h2>
            <div className="grid gap-3 md:grid-cols-2">{exactList.map(renderEntryCard)}</div>
          </section>
        )}

        {familyList.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 text-emerald-700 dark:text-emerald-400" />
              <h2 className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300">
                Root Word Family Tree — Root &ldquo;{searchRes.morphology?.root ?? query}&rdquo; ({familyList.length} forms)
              </h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">{familyList.map(renderEntryCard)}</div>
          </section>
        )}

        {fuzzyList.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
              Related Matches ({fuzzyList.length})
            </h2>
            <div className="grid gap-3 md:grid-cols-2">{fuzzyList.map(renderEntryCard)}</div>
          </section>
        )}

        {query.trim() && exactList.length === 0 && familyList.length === 0 && fuzzyList.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-midnight-900">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No direct local match for &ldquo;{query}&rdquo; yet.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Use the 5 one-click external dictionary launchers above, then save it straight into your personal deck!
            </p>
            <button
              type="button"
              onClick={() => {
                setCapWord(query.trim());
                setShowCaptureForm(true);
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="size-3.5" />
              Capture &ldquo;{query.trim()}&rdquo; as Custom Card
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
