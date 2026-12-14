import React, { useMemo, useState } from 'react';
import {
  FlaskConical,
  Plus,
  Search,
  StickyNote,
  Volume2,
} from 'lucide-react';
import { AFFIX_LAB_ROOTS } from '../../data/affixLab/roots';
import { decomposeTagalogWord } from '../../engine/morphology';
import { KNOWN_ROOT_SET } from '../../data/dictionary';
import { useApp } from '../../context/AppContext';
import { createSRSCard } from '../../engine/srs';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { displayTagalog } from '../../utils/diacritics';
import { cn } from '../../utils/cn';

const SEG_COLOR: Record<string, string> = {
  prefix: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-700',
  infix: 'bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-700',
  reduplication: 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700',
  root: 'bg-emerald-100 text-emerald-950 border-emerald-400 font-bold dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700',
  suffix: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-700',
  hyphen: 'bg-slate-100 text-slate-500 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

export const AffixLabView: React.FC = () => {
  const { settings, speak, addSRSCard, quickCaptureToNotes } = useApp();

  const [rootSearch, setRootSearch] = useState('');
  const [selectedRootKey, setSelectedRootKey] = useState<string>(AFFIX_LAB_ROOTS[0].root);
  const [selectedAffixIdx, setSelectedAffixIdx] = useState<number>(0);

  const filteredRoots = useMemo(() => {
    const q = rootSearch.trim().toLowerCase();
    if (!q) return AFFIX_LAB_ROOTS;
    return AFFIX_LAB_ROOTS.filter(
      (r) =>
        r.root.toLowerCase().includes(q) ||
        r.coreMeaning.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [rootSearch]);

  const activeRoot =
    AFFIX_LAB_ROOTS.find((r) => r.root === selectedRootKey) ?? AFFIX_LAB_ROOTS[0];
  const activeForm = activeRoot.forms[selectedAffixIdx] ?? activeRoot.forms[0];

  const handleSelectRoot = (rootName: string) => {
    setSelectedRootKey(rootName);
    setSelectedAffixIdx(0);
  };

  const aspectRows = [
    {
      label: 'Infinitive / Command',
      tag: 'Unstarted · Base',
      plain: activeForm.infinitive,
      stressed: activeForm.infinitiveStressed,
    },
    {
      label: 'Completed (Past)',
      tag: 'Started & Finished',
      plain: activeForm.completed,
      stressed: activeForm.completedStressed,
    },
    {
      label: 'Incompleted (Ongoing)',
      tag: 'Started + CV Redup',
      plain: activeForm.incompleted,
      stressed: activeForm.incompletedStressed,
    },
    {
      label: 'Contemplated (Future)',
      tag: 'Unstarted + CV Redup',
      plain: activeForm.contemplated,
      stressed: activeForm.contemplatedStressed,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-14">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          <FlaskConical className="size-3.5" />
          Interactive Morphology Engine · {AFFIX_LAB_ROOTS.length} High-Frequency Roots
        </div>
        <h1 className="mt-2 font-display text-2xl font-semibold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
          Tagalog Affix Lab Sandbox
        </h1>
        <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
          Pick any root word and toggle affixes (-um-, mag-, ma-, -in, i-, -an, ka-...-an) to watch how Tagalog builds entire word families through prefixes, infixes, suffixes, and CV reduplication.
        </p>
      </div>

      {/* Segment Color Legend */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-500 dark:text-slate-400">Morphology Colors:</span>
        {[
          ['prefix', 'Prefix (mag-/nag-/i-/ni-)'],
          ['infix', 'Infix (-um-/-in-)'],
          ['reduplication', 'CV Reduplication'],
          ['root', 'Root Stem'],
          ['suffix', 'Suffix (-in/-an/-hin)'],
        ].map(([k, lbl]) => (
          <span key={k} className={cn('rounded-md border px-2 py-0.5 font-mono text-[11px]', SEG_COLOR[k])}>
            {lbl}
          </span>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Root Selector Rail */}
        <div className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={rootSearch}
              onChange={(e) => setRootSearch(e.target.value)}
              placeholder={`Filter ${AFFIX_LAB_ROOTS.length} roots (kain, bili, luto, sleep)...`}
              className="w-full rounded-xl border border-ivory-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100"
            />
          </div>

          <div className="grid max-h-[62dvh] grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2">
            {filteredRoots.map((r) => {
              const active = r.root === activeRoot.root;
              return (
                <button
                  key={r.root}
                  type="button"
                  onClick={() => handleSelectRoot(r.root)}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-left transition-colors',
                    active
                      ? 'border-emerald-600 bg-emerald-700 text-white shadow-sm dark:bg-emerald-600'
                      : 'border-ivory-200 bg-white text-slate-800 hover:border-emerald-400 dark:border-slate-800 dark:bg-midnight-900 dark:text-slate-200'
                  )}
                >
                  <div className="font-mono text-sm font-bold">
                    {displayTagalog(r.root, r.rootStressed, settings.diacriticMode)}
                  </div>
                  <div
                    className={cn(
                      'truncate text-[11px]',
                      active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                    )}
                  >
                    {r.coreMeaning}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Lab Workbench */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Active Root Word
                </div>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <h2 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-50">
                    {displayTagalog(activeRoot.root, activeRoot.rootStressed, settings.diacriticMode)}
                  </h2>
                  <span className="text-base font-medium text-emerald-700 dark:text-emerald-400">
                    &ldquo;{activeRoot.coreMeaning}&rdquo;
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  quickCaptureToNotes(
                    `Affix Lab: ${activeRoot.root} (${activeForm.affix})`,
                    `Root: ${activeRoot.rootStressed} (${activeRoot.coreMeaning})\nAffix: ${activeForm.affix} (${activeForm.focus})\nShift: ${activeForm.englishShift}\n\nInfinitive: ${activeForm.infinitiveStressed}\nCompleted: ${activeForm.completedStressed}\nIncompleted: ${activeForm.incompletedStressed}\nContemplated: ${activeForm.contemplatedStressed}\n\nRule: ${activeForm.morphNote}\nExample: ${activeForm.exampleTLStressed} — ${activeForm.exampleEN}`,
                    ['affix-lab', activeRoot.root, activeForm.affix],
                    'Affix Lab Sandbox'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200"
              >
                <StickyNote className="size-3.5" />
                Save Table to Notes
              </button>
            </div>

            {/* Affix Switcher Pills */}
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                Toggle Affix to Shift Focus & Meaning:
              </div>
              <div className="flex flex-wrap gap-2">
                {activeRoot.forms.map((form, idx) => (
                  <button
                    key={form.affix}
                    type="button"
                    onClick={() => setSelectedAffixIdx(idx)}
                    className={cn(
                      'rounded-xl border px-3.5 py-2 text-left transition-colors',
                      idx === selectedAffixIdx
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'border-ivory-300 bg-white text-slate-700 hover:bg-ivory-50 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-300'
                    )}
                  >
                    <div className="font-mono text-sm font-bold">{form.affix}</div>
                    <div className="text-[11px] capitalize opacity-75">{form.focus} focus</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Focus Shift Explanation */}
            <div className="mt-4 rounded-xl bg-ivory-50 p-3.5 text-sm dark:bg-midnight-950">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Meaning Shift: {activeForm.englishShift}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <strong>Morphological Rule:</strong> {activeForm.morphNote}
              </p>
            </div>

            {/* 4-Aspect Live Decomposed Cards */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {aspectRows.map((row) => {
                const analysis = decomposeTagalogWord(row.plain, KNOWN_ROOT_SET);
                return (
                  <div
                    key={row.label}
                    className="rounded-xl border border-ivory-200 bg-white p-4 dark:border-slate-800 dark:bg-midnight-950/60"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {row.label}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {row.tag}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(row.plain)}
                        aria-label={`Pronounce ${row.plain}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950"
                      >
                        <Volume2 className="size-4" />
                      </button>
                    </div>

                    <div className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                      {displayTagalog(row.plain, row.stressed, settings.diacriticMode)}
                    </div>

                    {/* Color-highlighted affix + reduplication segments */}
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {analysis.segments.map((seg, si) => (
                        <span
                          key={si}
                          title={seg.label}
                          className={cn(
                            'rounded border px-1.5 py-0.5 font-mono text-xs',
                            SEG_COLOR[seg.kind] ?? SEG_COLOR.root
                          )}
                        >
                          {seg.text}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Example Sentence */}
            <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 sm:flex-row sm:items-center dark:border-emerald-900/50 dark:bg-emerald-950/25">
              <div>
                <div className="text-[11px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                  Live Example Sentence (Click Any Word)
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-50">
                  <InteractiveTagalogText
                    plain={activeForm.exampleTL}
                    stressed={activeForm.exampleTLStressed}
                  />
                </div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {activeForm.exampleEN}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speak(activeForm.exampleTL)}
                  className="inline-flex items-center gap-1 rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
                >
                  <Volume2 className="size-3.5" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addSRSCard(
                      createSRSCard({
                        id: `lab-${activeRoot.root}-${activeForm.affix}`,
                        frontEN: activeForm.exampleEN,
                        backTL: activeForm.exampleTL,
                        backTLStressed: activeForm.exampleTLStressed,
                        root: activeRoot.root,
                        affixes: [activeForm.affix],
                        grammarNote: `${activeForm.englishShift}. ${activeForm.morphNote}`,
                        acceptedAnswers: [activeForm.exampleTL],
                        skillAxis: 'aspects',
                      })
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Plus className="size-3.5" />
                  Add to SRS
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
