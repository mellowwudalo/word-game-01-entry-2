// Screenshot staging: deterministic frozen frames for the three screenshots
// the dossier carries. `?shot=howto|play|end&seed=N` replays the same round
// every time, so a re-taken screenshot matches the last one.
//
// - howto: a fresh round with the how-to-play panel open.
// - play: mid-round on the third target — one rhyme already scored, one
//   real word that missed, one non-word, and the next rhyme typed in the
//   box waiting to be sent.
// - end: a whole round played out with real rhymes, on the results screen.

/** A word from another family, guaranteed in the dictionary and in no family. */
const MISS_WORD = 'zebra';

/** A made-up string, guaranteed outside the dictionary. */
const NOT_A_WORD = 'zzxq';

/** First rhyme in a family that is not the target itself. */
function anotherRhyme(family, targetWord) {
  return family.words.find((word) => word !== targetWord) ?? family.words[0];
}

/**
 * Stage one frozen frame.
 * @param {import('./game.js').RhymeGame} game
 * @param {import('./render.js').Renderer} renderer
 * @param {string} shot 'howto' | 'play' | 'end'
 * @param {number} seed the round seed
 */
export function applyShot(game, renderer, shot, seed) {
  game.startRound(seed);
  if (shot === 'howto') {
    renderer.draw(game.snapshot());
    renderer.showHowto();
    return;
  }
  if (shot === 'play') {
    // Target 1: one clean rhyme.
    let target = game.currentTarget();
    game.submit(anotherRhyme(target.family, target.word));
    // Target 2: a real word that does not rhyme, then a rhyme.
    target = game.currentTarget();
    game.submit(MISS_WORD);
    game.submit(anotherRhyme(target.family, target.word));
    // Target 3: a non-word, so the fresh feedback names the miss; the
    // guess box holds a real rhyme for this target, ready to send.
    // History now holds four rows: hit, no-rhyme, hit, not-a-word.
    target = game.currentTarget();
    const miss = game.submit(NOT_A_WORD);
    renderer.draw(game.snapshot(), miss);
    const guessBox = document.getElementById('guess');
    guessBox.value = anotherRhyme(target.family, target.word).toUpperCase();
    return;
  }
  if (shot === 'end') {
    let guard = 0;
    while (!game.snapshot().over && guard < 40) {
      const target = game.currentTarget();
      game.submit(anotherRhyme(target.family, target.word));
      guard += 1;
    }
    renderer.draw(game.snapshot());
    return;
  }
  renderer.draw(game.snapshot());
}
