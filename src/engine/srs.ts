import type { SRSCard, SRSRating, SkillAxis } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;
export const LEECH_THRESHOLD = 3;

export function createSRSCard(params: {
  id: string;
  frontEN: string;
  backTL: string;
  backTLStressed: string;
  root: string;
  affixes?: string[];
  grammarNote: string;
  acceptedAnswers?: string[];
  sourceModuleId?: string;
  skillAxis?: SkillAxis;
  dueNow?: boolean;
}): SRSCard {
  const now = Date.now();
  return {
    id: params.id,
    frontEN: params.frontEN,
    backTL: params.backTL,
    backTLStressed: params.backTLStressed,
    root: params.root,
    affixes: params.affixes ?? [],
    grammarNote: params.grammarNote,
    acceptedAnswers: params.acceptedAnswers ?? [params.backTL],
    sourceModuleId: params.sourceModuleId,
    easeFactor: 2.5,
    intervalDays: 0,
    stability: 1,
    repetitions: 0,
    lapses: 0,
    isLeech: false,
    dueDate: params.dueNow === false ? now + DAY_MS : now,
    skillAxis: params.skillAxis ?? 'vocabulary',
  };
}

/**
 * SM-2 / FSRS-inspired hybrid scheduler updating easeFactor, stability,
 * intervalDays, dueDate, and Leech status (3+ lapses).
 */
export function reviewSRSCard(card: SRSCard, rating: SRSRating, now = Date.now()): SRSCard {
  let { easeFactor, intervalDays, stability, repetitions, lapses } = card;

  if (rating === 1) {
    // Again
    repetitions = 0;
    lapses += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    stability = Math.max(0.4, stability * 0.45);
    intervalDays = 0; // Due again in 10 minutes
    return {
      ...card,
      easeFactor: Number(easeFactor.toFixed(2)),
      intervalDays,
      stability: Number(stability.toFixed(2)),
      repetitions,
      lapses,
      isLeech: lapses >= LEECH_THRESHOLD,
      dueDate: now + 10 * 60 * 1000,
      lastReviewed: now,
    };
  }

  if (rating === 2) {
    // Hard
    easeFactor = Math.max(1.3, easeFactor - 0.12);
    intervalDays = repetitions === 0 ? 0.5 : Math.max(1, Math.round(intervalDays * 1.2 * 10) / 10);
    stability = Math.max(1, stability * 1.15);
    repetitions += 1;
  } else if (rating === 3) {
    // Good
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(2, Math.round(intervalDays * easeFactor));
    }
    stability = Math.max(1.5, stability * (1.35 + (easeFactor - 2) * 0.2));
    repetitions += 1;
  } else {
    // Easy (4)
    easeFactor = Math.min(3.0, easeFactor + 0.15);
    if (repetitions === 0) {
      intervalDays = 4;
    } else if (repetitions === 1) {
      intervalDays = 8;
    } else {
      intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    }
    stability = Math.max(3, stability * 1.75);
    repetitions += 1;
  }

  return {
    ...card,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    stability: Number(stability.toFixed(2)),
    repetitions,
    lapses,
    isLeech: lapses >= LEECH_THRESHOLD,
    dueDate: now + Math.round(intervalDays * DAY_MS),
    lastReviewed: now,
  };
}

export function getDueCards(cards: SRSCard[], now = Date.now()): SRSCard[] {
  return cards
    .filter((c) => c.dueDate <= now)
    .sort((a, b) => {
      // Prioritize leeches and earliest due cards
      if (a.isLeech !== b.isLeech) return a.isLeech ? -1 : 1;
      return a.dueDate - b.dueDate;
    });
}

export function getLeechCards(cards: SRSCard[]): SRSCard[] {
  return cards.filter((c) => c.isLeech).sort((a, b) => b.lapses - a.lapses);
}

export function computeCardMastery(card: SRSCard): number {
  if (card.repetitions === 0) return 0;
  const stabScore = Math.min(100, Math.round((Math.log2(card.stability + 1) / 5) * 100));
  const penalty = card.isLeech ? 15 : 0;
  return Math.max(5, Math.min(100, stabScore - penalty));
}

export function computeRootMasteryMap(
  cards: SRSCard[]
): { root: string; cardCount: number; masteryPercent: number; leechCount: number }[] {
  const map = new Map<string, { total: number; count: number; leeches: number }>();

  for (const c of cards) {
    const key = (c.root || c.backTL).toLowerCase();
    const cur = map.get(key) ?? { total: 0, count: 0, leeches: 0 };
    cur.total += computeCardMastery(c);
    cur.count += 1;
    if (c.isLeech) cur.leeches += 1;
    map.set(key, cur);
  }

  return Array.from(map.entries())
    .map(([root, val]) => ({
      root,
      cardCount: val.count,
      masteryPercent: Math.round(val.total / val.count),
      leechCount: val.leeches,
    }))
    .sort((a, b) => b.masteryPercent - a.masteryPercent);
}

