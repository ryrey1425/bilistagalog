import type { DiacriticMode } from '../types';

const DIACRITIC_MAP: Record<string, string> = {
  á: 'a',
  à: 'a',
  â: 'a',
  é: 'e',
  è: 'e',
  ê: 'e',
  í: 'i',
  ì: 'i',
  î: 'i',
  ó: 'o',
  ò: 'o',
  ô: 'o',
  ú: 'u',
  ù: 'u',
  û: 'u',
  ñ: 'n',
  Á: 'A',
  À: 'A',
  Â: 'A',
  É: 'E',
  È: 'E',
  Ê: 'E',
  Í: 'I',
  Ì: 'I',
  Î: 'I',
  Ó: 'O',
  Ò: 'O',
  Ô: 'O',
  Ú: 'U',
  Ù: 'U',
  Û: 'U',
  Ñ: 'N',
};

export function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[áàâéèêíìîóòôúùûñÁÀÂÉÈÊÍÌÎÓÒÔÚÙÛÑ]/g, (ch) => DIACRITIC_MAP[ch] ?? ch);
}

export function hasDiacritics(input: string): boolean {
  return stripDiacritics(input) !== input;
}

export function normalizeTagalog(input: string): string {
  return stripDiacritics(input)
    .toLowerCase()
    .replace(/[“”"]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function displayTagalog(
  plain: string,
  stressed: string | undefined,
  mode: DiacriticMode
): string {
  if (mode === 'learner' && stressed && stressed.trim().length > 0) {
    return stressed;
  }
  return plain;
}

export function cleanLookupToken(raw: string): string {
  return raw
    .replace(/^[^a-zA-ZáàâéèêíìîóòôúùûñÁÀÂÉÈÊÍÌÎÓÒÔÚÙÛÑ'-]+/, '')
    .replace(/[^a-zA-ZáàâéèêíìîóòôúùûñÁÀÂÉÈÊÍÌÎÓÒÔÚÙÛÑ'-]+$/, '');
}
