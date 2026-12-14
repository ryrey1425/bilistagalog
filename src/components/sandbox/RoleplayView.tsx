import React, { useState } from 'react';
import {
  CheckCircle2,
  Keyboard,
  Lightbulb,
  MapPin,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  StickyNote,
  Volume2,
} from 'lucide-react';
import { DIALOGUE_SCENARIOS } from '../../data/dialogues/scenarios';
import type { DialogueChoice, DialogueScenario } from '../../types';
import { useApp } from '../../context/AppContext';
import { InteractiveTagalogText } from '../shared/InteractiveTagalogText';
import { normalizeTagalog } from '../../utils/diacritics';
import { playSfx } from '../../engine/audio';
import { cn } from '../../utils/cn';

interface ChatMessage {
  id: string;
  sender: 'npc' | 'user' | 'coach';
  tl: string;
  tlStressed?: string;
  en?: string;
  note?: string;
}

export const RoleplayView: React.FC = () => {
  const { settings, speak, addXp, quickCaptureToNotes } = useApp();

  const [selectedScenario, setSelectedScenario] = useState<DialogueScenario>(DIALOGUE_SCENARIOS[0]);
  const [inputMode, setInputMode] = useState<'guided' | 'freetype'>('guided');
  const [currentNodeId, setCurrentNodeId] = useState<string>(DIALOGUE_SCENARIOS[0].startNodeId);
  const [freeText, setFreeText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const start = DIALOGUE_SCENARIOS[0].nodes[DIALOGUE_SCENARIOS[0].startNodeId];
    return [
      {
        id: 'init-0',
        sender: 'npc',
        tl: start.speakerTextTL,
        tlStressed: start.speakerTextTLStressed,
        en: start.speakerTextEN,
        note: start.culturalNote,
      },
    ];
  });

  const startScenario = (scenario: DialogueScenario) => {
    setSelectedScenario(scenario);
    setCurrentNodeId(scenario.startNodeId);
    setFreeText('');
    const start = scenario.nodes[scenario.startNodeId];
    setMessages([
      {
        id: `init-${scenario.id}-${Date.now()}`,
        sender: 'npc',
        tl: start.speakerTextTL,
        tlStressed: start.speakerTextTLStressed,
        en: start.speakerTextEN,
        note: start.culturalNote,
      },
    ]);
  };

  const currentNode = selectedScenario.nodes[currentNodeId];

  const advanceToNode = (
    userMsg: { tl: string; tlStressed?: string; en?: string },
    feedback: string | undefined,
    nextNodeId: string
  ) => {
    const nextNode = selectedScenario.nodes[nextNodeId];
    const additions: ChatMessage[] = [
      {
        id: `u-${Date.now()}`,
        sender: 'user',
        tl: userMsg.tl,
        tlStressed: userMsg.tlStressed,
        en: userMsg.en,
      },
    ];

    if (feedback) {
      additions.push({
        id: `c-${Date.now() + 1}`,
        sender: 'coach',
        tl: feedback,
      });
    }

    if (nextNode) {
      additions.push({
        id: `npc-${Date.now() + 2}`,
        sender: 'npc',
        tl: nextNode.speakerTextTL,
        tlStressed: nextNode.speakerTextTLStressed,
        en: nextNode.speakerTextEN,
        note: nextNode.culturalNote,
      });
      setCurrentNodeId(nextNodeId);
      addXp(nextNode.isEnding ? 35 : 12);
      playSfx(nextNode.isEnding ? 'exam-pass' : 'correct', settings.soundEnabled);
    }

    setMessages((prev) => [...prev, ...additions]);
  };

  const handleChoice = (choice: DialogueChoice) => {
    advanceToNode(
      { tl: choice.textTL, tlStressed: choice.textTLStressed, en: choice.textEN },
      choice.feedback,
      choice.nextNodeId
    );
  };

  const handleFreeTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = freeText.trim();
    if (!raw || !currentNode || currentNode.isEnding) return;

    const norm = normalizeTagalog(raw);
    const words = norm.split(' ');
    const matched = currentNode.freeTypeIntents.find((intent) =>
      intent.keywords.some((kw) => norm.includes(normalizeTagalog(kw)) || words.includes(normalizeTagalog(kw)))
    );

    if (matched) {
      setFreeText('');
      advanceToNode(
        { tl: raw },
        `${matched.feedback} (Natural sample: "${matched.matchedSampleTL}")`,
        matched.nextNodeId
      );
    } else {
      playSfx('near-miss', settings.soundEnabled);
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, sender: 'user', tl: raw },
        {
          id: `coach-${Date.now() + 1}`,
          sender: 'coach',
          tl: `Coach Tip: ${currentNode.fallbackCoaching}`,
        },
      ]);
      setFreeText('');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-14">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
            Interactive Filipino Roleplay Immersion
          </h1>
          <p className="mt-1 text-sm text-pretty text-slate-600 dark:text-slate-300">
            Practice 6 authentic Philippine situations in Guided Choice Mode or Free-Type Mode—every message supports native audio and click-to-inspect words.
          </p>
        </div>

        <div className="inline-flex shrink-0 self-start rounded-xl border border-ivory-300 bg-white p-1 dark:border-slate-700 dark:bg-midnight-900">
          <button
            type="button"
            onClick={() => setInputMode('guided')}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              inputMode === 'guided'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            )}
          >
            <Sparkles className="size-3.5 shrink-0" />
            Guided Choices
          </button>
          <button
            type="button"
            onClick={() => setInputMode('freetype')}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              inputMode === 'freetype'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            )}
          >
            <Keyboard className="size-3.5 shrink-0" />
            Free-Type Mode
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Scenario Picker */}
        <div className="space-y-2 lg:col-span-4">
          {DIALOGUE_SCENARIOS.map((sc) => {
            const active = sc.id === selectedScenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startScenario(sc)}
                className={cn(
                  'w-full rounded-2xl border p-3.5 text-left transition-colors',
                  active
                    ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/35'
                    : 'border-ivory-200 bg-white hover:border-ivory-300 dark:border-slate-800 dark:bg-midnight-900'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {sc.title}
                  </span>
                  <span className="shrink-0 rounded bg-ivory-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {sc.difficulty}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="size-3" />
                  {sc.location}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Chat Stage */}
        <div className="lg:col-span-8">
          <div className="flex flex-col overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-sm dark:border-slate-800 dark:bg-midnight-900">
            {/* Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-200 bg-ivory-50 px-5 py-3.5 dark:border-slate-800 dark:bg-midnight-950">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  <MessageSquare className="size-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    {selectedScenario.speakerName}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      · {selectedScenario.speakerRole}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedScenario.location}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startScenario(selectedScenario)}
                className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-ivory-100 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200"
              >
                <RotateCcw className="size-3.5" />
                Restart
              </button>
            </div>

            {/* Cultural Tip Strip */}
            <div className="flex items-start gap-2 border-b border-amber-200/70 bg-amber-50/60 px-5 py-2.5 text-xs text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/25 dark:text-amber-200">
              <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-pretty">{selectedScenario.culturalTip}</p>
            </div>

            {/* Transcript */}
            <div className="max-h-[46dvh] space-y-3 overflow-y-auto p-5">
              {messages.map((msg) => {
                if (msg.sender === 'coach') {
                  return (
                    <div
                      key={msg.id}
                      className="mx-auto max-w-lg rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-center text-xs font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200"
                    >
                      {msg.tl}
                    </div>
                  );
                }

                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}
                  >
                    <div
                      className={cn(
                        'max-w-[88%] rounded-2xl px-4 py-3 text-sm shadow-sm',
                        isUser
                          ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                          : 'border border-ivory-200 bg-ivory-50 text-slate-900 dark:border-slate-800 dark:bg-midnight-950 dark:text-slate-100'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold">
                          {isUser ? (
                            msg.tlStressed && settings.diacriticMode === 'learner' ? msg.tlStressed : msg.tl
                          ) : (
                            <InteractiveTagalogText plain={msg.tl} stressed={msg.tlStressed} />
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => speak(msg.tl)}
                            aria-label="Play message audio"
                            className={cn(
                              'rounded p-1',
                              isUser
                                ? 'text-emerald-100 hover:bg-emerald-800'
                                : 'text-slate-400 hover:bg-ivory-200 hover:text-emerald-700 dark:hover:bg-slate-800'
                            )}
                          >
                            <Volume2 className="size-3.5" />
                          </button>
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() =>
                                quickCaptureToNotes(
                                  `${selectedScenario.title} — Phrase`,
                                  `Tagalog: ${msg.tlStressed ?? msg.tl}\nEnglish: ${msg.en ?? ''}${msg.note ? `\nCulture Note: ${msg.note}` : ''}`,
                                  ['roleplay', 'spoken'],
                                  selectedScenario.title
                                )
                              }
                              aria-label="Save phrase to notes"
                              className="rounded p-1 text-slate-400 hover:bg-ivory-200 hover:text-slate-700 dark:hover:bg-slate-800"
                            >
                              <StickyNote className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {msg.en && (
                        <div
                          className={cn(
                            'mt-1 text-xs',
                            isUser ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                          )}
                        >
                          {msg.en}
                        </div>
                      )}
                      {msg.note && (
                        <div className="mt-1.5 border-t border-ivory-200 pt-1.5 text-[11px] text-amber-800 dark:border-slate-800 dark:text-amber-300">
                          Note: {msg.note}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Area */}
            <div className="border-t border-ivory-200 bg-ivory-50/70 p-4 dark:border-slate-800 dark:bg-midnight-950/70">
              {currentNode.isEnding ? (
                <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 sm:flex-row dark:border-emerald-800 dark:bg-emerald-950/35">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    <div>
                      <div className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                        Scenario Complete! (+35 XP)
                      </div>
                      <p className="text-xs text-emerald-900/90 dark:text-emerald-300">
                        {currentNode.endingSummary}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startScenario(selectedScenario)}
                    className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Replay in {inputMode === 'guided' ? 'Free-Type' : 'Guided'}
                  </button>
                </div>
              ) : inputMode === 'guided' ? (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Choose your Tagalog reply (or switch to Free-Type Mode above):
                  </div>
                  {currentNode.choices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleChoice(ch)}
                      className="w-full rounded-xl border border-ivory-300 bg-white p-3 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-midnight-900 dark:hover:border-emerald-500"
                    >
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                        {settings.diacriticMode === 'learner' ? ch.textTLStressed : ch.textTL}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{ch.textEN}</span>
                        {ch.registerNote && (
                          <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            {ch.registerNote}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleFreeTypeSubmit} className="space-y-2">
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Goal:</strong> {currentNode.freeTypePromptHint}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      placeholder="Type your own Tagalog reply and press Enter..."
                      className="flex-1 rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100"
                      autoComplete="off"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <Send className="size-3.5" />
                      Send
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
