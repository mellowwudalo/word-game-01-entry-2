// Bootstrap: load the word data, build the game, wire input to it, and draw
// the first frame — a staged screenshot when `?shot=` is given, a fresh
// round otherwise. The page loads no network resource: every file it reads
// is under game/.

import { loadWordData } from './words.js';
import { RhymeGame } from './game.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`could not load ${url}: ${response.status}`);
  return response.text();
}

function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') ?? '1');
  return { shot, seed: Number.isInteger(seed) ? seed : 1 };
}

async function main() {
  const { dictionary, families } = await loadWordData(fetchText);
  const game = new RhymeGame(dictionary, families);
  const renderer = new Renderer();

  const actions = {
    submitGuess() {
      if (game.snapshot().over) return;
      const result = game.submit(renderer.guessValue);
      renderer.draw(result.snapshot, result);
      renderer.clearGuess();
      renderer.focusGuess();
    },
    restart() {
      game.startRound();
      renderer.hideEnd();
      renderer.hideHowto();
      renderer.draw(game.snapshot(), {
        message: 'Fresh round — find a rhyme for the new target.',
        verdict: null,
      });
      renderer.clearGuess();
      renderer.focusGuess();
    },
    showHowto() {
      renderer.showHowto();
    },
    hideHowto() {
      renderer.hideHowto();
      renderer.focusGuess();
    },
  };

  new Input(renderer, actions).bind();

  const { shot, seed } = shotFromUrl();
  if (shot === 'howto' || shot === 'play' || shot === 'end') {
    applyShot(game, renderer, shot, seed);
  } else {
    game.startRound();
    renderer.draw(game.snapshot());
    renderer.focusGuess();
  }
}

main().catch((err) => {
  const box = document.getElementById('feedback');
  if (box) {
    box.textContent = `The game could not load its word list: ${err.message}`;
    box.className = 'bad';
  }
  console.error(err);
});
