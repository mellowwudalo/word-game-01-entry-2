// Rhyme judgement: does a guess rhyme with the target, and what is it
// worth? A guess rhymes exactly when it shares the target's rhyme family —
// the family is the sound, so membership is the whole test. Everything else
// (a real word in no family, the target itself, a repeat) is named here so
// the feedback can say why a guess failed, not just that it did.

import { POINTS_PER_LETTER, STREAK_BONUS_PER_STEP } from './config.js';
import { familyOf, normalise } from './words.js';

/** The verdicts a guess can get. */
export const Verdict = {
  HIT: 'hit', // a real word in the target's family
  WRONG_RHYME: 'wrong-rhyme', // a real word, but in no matching family
  NOT_A_WORD: 'not-a-word', // outside the dictionary
  SAME_AS_TARGET: 'same-as-target', // the target word itself
  REPEAT: 'repeat', // already found for this target
};

/**
 * Judge one guess against the target word.
 * @param {Set<string>} dictionary the word list
 * @param {import('./words.js').RhymeFamily[]} families the rhyme families
 * @param {string} targetWord the current target, lower-case
 * @param {string} guess the player's raw input
 * @param {string[]} alreadyFound rhymes already scored for this target
 */
export function judgeGuess(dictionary, families, targetWord, guess, alreadyFound) {
  const word = normalise(guess);
  if (word === '') return { verdict: Verdict.NOT_A_WORD, word };
  if (!dictionary.has(word)) return { verdict: Verdict.NOT_A_WORD, word };
  if (word === normalise(targetWord)) return { verdict: Verdict.SAME_AS_TARGET, word };
  if (alreadyFound.includes(word)) return { verdict: Verdict.REPEAT, word };
  const targetFamily = familyOf(families, targetWord);
  const guessFamily = familyOf(families, word);
  if (targetFamily !== null && guessFamily === targetFamily) {
    return { verdict: Verdict.HIT, word, family: targetFamily };
  }
  return { verdict: Verdict.WRONG_RHYME, word };
}

/**
 * Points for a hit: one per letter, plus a streak bonus that grows with
 * each consecutive hit. `streak` counts the hit being scored.
 */
export function pointsFor(word, streak) {
  const base = normalise(word).length * POINTS_PER_LETTER;
  const bonus = streak > 1 ? (streak - 1) * STREAK_BONUS_PER_STEP : 0;
  return base + bonus;
}
