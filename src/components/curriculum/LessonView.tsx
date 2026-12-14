import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  Keyboard,
  Lightbulb,
  Mic,
  StickyNote,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_LESSONS, getLessonById } from '../../data/modules';
import { MODULE_DEEP_DIVES } from '../../data/deepDives';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { DrillSessionView } from '../drill/DrillSessionView';
import { GRAMMAR_LEGEND } from '../../utils/grammarTokens';
import { cn } from '../../utils/cn';

interface LessonViewProps {
  lessonId: string;
}

export const LessonView: React.FC<LessonViewProps> = ({ lessonId }) => {
  const {
    navigate,
    speak,
    progress,
    markLessonCompleted,
    quickCaptureToNotes,
    setNotesDrawerOpen,
    openQuickVoiceRecorder,
    findVoiceForPhrase,
    fireConfetti,
    settings,
  } = useApp();

  const [mode, setMode] = useState<'study' | 'drill'>('study');
  const [showDeepDive, setShowDeepDive] = useState(true);

  const found = getLessonById(lessonId);
  if (!found) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-ivory-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-midnight-900">
        <p className="text-sm text-slate-600 dark:text-slate-300">Lesson not found.</p>
        <button
          type="button"
          onClick={() => navigate('learn')}
          className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Curriculum
        </button>
      </div>
    );
  }

  const { module: mod, lesson } = found;
  const deepDive = MODULE_DEEP_DIVES[mod.id];
  const isCompleted = progress.completedLessonIds.includes(lesson.id);
  const currentIdx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const nextLesson = currentIdx >= 0 && currentIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[currentIdx + 1] : null;

  if (mode === 'drill') {
    return (
      <div className="mx-auto max-w-3xl pb-12">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMode('study')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="size-3.5" />
            Back to Lesson Notes & Explanations
          </button>
          <button
            type="button"
            onClick={() => setNotesDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
          >
            <BookMarked className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            Take Notes
          </button>
        </div>

        <DrillSessionView
          title={`${lesson.title} — Active Typing Drills`}
          drills={lesson.drills}
          sourceModuleId={mod.id}
          onComplete={() => {
            markLessonCompleted(lesson.id);
            fireConfetti();
          }}
          secondaryAction={
            nextLesson
              ? {
                  label: `Next Lesson: ${nextLesson.title}`,
                  onClick: () => {
                    setMode('study');
                    navigate('learn', nextLesson.id);
                  },
                }
              : {
                  label: `Take Module ${mod.number} Mastery Exam`,
                  onClick: () => navigate('exams', `exam-m${mod.number}`),
                }
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-14">
      {/* Breadcrumb + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('learn')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="size-3.5" />
          Module {mod.number}: {mod.title}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNotesDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
          >
            <BookMarked className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            Open Notes Scratchpad
          </button>
          <button
            type="button"
            onClick={() => setMode('drill')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Keyboard className="size-3.5" />
            Start {lesson.drills.length} Typing Drills
          </button>
        </div>
      </div>

      {/* Lesson Header */}
      <header className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            Module {mod.number}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            ~{lesson.estimatedMinutes} min · {lesson.drills.length} interactive drills
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" /> Completed
            </span>
          )}
        </div>
        <h1 className="mt-2 font-display text-2xl font-semibold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
          {lesson.title}
        </h1>
        <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
          {lesson.subtitle}
        </p>

        {settings.colorGrammar && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-ivory-200 pt-3 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Click any Tagalog word below to inspect root/affixes · Colors:
            </span>
            {GRAMMAR_LEGEND.map((g) => (
              <span
                key={g.role}
                className={cn('rounded border px-1.5 py-0.5 text-[11px] font-medium', g.badgeClass)}
              >
                {g.short}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Concept Blocks */}
      <div className="space-y-4">
        {lesson.conceptBlocks.map((block, idx) => (
          <section
            key={idx}
            className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                {block.heading}
              </h2>
              <button
                type="button"
                onClick={() =>
                  quickCaptureToNotes(
                    `${lesson.title} — ${block.heading}`,
                    `${block.body}${block.tip ? `\n\nTip: ${block.tip}` : ''}`,
                    [mod.id, 'grammar'],
                    `Module ${mod.number} · ${lesson.title}`
                  )
                }
                title="Save this concept to your personal Study Notes"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-ivory-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300"
              >
                <StickyNote className="size-3" />
                Save to Notes
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
              {block.body}
            </p>

            {block.highlightTable && (
              <div className="mt-4 overflow-x-auto rounded-xl border border-ivory-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-ivory-100 text-xs font-semibold text-slate-700 dark:bg-midnight-950 dark:text-slate-300">
                      {block.highlightTable.headers.map((h, i) => (
                        <th key={i} className="px-3.5 py-2.5">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-200 dark:divide-slate-800">
                    {block.highlightTable.rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className="bg-white hover:bg-ivory-50/70 dark:bg-midnight-900 dark:hover:bg-midnight-800/50"
                      >
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={cn(
                              'px-3.5 py-2.5 text-slate-800 dark:text-slate-200',
                              ci === 0 && 'font-semibold'
                            )}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {block.tip && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="leading-relaxed text-pretty">{block.tip}</p>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Rich Linguistic Deep-Dive Panel (Why It Works, Mental Model, Common Traps, Cultural Context) */}
      {deepDive && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowDeepDive((prev) => !prev)}
              className="flex flex-1 items-center gap-2 text-left"
            >
              <BookOpen className="size-4 text-emerald-700 dark:text-emerald-400" />
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Linguistic Deep-Dive · Beyond the Basics
                </span>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {deepDive.title}
                </h2>
              </div>
              {showDeepDive ? (
                <ChevronUp className="ml-auto size-4 text-slate-500" />
              ) : (
                <ChevronDown className="ml-auto size-4 text-slate-500" />
              )}
            </button>
          </div>

          {showDeepDive && (
            <div className="mt-4 space-y-4 border-t border-emerald-200/70 pt-4 text-sm dark:border-emerald-900/50">
              <div>
                <h3 className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300">
                  Why Tagalog Works This Way
                </h3>
                <p className="mt-1 leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
                  {deepDive.whyItWorks}
                </p>
              </div>

              <div className="rounded-xl border border-ivory-200 bg-white p-4 dark:border-slate-800 dark:bg-midnight-900">
                <h3 className="text-xs font-bold uppercase text-sky-800 dark:text-sky-300">
                  Mental Model to Remember
                </h3>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
                  {deepDive.mentalModel}
                </p>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase text-rose-700 dark:text-rose-400">
                  <AlertTriangle className="size-3.5" />
                  Common Learner Traps & Why They Happen
                </h3>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {deepDive.commonTraps.map((trap, ti) => (
                    <div
                      key={ti}
                      className="rounded-xl border border-rose-200/70 bg-white p-3.5 text-xs dark:border-rose-900/50 dark:bg-midnight-900"
                    >
                      <div className="font-semibold text-rose-700 dark:text-rose-400">
                        Trap: {trap.mistake}
                      </div>
                      <div className="mt-1 font-semibold text-emerald-800 dark:text-emerald-300">
                        Fix: {trap.fix}
                      </div>
                      <p className="mt-1 text-pretty text-slate-600 dark:text-slate-400">
                        {trap.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <span className="font-bold">Cultural & Pragmatic Context: </span>
                {deepDive.culturalContext}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    quickCaptureToNotes(
                      `Deep-Dive: ${deepDive.title}`,
                      `WHY IT WORKS:\n${deepDive.whyItWorks}\n\nMENTAL MODEL:\n${deepDive.mentalModel}\n\nCULTURAL CONTEXT:\n${deepDive.culturalContext}`,
                      [mod.id, 'deep-dive'],
                      `Module ${mod.number} Deep-Dive`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-midnight-900 dark:text-emerald-300"
                >
                  <StickyNote className="size-3.5" />
                  Save Full Deep-Dive to My Notes
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Register Comparison (if present) */}
      {lesson.registerComparisons && lesson.registerComparisons.length > 0 && (
        <section className="rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Spoken Street vs. Formal Filipino
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Current Register Preference: <strong className="uppercase">{settings.registerMode}</strong> (toggle anytime in the sidebar)
          </p>
          <div className="mt-3 space-y-2.5">
            {lesson.registerComparisons.map((rc, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-ivory-200 bg-ivory-50/70 p-3.5 sm:grid-cols-2 dark:border-slate-800 dark:bg-midnight-950"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                    Spoken Street / Everyday
                  </span>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <InteractiveTagalogText plain={rc.colloquial} />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">
                    Formal Standard
                  </span>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <InteractiveTagalogText plain={rc.formal} stressed={rc.formalStressed} />
                  </div>
                </div>
                <div className="sm:col-span-2 border-t border-ivory-200 pt-2 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <strong>{rc.english}</strong> — {rc.note}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Clickable Color-Coded Examples + Girlfriend Voice Override */}
      <section className="rounded-3xl border-2 border-amber-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              🔊 Tap to Hear &amp; Decode Examples
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any Tagalog word for root/affix breakdown — or tap the pink mic so your girlfriend can record her real voice!
            </p>
          </div>
        </div>
        <div className="mt-3.5 space-y-2.5">
          {lesson.examples.map((ex, i) => {
            const gfVoice = findVoiceForPhrase(ex.tl);
            return (
              <div
                key={i}
                className="flex items-start justify-between gap-3 rounded-2xl border-2 border-amber-100 bg-ivory-50/80 p-4 dark:border-slate-800 dark:bg-midnight-950"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-base font-bold text-slate-900 dark:text-slate-50">
                      <InteractiveTagalogText plain={ex.tl} stressed={ex.tlStressed} />
                    </div>
                    {gfVoice && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold text-rose-700 dark:bg-rose-950 dark:text-rose-200">
                        <Heart className="size-2.5 fill-current" /> {gfVoice.speakerName}&apos;s Voice
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-300">{ex.en}</div>
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {ex.breakdown}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speak(ex.tl)}
                    aria-label={`Listen to "${ex.tl}"`}
                    className={cn(
                      'rounded-xl p-2 transition-colors',
                      gfVoice
                        ? 'bg-rose-100 text-rose-600 hover:bg-rose-500 hover:text-white dark:bg-rose-950 dark:text-rose-300'
                        : 'text-teal-700 hover:bg-teal-100 dark:text-teal-300 dark:hover:bg-teal-950'
                    )}
                  >
                    <Volume2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openQuickVoiceRecorder({
                        tagalog: ex.tl,
                        tagalogStressed: ex.tlStressed,
                        english: ex.en,
                        explanation: ex.breakdown,
                      })
                    }
                    aria-label={`Record girlfriend's voice for "${ex.tl}"`}
                    title="Let your girlfriend record her real voice for this sentence!"
                    className="rounded-xl p-2 text-rose-500 hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950/60"
                  >
                    <Mic className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      quickCaptureToNotes(
                        ex.tl,
                        `Tagalog: ${ex.tlStressed}\nEnglish: ${ex.en}\nBreakdown: ${ex.breakdown}`,
                        [mod.id, 'example'],
                        lesson.title
                      )
                    }
                    aria-label="Save example to notes"
                    title="Save example to Study Notes"
                    className="rounded-xl p-2 text-slate-500 hover:bg-amber-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <StickyNote className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Launch Bar */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:flex-row dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Lock it into muscle memory by typing!
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Complete {lesson.drills.length} keyboard-first drills (translation, conjugation, marker slots, dictation & scramble).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMode('drill')}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <Keyboard className="size-4" />
          Launch Typing Drills
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
};
