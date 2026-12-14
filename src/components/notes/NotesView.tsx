import React, { useState } from 'react';
import {
  BookMarked,
  Check,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { StudyNote } from '../../types';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { cn } from '../../utils/cn';

const NOTE_TEMPLATES = [
  {
    label: 'Grammar Pattern',
    title: 'Grammar Pattern: ',
    content:
      'Rule:\n\nWhy it works:\n\nTagalog Example:\nEnglish:\n\nCommon trap to avoid:',
    tags: ['grammar'],
  },
  {
    label: 'Root Word Family',
    title: 'Root Family: ',
    content:
      'Root word:\nCore meaning:\n\nActor-focus (-um- / mag-):\nObject-focus (-in / i- / -an):\nDerived nouns:\n\nExample sentence:',
    tags: ['roots', 'morphology'],
  },
  {
    label: 'Street Phrase / Culture',
    title: 'Phrase: ',
    content:
      'Spoken Filipino:\nFormal equivalent:\nMeaning:\nWhen/how locals use it:',
    tags: ['spoken', 'culture'],
  },
];

export const NotesView: React.FC = () => {
  const { notes, saveStudyNote, deleteStudyNote, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [title, setTitle] = useState(notes[0]?.title ?? '');
  const [content, setContent] = useState(notes[0]?.content ?? '');
  const [tagsInput, setTagsInput] = useState(notes[0]?.tags.join(', ') ?? '');
  const [previewMode, setPreviewMode] = useState(false);

  const filtered = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const selectNote = (note: StudyNote) => {
    setSelectedId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setTagsInput(note.tags.join(', '));
    setPreviewMode(false);
  };

  const createNote = (template?: (typeof NOTE_TEMPLATES)[number]) => {
    const now = Date.now();
    const fresh: StudyNote = {
      id: `note-${now}`,
      title: template?.title ?? 'New Tagalog Study Note',
      content: template?.content ?? '',
      tags: template?.tags ?? [],
      linkedContext: 'Personal Notebook',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    saveStudyNote(fresh);
    selectNote(fresh);
  };

  const handleSaveCurrent = () => {
    if (!selectedId) {
      createNote();
      return;
    }
    const existing = notes.find((n) => n.id === selectedId);
    const now = Date.now();
    const updated: StudyNote = {
      id: selectedId,
      title: title.trim() || 'Untitled Note',
      content,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      linkedContext: existing?.linkedContext ?? 'Personal Notebook',
      pinned: existing?.pinned ?? false,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    saveStudyNote(updated);
    showToast('Study note saved!');
  };

  const handleDelete = (id: string) => {
    deleteStudyNote(id);
    if (selectedId === id) {
      const remaining = notes.filter((n) => n.id !== id);
      if (remaining[0]) {
        selectNote(remaining[0]);
      } else {
        setSelectedId(null);
        setTitle('');
        setContent('');
        setTagsInput('');
      }
    }
  };

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
            Personal Tagalog Study Notebook
          </h1>
          <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
            Capture your own explanations, root families, and street expressions as you study—stored locally in IndexedDB and included in JSON backups. Press <kbd className="rounded bg-ivory-200 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">Alt+N</kbd> anywhere for your quick scratchpad!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {NOTE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => createNote(tpl)}
              className="inline-flex items-center gap-1 rounded-xl border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-800 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
            >
              <Sparkles className="size-3.5 text-amber-600 dark:text-amber-400" />
              + {tpl.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Note List */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes or #tags..."
                className="w-full rounded-xl border border-ivory-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={() => createNote()}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Plus className="size-4" />
              New
            </button>
          </div>

          <div className="max-h-[65dvh] space-y-2 overflow-y-auto pr-1">
            {filtered.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => selectNote(n)}
                className={cn(
                  'w-full rounded-xl border p-3.5 text-left transition-colors',
                  n.id === selectedId
                    ? 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/30'
                    : 'border-ivory-200 bg-white hover:border-ivory-300 dark:border-slate-800 dark:bg-midnight-900 dark:hover:border-slate-700'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 line-clamp-1 dark:text-slate-100">
                    {n.title}
                  </span>
                  {n.pinned && <Pin className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />}
                </div>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">
                  {n.content || 'Empty note...'}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                  <div className="flex flex-wrap gap-1">
                    {n.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-ivory-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(n.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))}

            {filtered.length === 0 && (
              <div className="rounded-xl border border-dashed border-ivory-300 p-6 text-center dark:border-slate-700">
                <BookMarked className="mx-auto size-6 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No notes found. Start capturing Tagalog insights!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Editor / Interactive Tagalog Preview */}
        <div className="lg:col-span-8">
          {selectedNote ? (
            <div className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  {selectedNote.linkedContext && (
                    <span className="rounded-md bg-ivory-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {selectedNote.linkedContext}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewMode((p) => !p)}
                    className="rounded-lg border border-ivory-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {previewMode ? 'Edit Mode' : 'Interactive Color Preview'}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      saveStudyNote({
                        ...selectedNote,
                        pinned: !selectedNote.pinned,
                        updatedAt: Date.now(),
                      })
                    }
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold',
                      selectedNote.pinned
                        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'border-ivory-300 text-slate-600 hover:bg-ivory-100 dark:border-slate-700 dark:text-slate-300'
                    )}
                  >
                    <Pin className="size-3.5" />
                    {selectedNote.pinned ? 'Pinned' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedNote.id)}
                    aria-label="Delete selected note"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCurrent}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    <Check className="size-3.5" />
                    Save Note
                  </button>
                </div>
              </div>

              {previewMode ? (
                <div className="mt-4 space-y-3">
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                    {title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any Tagalog word below to open the morphological breakdown & audio popover:
                  </p>
                  <div className="space-y-2 rounded-xl bg-ivory-50 p-4 text-sm leading-relaxed dark:bg-midnight-950">
                    {content.split('\n').map((line, i) => (
                      <div key={i} className="min-h-[1.25rem]">
                        {line.trim() ? <InteractiveTagalogText plain={line} /> : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Note title..."
                    className="w-full rounded-xl border border-ivory-200 bg-ivory-50 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  />
                  <textarea
                    rows={13}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your grammar explanations, Tagalog sentences, stress pairs, or conversation notes..."
                    className="w-full resize-y rounded-xl border border-ivory-200 bg-ivory-50 px-3.5 py-3 text-sm leading-relaxed text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  />
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="e.g. m4, object-focus, enclitics, palengke"
                      className="w-full rounded-xl border border-ivory-200 bg-ivory-50 px-3.5 py-2 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-ivory-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-midnight-900">
              <BookMarked className="size-8 text-emerald-700 dark:text-emerald-400" />
              <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                Create your first Tagalog study note
              </h2>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Use templates for grammar patterns, root word families, or real phrases you want to master.
              </p>
              <button
                type="button"
                onClick={() => createNote()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="size-4" />
                New Study Note
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
