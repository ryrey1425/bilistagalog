import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, Heart, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playSfx } from '../../engine/audio';
import { cn } from '../../utils/cn';

interface MatchPair {
  id: string;
  tl: string;
  tlStressed: string;
  en: string;
}

const DECKS: { id: string; label: string; pairs: MatchPair[] }[] = [
  {
    id: 'survival',
    label: 'Basics',
    pairs: [
      { id: 's1', tl: 'Maraming salamat po', tlStressed: 'Maráming salámat pô', en: 'Thank you very much' },
      { id: 's2', tl: 'Walang anuman', tlStressed: 'Waláng anumán', en: 'You\'re welcome' },
      { id: 's3', tl: 'Kumusta po kayo?', tlStressed: 'Kumustá pô kayó?', en: 'How are you? (polite)' },
      { id: 's4', tl: 'Pasensya na po', tlStressed: 'Pasénsya na pô', en: 'Sorry / Excuse me' },
      { id: 's5', tl: 'Ingat ka pauwi!', tlStressed: 'Íngat ka pauwî!', en: 'Take care going home!' },
      { id: 's6', tl: 'Hindi ko po alam', tlStressed: 'Hindî ko pô alám', en: 'I don\'t know (polite)' },
    ],
  },
  {
    id: 'food',
    label: 'Food',
    pairs: [
      { id: 'f1', tl: 'Gutom ka na ba?', tlStressed: 'Gutóm ka na ba?', en: 'Are you hungry yet?' },
      { id: 'f2', tl: 'Ang sarap nito!', tlStressed: 'Ang saráp nitó!', en: 'This is so delicious!' },
      { id: 'f3', tl: 'Tubig lang po', tlStressed: 'Túbig lang pô', en: 'Just water, please' },
      { id: 'f4', tl: 'Busog na busog ako', tlStressed: 'Busóg na busóg akó', en: 'I\'m super full' },
      { id: 'f5', tl: 'Maanghang po ba?', tlStressed: 'Maangháng pô ba?', en: 'Is it spicy?' },
      { id: 'f6', tl: 'Magkano po lahat?', tlStressed: 'Magkáno pô lahát?', en: 'How much in total?' },
    ],
  },
  {
    id: 'idioms',
    label: 'Everyday Slang',
    pairs: [
      { id: 'i1', tl: 'Bahala na!', tlStressed: 'Bahálà na!', en: 'Come what may!' },
      { id: 'i2', tl: 'Kilig', tlStressed: 'Kilíg', en: 'Romantic butterflies' },
      { id: 'i3', tl: 'Gigil', tlStressed: 'Gígil', en: 'Urge to squeeze something cute' },
      { id: 'i4', tl: 'Sayang!', tlStressed: 'Sáyang!', en: 'What a shame / waste!' },
      { id: 'i5', tl: 'Sobrang sulit!', tlStressed: 'Sóbrang sulít!', en: 'Totally worth it!' },
      { id: 'i6', tl: 'Tara, kain tayo!', tlStressed: 'Tará, káin táyo!', en: 'Come on, let\'s eat!' },
    ],
  },
  {
    id: 'verbs',
    label: 'Verbs',
    pairs: [
      { id: 'v1', tl: 'kumakain', tlStressed: 'kumakáin', en: 'eating (actor)' },
      { id: 'v2', tl: 'kakain', tlStressed: 'kakáin', en: 'will eat (actor)' },
      { id: 'v3', tl: 'kinain', tlStressed: 'kináin', en: 'ate [the food]' },
      { id: 'v4', tl: 'nagluluto', tlStressed: 'naglulútò', en: 'cooking (actor)' },
      { id: 'v5', tl: 'niluto', tlStressed: 'nilútò', en: 'cooked [the dish]' },
      { id: 'v6', tl: 'pupunta', tlStressed: 'pupuntá', en: 'will go' },
    ],
  },
];

interface WordMatchGameViewProps {
  onBack: () => void;
}

