// Rhyme Rush numbers: every tunable value of the game lives here, so a
// balance change is one edit in one file and never a hunt through logic.

/** Targets in one round. Eight keeps a round to about two minutes. */
export const TARGETS_PER_ROUND = 8;

/** Tries allowed on a single target before the game moves on. */
export const TRIES_PER_TARGET = 3;

/** Strikes in a round end it early. */
export const MAX_STRIKES = 3;

/** Points for a hit: the word's letter count… */
export const POINTS_PER_LETTER = 1;

/** …plus this many points per streak step beyond the first consecutive hit. */
export const STREAK_BONUS_PER_STEP = 2;

/** How many rhyme families the word data must hold at minimum. */
export const MIN_FAMILIES = 30;

/** How many words the dictionary must hold at minimum. */
export const MIN_WORDS = 2000;

/** Word-list files, in load order; every file is one word per line. */
export const WORD_FILES = [
  'data/words-a-f.txt',
  'data/words-g-m.txt',
  'data/words-n-s.txt',
  'data/words-t-z.txt',
];

/** Rhyme-family file: one family per line, `suffix: word word …`. */
export const RHYME_FILE = 'data/rhymes.txt';
