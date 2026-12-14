import React, { useState } from 'react';
import { BookMarked, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { StudyNote } from '../../types';
import { cn } from '../../utils/cn';

/**
 * Slide-over personal Study Scratchpad & Notes Drawer (toggleable from any view or Alt+N)
 * so learners can jot insights, vocabulary nuances, and grammar rules right beside lessons or exams.
 */
export const NotesDrawer: React.FC = () => {
  const {
    notesDrawerOpen,
    setNotesDrawerOpen,
    notes,
    saveStudyNote,
    deleteStudyNote,
    navigate,
  } = useApp();

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftTags, setDraftTags] = useState('');

  if (!notesDrawerOpen) return null;

  const filtered = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const startNewNote = () => {
    setEditingId('new');
    setDraftTitle('');
    setDraftContent('');
    setDraftTags('');
  };

  const startEdit = (note: StudyNote) => {
    setEditingId(note.id);
    setDraftTitle(note.title);
    setDraftContent(note.content);
    setDraftTags(note.tags.join(', '));
  };

  const handleSave = () => {
    if (!draftTitle.trim() && !draftContent.trim()) return;
    const now = Date.now();
    const existing = notes.find((n) => n.id === editingId);
    const note: StudyNote = {
      id: existing ? existing.id : `note-${now}`,
      title: draftTitle.trim() || 'Untitled Tagalog Note',
      content: draftContent.trim(),
      tags: draftTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      linkedContext: existing?.linkedContext ?? 'Quick Scratchpad',
      pinned: existing?.pinned ?? false,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    saveStudyNote(note);
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/45 backdrop-blur-sm">
      <div
        className="flex h-dvh w-full max-w-md flex-col border-l border-black/[0.08] bg-white/90 shadow-2xl backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#10121B]/90"
        role="dialog"
        aria-label="Personal Study Notes Scratchpad"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ivory-200 px-4 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BookMarked className="size-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Quick notes
            </h2>
            <span className="rounded bg-ivory-200 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              Alt+N
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setNotesDrawerOpen(false);
                navigate('notes');
              }}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
            >
              Open all notes
            </button>
            <button
              type="button"
              onClick={() => setNotesDrawerOpen(false)}
              aria-label="Close notes drawer"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-ivory-200 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Editor or List */}
        <div className="flex-1 overflow-y-auto p-4">
          {editingId ? (
            <div className="space-y-3 rounded-xl border border-ivory-300 bg-white p-3.5 dark:border-slate-700 dark:bg-midnight-950">
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Note title (e.g., Why niluto uses ni-)"
                className="w-full rounded-lg border border-ivory-200 bg-ivory-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100"
              />
              <textarea
                rows={9}
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                placeholder="Jot grammar insights, example sentences, mnemonics, or words you heard..."
                className="w-full resize-y rounded-lg border border-ivory-200 bg-ivory-50 px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={draftTags}
                onChange={(e) => setDraftTags(e.target.value)}
                placeholder="Tags (comma separated: m4, affixes, food)"
                className="w-full rounded-lg border border-ivory-200 bg-ivory-50 px-3 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
              />
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg border border-ivory-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-ivory-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Save Note
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter your notes..."
                    className="w-full rounded-lg border border-ivory-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                  />
                </div>
                <button
                  type="button"
                  onClick={startNewNote}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Plus className="size-3.5" />
                  New
                </button>
              </div>

              <div className="space-y-2.5">
                {filtered.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-ivory-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-midnight-950"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(note)}
                        className="text-left text-sm font-semibold text-slate-900 hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
                      >
                        {note.title}
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            saveStudyNote({ ...note, pinned: !note.pinned, updatedAt: Date.now() })
                          }
                          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                          className={cn(
                            'rounded p-1 hover:bg-ivory-100 dark:hover:bg-slate-800',
                            note.pinned ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                          )}
                        >
                          <Pin className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStudyNote(note.id)}
                          aria-label="Delete note"
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {note.content}
                    </p>
                    {note.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {note.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-ivory-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="rounded-xl border border-dashed border-ivory-300 p-6 text-center dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No notes match your search yet.
                    </p>
                    <button
                      type="button"
                      onClick={startNewNote}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="size-3.5" />
                      Create Note
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
