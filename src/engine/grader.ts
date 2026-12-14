import type { DiffToken, GradeResult } from '../types';
import { hasDiacritics, normalizeTagalog, stripDiacritics } from '../utils/diacritics';

const COLLOQUIAL_EQUIVALENTS: [string, string][] = [
  ['mayroon', 'meron'],
  ['hindi', "'di"],
  ['hindi', 'di'],
  ['saan', "sa'n"],
  ['saan', 'san'],
  ['kumusta', 'kamusta'],
  ['kailangan', 'kelangan'],
  ['huwag', "'wag"],
  ['huwag', 'wag'],
  ['kaniya', 'kanya'],
  ['ninyo', 'nyo'],
  ['niya', 'nya'],
  ['puwede', 'pwede'],
  ['ako ay', "ako'y"],
  ['siya ay', "siya'y"],
  ['ito', "'to"],
  ['iyan', "'yan"],
  ['iyon', "'yon"],
  ['nandito', 'narito'],
  ['nandiyan', 'nariyan'],
  ['nandoon', 'naroon'],
  ['nasa', "na'sa"],
  ['wala akong', 'walang'],
  ['paano', "pa'no"],
  ['paano', 'pano'],
  ['kaunti', 'konti'],
  ['ganoon', 'ganun'],
  ['ganito', 'ganto'],
];

function expandColloquialVariants(sentence: string): string[] {
  const norm = normalizeTagalog(sentence);
  const variants = new Set<string>([norm]);

  for (const [formal, col] of COLLOQUIAL_EQUIVALENTS) {
    const fRe = new RegExp(`\\b${formal.replace("'", "\\'")}\\b`, 'g');
    const cRe = new RegExp(`(^|\\s)${col.replace("'", "\\'")}(?=\\s|$)`, 'g');
    const current = Array.from(variants);
    for (const v of current) {
      if (fRe.test(v)) {
        variants.add(v.replace(fRe, col).replace(/\s+/g, ' ').trim());
      }
      if (cRe.test(v)) {
        variants.add(v.replace(cRe, `$1${formal}`).replace(/\s+/g, ' ').trim());
      }
    }
    if (variants.size > 24) break;
  }

  return Array.from(variants);
}

/**
 * Generates an ay-inverted SVO equivalent for basic VSO Tagalog sentences
 * (e.g. "Kumain ako ng mangga" <-> "Ako ay kumain ng mangga")
 */