export function previewNextInterval(card: SRSCard, rating: SRSRating): string {
  const simulated = reviewSRSCard(card, rating, 0);
  if (simulated.intervalDays === 0) return '10m';
  if (simulated.intervalDays < 1) return `${Math.round(simulated.intervalDays * 24)}h`;
  if (simulated.intervalDays === 1) return '1d';
  if (simulated.intervalDays < 30) return `${Math.round(simulated.intervalDays)}d`;
  return `${(simulated.intervalDays / 30).toFixed(1)}mo`;
}

export const INITIAL_STARTER_CARDS: SRSCard[] = [
  createSRSCard({
    id: 'starter-salamat',
    frontEN: 'Thank you very much (polite)',
    backTL: 'Maraming salamat po',
    backTLStressed: 'Maráming salámat pô',
    root: 'salamat',
    affixes: [],
    grammarNote: 'Use "po" for polite respect; marami + -ng linker -> maraming.',
    acceptedAnswers: ['Maraming salamat po', 'Maraming salamat'],
    sourceModuleId: 'm1',
    skillAxis: 'vocabulary',
  }),
  createSRSCard({
    id: 'starter-kumain',
    frontEN: 'Have you eaten yet?',
    backTL: 'Kumain ka na ba?',
    backTLStressed: 'Kumáin ka na ba?',
    root: 'kain',
    affixes: ['-um-'],
    grammarNote: 'Completed -um- verb + 1-syllable pronoun "ka" + enclitics "na ba".',
    acceptedAnswers: ['Kumain ka na ba?', 'Kumain ka na ba', 'Kumain na ba kayo?'],
    sourceModuleId: 'm5',
    skillAxis: 'enclitics',
  }),
  createSRSCard({
    id: 'starter-magkano',
    frontEN: 'How much is this? (polite)',
    backTL: 'Magkano po ito?',
    backTLStressed: 'Magkáno pô itó?',
    root: 'magkano',
    affixes: [],
    grammarNote: 'Essential market phrase; enclitic "po" sits in second position.',
    acceptedAnswers: ['Magkano po ito?', 'Magkano po ito', 'Magkano ito?', "Magkano po 'to?"],
    sourceModuleId: 'm6',
    skillAxis: 'vocabulary',
  }),
  createSRSCard({
    id: 'starter-pupunta',
    frontEN: 'I will go to the market.',
    backTL: 'Pupunta ako sa palengke.',
    backTLStressed: 'Pupuntá akó sa paléngke.',
    root: 'punta',
    affixes: ['-um-'],
    grammarNote: 'Contemplated -um- drops "-um-" and uses CV reduplication (pu-punta).',
    acceptedAnswers: ['Pupunta ako sa palengke.', 'Pupunta ako sa palengke', 'Ako ay pupunta sa palengke.'],
    sourceModuleId: 'm3',
    skillAxis: 'aspects',
  }),
  createSRSCard({
    id: 'starter-kinain',
    frontEN: 'I ate the mango. (object-focus)',
    backTL: 'Kinain ko ang mangga.',
    backTLStressed: 'Kináin ko ang manggá.',
    root: 'kain',
    affixes: ['-in-'],
    grammarNote: 'Object-focus uses Ng-pronoun "ko" for the doer and "ang" for the specific object.',
    acceptedAnswers: ['Kinain ko ang mangga.', 'Kinain ko ang mangga', 'Ang mangga ay kinain ko.'],
    sourceModuleId: 'm4',
    skillAxis: 'markers',
  }),
  createSRSCard({
    id: 'starter-wala',
    frontEN: 'I have no money.',
    backTL: 'Wala akong pera.',
    backTLStressed: 'Walâ akóng péra.',
    root: 'wala',
    affixes: [],
    grammarNote: 'Use "wala" (never "hindi") for non-existence; ako + -ng linker -> akong.',
    acceptedAnswers: ['Wala akong pera.', 'Wala akong pera', 'Wala po akong pera.'],
    sourceModuleId: 'm7',
    skillAxis: 'markers',
  }),
  createSRSCard({
    id: 'starter-bayad',
    frontEN: 'Here is my fare, please (on a jeepney).',
    backTL: 'Bayad po!',
    backTLStressed: 'Báyad pô!',
    root: 'bayad',
    affixes: [],
    grammarNote: 'Pass your coins forward while saying "Bayad po!" to fellow passengers.',
    acceptedAnswers: ['Bayad po!', 'Bayad po', 'Makikisuyo po, bayad po'],
    sourceModuleId: 'm6',
    skillAxis: 'vocabulary',
  }),
  createSRSCard({
    id: 'starter-nagluluto',
    frontEN: 'Mom is cooking adobo.',
    backTL: 'Nagluluto si Nanay ng adobo.',
    backTLStressed: 'Naglulútò si Nánay ng adóbo.',
    root: 'luto',
    affixes: ['mag-'],
    grammarNote: 'Incompleted mag- verb: nag- + CV redup (lu-) + root (luto).',
    acceptedAnswers: [
      'Nagluluto si Nanay ng adobo.',
      'Nagluluto si Nanay ng adobo',
      'Si Nanay ay nagluluto ng adobo.',
    ],
    sourceModuleId: 'm3',
    skillAxis: 'aspects',
  }),
];
