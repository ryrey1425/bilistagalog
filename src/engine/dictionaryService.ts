import type { DictionaryEntry, MorphologyAnalysis } from '../types';
import { BUILTIN_DICTIONARY, KNOWN_ROOT_SET } from '../data/dictionary';
import { decomposeTagalogWord } from './morphology';
import { stripDiacritics } from '../utils/diacritics';

export interface DictionarySearchResult {
  query: string;
  morphology: MorphologyAnalysis | null;
  exactMatches: DictionaryEntry[];
  rootFamily: DictionaryEntry[];
  fuzzyMatches: DictionaryEntry[];
}

export interface WiktionaryEnrichment {
  word: string;
  definitions: { partOfSpeech: string; definitions: string[] }[];
  sourceUrl: string;
}

const wiktionaryCache = new Map<string, WiktionaryEnrichment | null>();

function normalizeKey(str: string): string {
  return stripDiacritics(str)
    .toLowerCase()
    .replace(/\s*\([^)]*\)$/, '')
    .trim();
}

export function getAllDictionaryEntries(customEntries: DictionaryEntry[] = []): DictionaryEntry[] {
  return [...customEntries, ...BUILTIN_DICTIONARY];
}

export function searchDictionary(
  rawQuery: string,
  customEntries: DictionaryEntry[] = []
): DictionarySearchResult {
  const query = rawQuery.trim();
  const all = getAllDictionaryEntries(customEntries);

  if (!query) {
    return {
      query: '',
      morphology: null,
      exactMatches: all.slice(0, 24),
      rootFamily: [],
      fuzzyMatches: [],
    };
  }

  const qNorm = normalizeKey(query);
  const singleWord = !qNorm.includes(' ');
  const knownRoots = new Set(KNOWN_ROOT_SET);
  for (const c of customEntries) {
    knownRoots.add(normalizeKey(c.root));
  }

  const morphology = singleWord ? decomposeTagalogWord(query, knownRoots) : null;
  const derivedRoot = morphology ? normalizeKey(morphology.root) : qNorm;

  const exactMatches: DictionaryEntry[] = [];
  const rootFamily: DictionaryEntry[] = [];
  const fuzzyMatches: DictionaryEntry[] = [];
  const seen = new Set<string>();

  // 1. Exact Tagalog word, colloquial variant, or exact English gloss
  for (const e of all) {
    const wNorm = normalizeKey(e.word);
    const colNorm = e.colloquialVariant ? normalizeKey(e.colloquialVariant) : '';
    const exactGloss = e.englishGlosses.some((g) => normalizeKey(g) === qNorm);
    if (wNorm === qNorm || (colNorm && colNorm === qNorm) || exactGloss) {
      exactMatches.push(e);
      seen.add(e.id);
    }
  }

  // 2. Root family matches (including stripped root from inflected verb search!)
  const targetRoots = new Set<string>([qNorm, derivedRoot]);
  for (const em of exactMatches) {
    targetRoots.add(normalizeKey(em.root));
  }

  for (const e of all) {
    if (seen.has(e.id)) continue;
    const rNorm = normalizeKey(e.root);
    const wNorm = normalizeKey(e.word);
    if (targetRoots.has(rNorm) || (derivedRoot.length >= 3 && wNorm === derivedRoot)) {
      rootFamily.push(e);
      seen.add(e.id);
    }
  }

  // 3. Substring / English gloss / notes fuzzy matches
  for (const e of all) {
    if (seen.has(e.id)) continue;
    const wNorm = normalizeKey(e.word);
    const rNorm = normalizeKey(e.root);
    const glossMatch = e.englishGlosses.some((g) => normalizeKey(g).includes(qNorm));
    const relatedMatch = e.relatedFamily.some((rf) => normalizeKey(rf) === qNorm);
    if (
      wNorm.includes(qNorm) ||
      rNorm.includes(qNorm) ||
      glossMatch ||
      relatedMatch ||
      (derivedRoot.length >= 3 && (wNorm.includes(derivedRoot) || rNorm === derivedRoot))
    ) {
      fuzzyMatches.push(e);
      seen.add(e.id);
    }
  }

  // Sort fuzzy matches so prefix/gloss starts-with rise to the top
  fuzzyMatches.sort((a, b) => {
    const aStarts =
      normalizeKey(a.word).startsWith(qNorm) ||
      a.englishGlosses.some((g) => normalizeKey(g).startsWith(qNorm));
    const bStarts =
      normalizeKey(b.word).startsWith(qNorm) ||
      b.englishGlosses.some((g) => normalizeKey(g).startsWith(qNorm));
    if (aStarts !== bStarts) return aStarts ? -1 : 1;
    return a.word.length - b.word.length;
  });

  return {
    query,
    morphology,
    exactMatches,
    rootFamily,
    fuzzyMatches: fuzzyMatches.slice(0, 40),
  };
}