function generateAyInversions(sentence: string): string[] {
  const norm = normalizeTagalog(sentence);
  const words = norm.split(' ');
  const results: string[] = [];

  // V + FocusPronoun + Rest -> FocusPronoun + ay + V + Rest
  const focusPronouns = new Set(['ako', 'ikaw', 'siya', 'kami', 'tayo', 'kayo', 'sila']);
  if (words.length >= 2 && focusPronouns.has(words[1])) {
    const subj = words[1] === 'ka' ? 'ikaw' : words[1];
    results.push(`${subj} ay ${words[0]} ${words.slice(2).join(' ')}`.trim());
  }
  if (words.length >= 2 && words[1] === 'ka') {
    results.push(`ikaw ay ${words[0]} ${words.slice(2).join(' ')}`.trim());
  }

  // V + ang/si + Noun + Rest -> ang/si + Noun + ay + V + Rest
  const angIdx = words.findIndex((w, i) => i > 0 && (w === 'ang' || w === 'si'));
  if (angIdx > 0 && angIdx + 1 < words.length) {
    const topicPhrase = words.slice(angIdx, angIdx + 2).join(' ');
    const predicate = [...words.slice(0, angIdx), ...words.slice(angIdx + 2)].join(' ');
    results.push(`${topicPhrase} ay ${predicate}`.trim());
  }

  // Reverse: Topic + ay + Predicate -> Predicate + Topic
  const ayIdx = words.indexOf('ay');
  if (ayIdx > 0 && ayIdx < words.length - 1) {
    const topic = words.slice(0, ayIdx).join(' ');
    const predicate = words.slice(ayIdx + 1).join(' ');
    results.push(`${predicate} ${topic}`.trim());
    if (topic === 'ikaw') {
      const predWords = predicate.split(' ');
      results.push(`${predWords[0]} ka ${predWords.slice(1).join(' ')}`.trim());
    }
  }

  return results;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function computeWordDiff(userRaw: string, expectedRaw: string): DiffToken[] {
  const userWords = normalizeTagalog(userRaw).split(' ').filter(Boolean);
  const expWords = normalizeTagalog(expectedRaw).split(' ').filter(Boolean);

  const m = userWords.length;
  const n = expWords.length;

  // LCS dynamic programming table
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (userWords[i] === expWords[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (userWords[i] === expWords[j]) {
      tokens.push({ text: userWords[i], status: 'equal' });
      i++;
      j++;
    } else if (dp[i + 1][j] === dp[i][j + 1]) {
      // Substitution / typo at aligned position
      tokens.push({ text: userWords[i], expected: expWords[j], status: 'replace' });
      i++;
      j++;
    } else if (dp[i + 1][j] > dp[i][j + 1]) {
      tokens.push({ text: userWords[i], status: 'insert' });
      i++;
    } else {
      tokens.push({ text: expWords[j], status: 'delete' });
      j++;
    }
  }
  while (i < m) {
    tokens.push({ text: userWords[i], status: 'insert' });
    i++;
  }
  while (j < n) {
    tokens.push({ text: expWords[j], status: 'delete' });
    j++;
  }

  return tokens;
}

function detectLinguisticMistake(userNorm: string, targetNorm: string): string | null {
  const uWords = userNorm.split(' ').filter(Boolean);
  const tWords = targetNorm.split(' ').filter(Boolean);

  // 1. ng vs nang confusion
  if (tWords.includes('nang') && uWords.includes('ng') && !uWords.includes('nang')) {
    return 'Tip: Use "nang" (not "ng") for adverbs ("how"), time ("when"), and repeated actions.';
  }
  if (tWords.includes('ng') && uWords.includes('nang') && !uWords.includes('ng')) {
    return 'Tip: Use "ng" (not "nang") to mark direct objects, possessors, or non-focus actors.';
  }

  // 2. hindi vs wala vs huwag
  if ((tWords.includes('wala') || tWords.includes('walang')) && uWords.includes('hindi')) {
    return 'Tip: Use "wala" (not "hindi") for non-existence ("there is no / do not have / not here").';
  }
  if (tWords.includes('hindi') && (uWords.includes('wala') || uWords.includes('walang'))) {
    return 'Tip: Use "hindi" (not "wala") to negate verbs, adjectives, and nouns ("not").';
  }
  if ((tWords.includes('huwag') || tWords.includes('wag')) && uWords.includes('hindi')) {
    return 'Tip: Use "huwag" (not "hindi") for negative commands ("don\'t!").';
  }

  // 3. Missing CV reduplication in incompleted / contemplated verbs
  for (const tw of tWords) {
    for (const uw of uWords) {
      if (tw !== uw && tw.length >= uw.length + 2) {
        // e.g. user wrote kumain instead of kumakain, or nagluto instead of nagluluto
        if (
          (tw.startsWith('kuma') && uw === 'kumain' && tw === 'kumakain') ||
          (tw.startsWith('nag') && uw.startsWith('nag') && tw.slice(3, 5) === tw.slice(5, 7) && uw.slice(3) === tw.slice(5)) ||
          (tw.startsWith('mag') && uw.startsWith('mag') && tw.slice(3, 5) === tw.slice(5, 7) && uw.slice(3) === tw.slice(5)) ||
          (tw.startsWith('na') && uw.startsWith('na') && tw.slice(2, 4) === tw.slice(4, 6) && uw.slice(2) === tw.slice(4)) ||
          (tw.startsWith('ma') && uw.startsWith('ma') && tw.slice(2, 4) === tw.slice(4, 6) && uw.slice(2) === tw.slice(4))
        ) {
          return `Watch CV reduplication: "${tw}" repeats the root's first syllable to mark ongoing/future aspect (you typed "${uw}").`;
        }
        // Check -um- / -in- ongoing redup like pumupunta vs pumunta, kinakain vs kinain
        if (tw.slice(1, 3) === uw.slice(1, 3) && (tw.slice(1, 3) === 'um' || tw.slice(1, 3) === 'in') && tw.slice(0, 1) === uw.slice(0, 1)) {
          return `Missing CV reduplication: "${tw}" doubles the first syllable for ongoing aspect (vs. completed "${uw}").`;
        }
      }
    }
  }

  // 4. Ang / Ng / Sa focus marker swap
  if (tWords.includes('ang') && uWords.includes('ng') && !uWords.includes('ang')) {
    return 'Marker check: Use "ang" to spotlight the topic/focus noun, and "ng" for the non-focus noun.';
  }
  if (tWords.includes('si') && uWords.includes('ang') && !uWords.includes('si')) {
    return 'Personal marker check: Use "si" (not "ang") before a single person\'s name.';
  }
  if (tWords.includes('ni') && uWords.includes('ng') && !uWords.includes('ni')) {
    return 'Personal marker check: Use "ni" (not "ng") before a person\'s name for non-focus actor/possessor.';
  }
  if (tWords.includes('kay') && uWords.includes('sa') && !uWords.includes('kay')) {
    return 'Personal marker check: Use "kay" (not "sa") before a person\'s name for direction/recipient.';
  }

  // 5. din/rin and daw/raw phonological rule
  if (tWords.includes('rin') && uWords.includes('din')) {
    return 'Sound flow: "rin" is standard after a vowel (or w/y), while "din" follows consonants.';
  }
  if (tWords.includes('raw') && uWords.includes('daw')) {
    return 'Sound flow: "raw" is standard after a vowel (or w/y), while "daw" follows consonants.';
  }

  // 6. ikaw vs ka pronoun position
  if (tWords.includes('ka') && uWords.includes('ikaw') && uWords[0] !== 'ikaw') {
    return 'Pronoun placement: Use "ka" after the verb/predicate; reserve "ikaw" for sentence-initial emphasis.';
  }

  // 7. Missing linker -ng
  const tHasNgLinker = tWords.some((w) => w.endsWith('ng') && uWords.includes(w.slice(0, -2)));
  if (tHasNgLinker) {
    return 'Linker check: Attach "-ng" to a vowel-ending modifier before the noun (e.g., maganda + bahay -> magandang bahay).';
  }

  return null;
}

export interface GradeOptions {
  strictFormal?: boolean;
  targetStressed?: string;
}

export function gradeAnswer(
  userInput: string,
  primaryTarget: string,
  acceptedAnswers: string[] = [],
  options: GradeOptions = {}
): GradeResult {
  const userNorm = normalizeTagalog(userInput);
  const strictFormal = Boolean(options.strictFormal);

  if (!userNorm) {
    return {
      isCorrect: false,
      isNearMiss: false,
      score: 0,
      matchedTarget: primaryTarget,
      userAnswer: userInput,
      diffTokens: computeWordDiff('', primaryTarget),
      diagnosticHint: 'Type your answer in Tagalog (or English for comprehension drills) and press Enter.',
      usedAlternateOrder: false,
      usedColloquialVariant: false,
      diacriticNote: null,
    };
  }

  const baseAccepted = [primaryTarget, ...acceptedAnswers].filter(Boolean);
  const exactNormSet = new Set(baseAccepted.map((a) => normalizeTagalog(a)));

  // 1. Direct match (case, punctuation, diacritic normalized)
  if (exactNormSet.has(userNorm)) {
    const diacriticNote =
      options.targetStressed && hasDiacritics(options.targetStressed) && stripDiacritics(userInput.trim()) === userInput.trim()
        ? `Stress guide: ${options.targetStressed}`
        : null;
    return {
      isCorrect: true,
      isNearMiss: false,
      score: 1,
      matchedTarget: primaryTarget,
      userAnswer: userInput,
      diffTokens: computeWordDiff(userInput, primaryTarget),
      diagnosticHint: null,
      usedAlternateOrder: false,
      usedColloquialVariant: false,
      diacriticNote,
    };
  }

  // 2. Alternate VSO / ay-SVO word order match
  const aySet = new Set<string>();
  for (const ans of baseAccepted) {
    for (const inv of generateAyInversions(ans)) {
      aySet.add(inv);
    }
  }
  if (aySet.has(userNorm)) {
    return {
      isCorrect: true,
      isNearMiss: false,
      score: 1,
      matchedTarget: primaryTarget,
      userAnswer: userInput,
      diffTokens: [{ text: userInput.trim(), status: 'equal' }],
      diagnosticHint: 'Accepted! You used the alternate ay-inverted / VSO word order.',
      usedAlternateOrder: true,
      usedColloquialVariant: false,
      diacriticNote: options.targetStressed ? `Standard VSO stressed: ${options.targetStressed}` : null,
    };
  }

  // 3. Natural colloquial contraction match (unless strictFormal is enabled)
  if (!strictFormal) {
    const colSet = new Set<string>();
    for (const ans of [...baseAccepted, ...Array.from(aySet)]) {
      for (const variant of expandColloquialVariants(ans)) {
        colSet.add(variant);
      }
    }
    if (colSet.has(userNorm)) {
      return {
        isCorrect: true,
        isNearMiss: false,
        score: 1,
        matchedTarget: primaryTarget,
        userAnswer: userInput,
        diffTokens: [{ text: userInput.trim(), status: 'equal' }],
        diagnosticHint: 'Accepted natural spoken contraction!',
        usedAlternateOrder: false,
        usedColloquialVariant: true,
        diacriticNote: options.targetStressed ? `Full form: ${options.targetStressed}` : null,
      };
    }
  }

  // 4. Find closest accepted target for diff & near-miss check
  let bestTarget = primaryTarget;
  let bestDist = Infinity;
  for (const cand of baseAccepted) {
    const candNorm = normalizeTagalog(cand);
    const d = levenshtein(userNorm, candNorm);
    if (d < bestDist) {
      bestDist = d;
      bestTarget = cand;
    }
  }

  const bestNorm = normalizeTagalog(bestTarget);
  const maxLen = Math.max(userNorm.length, bestNorm.length, 1);
  const similarity = Math.max(0, 1 - bestDist / maxLen);
  const isNearMiss = bestDist <= 2 && similarity >= 0.8 && bestNorm.length >= 5;
  const diagnosticHint = detectLinguisticMistake(userNorm, bestNorm);

  return {
    isCorrect: false,
    isNearMiss,
    score: isNearMiss ? 0.5 : 0,
    matchedTarget: bestTarget,
    userAnswer: userInput,
    diffTokens: computeWordDiff(userInput, bestTarget),
    diagnosticHint:
      diagnosticHint ??
      (isNearMiss
        ? 'Very close! Check the highlighted letter or spacing difference above.'
        : null),
    usedAlternateOrder: false,
    usedColloquialVariant: false,
    diacriticNote: options.targetStressed ? `Stressed target: ${options.targetStressed}` : null,
  };
}
