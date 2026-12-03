# Rhyme Rush

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mellowwudalo/word-game-01-entry-2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mellowwudalo/word-game-01-entry-2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A fast rhyme race for the [make.fun build-a-word-game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). A target word flashes on screen — **NIGHT** — and you race to type a word that rhymes with it. Every guess gets instant, readable feedback: a real rhyming word scores, a real word that does not rhyme misses, and a word outside the dictionary bounces. Eight targets, three tries each, three strikes and the round ends early. Chain hits into a streak and the points multiply.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Type a rhyming word and press **Enter** (or click **Rhyme!**). **H** opens the how-to-play panel, **R** restarts a round, **Esc** closes the panel. Three strikes end the round early.

- **The twist is the race against the rhyme family** — each target belongs to a rhyme family (the -ight family, the -ay family, the -oon family…); a word only scores if it lands in the same family, so guessing is really a race to hear the family, not just any word.
- **Readable feedback on every guess** — a hit flashes green with its points, a real-but-wrong word flashes amber and tells you why, a non-word flashes red; the strike meter, the streak and the score are always on screen.
- **Short and complete** — eight targets, then a results screen with your total, your rhymes found, your longest streak and a restart button. One round takes about two minutes.
- **Sound** — fully synthesised blips (WebAudio, no audio files).

## Layout

- `game/index.html` — the page; `game/src/` holds one job per file (`config.js` numbers, `words.js` word-list and rhyme-family loading, `rhyme.js` rhyme judgement, `game.js` round flow, scoring and strikes, `render.js` DOM drawing, `input.js` keyboard and mouse, `shots.js` screenshot staging, `main.js` bootstrap).
- `game/data/` — the word list and rhyme families, written out by hand for this game (`words-a-m.txt`, `words-n-z.txt`, `rhymes.txt`).
- `main.ts` — the make.fun hand-in program; `vendor/makefun-game.ts` is the kit's library, unchanged.
- `screenshots/` — real renders of the game, staged deterministically with `?shot=howto|play|end`.

## Screenshots

The game stages its own screenshots: open `http://localhost:8080/?shot=howto` (how-to-play panel), `?shot=play` (mid-round, a player's word and the game's feedback on screen) or `?shot=end` (the results screen) and capture the frozen frame.

## License

MIT — see [LICENSE](LICENSE).