export function lookupSingleWord(
  rawWord: string,
  customEntries: DictionaryEntry[] = []
): {
  primary: DictionaryEntry | null;
  rootEntry: DictionaryEntry | null;
  morphology: MorphologyAnalysis;
  family: DictionaryEntry[];
} {
  const cleaned = rawWord.replace(/^[^a-zA-Záàâéèêíìîóòôúùûñ'-]+|[^a-zA-Záàâéèêíìîóòôúùûñ'-]+$/g, '');
  const res = searchDictionary(cleaned, customEntries);
  const morphology = res.morphology ?? decomposeTagalogWord(cleaned, KNOWN_ROOT_SET);
  const primary = res.exactMatches[0] ?? null;
  const rootNorm = normalizeKey(primary?.root ?? morphology.root);
  const all = getAllDictionaryEntries(customEntries);
  const rootEntry =
    all.find((e) => normalizeKey(e.word) === rootNorm) ??
    res.rootFamily[0] ??
    null;

  const family = [
    ...(primary ? [primary] : []),
    ...res.rootFamily.filter((e) => e.id !== primary?.id),
  ].slice(0, 8);

  return { primary, rootEntry, morphology, family };
}

export function getExternalDictionaryLinks(rawQuery: string): {
  name: string;
  shortLabel: string;
  url: string;
  description: string;
}[] {
  const clean = stripDiacritics(rawQuery.trim()).toLowerCase();
  const encoded = encodeURIComponent(clean || 'kain');
  return [
    {
      name: 'Tagalog.com',
      shortLabel: 'Tagalog.com',
      url: `https://www.tagalog.com/dictionary/search.php?q=${encoded}`,
      description: 'Frequency, audio & corpus examples',
    },
    {
      name: 'KWF Diksiyonaryo ng Wikang Filipino',
      shortLabel: 'KWF Diksiyonaryo',
      url: `https://diksiyonaryo.ph/search/${encoded}`,
      description: 'Official Filipino language commission dictionary',
    },
    {
      name: 'PinoyDictionary',
      shortLabel: 'PinoyDictionary',
      url: `https://tagalog.pinoydictionary.com/search?q=${encoded}`,
      description: 'Tagalog-English & conjugated definitions',
    },
    {
      name: 'Wiktionary (Tagalog)',
      shortLabel: 'Wiktionary',
      url: `https://en.wiktionary.org/wiki/${encoded}#Tagalog`,
      description: 'Etymology, IPA & full inflection tables',
    },
    {
      name: 'Forvo Native Audio',
      shortLabel: 'Forvo Audio',
      url: `https://forvo.com/word/${encoded}/#tl`,
      description: 'Real Filipino native speaker recordings',
    },
  ];
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Fetches optional live Tagalog definitions from the CORS-friendly Wiktionary REST API.
 * Gracefully returns null offline or on timeout so the app never hangs or throws.
 */
export async function fetchWiktionaryTagalog(rawWord: string): Promise<WiktionaryEnrichment | null> {
  const clean = stripDiacritics(rawWord.trim()).toLowerCase();
  if (!clean || clean.includes(' ') || clean.length < 2) return null;

  if (wiktionaryCache.has(clean)) {
    return wiktionaryCache.get(clean) ?? null;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3800);

  try {
    const res = await fetch(
      `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(clean)}`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    window.clearTimeout(timer);

    if (!res.ok) {
      wiktionaryCache.set(clean, null);
      return null;
    }

    const data = (await res.json()) as Record<
      string,
      Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string }>;
      }>
    >;

    const tlEntries = data.tl ?? [];
    if (!tlEntries.length) {
      wiktionaryCache.set(clean, null);
      return null;
    }

    const enrichment: WiktionaryEnrichment = {
      word: clean,
      definitions: tlEntries.slice(0, 3).map((block) => ({
        partOfSpeech: block.partOfSpeech ?? 'entry',
        definitions: (block.definitions ?? [])
          .map((d) => stripHtml(d.definition ?? ''))
          .filter(Boolean)
          .slice(0, 3),
      })),
      sourceUrl: `https://en.wiktionary.org/wiki/${encodeURIComponent(clean)}#Tagalog`,
    };

    wiktionaryCache.set(clean, enrichment);
    return enrichment;
  } catch {
    window.clearTimeout(timer);
    return null;
  }
}
