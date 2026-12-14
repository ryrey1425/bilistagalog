import type {
  MorphologicalSegment,
  MorphologyAnalysis,
  VerbAspect,
  VerbFocus,
} from '../types';
import { stripDiacritics } from '../utils/diacritics';

/**
 * Irregular / syncopated / vowel-shifted Tagalog inflected forms mapped directly
 * to verified morphological breakdowns so learners always get accurate roots.
 */
const IRREGULAR_FORMS: Record<
  string,
  {
    root: string;
    affixes: string[];
    reduplication: string | null;
    aspect: VerbAspect | null;
    focus: VerbFocus | null;
    segments: MorphologicalSegment[];
    explanation: string;
  }
> = {
  bilhin: {
    root: 'bili',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'bil', kind: 'root', label: 'Root (bili, vowel syncope)' },
      { text: 'hin', kind: 'suffix', label: 'Object-focus suffix -in/-hin' },
    ],
    explanation: 'Syncopated form of *bilihin (bili + -in): "to buy (something specific)".',
  },
  bibilhin: {
    root: 'bili',
    affixes: ['-in'],
    reduplication: 'bi-',
    aspect: 'contemplated',
    focus: 'object',
    segments: [
      { text: 'bi', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'bil', kind: 'root', label: 'Root (bili)' },
      { text: 'hin', kind: 'suffix', label: 'Object-focus suffix -hin' },
    ],
    explanation: 'Contemplated object-focus of bili: "will buy (something)".',
  },
  kunin: {
    root: 'kuha',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'ku', kind: 'root', label: 'Root (kuha, irregular syncope)' },
      { text: 'nin', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Irregular syncopated form of *kuhain (kuha + -in): "to get/take (something)".',
  },
  kukunin: {
    root: 'kuha',
    affixes: ['-in'],
    reduplication: 'ku-',
    aspect: 'contemplated',
    focus: 'object',
    segments: [
      { text: 'ku', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'ku', kind: 'root', label: 'Root (kuha)' },
      { text: 'nin', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Contemplated object-focus of kuha: "will get/take (something)".',
  },
  gawin: {
    root: 'gawa',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'gaw', kind: 'root', label: 'Root (gawa, vowel syncope)' },
      { text: 'in', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Syncopated form of *gawain (gawa + -in): "to do/make (something)".',
  },
  gagawin: {
    root: 'gawa',
    affixes: ['-in'],
    reduplication: 'ga-',
    aspect: 'contemplated',
    focus: 'object',
    segments: [
      { text: 'ga', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'gaw', kind: 'root', label: 'Root (gawa)' },
      { text: 'in', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Contemplated object-focus of gawa: "will do/make (something)".',
  },
  bigyan: {
    root: 'bigay',
    affixes: ['-an'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'locative',
    segments: [
      { text: 'bigy', kind: 'root', label: 'Root (bigay, syncope)' },
      { text: 'an', kind: 'suffix', label: 'Benefactive/recipient suffix -an' },
    ],
    explanation: 'Recipient-focus form of bigay: "to give to (someone)".',
  },
  binigyan: {
    root: 'bigay',
    affixes: ['-in-', '-an'],
    reduplication: null,
    aspect: 'completed',
    focus: 'locative',
    segments: [
      { text: 'b', kind: 'root', label: 'Root onset' },
      { text: 'in', kind: 'infix', label: 'Completed infix -in-' },
      { text: 'igy', kind: 'root', label: 'Root (bigay)' },
      { text: 'an', kind: 'suffix', label: 'Recipient suffix -an' },
    ],
    explanation: 'Completed recipient-focus of bigay: "gave to (someone)".',
  },
  binibigyan: {
    root: 'bigay',
    affixes: ['-in-', '-an'],
    reduplication: 'bi-',
    aspect: 'incompleted',
    focus: 'locative',
    segments: [
      { text: 'b', kind: 'root', label: 'Redup onset' },
      { text: 'in', kind: 'infix', label: 'Incompleted infix -in-' },
      { text: 'i', kind: 'reduplication', label: 'CV reduplication' },
      { text: 'bigy', kind: 'root', label: 'Root (bigay)' },
      { text: 'an', kind: 'suffix', label: 'Recipient suffix -an' },
    ],
    explanation: 'Incompleted recipient-focus of bigay: "giving/gives to (someone)".',
  },
  bibigyan: {
    root: 'bigay',
    affixes: ['-an'],
    reduplication: 'bi-',
    aspect: 'contemplated',
    focus: 'locative',
    segments: [
      { text: 'bi', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'bigy', kind: 'root', label: 'Root (bigay)' },
      { text: 'an', kind: 'suffix', label: 'Recipient suffix -an' },
    ],
    explanation: 'Contemplated recipient-focus of bigay: "will give to (someone)".',
  },
  tingnan: {
    root: 'tingin',
    affixes: ['-an'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'locative',
    segments: [
      { text: 'tingn', kind: 'root', label: 'Root (tingin, vowel syncope)' },
      { text: 'an', kind: 'suffix', label: 'Directional suffix -an' },
    ],
    explanation: 'Syncopated form of *tinginan (tingin + -an): "to look at".',
  },
  tiningnan: {
    root: 'tingin',
    affixes: ['-in-', '-an'],
    reduplication: null,
    aspect: 'completed',
    focus: 'locative',
    segments: [
      { text: 't', kind: 'root', label: 'Root onset' },
      { text: 'in', kind: 'infix', label: 'Completed infix -in-' },
      { text: 'ingn', kind: 'root', label: 'Root (tingin)' },
      { text: 'an', kind: 'suffix', label: 'Directional suffix -an' },
    ],
    explanation: 'Completed form of tingnan: "looked at".',
  },
  tinitingnan: {
    root: 'tingin',
    affixes: ['-in-', '-an'],
    reduplication: 'ti-',
    aspect: 'incompleted',
    focus: 'locative',
    segments: [
      { text: 't', kind: 'root', label: 'Redup onset' },
      { text: 'in', kind: 'infix', label: 'Incompleted infix -in-' },
      { text: 'i', kind: 'reduplication', label: 'CV reduplication' },
      { text: 'tingn', kind: 'root', label: 'Root (tingin)' },
      { text: 'an', kind: 'suffix', label: 'Directional suffix -an' },
    ],
    explanation: 'Incompleted form of tingnan: "looking at".',
  },
  titingnan: {
    root: 'tingin',
    affixes: ['-an'],
    reduplication: 'ti-',
    aspect: 'contemplated',
    focus: 'locative',
    segments: [
      { text: 'ti', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'tingn', kind: 'root', label: 'Root (tingin)' },
      { text: 'an', kind: 'suffix', label: 'Directional suffix -an' },
    ],
    explanation: 'Contemplated form of tingnan: "will look at".',
  },
  buksan: {
    root: 'bukas',
    affixes: ['-an'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'locative',
    segments: [
      { text: 'buks', kind: 'root', label: 'Root (bukas, syncope)' },
      { text: 'an', kind: 'suffix', label: 'Locative suffix -an' },
    ],
    explanation: 'Syncopated form of *bukasan: "to open (a door, window, etc.)".',
  },
  binuksan: {
    root: 'bukas',
    affixes: ['-in-', '-an'],
    reduplication: null,
    aspect: 'completed',
    focus: 'locative',
    segments: [
      { text: 'b', kind: 'root', label: 'Root onset' },
      { text: 'in', kind: 'infix', label: 'Completed infix -in-' },
      { text: 'uks', kind: 'root', label: 'Root (bukas)' },
      { text: 'an', kind: 'suffix', label: 'Locative suffix -an' },
    ],
    explanation: 'Completed form of buksan: "opened".',
  },
  dalhin: {
    root: 'dala',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'dal', kind: 'root', label: 'Root (dala, syncope)' },
      { text: 'hin', kind: 'suffix', label: 'Object-focus suffix -hin' },
    ],
    explanation: 'Syncopated form of *dalahin: "to bring/carry (something)".',
  },
  dadalhin: {
    root: 'dala',
    affixes: ['-in'],
    reduplication: 'da-',
    aspect: 'contemplated',
    focus: 'object',
    segments: [
      { text: 'da', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'dal', kind: 'root', label: 'Root (dala)' },
      { text: 'hin', kind: 'suffix', label: 'Object-focus suffix -hin' },
    ],
    explanation: 'Contemplated object-focus of dala: "will bring/carry".',
  },
  lagyan: {
    root: 'lagay',
    affixes: ['-an'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'locative',
    segments: [
      { text: 'lagy', kind: 'root', label: 'Root (lagay, syncope)' },
      { text: 'an', kind: 'suffix', label: 'Locative suffix -an' },
    ],
    explanation: 'Syncopated form of *lagayan: "to put something on/in".',
  },
  sakyan: {
    root: 'sakay',
    affixes: ['-an'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'locative',
    segments: [
      { text: 'saky', kind: 'root', label: 'Root (sakay, syncope)' },
      { text: 'an', kind: 'suffix', label: 'Locative suffix -an' },
    ],
    explanation: 'Syncopated form of *sakayan: "to ride/board (a vehicle)".',
  },
  sundin: {
    root: 'sunod',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'sund', kind: 'root', label: 'Root (sunod, syncope)' },
      { text: 'in', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Syncopated form of *sunodin: "to follow/obey (a rule/person)".',
  },
  tanungin: {
    root: 'tanong',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'tanung', kind: 'root', label: 'Root (tanong, o→u before suffix)' },
      { text: 'in', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Object-focus of tanong (o raises to u before -in): "to ask (someone)".',
  },
  sagutin: {
    root: 'sagot',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'sagut', kind: 'root', label: 'Root (sagot, o→u before suffix)' },
      { text: 'in', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Object-focus of sagot (o raises to u before -in): "to answer (a question)".',
  },
  inumin: {
    root: 'inom',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'inum', kind: 'root', label: 'Root (inom, o→u before suffix)' },
      { text: 'in', kind: 'suffix', label: 'Object-focus suffix -in' },
    ],
    explanation: 'Object-focus of inom: "to drink (something)" / noun "beverage".',
  },
  tulungan: {
    root: 'tulong',
    affixes: ['-an'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'locative',
    segments: [
      { text: 'tulung', kind: 'root', label: 'Root (tulong, o→u before suffix)' },
      { text: 'an', kind: 'suffix', label: 'Benefactive suffix -an' },
    ],
    explanation: 'Benefactive/object form of tulong: "to help (someone)".',
  },
  sabihin: {
    root: 'sabi',
    affixes: ['-in'],
    reduplication: null,
    aspect: 'infinitive',
    focus: 'object',
    segments: [
      { text: 'sabi', kind: 'root', label: 'Root (sabi)' },
      { text: 'hin', kind: 'suffix', label: 'Object-focus suffix -hin' },
    ],
    explanation: 'Object-focus of sabi: "to say/tell (something)".',
  },
  sasabihin: {
    root: 'sabi',
    affixes: ['-in'],
    reduplication: 'sa-',
    aspect: 'contemplated',
    focus: 'object',
    segments: [
      { text: 'sa', kind: 'reduplication', label: 'CV reduplication (future)' },
      { text: 'sabi', kind: 'root', label: 'Root (sabi)' },
      { text: 'hin', kind: 'suffix', label: 'Object-focus suffix -hin' },
    ],
    explanation: 'Contemplated object-focus of sabi: "will say/tell".',
  },
};

const KNOWN_NON_AFFIXED_ROOTS = new Set([
  'mangga',
  'manok',
  'mata',
  'mesa',
  'mura',
  'masarap',
  'maganda',
  'malaki',
  'maliit',
  'mainit',
  'malamig',
  'mabuti',
  'mabait',
  'matamis',
  'maalat',
  'maanghang',
  'maasim',
  'mapait',
  'mabilis',
  'mabagal',
  'mahirap',
  'madali',
  'mahal',
  'malayo',
  'malapit',
  'malinis',
  'marumi',
  'masaya',
  'malungkot',
  'matanda',
  'mataba',
  'payat',
  'mayroon',
  'meron',
  'marami',
  'naman',
  'nanay',
  'natin',
  'namin',
  'ninyo',
  'nila',
  'niya',
  'nito',
  'niyan',
  'niyon',
  'pala',
  'para',
  'pera',
  'pero',
  'piso',
  'puno',
  'punta',
  'pula',
  'puti',
  'kape',
  'kanin',
  'kain',
  'kami',
  'kayo',
  'kanya',
  'kaniya',
  'kanila',
  'kahapon',
  'kamay',
  'kanta',
  'kapag',
  'kasi',
  'kaya',
  'kailan',
  'kailangan',
  'kamusta',
  'kumusta',
  'ina',
  'isa',
  'ito',
  'iyan',
  'iyon',
  'inom',
  'isda',
  'isip',
  'init',
  'ilaw',
  'ilong',
  'ingat',
  'ibon',
  'iba',
  'ulan',
  'ulo',
  'ulam',
  'umaga',
  'upo',
  'usap',
  'uwi',
  'araw',
  'aral',
  'anak',
  'apat',
  'anim',
  'asin',
  'asukal',
  'aso',
  'ate',
  'alam',
  'alis',
  'akin',
  'amin',
  'atin',
  'bahay',
  'bayan',
  'bata',
  'buhay',
  'basa',
  'bili',
  'bigay',
  'bukas',
  'bago',
  'balita',
  'barkada',
  'baon',
  'bayad',
  'bawal',
  'biyahe',
  'bola',
  'bulaklak',
  'bundo',
  'bundok',
  'gabi',
  'gawa',
  'gusto',
  'guro',
  'gulay',
  'gutom',
  'galit',
  'gamit',
  'gamot',
  'ganda',
  'gising',
  'tulong',
  'tulog',
  'tubig',
  'tama',
  'tanong',
  'tao',
  'taon',
  'tayo',
  'tinda',
  'tingin',
  'tira',
  'trabaho',
  'tawa',
  'tawag',
  'takbo',
  'takot',
  'tatay',
  'tatlo',
  'tindahan',
  'sabi',
  'sagot',
  'sakay',
  'sakit',
  'salamat',
  'salita',
  'sama',
  'sapatos',
  'sarap',
  'sara',
  'sayang',
  'sayaw',
  'sige',
  'sila',
  'sino',
  'siya',
  'sulat',
  'sunod',
  'suot',
  'luto',
  'lakad',
  'laro',
  'lagay',
  'labas',
  'laging',
  'lagi',
  'lang',
  'lamig',
  'lapis',
  'libro',
  'lima',
  'linggo',
  'lipad',
  'luma',
  'lungkot',
  'dami',
  'dala',
  'dalawa',
  'damit',
  'dating',
  'daan',
  'dagat',
  'dahil',
  'dali',
  'dilim',
  'dito',
  'diyan',
  'doon',
  'dugo',
  'hingi',
  'hintay',
  'higa',
  'hiram',
  'hirap',
  'hindi',
  'huwag',
  'hapon',
  'hangin',
  'hanap',
  'handa',
  'halika',
  'halimbawa',
  'walang',
  'wala',
  'walo',
  'wika',
  'ngayon',
  'ngiti',
  'ngipin',
  'pangalan',
  'pagkain',
  'palengke',
  'pamilya',
  'panahon',
  'pasok',
  'pasyal',
  'patay',
  'pauwi',
  'pilipinas',
  'pilipino',
  'pinto',
  'pito',
  'puwede',
  'pwede',
  'kilig',
  'gigil',
  'bahala',
  'sana',
]);

function isVowel(ch: string): boolean {
  return 'aeiou'.includes(ch.toLowerCase());
}

/**
 * Checks whether `str` starts with Tagalog CV (or V) reduplication of the following root.
 * Example: "kakain" -> { redup: "ka", rest: "kain" }, "iinumin" -> { redup: "i", rest: "inumin" }
 */
function stripCVReduplication(str: string): { redup: string; rest: string } | null {
  const clean = str.replace(/^-/, '');
  // Handle "ng" digraph onset: e.g. ngunguya -> ngu + nguya
  if (clean.length >= 6 && clean.startsWith('ng') && isVowel(clean[2])) {
    const unit = clean.slice(0, 3);
    if (clean.slice(3).startsWith(unit)) {
      return { redup: unit, rest: clean.slice(3) };
    }
  }
  // Standard CV reduplication: kakain, luluto, bibili, pupunta
  if (clean.length >= 4 && !isVowel(clean[0]) && isVowel(clean[1])) {
    const unit = clean.slice(0, 2);
    const rest = clean.slice(2);
    if (rest.startsWith(unit) && rest.length >= 3) {
      return { redup: unit, rest };
    }
    // Also handle vowel-raising o/u or e/i: e.g. bubukas, susulat, tutulog
    if (
      rest.length >= 3 &&
      rest[0] === unit[0] &&
      ((unit[1] === 'u' && rest[1] === 'o') || (unit[1] === 'o' && rest[1] === 'u'))
    ) {
      return { redup: unit, rest };
    }
  }
  // Vowel-initial reduplication: aaral, iinom, uupo, aalis
  if (clean.length >= 4 && isVowel(clean[0]) && clean[1] === clean[0]) {
    return { redup: clean[0], rest: clean.slice(1) };
  }
  return null;
}

function restoreFinalOIfKnown(candidate: string, knownRoots?: Set<string>): string {
  if (knownRoots?.has(candidate)) return candidate;
  // Tagalog o -> u before suffixes (-in, -an): tulung -> tulong, tanung -> tanong, inum -> inom
  const lastU = candidate.lastIndexOf('u');
  if (lastU >= Math.max(1, candidate.length - 3)) {
    const swapped = candidate.slice(0, lastU) + 'o' + candidate.slice(lastU + 1);
    if (knownRoots?.has(swapped) || KNOWN_NON_AFFIXED_ROOTS.has(swapped)) {
      return swapped;
    }
  }
  return candidate;
}

function stripSuffix(
  stem: string,
  knownRoots?: Set<string>
): { stem: string; suffix: string | null } {
  const candidates: { suf: string; cut: number }[] = [
    { suf: '-hin', cut: 3 },
    { suf: '-han', cut: 3 },
    { suf: '-nin', cut: 3 },
    { suf: '-in', cut: 2 },
    { suf: '-an', cut: 2 },
  ];

  for (const { suf, cut } of candidates) {
    const rawSuf = suf.slice(1);
    if (stem.length >= cut + 3 && stem.endsWith(rawSuf)) {
      const base = stem.slice(0, -cut);
      const restored = restoreFinalOIfKnown(base, knownRoots);
      // Avoid stripping -in/-an from bare roots like "kain", "kanin", "bayan", "ulam"
      if (KNOWN_NON_AFFIXED_ROOTS.has(stem) && !knownRoots?.has(restored)) {
        return { stem, suffix: null };
      }
      if (knownRoots?.has(restored) || KNOWN_NON_AFFIXED_ROOTS.has(restored)) {
        return { stem: restored, suffix: suf };
      }
      // Accept -hin/-han if base ends in vowel
      if ((suf === '-hin' || suf === '-han') && isVowel(base[base.length - 1])) {
        return { stem: base, suffix: suf };
      }
      if ((suf === '-in' || suf === '-an') && base.length >= 4 && !KNOWN_NON_AFFIXED_ROOTS.has(stem)) {
        return { stem: restored, suffix: suf };
      }
    }
  }

  return { stem, suffix: null };
}

/**
 * Decomposes a Tagalog word into affixes, reduplication, root, aspect, and focus.
 */
export function decomposeTagalogWord(
  rawWord: string,
  knownRoots?: Set<string>
): MorphologyAnalysis {
  const original = rawWord.trim();
  const normalized = stripDiacritics(original).toLowerCase().replace(/^['’]+|['’]+$/g, '');

  if (!normalized || normalized.length < 3) {
    return {
      original,
      normalized,
      root: normalized,
      affixes: [],
      reduplication: null,
      aspect: null,
      focus: null,
      segments: [{ text: original || normalized, kind: 'root', label: 'Word / particle' }],
      explanation: 'Core particle or short function word.',
      confidence: 'root-only',
    };
  }

  // 1. Direct irregular lookup
  if (IRREGULAR_FORMS[normalized]) {
    const entry = IRREGULAR_FORMS[normalized];
    return {
      original,
      normalized,
      ...entry,
      confidence: 'high',
    };
  }

  // 2. Check if already a well-known base root (not a verb inflection)
  if (
    KNOWN_NON_AFFIXED_ROOTS.has(normalized) &&
    !normalized.startsWith('nag') &&
    !normalized.startsWith('mag') &&
    !normalized.startsWith('pag')
  ) {
    return {
      original,
      normalized,
      root: normalized,
      affixes: [],
      reduplication: null,
      aspect: null,
      focus: null,
      segments: [{ text: normalized, kind: 'root', label: 'Root word' }],
      explanation: `Base Tagalog root "${normalized}".`,
      confidence: 'root-only',
    };
  }

  // 3. Circumfix ka-...-an (abstract nouns / locations like kalayaan, kabaitan, kagandahan)
  if (normalized.startsWith('ka') && (normalized.endsWith('han') || normalized.endsWith('an')) && normalized.length >= 7) {
    const inner = normalized.slice(2);
    const { stem, suffix } = stripSuffix(inner, knownRoots);
    if (suffix && stem.length >= 3 && (knownRoots?.has(stem) || KNOWN_NON_AFFIXED_ROOTS.has(stem) || stem.length >= 4)) {
      return {
        original,
        normalized,
        root: stem,
        affixes: ['ka-...-an'],
        reduplication: null,
        aspect: null,
        focus: null,
        segments: [
          { text: 'ka', kind: 'prefix', label: 'Circumfix prefix ka-' },
          { text: stem, kind: 'root', label: `Root (${stem})` },
          { text: suffix.slice(1), kind: 'suffix', label: `Circumfix suffix ${suffix}` },
        ],
        explanation: `Abstract noun / collective formed with ka-...-an from root "${stem}".`,
        confidence: 'high',
      };
    }
  }

  // 4. Prefix verbs: mag- / nag- / ma- / na- / pag- / pa- / maka- / naka- / maki- / naki-
  const prefixTable: {
    prefix: string;
    canon: string;
    completed: boolean;
    focus: VerbFocus | null;
    desc: string;
  }[] = [
    { prefix: 'magsi', canon: 'magsi-', completed: false, focus: 'actor', desc: 'plural actor-focus prefix' },
    { prefix: 'nagsi', canon: 'nag-', completed: true, focus: 'actor', desc: 'completed plural actor-focus prefix' },
    { prefix: 'maka', canon: 'maka-', completed: false, focus: 'actor', desc: 'abilitative/accidental actor prefix' },
    { prefix: 'naka', canon: 'naka-', completed: true, focus: 'actor', desc: 'completed abilitative/stative prefix' },
    { prefix: 'maki', canon: 'maki-', completed: false, focus: 'actor', desc: 'social/request actor prefix' },
    { prefix: 'naki', canon: 'naki-', completed: true, focus: 'actor', desc: 'completed social/request prefix' },
    { prefix: 'mag', canon: 'mag-', completed: false, focus: 'actor', desc: 'actor-focus prefix mag-' },
    { prefix: 'nag', canon: 'mag-', completed: true, focus: 'actor', desc: 'completed/incompleted actor prefix nag-' },
    { prefix: 'pag', canon: 'pag-', completed: false, focus: null, desc: 'gerund / nominalizer prefix pag-' },
    { prefix: 'ma', canon: 'ma-', completed: false, focus: 'actor', desc: 'actor/stative prefix ma-' },
    { prefix: 'na', canon: 'ma-', completed: true, focus: 'actor', desc: 'completed/incompleted prefix na-' },
    { prefix: 'pa', canon: 'pa-', completed: false, focus: null, desc: 'causative / directional prefix pa-' },
  ];

  for (const p of prefixTable) {
    if (normalized.startsWith(p.prefix) && normalized.length >= p.prefix.length + 3) {
      let rest = normalized.slice(p.prefix.length);
      let hasHyphen = false;
      if (rest.startsWith('-')) {
        hasHyphen = true;
        rest = rest.slice(1);
      }

      // Guard against false ma-/pa-/na- matches on known roots or adjectives like "masarap"
      if ((p.prefix === 'ma' || p.prefix === 'na' || p.prefix === 'pa') && KNOWN_NON_AFFIXED_ROOTS.has(normalized)) {
        break;
      }

      const redupInfo = stripCVReduplication(rest);
      const afterRedup = redupInfo ? redupInfo.rest : rest;
      const { stem, suffix } = stripSuffix(afterRedup, knownRoots);

      // Verify reasonable stem
      const stemKnown = Boolean(knownRoots?.has(stem) || KNOWN_NON_AFFIXED_ROOTS.has(stem));
      if (!stemKnown && (p.prefix === 'ma' || p.prefix === 'na' || p.prefix === 'pa') && !redupInfo && !suffix) {
        continue;
      }

      let aspect: VerbAspect | null = null;
      if (p.prefix === 'mag' || p.prefix === 'ma' || p.prefix === 'maka' || p.prefix === 'maki') {
        aspect = redupInfo ? 'contemplated' : 'infinitive';
      } else if (p.prefix === 'nag' || p.prefix === 'na' || p.prefix === 'naka' || p.prefix === 'naki') {
        aspect = redupInfo ? 'incompleted' : 'completed';
      }

      const segments: MorphologicalSegment[] = [
        { text: p.prefix, kind: 'prefix', label: p.desc },
      ];
      if (hasHyphen) {
        segments.push({ text: '-', kind: 'hyphen', label: 'Glottal separator before vowel' });
      }
      if (redupInfo) {
        segments.push({
          text: redupInfo.redup,
          kind: 'reduplication',
          label: p.completed ? 'CV reduplication (ongoing)' : 'CV reduplication (future)',
        });
      }
      segments.push({ text: suffix ? afterRedup.slice(0, -(suffix.length - 1)) : stem, kind: 'root', label: `Root (${stem})` });
      if (suffix) {
        segments.push({ text: suffix.slice(1), kind: 'suffix', label: `Suffix ${suffix}` });
      }

      const affixes = [p.canon];
      if (suffix) affixes.push(suffix);

      return {
        original,
        normalized,
        root: stem,
        affixes,
        reduplication: redupInfo ? `${redupInfo.redup}-` : null,
        aspect,
        focus: suffix === '-an' ? 'locative' : p.focus,
        segments,
        explanation: aspect
          ? `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} ${p.canon} verb built from root "${stem}".`
          : `Derived with ${p.canon} from root "${stem}".`,
        confidence: stemKnown || p.prefix.length >= 3 ? 'high' : 'medium',
      };
    }
  }

  // 5. Prefix i- (object/benefactive/instrumental focus: ibigay, ibinigay, ibinibigay, ibibigay, isulat, isinulat)
  if (normalized.startsWith('i') && normalized.length >= 5 && !KNOWN_NON_AFFIXED_ROOTS.has(normalized)) {
    const rest = normalized.slice(1);
    // Completed/incompleted i- verb with -in- infix or ni- prefix: ibinigay, ibinibigay, inilagay, inilalagay
    if (rest.startsWith('ni') && rest.length >= 5) {
      const afterNi = rest.slice(2);
      const redupInfo = stripCVReduplication(afterNi);
      const rootCand = redupInfo ? redupInfo.rest : afterNi;
      if (knownRoots?.has(rootCand) || KNOWN_NON_AFFIXED_ROOTS.has(rootCand)) {
        const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
        const segments: MorphologicalSegment[] = [
          { text: 'i', kind: 'prefix', label: 'Object/benefactive prefix i-' },
          { text: 'ni', kind: 'infix', label: 'Completed/incompleted marker ni-' },
        ];
        if (redupInfo) {
          segments.push({ text: redupInfo.redup, kind: 'reduplication', label: 'CV reduplication (ongoing)' });
        }
        segments.push({ text: rootCand, kind: 'root', label: `Root (${rootCand})` });
        return {
          original,
          normalized,
          root: rootCand,
          affixes: ['i-', '-in-'],
          reduplication: redupInfo ? `${redupInfo.redup}-` : null,
          aspect,
          focus: 'object',
          segments,
          explanation: `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} i- verb from root "${rootCand}".`,
          confidence: 'high',
        };
      }
    }

    // i + C + in + ... (ibinigay, ibinibigay, isinulat, isinusulat)
    if (!isVowel(rest[0]) && rest.slice(1, 3) === 'in' && rest.length >= 6) {
      const reconstructed = rest[0] + rest.slice(3);
      const redupInfo = stripCVReduplication(reconstructed);
      const rootCand = redupInfo ? redupInfo.rest : reconstructed;
      if (knownRoots?.has(rootCand) || KNOWN_NON_AFFIXED_ROOTS.has(rootCand)) {
        const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
        const segments: MorphologicalSegment[] = [
          { text: 'i', kind: 'prefix', label: 'Object/benefactive prefix i-' },
          { text: rest[0], kind: 'root', label: redupInfo ? 'Redup onset' : 'Root onset' },
          { text: 'in', kind: 'infix', label: 'Aspect infix -in-' },
        ];
        if (redupInfo) {
          segments.push({ text: redupInfo.redup.slice(1), kind: 'reduplication', label: 'CV reduplication (ongoing)' });
          segments.push({ text: rootCand, kind: 'root', label: `Root (${rootCand})` });
        } else {
          segments.push({ text: rootCand.slice(1), kind: 'root', label: `Root (${rootCand})` });
        }
        return {
          original,
          normalized,
          root: rootCand,
          affixes: ['i-', '-in-'],
          reduplication: redupInfo ? `${redupInfo.redup}-` : null,
          aspect,
          focus: 'object',
          segments,
          explanation: `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} i- verb from root "${rootCand}".`,
          confidence: 'high',
        };
      }
    }

    // i + CV redup + root (ibibigay, isusulat, ilalagay) or i + root (ibigay, isulat, ilagay)
    const redupInfo = stripCVReduplication(rest);
    const rootCand = redupInfo ? redupInfo.rest : rest;
    if (knownRoots?.has(rootCand) || KNOWN_NON_AFFIXED_ROOTS.has(rootCand)) {
      const aspect: VerbAspect = redupInfo ? 'contemplated' : 'infinitive';
      const segments: MorphologicalSegment[] = [
        { text: 'i', kind: 'prefix', label: 'Object/benefactive prefix i-' },
      ];
      if (redupInfo) {
        segments.push({ text: redupInfo.redup, kind: 'reduplication', label: 'CV reduplication (future)' });
      }
      segments.push({ text: rootCand, kind: 'root', label: `Root (${rootCand})` });
      return {
        original,
        normalized,
        root: rootCand,
        affixes: ['i-'],
        reduplication: redupInfo ? `${redupInfo.redup}-` : null,
        aspect,
        focus: 'object',
        segments,
        explanation: `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} i- verb from root "${rootCand}".`,
        confidence: 'high',
      };
    }
  }

  // 6. Vowel-initial um- verbs: uminom, umiinom, umalis, umaalis, umupo, umuupo
  if (normalized.startsWith('um') && normalized.length >= 5 && isVowel(normalized[2])) {
    const rest = normalized.slice(2);
    const redupInfo = stripCVReduplication(rest);
    const rootCand = redupInfo ? redupInfo.rest : rest;
    if (knownRoots?.has(rootCand) || KNOWN_NON_AFFIXED_ROOTS.has(rootCand) || rootCand.length >= 4) {
      const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
      const segments: MorphologicalSegment[] = [
        { text: 'um', kind: 'prefix', label: 'Actor-focus affix um-' },
      ];
      if (redupInfo) {
        segments.push({ text: redupInfo.redup, kind: 'reduplication', label: 'V reduplication (ongoing)' });
      }
      segments.push({ text: rootCand, kind: 'root', label: `Root (${rootCand})` });
      return {
        original,
        normalized,
        root: rootCand,
        affixes: ['-um-'],
        reduplication: redupInfo ? `${redupInfo.redup}-` : null,
        aspect,
        focus: 'actor',
        segments,
        explanation: redupInfo
          ? `Incompleted -um- actor verb from vowel-initial root "${rootCand}".`
          : `Infinitive / Completed -um- actor verb from vowel-initial root "${rootCand}".`,
        confidence: 'high',
      };
    }
  }

  // 7. Infix -um- after initial consonant (or ng): kumain, kumakain, pumunta, pumupunta, bumili, sumulat
  const onsetLen = normalized.startsWith('ng') ? 2 : !isVowel(normalized[0]) ? 1 : 0;
  if (onsetLen > 0 && normalized.slice(onsetLen, onsetLen + 2) === 'um' && normalized.length >= onsetLen + 5) {
    const onset = normalized.slice(0, onsetLen);
    const afterUm = normalized.slice(onsetLen + 2);
    const reconstructed = onset + afterUm;
    const redupInfo = stripCVReduplication(reconstructed);
    const rootCand = redupInfo ? redupInfo.rest : reconstructed;
    if (knownRoots?.has(rootCand) || KNOWN_NON_AFFIXED_ROOTS.has(rootCand) || rootCand.length >= 4) {
      const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
      const segments: MorphologicalSegment[] = [
        { text: onset, kind: 'root', label: redupInfo ? 'Redup onset' : 'Root onset' },
        { text: 'um', kind: 'infix', label: 'Actor-focus infix -um-' },
      ];
      if (redupInfo) {
        segments.push({
          text: redupInfo.redup.slice(onsetLen),
          kind: 'reduplication',
          label: 'CV reduplication (ongoing)',
        });
        segments.push({ text: rootCand, kind: 'root', label: `Root (${rootCand})` });
      } else {
        segments.push({ text: rootCand.slice(onsetLen), kind: 'root', label: `Root (${rootCand})` });
      }
      return {
        original,
        normalized,
        root: rootCand,
        affixes: ['-um-'],
        reduplication: redupInfo ? `${redupInfo.redup}-` : null,
        aspect,
        focus: 'actor',
        segments,
        explanation: redupInfo
          ? `Incompleted -um- actor-focus verb from root "${rootCand}".`
          : `Infinitive / Completed -um- actor-focus verb from root "${rootCand}".`,
        confidence: 'high',
      };
    }
  }

  // 8. Prefix ni- (allomorph of -in- before l, r, w, y, h): niluto, niluluto, niyakap, nilagay
  if (normalized.startsWith('ni') && normalized.length >= 5 && 'lrwyh'.includes(normalized[2])) {
    const rest = normalized.slice(2);
    const redupInfo = stripCVReduplication(rest);
    const afterRedup = redupInfo ? redupInfo.rest : rest;
    const { stem, suffix } = stripSuffix(afterRedup, knownRoots);
    const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
    const segments: MorphologicalSegment[] = [
      { text: 'ni', kind: 'prefix', label: 'Object-focus prefix ni- (allomorph of -in- before l/r/w/y/h)' },
    ];
    if (redupInfo) {
      segments.push({ text: redupInfo.redup, kind: 'reduplication', label: 'CV reduplication (ongoing)' });
    }
    segments.push({ text: suffix ? afterRedup.slice(0, -(suffix.length - 1)) : stem, kind: 'root', label: `Root (${stem})` });
    if (suffix) {
      segments.push({ text: suffix.slice(1), kind: 'suffix', label: `Suffix ${suffix}` });
    }
    return {
      original,
      normalized,
      root: stem,
      affixes: suffix ? ['-in-', suffix] : ['-in-'],
      reduplication: redupInfo ? `${redupInfo.redup}-` : null,
      aspect,
      focus: suffix === '-an' ? 'locative' : 'object',
      segments,
      explanation: `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} object-focus verb (ni- before ${normalized[2]}) from root "${stem}".`,
      confidence: 'high',
    };
  }

  // 9. Vowel-initial in- verbs: ininom, iniinom, inaral, inaaral
  if (normalized.startsWith('in') && normalized.length >= 5 && isVowel(normalized[2])) {
    const rest = normalized.slice(2);
    const redupInfo = stripCVReduplication(rest);
    const afterRedup = redupInfo ? redupInfo.rest : rest;
    const { stem, suffix } = stripSuffix(afterRedup, knownRoots);
    if (knownRoots?.has(stem) || KNOWN_NON_AFFIXED_ROOTS.has(stem)) {
      const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
      const segments: MorphologicalSegment[] = [
        { text: 'in', kind: 'prefix', label: 'Object-focus completed marker in-' },
      ];
      if (redupInfo) {
        segments.push({ text: redupInfo.redup, kind: 'reduplication', label: 'V reduplication (ongoing)' });
      }
      segments.push({ text: stem, kind: 'root', label: `Root (${stem})` });
      if (suffix) {
        segments.push({ text: suffix.slice(1), kind: 'suffix', label: `Suffix ${suffix}` });
      }
      return {
        original,
        normalized,
        root: stem,
        affixes: suffix ? ['-in-', suffix] : ['-in-'],
        reduplication: redupInfo ? `${redupInfo.redup}-` : null,
        aspect,
        focus: suffix === '-an' ? 'locative' : 'object',
        segments,
        explanation: `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} object-focus verb from root "${stem}".`,
        confidence: 'high',
      };
    }
  }

  // 10. Infix -in- after initial consonant: kinain, kinakain, binili, binibili, sinulat, sinusulat, pinuntahan
  if (onsetLen > 0 && normalized.slice(onsetLen, onsetLen + 2) === 'in' && normalized.length >= onsetLen + 5) {
    const onset = normalized.slice(0, onsetLen);
    const afterIn = normalized.slice(onsetLen + 2);
    const reconstructed = onset + afterIn;
    const redupInfo = stripCVReduplication(reconstructed);
    const afterRedup = redupInfo ? redupInfo.rest : reconstructed;
    const { stem, suffix } = stripSuffix(afterRedup, knownRoots);
    if (knownRoots?.has(stem) || KNOWN_NON_AFFIXED_ROOTS.has(stem) || stem.length >= 4) {
      const aspect: VerbAspect = redupInfo ? 'incompleted' : 'completed';
      const segments: MorphologicalSegment[] = [
        { text: onset, kind: 'root', label: redupInfo ? 'Redup onset' : 'Root onset' },
        { text: 'in', kind: 'infix', label: 'Object-focus infix -in-' },
      ];
      if (redupInfo) {
        segments.push({
          text: redupInfo.redup.slice(onsetLen),
          kind: 'reduplication',
          label: 'CV reduplication (ongoing)',
        });
        segments.push({
          text: suffix ? afterRedup.slice(0, -(suffix.length - 1)) : stem,
          kind: 'root',
          label: `Root (${stem})`,
        });
      } else {
        const body = suffix ? afterRedup.slice(0, -(suffix.length - 1)) : stem;
        segments.push({ text: body.slice(onsetLen), kind: 'root', label: `Root (${stem})` });
      }
      if (suffix) {
        segments.push({ text: suffix.slice(1), kind: 'suffix', label: `Suffix ${suffix}` });
      }
      return {
        original,
        normalized,
        root: stem,
        affixes: suffix ? ['-in-', suffix] : ['-in-'],
        reduplication: redupInfo ? `${redupInfo.redup}-` : null,
        aspect,
        focus: suffix === '-an' ? 'locative' : 'object',
        segments,
        explanation: `${aspect.charAt(0).toUpperCase() + aspect.slice(1)} ${suffix === '-an' ? 'locative/directional' : 'object-focus'} verb from root "${stem}".`,
        confidence: 'high',
      };
    }
  }

  // 11. Pure CV reduplication + optional suffix (contemplated -um-, -in, -an): kakain, kakainin, lulutuin, pupuntahan, bibili
  const redupOnly = stripCVReduplication(normalized);
  if (redupOnly) {
    const { stem, suffix } = stripSuffix(redupOnly.rest, knownRoots);
    if (knownRoots?.has(stem) || KNOWN_NON_AFFIXED_ROOTS.has(stem)) {
      const segments: MorphologicalSegment[] = [
        { text: redupOnly.redup, kind: 'reduplication', label: 'CV reduplication (contemplated / future)' },
        { text: suffix ? redupOnly.rest.slice(0, -(suffix.length - 1)) : stem, kind: 'root', label: `Root (${stem})` },
      ];
      if (suffix) {
        segments.push({ text: suffix.slice(1), kind: 'suffix', label: `Suffix ${suffix}` });
      }
      return {
        original,
        normalized,
        root: stem,
        affixes: suffix ? [suffix] : ['-um-'],
        reduplication: `${redupOnly.redup}-`,
        aspect: 'contemplated',
        focus: suffix === '-an' ? 'locative' : suffix ? 'object' : 'actor',
        segments,
        explanation: `Contemplated (future) verb from root "${stem}"${suffix ? ` with ${suffix}` : ' (-um- drops in future)'}.`,
        confidence: 'high',
      };
    }
  }

  // 12. Pure suffix (-in, -hin, -an, -han): kainin, kainan, lutuin, sulatan, puntahan, basahin
  const { stem, suffix } = stripSuffix(normalized, knownRoots);
  if (suffix && stem !== normalized) {
    return {
      original,
      normalized,
      root: stem,
      affixes: [suffix],
      reduplication: null,
      aspect: 'infinitive',
      focus: suffix.includes('an') ? 'locative' : 'object',
      segments: [
        { text: normalized.slice(0, -(suffix.length - 1)), kind: 'root', label: `Root (${stem})` },
        { text: suffix.slice(1), kind: 'suffix', label: `Suffix ${suffix}` },
      ],
      explanation: `Infinitive / derived form with ${suffix} from root "${stem}".`,
      confidence: knownRoots?.has(stem) || KNOWN_NON_AFFIXED_ROOTS.has(stem) ? 'high' : 'medium',
    };
  }

  return {
    original,
    normalized,
    root: normalized,
    affixes: [],
    reduplication: null,
    aspect: null,
    focus: null,
    segments: [{ text: normalized, kind: 'root', label: 'Root word' }],
    explanation: `Uninflected root or lexical word "${normalized}".`,
    confidence: 'root-only',
  };
}