export const WordMatchGameView: React.FC<WordMatchGameViewProps> = ({ onBack }) => {
  const { settings, speak, addXp, fireConfetti, voiceRecordings } = useApp();

  const allDecks = useMemo(() => {
    if (voiceRecordings.length >= 3) {
      return [
        {
          id: 'mahal-voice',
          label: `${voiceRecordings[0].speakerName}'s Voice`,
          pairs: voiceRecordings.slice(0, 6).map((v) => ({
            id: v.id,
            tl: v.tagalog,
            tlStressed: v.tagalogStressed ?? v.tagalog,
            en: v.english,
          })),
        },
        ...DECKS,
      ];
    }
    return DECKS;
  }, [voiceRecordings]);

  const [deckId, setDeckId] = useState(allDecks[0].id);
  const activeDeck = allDecks.find((d) => d.id === deckId) ?? allDecks[0];

  const [leftOrder, setLeftOrder] = useState<MatchPair[]>([]);
  const [rightOrder, setRightOrder] = useState<MatchPair[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongFlash, setWrongFlash] = useState(false);
  const [combo, setCombo] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);

  const resetBoard = (deck = activeDeck) => {
    setLeftOrder([...deck.pairs].sort(() => Math.random() - 0.5));
    setRightOrder([...deck.pairs].sort(() => Math.random() - 0.5));
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds(new Set());
    setWrongFlash(false);
    setCombo(0);
    setSeconds(0);
    setWon(false);
  };

  useEffect(() => {
    resetBoard(activeDeck);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckId]);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [won]);

  const evaluateMatch = (lId: string, rId: string) => {
    if (lId === rId) {
      const pair = activeDeck.pairs.find((p) => p.id === lId);
      if (pair) speak(pair.tl);
      const nextMatched = new Set(matchedIds);
      nextMatched.add(lId);
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      addXp(8);
      playSfx(nextCombo % 3 === 0 ? 'streak' : 'correct', settings.soundEnabled);

      if (nextMatched.size === activeDeck.pairs.length) {
        setWon(true);
        addXp(30);
        fireConfetti();
        playSfx('exam-pass', settings.soundEnabled);
      }
    } else {
      setCombo(0);
      setWrongFlash(true);
      playSfx('error', settings.soundEnabled);
      window.setTimeout(() => {
        setWrongFlash(false);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 420);
    }
  };

  const tapLeft = (id: string) => {
    if (matchedIds.has(id) || wrongFlash) return;
    const pair = activeDeck.pairs.find((p) => p.id === id);
    if (pair) speak(pair.tl);
    setSelectedLeft(id);
    if (selectedRight) evaluateMatch(id, selectedRight);
  };

  const tapRight = (id: string) => {
    if (matchedIds.has(id) || wrongFlash) return;
    setSelectedRight(id);
    if (selectedLeft) evaluateMatch(selectedLeft, id);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071E3] hover:underline dark:text-[#409CFF]"
        >
          <ArrowLeft className="size-4" />
          Games &amp; Tests
        </button>

        <div className="flex items-center gap-2 text-[12px] font-medium tabular-nums">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-3 py-1 text-[#1D1D1F] dark:bg-white/[0.08] dark:text-[#F5F5F7]">
            <Timer className="size-3.5 text-[#6E6E73]" /> {seconds}s
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-3 py-1 text-[#1D1D1F] dark:bg-white/[0.08] dark:text-[#F5F5F7]">
            <Flame className="size-3.5 text-[#FF9500]" /> {combo}x
          </span>
        </div>
      </div>

      {/* Deck Picker */}
      <div className="apple-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Word Match
            </h1>
            <p className="mt-0.5 text-[13px] text-[#6E6E73] dark:text-[#98989D]">
              Tap a Tagalog phrase to hear it, then tap its English match.
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetBoard(activeDeck)}
            className="apple-btn-secondary px-3.5 py-1.5 text-[12px]"
          >
            <RotateCcw className="size-3.5" /> Shuffle
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {allDecks.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDeckId(d.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors',
                d.id === deckId
                  ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                  : 'bg-black/[0.05] text-[#6E6E73] hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#98989D]'
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {won ? (
        <div className="apple-card p-8 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#34C759]/15 text-[#34C759]">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="mt-3 text-[22px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
            Board cleared in {seconds}s
          </h2>
          <p className="mt-1 text-[14px] text-[#6E6E73] dark:text-[#98989D]">
            You earned <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">+30 XP</strong>.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <button
              type="button"
              onClick={() => resetBoard(activeDeck)}
              className="apple-btn-primary px-6 py-2.5"
            >
              <Sparkles className="size-4" /> Play Again
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Tagalog Column */}
          <div className="space-y-2.5">
            <div className="px-1 text-[11px] font-semibold uppercase text-[#86868B]">
              Tagalog · Tap to hear
            </div>
            {leftOrder.map((p) => {
              const matched = matchedIds.has(p.id);
              const selected = selectedLeft === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => tapLeft(p.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-[16px] border px-4 py-3.5 text-left text-[15px] font-semibold transition-all duration-150',
                    matched
                      ? 'border-[#34C759]/30 bg-[#34C759]/10 text-[#248A3D] opacity-55 dark:text-[#30D158]'
                      : selected && wrongFlash
                        ? 'border-[#FF3B30] bg-[#FF3B30]/10 text-[#FF3B30]'
                        : selected
                          ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3] ring-2 ring-[#0071E3]/20 dark:border-[#0A84FF] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]'
                          : 'border-black/[0.07] bg-white text-[#1D1D1F] shadow-sm hover:border-black/[0.15] dark:border-white/[0.09] dark:bg-[#1C1C1E] dark:text-[#F5F5F7]'
                  )}
                >
                  <span>
                    {settings.diacriticMode === 'learner' ? p.tlStressed : p.tl}
                  </span>
                  {matched && <Trophy className="size-4 text-[#34C759]" />}
                  {!matched && deckId === 'mahal-voice' && (
                    <Heart className="size-4 text-[#FF2D55]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* English Column */}
          <div className="space-y-2.5">
            <div className="px-1 text-[11px] font-semibold uppercase text-[#86868B]">
              English Match
            </div>
            {rightOrder.map((p) => {
              const matched = matchedIds.has(p.id);
              const selected = selectedRight === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => tapRight(p.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-[16px] border px-4 py-3.5 text-left text-[15px] font-medium transition-all duration-150',
                    matched
                      ? 'border-[#34C759]/30 bg-[#34C759]/10 text-[#248A3D] opacity-55 dark:text-[#30D158]'
                      : selected && wrongFlash
                        ? 'border-[#FF3B30] bg-[#FF3B30]/10 text-[#FF3B30]'
                        : selected
                          ? 'border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3] ring-2 ring-[#0071E3]/20 dark:border-[#0A84FF] dark:bg-[#0A84FF]/20 dark:text-[#409CFF]'
                          : 'border-black/[0.07] bg-white text-[#1D1D1F] shadow-sm hover:border-black/[0.15] dark:border-white/[0.09] dark:bg-[#1C1C1E] dark:text-[#F5F5F7]'
                  )}
                >
                  <span>{p.en}</span>
                  {matched && <Sparkles className="size-4 text-[#34C759]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
