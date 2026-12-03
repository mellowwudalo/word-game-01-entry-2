// Round flow: one round of Rhyme Rush from start to results. The game owns
// no DOM here — it takes guesses in, hands verdicts and state snapshots out,
// and render.js draws whatever it returns. That split keeps the rules
// testable without a browser.
//
// A round: TARGETS_PER_ROUND targets, each from its own rhyme family, three
// tries per target. A wrong guess costs one strike; MAX_STRIKES strikes end
// the round early. A hit scores, grows the streak and moves to the next
// target. A target whose tries run out is missed and the round moves on.

import {
  TARGETS_PER_ROUND,
  TRIES_PER_TARGET,
  MAX_STRIKES,
} from './config.js';
import { judgeGuess, pointsFor, Verdict } from './rhyme.js';
import { pickTargetFamilies, pickTargetWord } from './words.js';

/** A small seeded generator (mulberry32) so a screenshot seed replays. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class RhymeGame {
  /**
   * @param {Set<string>} dictionary the word list
   * @param {import('./words.js').RhymeFamily[]} families the rhyme families
   */
  constructor(dictionary, families) {
    this.dictionary = dictionary;
    this.families = families;
    this.reset();
  }

  reset() {
    this.targets = []; // { word, family } in round order
    this.index = 0; // which target is current
    this.triesLeft = TRIES_PER_TARGET;
    this.strikes = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.found = []; // rhymes scored this round, in order
    this.history = []; // every guess: { word, verdict, points }
    this.over = false;
    this.overReason = null; // 'done' | 'strikes'
    this.round = 0;
  }

  /** Deal a fresh round: `seed` picks the families and targets. */
  startRound(seed = (Math.random() * 0xffffffff) >>> 0) {
    this.reset();
    this.round += 1;
    const random = seededRandom(seed);
    const families = pickTargetFamilies(this.families, TARGETS_PER_ROUND, random);
    this.targets = families.map((family) => ({
      word: pickTargetWord(family, random),
      family,
    }));
    this.seed = seed;
    return this.snapshot();
  }

  currentTarget() {
    return this.targets[this.index] ?? null;
  }

  /**
   * Submit one guess. Returns { verdict, word, points, message, snapshot }.
   * A guess after the round is over is refused without changing state.
   */
  submit(rawGuess) {
    if (this.over) {
      return { verdict: null, word: '', points: 0, message: 'The round is over — start a new one.', snapshot: this.snapshot() };
    }
    const target = this.currentTarget();
    const foundHere = this.found.filter((w) => target.family.words.includes(w));
    const result = judgeGuess(this.dictionary, this.families, target.word, rawGuess, foundHere);
    const word = result.word;
    let points = 0;
    let message = '';

    if (result.verdict === Verdict.HIT) {
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      points = pointsFor(word, this.streak);
      this.score += points;
      this.found.push(word);
      this.history.push({ word, verdict: 'hit', points });
      message = `✓ ${word.toUpperCase()} rhymes with ${target.word.toUpperCase()}! +${points} points${this.streak > 1 ? ` — ${this.streak} in a row!` : ''}`;
      this.advance();
    } else {
      this.strikes += 1;
      this.triesLeft -= 1;
      this.streak = 0;
      this.history.push({ word, verdict: result.verdict, points: 0 });
      if (result.verdict === Verdict.NOT_A_WORD) {
        message = word === ''
          ? 'Type a word first — an empty guess scores nothing.'
          : `✗ ${word.toUpperCase()} is not in the dictionary. Strike ${this.strikes} of ${MAX_STRIKES}.`;
      } else if (result.verdict === Verdict.SAME_AS_TARGET) {
        message = `✗ ${word.toUpperCase()} is the target itself — find a different rhyme. Strike ${this.strikes} of ${MAX_STRIKES}.`;
      } else if (result.verdict === Verdict.REPEAT) {
        message = `✗ ${word.toUpperCase()} already scored for this target — try another rhyme. Strike ${this.strikes} of ${MAX_STRIKES}.`;
      } else {
        message = `✗ ${word.toUpperCase()} is a real word, but it does not rhyme with ${target.word.toUpperCase()}. Strike ${this.strikes} of ${MAX_STRIKES}.`;
      }
      if (this.strikes >= MAX_STRIKES) {
        this.finish('strikes');
      } else if (this.triesLeft <= 0) {
        message += ` No tries left on ${target.word.toUpperCase()} — moving on.`;
        this.advance();
      }
    }
    return { verdict: result.verdict, word, points, message, snapshot: this.snapshot() };
  }

  /** Move to the next target, or finish the round when there is none. */
  advance() {
    this.index += 1;
    this.triesLeft = TRIES_PER_TARGET;
    if (this.index >= this.targets.length) this.finish('done');
  }

  finish(reason) {
    this.over = true;
    this.overReason = reason;
  }

  /** A plain snapshot for the renderer: no methods, no sets. */
  snapshot() {
    const target = this.currentTarget();
    return {
      round: this.round,
      over: this.over,
      overReason: this.overReason,
      score: this.score,
      streak: this.streak,
      bestStreak: this.bestStreak,
      strikes: this.strikes,
      maxStrikes: MAX_STRIKES,
      index: this.index,
      totalTargets: this.targets.length,
      triesLeft: this.triesLeft,
      triesPerTarget: TRIES_PER_TARGET,
      targetWord: target?.word.toUpperCase() ?? '',
      targetFamily: target?.family.suffix ?? '',
      found: [...this.found],
      history: this.history.map((h) => ({ ...h })),
    };
  }
}
