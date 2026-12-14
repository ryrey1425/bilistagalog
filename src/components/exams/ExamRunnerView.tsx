import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import type {
  Exam,
  ExamQuestion,
  ExamQuestionResult,
  ExamResult,
  SkillAxis,
} from '../../types';
import { useApp } from '../../context/AppContext';
import { gradeAnswer } from '../../engine/grader';
import { determinePlacementRecommendation } from '../../data/exams';
import { playSfx } from '../../engine/audio';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { SpeakAnswerButton } from '../shared/SpeakAnswerButton';
import { cn } from '../../utils/cn';

interface ExamRunnerViewProps {
  exam: Exam;
  onCancel: () => void;
  onFinish: (result: ExamResult) => void;
}

type AnswerState =
  | string
  | string[]
  | { infinitive: string; completed: string; incompleted: string; contemplated: string };

const QUESTION_TYPE_LABEL: Record<ExamQuestion['type'], string> = {
  translation: 'Free-Typing Translation',
  conjugation_table: '4-Aspect Verb Conjugation Table',
  cloze: 'Marker / Enclitic Cloze Passage',
  dictation: 'Audio Dictation',
  spot_error: 'Spot & Fix the Error',
  reading: 'Reading Comprehension',
};

export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({
  exam,
  onCancel,
  onFinish,
}) => {
  const { settings, speak, saveExamResult, showToast } = useApp();

  const [started, setStarted] = useState(false);
  const [timedMode, setTimedMode] = useState(true);
  const [strictMode, setStrictMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(exam.timeLimitSeconds);
  const [startTimestamp, setStartTimestamp] = useState<number>(Date.now());
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});

  useEffect(() => {
    if (!started || !timedMode) return;
    if (secondsLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const t = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  });

  const startExam = () => {
    setStartTimestamp(Date.now());
    setSecondsLeft(exam.timeLimitSeconds);
    setStarted(true);
  };

  const setTextAnswer = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const setClozeBlank = (qId: string, blankIdx: number, val: string, total: number) => {
    setAnswers((prev) => {
      const existing = Array.isArray(prev[qId])
        ? [...(prev[qId] as string[])]
        : Array(total).fill('');
      existing[blankIdx] = val;
      return { ...prev, [qId]: existing };
    });
  };

  const setConjField = (
    qId: string,
    field: 'infinitive' | 'completed' | 'incompleted' | 'contemplated',
    val: string
  ) => {
    setAnswers((prev) => {
      const cur =
        typeof prev[qId] === 'object' && prev[qId] !== null && !Array.isArray(prev[qId])
          ? { ...(prev[qId] as { infinitive: string; completed: string; incompleted: string; contemplated: string }) }
          : { infinitive: '', completed: '', incompleted: '', contemplated: '' };
      cur[field] = val;
      return { ...prev, [qId]: cur };
    });
  };

  const handleSubmitExam = () => {
    const axisScores: Record<SkillAxis, { correct: number; total: number }> = {
      vocabulary: { correct: 0, total: 0 },
      markers: { correct: 0, total: 0 },
      aspects: { correct: 0, total: 0 },
      enclitics: { correct: 0, total: 0 },
      listening: { correct: 0, total: 0 },
    };

    const questionResults: ExamQuestionResult[] = exam.questions.map((q) => {
      axisScores[q.skillAxis].total += 1;
      const rawAns = answers[q.id];

      if (q.type === 'conjugation_table' && q.conjugationTargets) {
        const obj =
          typeof rawAns === 'object' && rawAns !== null && !Array.isArray(rawAns)
            ? rawAns
            : { infinitive: '', completed: '', incompleted: '', contemplated: '' };
        const fields: ('infinitive' | 'completed' | 'incompleted' | 'contemplated')[] = [
          'infinitive',
          'completed',
          'incompleted',
          'contemplated',
        ];
        const subDetails = fields.map((f) => {
          const expected = q.conjugationTargets![f];
          const g = gradeAnswer(obj[f] ?? '', expected, [expected], { strictFormal: strictMode });
          return {
            label: f.charAt(0).toUpperCase() + f.slice(1),
            user: obj[f] || '(blank)',
            expected,
            correct: g.isCorrect,
          };
        });
        const hits = subDetails.filter((d) => d.correct).length;
        const score = hits / 4;
        const isCorrect = hits === 4;
        if (isCorrect) axisScores[q.skillAxis].correct += 1;
        else axisScores[q.skillAxis].correct += score;

        const combinedUser = fields.map((f) => obj[f] || '—').join(' / ');
        return {
          questionId: q.id,
          question: q,
          userResponse: combinedUser,
          isCorrect,
          score,
          diffTokens: gradeAnswer(combinedUser, q.targetAnswer).diffTokens,
          diagnosticHint: isCorrect
            ? null
            : `Got ${hits}/4 aspects right. Review CV reduplication and affix shifts below.`,
          subDetails,
        };
      }

      if (q.type === 'cloze' && q.clozeBlanks) {
        const arr = Array.isArray(rawAns) ? rawAns : Array(q.clozeBlanks.length).fill('');
        const subDetails = q.clozeBlanks.map((blank, bi) => {
          const g = gradeAnswer(arr[bi] ?? '', blank.expected, blank.accepted, {
            strictFormal: strictMode,
          });
          return {
            label: `Blank #${bi + 1}${blank.hint ? ` (${blank.hint})` : ''}`,
            user: arr[bi] || '(blank)',
            expected: blank.expected,
            correct: g.isCorrect,
          };
        });
        const hits = subDetails.filter((d) => d.correct).length;
        const score = hits / q.clozeBlanks.length;
        const isCorrect = hits === q.clozeBlanks.length;
        axisScores[q.skillAxis].correct += isCorrect ? 1 : score;

        const combinedUser = arr.map((v) => v || '—').join(' / ');
        return {
          questionId: q.id,
          question: q,
          userResponse: combinedUser,
          isCorrect,
          score,
          diffTokens: gradeAnswer(combinedUser, q.targetAnswer).diffTokens,
          diagnosticHint: isCorrect ? null : `Matched ${hits}/${q.clozeBlanks.length} slots.`,
          subDetails,
        };
      }

      const textAns = typeof rawAns === 'string' ? rawAns : '';
      const g = gradeAnswer(textAns, q.targetAnswer, q.acceptedAnswers ?? [], {
        strictFormal: strictMode,
        targetStressed: q.targetStressed,
      });
      if (g.isCorrect) axisScores[q.skillAxis].correct += 1;

      return {
        questionId: q.id,
        question: q,
        userResponse: textAns,
        isCorrect: g.isCorrect,
        score: g.isCorrect ? 1 : 0,
        diffTokens: g.diffTokens,
        diagnosticHint: g.diagnosticHint,
      };
    });

    const earned = questionResults.reduce((acc, r) => acc + r.score, 0);
    const scorePercent = Math.round((earned / Math.max(1, exam.questions.length)) * 100);
    const passed = scorePercent >= exam.passingScore;
    const durationSeconds = Math.max(1, Math.round((Date.now() - startTimestamp) / 1000));

    const placement =
      exam.category === 'placement' ? determinePlacementRecommendation(scorePercent) : null;

    const result: ExamResult = {
      id: `res-${exam.id}-${Date.now()}`,
      examId: exam.id,
      examTitle: exam.title,
      category: exam.category,
      moduleNumber: exam.moduleNumber,
      timestamp: Date.now(),
      scorePercent,
      passed,
      strictMode,
      durationSeconds,
      axisScores,
      questionResults,
      recommendedLevel: placement?.level,
      recommendedModuleNumber: placement?.recommendedModuleNumber,
    };

    saveExamResult(result);
    playSfx(passed ? 'exam-pass' : 'near-miss', settings.soundEnabled);
    onFinish(result);
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-ivory-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
        >
          <ArrowLeft className="size-3.5" />
          Back to Exam Center
        </button>

        <div>
          <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            {exam.category} exam · {exam.questions.length} questions
          </span>
          <h1 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
            {exam.title}
          </h1>
          <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
            {exam.description}
          </p>
        </div>

        <div className="space-y-3 rounded-xl bg-ivory-50 p-4 dark:bg-midnight-950">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Countdown Timer ({Math.round(exam.timeLimitSeconds / 60)} min)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Toggle off for relaxed untimed practice.
              </div>
            </div>
            <input
              type="checkbox"
              checked={timedMode}
              onChange={(e) => setTimedMode(e.target.checked)}
              className="size-4 accent-emerald-700"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-ivory-200 pt-3 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <ShieldAlert className="size-4 text-amber-600 dark:text-amber-400" />
                Strict / Exam Hard Mode
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Hides color-coded grammar markers, disables stress diacritics, and enforces standard forms.
              </div>
            </div>
            <input
              type="checkbox"
              checked={strictMode}
              onChange={(e) => setStrictMode(e.target.checked)}
              className="size-4 accent-emerald-700"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Passing target: <strong>{exam.passingScore}%</strong>
          </span>
          <button
            type="button"
            onClick={startExam}
            className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Begin Exam →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-16">
      {/* Sticky Exam Status Header */}
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory-300 bg-white/95 px-5 py-3 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-midnight-900/95">
        <div>
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            {exam.shortTitle} {strictMode && '· STRICT HARD MODE'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Answer all {exam.questions.length} questions, then submit for your 5-axis diagnostic report.
          </div>
        </div>
        <div className="flex items-center gap-3">
          {timedMode && (
            <div
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold tabular-nums',
                secondsLeft < 60
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  : 'bg-ivory-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
              )}
            >
              <Clock className="size-4" />
              {formatClock(secondsLeft)}
            </div>
          )}
          <button
            type="button"
            onClick={handleSubmitExam}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
          >
            <CheckCircle2 className="size-4" />
            Submit & Grade Exam
          </button>
        </div>
      </div>

      {/* All Exam Questions */}
      <div className="space-y-4">
        {exam.questions.map((q, qi) => (
          <section
            key={q.id}
            className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-midnight-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-500 dark:text-slate-400">
                Q{qi + 1} · {QUESTION_TYPE_LABEL[q.type]}
              </span>
              <span className="rounded bg-ivory-100 px-2 py-0.5 font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {q.skillAxis}
              </span>
            </div>

            <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-50">
              {q.prompt}
            </h2>

            {/* 1. Spot & Fix Error */}
            {q.type === 'spot_error' && q.buggySentence && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm dark:border-rose-900/50 dark:bg-rose-950/30">
                <span className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-400">
                  Sentence with Error:
                </span>
                <div className="mt-1 font-mono text-base font-semibold text-rose-950 dark:text-rose-200">
                  {q.buggySentence}
                </div>
              </div>
            )}

            {/* 2. Reading Comprehension Passage */}
            {q.type === 'reading' && q.passageTL && (
              <div className="mt-3 rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-sm leading-relaxed dark:border-slate-800 dark:bg-midnight-950">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    Tagalog Passage
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(q.passageTL!)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    <Volume2 className="size-3.5" /> Listen
                  </button>
                </div>
                <InteractiveTagalogText
                  plain={q.passageTL}
                  stressed={q.passageTLStressed}
                  forceHideColor={strictMode}
                  forceNativeDiacritics={strictMode}
                  disableWordLookup={strictMode}
                />
              </div>
            )}

            {/* 3. Dictation Audio Player */}
            {q.type === 'dictation' && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speak(q.audioText ?? q.targetAnswer, 1.0)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Volume2 className="size-4" />
                  Play Audio (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() => speak(q.audioText ?? q.targetAnswer, 0.75)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200"
                >
                  <Volume2 className="size-3.5" />
                  Slow (0.75x)
                </button>
              </div>
            )}

            {/* 4. 4-Aspect Verb Conjugation Table */}
            {q.type === 'conjugation_table' && q.conjugationTargets && (
              <div className="mt-3 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    Root: {q.conjugationRoot}
                  </span>
                  <span className="rounded bg-sky-100 px-2 py-0.5 font-mono font-bold text-sky-900 dark:bg-sky-950 dark:text-sky-300">
                    Affix: {q.conjugationAffix}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">{q.conjugationMeaning}</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      ['infinitive', 'Infinitive / Command'],
                      ['completed', 'Completed (Past)'],
                      ['incompleted', 'Incompleted (Ongoing)'],
                      ['contemplated', 'Contemplated (Future)'],
                    ] as const
                  ).map(([field, label]) => {
                    const obj =
                      typeof answers[q.id] === 'object' &&
                      answers[q.id] !== null &&
                      !Array.isArray(answers[q.id])
                        ? (answers[q.id] as Record<string, string>)
                        : {};
                    return (
                      <label key={field} className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {label}
                        </span>
                        <input
                          type="text"
                          value={obj[field] ?? ''}
                          onChange={(e) => setConjField(q.id, field, e.target.value)}
                          placeholder={field}
                          className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
                          autoComplete="off"
                          spellCheck={false}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Multi-Blank Cloze Passage */}
            {q.type === 'cloze' && q.clozeTemplate && q.clozeBlanks && (
              <div className="mt-3 rounded-xl bg-ivory-50 p-4 text-base leading-loose text-slate-900 dark:bg-midnight-950 dark:text-slate-100">
                {q.clozeTemplate.split(/(\{\{\d+\}\})/).map((part, pi) => {
                  const match = part.match(/^\{\{(\d+)\}\}$/);
                  if (!match) {
                    return <span key={pi}>{part}</span>;
                  }
                  const bi = Number(match[1]);
                  const blank = q.clozeBlanks![bi];
                  const val = Array.isArray(answers[q.id])
                    ? (answers[q.id] as string[])[bi] ?? ''
                    : '';
                  return (
                    <input
                      key={pi}
                      type="text"
                      value={val}
                      onChange={(e) =>
                        setClozeBlank(q.id, bi, e.target.value, q.clozeBlanks!.length)
                      }
                      placeholder={strictMode ? '...' : blank?.hint ?? '...'}
                      className="mx-1 inline-block w-28 rounded-lg border-b-2 border-emerald-600 bg-white px-2 py-0.5 text-center font-mono text-sm font-semibold text-emerald-900 focus:outline-none dark:bg-midnight-900 dark:text-emerald-300"
                      autoComplete="off"
                      spellCheck={false}
                    />
                  );
                })}
              </div>
            )}

            {/* Standard text + microphone answer for translation / dictation / spot_error / reading */}
            {(q.type === 'translation' ||
              q.type === 'dictation' ||
              q.type === 'spot_error' ||
              q.type === 'reading') && (
              <div className="mt-3 flex min-w-0 items-center gap-2">
                <input
                  type="text"
                  value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                  onChange={(e) => setTextAnswer(q.id, e.target.value)}
                  placeholder={
                    q.type === 'reading'
                      ? 'Type or speak in English...'
                      : 'Type or tap mic to speak Tagalog...'
                  }
                  className="min-h-[44px] min-w-0 flex-1 rounded-full border border-black/[0.1] bg-ivory-50 px-4 py-2 text-base text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none dark:border-white/[0.14] dark:bg-white/[0.07] dark:text-white sm:text-[14px]"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
                <SpeakAnswerButton
                  compact
                  lang={q.type === 'reading' ? 'en-US' : 'fil-PH'}
                  onInterim={(t) => setTextAnswer(q.id, t)}
                  onResult={(t) => setTextAnswer(q.id, t)}
                  onError={(msg) => showToast(msg)}
                />
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Bottom Submit */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSubmitExam}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <CheckCircle2 className="size-4" />
          Finish & Grade Exam
        </button>
      </div>
    </div>
  );
};
