import type { DictionaryEntry } from '../../types';
import { stripDiacritics } from '../../utils/diacritics';
import { MARKERS_AND_FUNCTION_ENTRIES } from './markersAndFunction';
import { CORE_VERB_ENTRIES } from './coreVerbs';
import { NOUNS_EVERYDAY_ENTRIES } from './nounsEveryday';
import { DESCRIPTORS_TIME_ENTRIES } from './descriptorsTime';
import { PHRASES_AND_SLANG_ENTRIES } from './phrasesAndSlang';
import { EXTRA_HIGH_FREQ_ENTRIES } from './extraHighFreq';

export const BUILTIN_DICTIONARY: DictionaryEntry[] = [
  ...MARKERS_AND_FUNCTION_ENTRIES,
  ...CORE_VERB_ENTRIES,
  ...NOUNS_EVERYDAY_ENTRIES,
  ...DESCRIPTORS_TIME_ENTRIES,
  ...PHRASES_AND_SLANG_ENTRIES,
  ...EXTRA_HIGH_FREQ_ENTRIES,
];

export const KNOWN_ROOT_SET: Set<string> = new Set(
  BUILTIN_DICTIONARY.flatMap((e) => [
    stripDiacritics(e.root).toLowerCase(),
    stripDiacritics(e.word).toLowerCase().replace(/\s*\([^)]*\)$/, ''),
  ]).filter((w) => w.length >= 2 && !w.includes(' '))
);
