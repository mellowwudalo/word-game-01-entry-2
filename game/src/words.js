// Word data: loading the hand-written word list and rhyme families, and
// answering the two questions the game asks — "is this a real word?" and
// "which rhyme family does this word belong to?".
//
// The dictionary is the union of every word-list file plus every word in
// every rhyme family, so a family word is always a legal guess. Words are
// stored lower-case; lookups normalise their input the same way.

import { WORD_FILES, RHYME_FILE } from './config.js';

/** A rhyme family: words that share one ending sound, e.g. -IGHT. */
export class RhymeFamily {
  /** @param {string} suffix the family label, e.g. "-IGHT" */
  /** @param {string[]} words the family's words, lower-case */
  constructor(suffix, words) {
    this.suffix = suffix;
    this.words = words;
  }
}

/**
 * Load every word file and the rhyme file. Returns { dictionary, families }.
 * @param {(url: string) => Promise<string>} fetchText how to read a file
 */
export async function loadWordData(fetchText) {
  const dictionary = new Set();
  for (const file of WORD_FILES) {
    for (const word of parseWordLines(await fetchText(file))) dictionary.add(word);
  }
  const families = parseFamilies(await fetchText(RHYME_FILE));
  for (const family of families) {
    for (const word of family.words) dictionary.add(word);
  }
  return { dictionary, families };
}

/** One word per line; blank lines and `#` comments are skipped. */
export function parseWordLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim().toLowerCase())
    .filter((word) => word !== '' && !word.startsWith('#') && /^[a-z][a-z-]*$/.test(word));
}

/**
 * One family per line: `-IGHT: light night flight …`. The label is kept
 * upper-case for display; the words are stored lower-case.
 */
export function parseFamilies(text) {
  const families = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const suffix = line.slice(0, colon).trim().toUpperCase();
    const words = line
      .slice(colon + 1)
      .split(/\s+/)
      .map((w) => w.trim().toLowerCase())
      .filter((w) => /^[a-z][a-z-]*$/.test(w));
    if (suffix !== '' && words.length >= 2) families.push(new RhymeFamily(suffix, words));
  }
  return families;
}

/** Normalise a player's raw input: trim, lower-case, strip stray spaces. */
export function normalise(raw) {
  return String(raw ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

/** True when the word is in the dictionary. */
export function isWord(dictionary, word) {
  return dictionary.has(normalise(word));
}

/** The family a word belongs to, or null when it belongs to none. */
export function familyOf(families, word) {
  const w = normalise(word);
  return families.find((family) => family.words.includes(w)) ?? null;
}

/**
 * Pick target families for a round: `count` distinct families in a shuffled
 * order, driven by `random` so a screenshot seed is reproducible.
 */
export function pickTargetFamilies(families, count, random) {
  const shuffled = [...families];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

/** Pick one target word out of a family, driven by `random`. */
export function pickTargetWord(family, random) {
  return family.words[Math.floor(random() * family.words.length)];
}
