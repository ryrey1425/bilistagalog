import type { GrammarRole } from '../types';
import { stripDiacritics } from './diacritics';

const FOCUS_SET = new Set([
  'ang',
  'si',
  'sina',
  'ako',
  'ikaw',
  'ka',
  'siya',
  'kami',
  'tayo',
  'kayo',
  'sila',
  'ito',
  'iyan',
  'iyon',
  "'to",
  "'yan",
  "'yon",
  'mga',
]);

const NONFOCUS_SET = new Set([
  'ng',
  'ni',
  'nina',
  'ko',
  'mo',
  'niya',
  'namin',
  'natin',
  'ninyo',
  'nyo',
  'nila',
  'nito',
  'niyan',
  'niyon',
  'kita',
]);

const DIRECTION_SET = new Set([
  'sa',
  'kay',
  'kina',
  'akin',
  'iyo',
  'kaniya',
  'kanya',
  'amin',
  'atin',
  'inyo',
  'kanila',
  'dito',
  'rito',
  'diyan',
  'riyan',
  'doon',
  'roon',
  'nasa',
]);

const ENCLITIC_SET = new Set([
  'na',
  'pa',
  'ba',
  'po',
  'opo',
  'ho',
  'oho',
  'lang',
  'lamang',
  'naman',
  'pala',
  'daw',
  'raw',
  'din',
  'rin',
  'muna',
  'kaya',
  'yata',
  'sana',
  'nga',
  'man',
]);

const NEGATOR_LINKER_SET = new Set([
  'hindi',
  "'di",
  'di',
  'wala',
  'walang',
  'huwag',
  'wag',
  "'wag",
  'ay',
  'nang',
]);

export interface ColoredToken {
  raw: string;
  cleanWord: string;
  role: GrammarRole;
  isClickable: boolean;
  suffixLinker?: boolean;
}

export function classifyGrammarToken(
  word: string,
  prevWord?: string,
  nextWord?: string
): GrammarRole {
  const norm = stripDiacritics(word).toLowerCase();
  const prevNorm = prevWord ? stripDiacritics(prevWord).toLowerCase() : '';
  const nextNorm = nextWord ? stripDiacritics(nextWord).toLowerCase() : '';

  if (NEGATOR_LINKER_SET.has(norm)) return 'negator';

  // Disambiguate "na" (enclitic "already/now" vs. linker between modifier & head)
  if (norm === 'na') {
    const prevIsVerbOrPronounOrNeg =
      FOCUS_SET.has(prevNorm) ||
      NONFOCUS_SET.has(prevNorm) ||
      NEGATOR_LINKER_SET.has(prevNorm) ||
      ENCLITIC_SET.has(nextNorm) ||
      nextNorm === '' ||
      /^(kum|mag|nag|um|in|ni|ma|na|pu|bi|ka|tu|su|lu|gu|ti)/.test(prevNorm);

    if (prevIsVerbOrPronounOrNeg) {
      return 'enclitic';
    }
    return 'linker';
  }

  if (FOCUS_SET.has(norm)) {
    // "mga" is focus only if preceded by "ang"
    if (norm === 'mga') {
      if (prevNorm === 'ang') return 'focus';
      if (prevNorm === 'ng') return 'nonfocus';
      if (prevNorm === 'sa') return 'direction';
      return 'normal';
    }
    return 'focus';
  }

  if (NONFOCUS_SET.has(norm)) return 'nonfocus';
  if (DIRECTION_SET.has(norm)) return 'direction';
  if (ENCLITIC_SET.has(norm)) return 'enclitic';

  return 'normal';
}

export function tokenizeTagalogSentence(sentence: string): ColoredToken[] {
  const parts = sentence.split(/(\s+)/);
  const wordsOnly: string[] = [];

  for (const part of parts) {
    if (!/^\s+$/.test(part) && part.length > 0) {
      wordsOnly.push(part.replace(/^[^\p{L}'-]+|[^\p{L}'-]+$/gu, ''));
    }
  }

  let wordIdx = 0;
  return parts.map((part) => {
    if (/^\s+$/.test(part) || part.length === 0) {
      return { raw: part, cleanWord: '', role: 'normal', isClickable: false };
    }
    const cleanWord = part.replace(/^[^\p{L}'-]+|[^\p{L}'-]+$/gu, '');
    const prevWord = wordIdx > 0 ? wordsOnly[wordIdx - 1] : undefined;
    const nextWord = wordIdx < wordsOnly.length - 1 ? wordsOnly[wordIdx + 1] : undefined;
    wordIdx++;

    if (!cleanWord) {
      return { raw: part, cleanWord: '', role: 'normal', isClickable: false };
    }

    const role = classifyGrammarToken(cleanWord, prevWord, nextWord);
    const norm = stripDiacritics(cleanWord).toLowerCase();
    const suffixLinker =
      role === 'normal' &&
      norm.length >= 5 &&
      norm.endsWith('ng') &&
      !['bawang', 'saging', 'tubig', 'gulang', 'tanong', 'tulong', 'ilong', 'buhangin', 'tatlong', 'dalawang', 'isang'].includes(norm)
        ? false
        : norm.endsWith('ng') &&
          ['isang', 'dalawang', 'tatlong', 'apat', 'limang', 'magandang', 'masarap', 'bagong', 'lumang', 'malaking', 'maliit', 'walang', 'maraming', 'ibang', 'sariling', 'unang', 'huling', 'buong', 'kilong', 'basong', 'tasang'].includes(norm);

    return {
      raw: part,
      cleanWord,
      role,
      isClickable: true,
      suffixLinker,
    };
  });
}

export function grammarRoleClass(role: GrammarRole): string {
  switch (role) {
    case 'focus':
      return 'grammar-focus font-semibold';
    case 'nonfocus':
      return 'grammar-nonfocus font-semibold';
    case 'direction':
      return 'grammar-direction font-semibold';
    case 'enclitic':
      return 'grammar-enclitic font-semibold';
    case 'linker':
    case 'negator':
      return 'grammar-linker font-semibold';
    default:
      return '';
  }
}

export const GRAMMAR_LEGEND: {
  role: GrammarRole;
  label: string;
  short: string;
  examples: string;
  badgeClass: string;
}[] = [
  {
    role: 'focus',
    label: 'Focus / Topic (Ang)',
    short: 'Ang / Topic',
    examples: 'ang, si, sina, ako, ka, siya',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    role: 'nonfocus',
    label: 'Non-Focus Actor/Object (Ng)',
    short: 'Ng / Actor-Obj',
    examples: 'ng, ni, ko, mo, niya, natin',
    badgeClass:
      'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
  },
  {
    role: 'direction',
    label: 'Direction / Location (Sa)',
    short: 'Sa / Direction',
    examples: 'sa, kay, kina, akin, dito',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
  },
  {
    role: 'enclitic',
    label: 'Enclitic Particles',
    short: 'Enclitics',
    examples: 'na, pa, ba, po, lang, pala, daw',
    badgeClass:
      'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-800',
  },
  {
    role: 'linker',
    label: 'Linkers & Negators',
    short: 'Linkers / Neg',
    examples: 'na, -ng, hindi, wala, huwag, nang',
    badgeClass:
      'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
  },
];
