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
import { SpeakAnswerButton } from '../shared/SpeakAnswerButton';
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
  const { settings, speak, addXp, quickCaptureToNotes, showToast } = useApp();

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
          <h1 className="text-[28px] font-bold leading-tight text-balance text-[#1D1D1F] sm:text-[32px] dark:text-[#F5F5F7]">
            Conversations
          </h1>
          <p className="mt-1 text-[14px] text-pretty text-[#6E6E73] dark:text-[#98989D]">
            Practice 6 everyday situations in the Philippines. Pick suggested replies or type your own Tagalog.
          </p>
        </div>

        {/* Apple Segmented Control */}
        <div className="inline-flex shrink-0 self-start rounded-full bg-black/[0.06] p-1 dark:bg-white/[0.09]">
          <button
            type="button"
            onClick={() => setInputMode('guided')}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all',
              inputMode === 'guided'
                ? 'bg-white text-[#1D1D1F] shadow-sm dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D]'
            )}
          >
            <Sparkles className="size-3.5 shrink-0" />
            Guided
          </button>
          <button
            type="button"
            onClick={() => setInputMode('freetype')}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all',
              inputMode === 'freetype'
                ? 'bg-white text-[#1D1D1F] shadow-sm dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D]'
            )}
          >
            <Keyboard className="size-3.5 shrink-0" />
            Free-Type
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Scenario Picker — Horizontal swipeable pills on mobile, vertical sidebar on desktop */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {DIALOGUE_SCENARIOS.map((sc) => {
            const active = sc.id === selectedScenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startScenario(sc)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[12px] font-semibold transition-colors',
                  active
                    ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                    : 'border border-black/[0.08] bg-white/80 text-[#6E6E73] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#A1A1AA]'
                )}
              >
                {sc.title}
              </button>
            );
          })}
        </div>

        <div className="apple-card hidden divide-y divide-black/[0.06] overflow-hidden self-start lg:col-span-4 lg:block dark:divide-white/[0.08]">
          {DIALOGUE_SCENARIOS.map((sc) => {
            const active = sc.id === selectedScenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startScenario(sc)}
                className={cn(
                  'w-full px-4 py-3.5 text-left transition-colors',
                  active
                    ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                    : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.04]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={cn('text-[14px] font-semibold', active ? 'text-white' : 'text-[#1D1D1F] dark:text-[#F5F5F7]')}>
                    {sc.title}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-black/[0.05] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#98989D]'
                    )}
                  >
                    {sc.difficulty}
                  </span>
                </div>
                <div
                  className={cn(
                    'mt-0.5 flex items-center gap-1 text-[12px]',
                    active ? 'text-white/80' : 'text-[#6E6E73] dark:text-[#98989D]'
                  )}
                >
                  <MapPin className="size-3" />
                  {sc.location}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Chat Stage (Apple Messages style) */}
        <div className="lg:col-span-8">
          <div className="apple-card flex flex-col overflow-hidden">
            {/* Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-[#FBFBFD] px-5 py-3.5 dark:border-white/[0.08] dark:bg-[#1C1C1E]">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-full bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]">
                  <MessageSquare className="size-4" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {selectedScenario.speakerName}{' '}
                    <span className="font-normal text-[#6E6E73] dark:text-[#98989D]">
                      · {selectedScenario.speakerRole}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                    {selectedScenario.location}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startScenario(selectedScenario)}
                className="apple-btn-secondary px-3 py-1.5 text-[12px]"
              >
                <RotateCcw className="size-3.5" />
                Restart
              </button>
            </div>

            {/* Cultural Tip Strip */}
            <div className="flex items-start gap-2 border-b border-black/[0.06] bg-ivory-50/70 px-5 py-2.5 text-[12px] text-[#6E6E73] dark:border-white/[0.08] dark:bg-[#161618] dark:text-[#98989D]">
              <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-[#0071E3] dark:text-[#409CFF]" />
              <p className="text-pretty">{selectedScenario.culturalTip}</p>
            </div>

            {/* Transcript */}
            <div className="max-h-[46dvh] space-y-3 overflow-y-auto p-5">
              {messages.map((msg) => {
                if (msg.sender === 'coach') {
                  return (
                    <div
                      key={msg.id}
                      className="mx-auto max-w-lg rounded-full bg-black/[0.045] px-4 py-1.5 text-center text-[12px] text-[#6E6E73] dark:bg-white/[0.07] dark:text-[#98989D]"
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
                        'max-w-[85%] rounded-[20px] px-4 py-2.5 text-[14px]',
                        isUser
                          ? 'rounded-br-[6px] bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                          : 'rounded-bl-[6px] bg-[#E9E9EB] text-[#1D1D1F] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-medium">
                          {isUser ? (
                            msg.tlStressed && settings.diacriticMode === 'learner' ? msg.tlStressed : msg.tl
                          ) : (
                            <InteractiveTagalogText plain={msg.tl} stressed={msg.tlStressed} />
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => speak(msg.tl)}
                            aria-label="Play message audio"
                            className={cn(
                              'rounded-full p-1 transition-colors',
                              isUser
                                ? 'text-white/80 hover:bg-white/15'
                                : 'text-[#6E6E73] hover:bg-black/[0.07] dark:text-[#98989D] dark:hover:bg-white/[0.1]'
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
                              className="rounded-full p-1 text-[#6E6E73] hover:bg-black/[0.07] dark:text-[#98989D] dark:hover:bg-white/[0.1]"
                            >
                              <StickyNote className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {msg.en && (
                        <div
                          className={cn(
                            'mt-1 text-[12px]',
                            isUser ? 'text-white/80' : 'text-[#6E6E73] dark:text-[#98989D]'
                          )}
                        >
                          {msg.en}
                        </div>
                      )}
                      {msg.note && (
                        <div className="mt-1.5 border-t border-black/[0.08] pt-1.5 text-[11px] text-[#6E6E73] dark:border-white/[0.1] dark:text-[#98989D]">
                          {msg.note}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Area */}
            <div className="border-t border-black/[0.06] bg-[#FBFBFD] p-4 dark:border-white/[0.08] dark:bg-[#161618]">
              {currentNode.isEnding ? (
                <div className="flex flex-col items-center justify-between gap-3 rounded-[16px] bg-white p-4 sm:flex-row dark:bg-[#1C1C1E]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#34C759]" />
                    <div>
                      <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        Conversation complete · +35 XP
                      </div>
                      <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                        {currentNode.endingSummary}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startScenario(selectedScenario)}
                    className="apple-btn-primary shrink-0 px-4 py-2 text-[12px]"
                  >
                    Replay
                  </button>
                </div>
              ) : inputMode === 'guided' ? (
                <div className="space-y-2">
                  <div className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                    Choose a reply
                  </div>
                  {currentNode.choices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleChoice(ch)}
                      className="w-full rounded-[14px] border border-black/[0.07] bg-white p-3.5 text-left transition-all hover:border-[#0071E3] dark:border-white/[0.09] dark:bg-[#1C1C1E] dark:hover:border-[#0A84FF]"
                    >
                      <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {settings.diacriticMode === 'learner' ? ch.textTLStressed : ch.textTL}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                        <span>{ch.textEN}</span>
                        {ch.registerNote && (
                          <span className="font-mono text-[11px] text-[#0071E3] dark:text-[#409CFF]">
                            {ch.registerNote}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleFreeTypeSubmit} className="space-y-2">
                  <div className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                    <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">Goal:</span>{' '}
                    {currentNode.freeTypePromptHint}
                  </div>
                  <div className="flex min-w-0 items-center gap-2">
                    <input
                      type="text"
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      placeholder="Type or tap mic to speak Tagalog..."
                      className="min-h-[44px] min-w-0 flex-1 rounded-full border border-black/[0.1] bg-white px-4 py-2 text-base text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 dark:border-white/[0.14] dark:bg-[#1C1C1E] dark:text-[#F5F5F7] sm:text-[14px]"
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                    />
                    <SpeakAnswerButton
                      compact
                      lang="fil-PH"
                      onInterim={(t) => setFreeText(t)}
                      onResult={(t) => setFreeText(t)}
                      onError={(msg) => showToast(msg)}
                    />
                    <button type="submit" className="apple-btn-primary min-h-[44px] px-4 py-2 text-[13px]">
                      <Send className="size-3.5" />
                      <span className="hidden sm:inline">Send</span>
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
