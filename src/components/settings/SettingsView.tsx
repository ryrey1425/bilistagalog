import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Download,
  KeyRound,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { detectTagalogVoice, playSfx } from '../../engine/audio';
import {
  askByokTutor,
  generateCustomDrillsByok,
  type TutorMessage,
} from '../../engine/aiTutor';
import type { DrillItem } from '../../types';
import { DrillSessionView } from '../drill/DrillSessionView';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    speak,
    exportBackup,
    importBackup,
    resetProgress,
    showToast,
  } = useApp();

  const [voiceStatus, setVoiceStatus] = useState(() => detectTagalogVoice());
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Optional BYOK AI Tutor state
  const [tutorInput, setTutorInput] = useState('');
  const [tutorHistory, setTutorHistory] = useState<TutorMessage[]>([]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [customTopic, setCustomTopic] = useState('');
  const [customDrills, setCustomDrills] = useState<DrillItem[] | null>(null);

  useEffect(() => {
    const refreshVoices = () => setVoiceStatus(detectTagalogVoice());
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      refreshVoices();
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
      };
    }
  }, []);

  const handleExport = async () => {
    const json = await exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bilistagalog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported BilisTagalog JSON backup!');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      await importBackup(text);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse backup JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = tutorInput.trim();
    if (!q || tutorLoading) return;
    setTutorError(null);
    setTutorLoading(true);
    const nextHist: TutorMessage[] = [...tutorHistory, { role: 'user', content: q }];
    setTutorHistory(nextHist);
    setTutorInput('');
    try {
      const reply = await askByokTutor(settings, tutorHistory, q);
      setTutorHistory([...nextHist, { role: 'assistant', content: reply }]);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'AI Tutor request failed.');
    } finally {
      setTutorLoading(false);
    }
  };

  const handleGenerateDrills = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = customTopic.trim();
    if (!topic || tutorLoading) return;
    setTutorError(null);
    setTutorLoading(true);
    try {
      const drills = await generateCustomDrillsByok(settings, topic);
      setCustomDrills(drills);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Could not generate custom drills.');
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-14">
      <div>
        <h1 className="text-[28px] font-bold leading-tight text-balance text-[#1D1D1F] sm:text-[32px] dark:text-[#F5F5F7]">
          Settings
        </h1>
        <p className="mt-1 text-[14px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
          Everything works offline without an account or API key. Customize display, audio, backups, or add an optional AI key below.
        </p>
      </div>

      {/* Linguistic & Grading Preferences */}
      <section className="apple-card p-6">
        <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Display and grading
        </h2>
        <div className="mt-4 divide-y divide-ivory-200 dark:divide-slate-800">
          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Stress & Glottal Stop View (Tuldik)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Learner View displays á / à / â stress guides; Native View shows unaccented everyday Filipino text.
              </div>
            </div>
            <select
              aria-label="Diacritic mode"
              value={settings.diacriticMode}
              onChange={(e) =>
                updateSettings({ diacriticMode: e.target.value as 'learner' | 'native' })
              }
              className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-midnight-950"
            >
              <option value="learner">Learner View (á/à/â)</option>
              <option value="native">Native View (Plain)</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                5-Color Grammar Alignment
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Highlight Emerald (Ang), Sky (Ng), Amber (Sa), Violet (Enclitics), and Rose (Linkers/Negators).
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.colorGrammar}
              aria-label="Toggle color-coded grammar alignment"
              onClick={() => updateSettings({ colorGrammar: !settings.colorGrammar })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings.colorGrammar ? 'bg-[#34C759]' : 'bg-black/[0.16] dark:bg-white/[0.2]'
              }`}
            >
              <span
                className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform ${
                  settings.colorGrammar ? 'translate-x-[22px]' : 'translate-x-[2px]'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Strict Formal Typing Grader
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                When OFF (recommended), natural contractions like &ldquo;meron&rdquo;, &ldquo;&apos;di&rdquo;, and &ldquo;kelangan&rdquo; are accepted.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.strictFormalGrading}
              aria-label="Toggle strict formal grading"
              onClick={() => updateSettings({ strictFormalGrading: !settings.strictFormalGrading })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings.strictFormalGrading ? 'bg-[#34C759]' : 'bg-black/[0.16] dark:bg-white/[0.2]'
              }`}
            >
              <span
                className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform ${
                  settings.strictFormalGrading ? 'translate-x-[22px]' : 'translate-x-[2px]'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Theme
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Warm Ivory Light Mode or Deep Slate Midnight Dark Mode.
              </div>
            </div>
            <select
              aria-label="Color theme"
              value={settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value as 'light' | 'dark' })}
              className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-midnight-950"
            >
              <option value="light">Warm Ivory (Light)</option>
              <option value="dark">Slate Midnight (Dark)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Audio & Web Speech API */}
      <section className="apple-card p-6">
        <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Voice and sounds
        </h2>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ivory-50 p-3.5 text-xs dark:bg-midnight-950">
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Detected Browser Voice: <span className="font-mono text-emerald-700 dark:text-emerald-400">{voiceStatus.label}</span>
              </div>
              <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                {voiceStatus.isNativeTagalog
                  ? 'Native Filipino/Tagalog voice detected!'
                  : 'Using graceful phonetic fallback (install Filipino voice in OS speech settings for native fil-PH TTS).'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => speak('Magandang araw po! Kumusta ka na?')}
              className="apple-btn-primary px-4 py-1.5 text-[12px]"
            >
              <Volume2 className="size-3.5" />
              Test Voice
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Default Speech Speed
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Switch between 0.75x Slow learner articulation and 1.0x Normal cadence.
              </div>
            </div>
            <div className="flex rounded-full bg-black/[0.06] p-1 dark:bg-white/[0.09]">
              {([0.75, 1.0] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => updateSettings({ speechRate: rate })}
                  className={`rounded-full px-3.5 py-1 font-mono text-[12px] font-medium transition-all ${
                    settings.speechRate === rate
                      ? 'bg-white text-[#1D1D1F] shadow-sm dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                      : 'text-[#6E6E73] dark:text-[#98989D]'
                  }`}
                >
                  {rate === 0.75 ? '0.75x Slow' : '1.0x Normal'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ivory-200 pt-3 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Web Audio API Feedback Chimes
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Synthesized chimes for correct answers, streaks, near-misses, and exam passes (zero external files).
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playSfx('streak', true)}
                className="rounded-lg border border-ivory-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:text-slate-200"
              >
                Test Chime
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                aria-label="Enable Web Audio sound effects"
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  settings.soundEnabled ? 'bg-[#34C759]' : 'bg-black/[0.16] dark:bg-white/[0.2]'
                }`}
              >
                <span
                  className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform ${
                    settings.soundEnabled ? 'translate-x-[22px]' : 'translate-x-[2px]'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Local Persistence: Export / Import JSON Backup */}
      <section className="apple-card p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-[#0071E3] dark:text-[#409CFF]" />
          <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Backups and saved data
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          Your flashcards, progress, exam results, notes, and voice recordings stay saved in this browser. Export a JSON file anytime to move them to another device.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="apple-btn-primary px-4 py-2 text-[12px]"
          >
            <Download className="size-3.5" />
            Export Backup (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="apple-btn-secondary px-4 py-2 text-[12px]"
          >
            <Upload className="size-3.5" />
            Import Backup (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <RotateCcw className="size-3.5" />
            Reset Progress
          </button>
        </div>

        {importError && (
          <p className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
            {importError}
          </p>
        )}

        {confirmReset && (
          <div
            role="alertdialog"
            aria-label="Confirm progress reset"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/50"
          >
            <div className="text-xs text-rose-900 dark:text-rose-200">
              <strong>Reset all local progress?</strong> Export a JSON backup first if you want to keep your XP, SRS deck, and notes.
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Optional BYOK AI Tutor */}
      <section className="apple-card p-6">
        <div className="flex items-center gap-2">
          <Bot className="size-5 text-[#0071E3] dark:text-[#409CFF]" />
          <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            AI tutor (optional)
          </h2>
        </div>
        <p className="mt-1 text-xs text-pretty text-slate-600 dark:text-slate-300">
          Add your own Gemini or OpenAI key if you want open-ended Tagalog chat or custom practice sets. Your key stays in your browser&apos;s <code className="font-mono">localStorage</code> and is never exported in backups.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <select
            aria-label="AI Provider"
            value={settings.aiProvider}
            onChange={(e) =>
              updateSettings({ aiProvider: e.target.value as 'gemini' | 'openai' })
            }
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-midnight-950"
          >
            <option value="gemini">Google Gemini (gemini-2.0-flash)</option>
            <option value="openai">OpenAI (gpt-4o-mini)</option>
          </select>

          <div className="relative sm:col-span-2">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              value={settings.aiApiKey}
              onChange={(e) => updateSettings({ aiApiKey: e.target.value })}
              placeholder={`Paste your ${settings.aiProvider === 'gemini' ? 'Gemini' : 'OpenAI'} API key (optional)...`}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Live AI Chat & Custom Drill Builder */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 dark:border-slate-800 dark:bg-midnight-950">
            <div className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
              Ask a question
            </div>
            <div className="mt-2 max-h-48 space-y-2 overflow-y-auto text-xs">
              {tutorHistory.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400">
                  Example: &ldquo;Explain the difference between ibigay and bigyan with 2 street examples.&rdquo;
                </p>
              ) : (
                tutorHistory.map((m, i) => (
                  <div
                    key={i}
                    className={`rounded-lg p-2.5 whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white text-slate-800 dark:bg-midnight-900 dark:text-slate-200'
                    }`}
                  >
                    {m.content}
                  </div>
                ))
              )}
            </div>
            <form onSubmit={(e) => void handleAskTutor(e)} className="mt-3 flex gap-2">
              <input
                type="text"
                value={tutorInput}
                onChange={(e) => setTutorInput(e.target.value)}
                placeholder="Ask any Tagalog question..."
                className="flex-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-midnight-900"
              />
              <button
                type="submit"
                disabled={tutorLoading || !settings.aiApiKey.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                <Send className="size-3" />
                Ask
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 dark:border-slate-800 dark:bg-midnight-950">
            <div className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
              Generate Custom 5-Drill Topic Pack
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Enter any niche scenario (e.g., &ldquo;dentist visit&rdquo;, &ldquo;basketball slang&rdquo;, &ldquo;job interview&rdquo;) to generate instant interactive typing drills.
            </p>
            <form onSubmit={(e) => void handleGenerateDrills(e)} className="mt-3 flex gap-2">
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Topic (e.g., ordering halo-halo)..."
                className="flex-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-midnight-900"
              />
              <button
                type="submit"
                disabled={tutorLoading || !settings.aiApiKey.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                <Sparkles className="size-3" />
                Generate
              </button>
            </form>
          </div>
        </div>

        {tutorError && (
          <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">{tutorError}</p>
        )}

        {customDrills && (
          <div className="mt-5">
            <DrillSessionView
              title={`Custom BYOK Drills: ${customTopic}`}
              drills={customDrills}
              secondaryAction={{
                label: 'Close Custom Drills',
                onClick: () => setCustomDrills(null),
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
};
