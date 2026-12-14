import type { DictionaryEntry, VerbFocus } from '../../types';
import { stripDiacritics } from '../../utils/diacritics';

export type CompactEntryTuple = [
  word: string,
  stressedForm: string,
  root: string,
  affixes: string[],
  partOfSpeech: DictionaryEntry['partOfSpeech'],
  englishGlosses: string[],
  exampleTL: string,
  exampleTLStressed: string,
  exampleEN: string,
  notes: string,
  relatedFamily?: string[],
  extra?: {
    focus?: VerbFocus;
    register?: 'neutral' | 'formal' | 'colloquial';
    colloquialVariant?: string;
  }
];

export function buildEntries(prefix: string, rows: CompactEntryTuple[]): DictionaryEntry[] {
  return rows.map((row, idx) => {
    const [
      word,
      stressedForm,
      root,
      affixes,
      partOfSpeech,
      englishGlosses,
      exampleTL,
      exampleTLStressed,
      exampleEN,
      notes,
      relatedFamily = [],
      extra,
    ] = row;

    const slug = stripDiacritics(word)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return {
      id: `${prefix}-${idx + 1}-${slug}`,
      word,
      stressedForm,
      root,
      affixes,
      partOfSpeech,
      focus: extra?.focus,
      englishGlosses,
      register: extra?.register ?? 'neutral',
      colloquialVariant: extra?.colloquialVariant,
      exampleTL,
      exampleTLStressed,
      exampleEN,
      notes,
      relatedFamily,
    };
  });
}
