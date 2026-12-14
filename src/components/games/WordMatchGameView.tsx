import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Flame, Heart, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playSfx } from '../../engine/audio';
import { TarsiMascot } from '../shared/TarsiMascot';
import { cn } from '../../utils/cn';

interface MatchPair {
  id: string;
  tl: string;
  tlStressed: string;
  en: string;
}

const DECKS: { id: string; label: string; emoji: string; pairs: MatchPair[] }[] = [
  {
    id: 'survival',
    label: 'Day-1 Survival',
    emoji: '☀️',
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
    label: 'Food & Dates',
    emoji: '🍜',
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
    label: 'Fun Pinoy Slang',
    emoji: '🔥',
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
    label: 'Verb Aspects',
    emoji: '⚡',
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
          label: `${voiceRecordings[0].speakerName}'s Voice Pack`,
          emoji: '💖',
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
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-teal-700 dark:text-slate-300"
        >
          <ArrowLeft className="size-4" />
          Back to Games &amp; Quizzes
        </button>

        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            <Timer className="size-3.5" /> {seconds}s
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
            <Flame className="size-3.5" /> {combo}x Streak
          </span>
        </div>
      </div>

      {/* Deck Picker */}
      <div className="rounded-3xl border-2 border-amber-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-midnight-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
              🎯 Tap-to-Match Mania
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap a Tagalog tile to hear it spoken, then tap its English twin!
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetBoard(activeDeck)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
          >
            <RotateCcw className="size-3.5" /> Shuffle
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {allDecks.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDeckId(d.id)}
              className={cn(
                'rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors',
                d.id === deckId
                  ? 'border-teal-600 bg-teal-500 text-white'
                  : 'border-amber-200/70 bg-ivory-50 text-slate-700 hover:border-teal-400 dark:border-slate-700 dark:bg-midnight-950 dark:text-slate-200'
              )}
            >
              {d.emoji} {d.label}
            </button>
          ))}
        </div>
      </div>

      {won ? (
        <div className="rounded-3xl border-2 border-emerald-300 bg-white p-8 text-center shadow-sm dark:border-emerald-800 dark:bg-midnight-900">
          <TarsiMascot mood="cheering" size="lg" className="mx-auto" />
          <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            Panálò! Board Cleared in {seconds}s!
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            You earned <strong className="text-teal-700 dark:text-teal-300">+30 Bonus XP</strong>!
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => resetBoard(activeDeck)}
              className="inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-teal-700 bg-teal-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-600"
            >
              <Sparkles className="size-4" /> Play Again
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Tagalog Column */}
          <div className="space-y-2.5">
            <div className="px-1 text-xs font-extrabold uppercase text-teal-700 dark:text-teal-300">
              Tagalog (Tap to hear!)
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
                    'flex w-full items-center justify-between rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-base font-bold transition-all duration-150',
                    matched
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-700 opacity-50 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400'
                      : selected && wrongFlash
                        ? 'border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
                        : selected
                          ? 'scale-[1.02] border-teal-600 bg-teal-50 text-teal-950 dark:bg-teal-950/60 dark:text-teal-100'
                          : 'border-amber-200/80 bg-white text-slate-900 hover:border-teal-400 active:translate-y-0.5 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-100'
                  )}
                >
                  <span>
                    {settings.diacriticMode === 'learner' ? p.tlStressed : p.tl}
                  </span>
                  {matched && <Trophy className="size-4 text-emerald-600" />}
                  {!matched && deckId === 'mahal-voice' && (
                    <Heart className="size-4 text-rose-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* English Column */}
          <div className="space-y-2.5">
            <div className="px-1 text-xs font-extrabold uppercase text-amber-700 dark:text-amber-300">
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
                    'flex w-full items-center justify-between rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-base font-semibold transition-all duration-150',
                    matched
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-700 opacity-50 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400'
                      : selected && wrongFlash
                        ? 'border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
                        : selected
                          ? 'scale-[1.02] border-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100'
                          : 'border-amber-200/80 bg-white text-slate-800 hover:border-amber-400 active:translate-y-0.5 dark:border-slate-700 dark:bg-midnight-900 dark:text-slate-200'
                  )}
                >
                  <span>{p.en}</span>
                  {matched && <Sparkles className="size-4 text-emerald-600" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
