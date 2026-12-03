// Rendering: everything the player sees, drawn from a game snapshot. The
// renderer owns the DOM and nothing else — it never judges a guess and never
// changes the score. Screens: the play board, the how-to-play overlay and
// the end-of-round overlay.

const $ = (id) => document.getElementById(id);

const VERDICT_CLASS = {
  hit: 'hit',
  'wrong-rhyme': 'miss',
  'not-a-word': 'bad',
  'same-as-target': 'miss',
  repeat: 'miss',
};

const VERDICT_LABEL = {
  hit: '✓ rhyme',
  'wrong-rhyme': '✗ no rhyme',
  'not-a-word': '✗ not a word',
  'same-as-target': '✗ target itself',
  repeat: '✗ repeat',
};

export class Renderer {
  constructor() {
    this.el = {
      score: $('hud-score'),
      streak: $('hud-streak'),
      strikes: $('hud-strikes'),
      targetWord: $('target-word'),
      targetNum: $('target-num'),
      targetFamily: $('target-family'),
      tries: $('tries'),
      guess: $('guess'),
      feedback: $('feedback'),
      historyList: $('history-list'),
      howto: $('howto'),
      end: $('end'),
      endTitle: $('end-title'),
      endScore: $('end-score'),
      endStats: $('end-stats'),
      endFound: $('end-found'),
      status: $('status'),
    };
  }

  /** Draw the play board from a snapshot. */
  draw(snapshot, feedback = null) {
    this.el.score.textContent = String(snapshot.score);
    this.el.streak.textContent = String(snapshot.streak);
    this.el.strikes.textContent = `${snapshot.strikes} / ${snapshot.maxStrikes}`;
    this.el.targetWord.textContent = snapshot.targetWord || '—';
    this.el.targetNum.textContent = String(Math.min(snapshot.index + 1, snapshot.totalTargets));
    this.el.targetFamily.textContent = snapshot.targetFamily || '—';
    this.el.tries.innerHTML = '';
    for (let i = 0; i < snapshot.triesPerTarget; i++) {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i < snapshot.triesLeft ? '' : ' spent');
      dot.title = i < snapshot.triesLeft ? 'try left' : 'try used';
      this.el.tries.appendChild(dot);
    }
    this.el.tries.insertAdjacentText('beforeend',
      ` ${snapshot.triesLeft} ${snapshot.triesLeft === 1 ? 'try' : 'tries'} left on this target`);
    if (feedback !== null) this.showFeedback(feedback.message, feedback.verdict);
    this.el.historyList.innerHTML = '';
    for (const entry of snapshot.history) {
      const li = document.createElement('li');
      li.className = VERDICT_CLASS[entry.verdict] ?? '';
      li.textContent = `${entry.word.toUpperCase()} — ${VERDICT_LABEL[entry.verdict] ?? entry.verdict}`;
      if (entry.points > 0) {
        const pts = document.createElement('span');
        pts.className = 'pts';
        pts.textContent = ` +${entry.points}`;
        li.appendChild(pts);
      }
      this.el.historyList.appendChild(li);
    }
    if (snapshot.over) this.showEnd(snapshot);
  }

  /** Show one feedback line with the colour of its verdict. */
  showFeedback(message, verdict) {
    const box = this.el.feedback;
    box.textContent = message;
    box.className = verdict === 'hit' ? 'hit'
      : verdict === 'not-a-word' ? 'bad'
      : verdict === null ? 'idle' : 'miss';
    this.el.status.textContent = message;
  }

  /** Show the how-to-play overlay; hide the end overlay. */
  showHowto() {
    this.el.end.hidden = true;
    this.el.howto.hidden = false;
  }

  hideHowto() {
    this.el.howto.hidden = true;
  }

  get howtoOpen() {
    return !this.el.howto.hidden;
  }

  /** Show the results overlay for a finished round. */
  showEnd(snapshot) {
    this.el.howto.hidden = true;
    this.el.endTitle.textContent = snapshot.overReason === 'strikes'
      ? 'Three strikes — round over!'
      : 'Round complete!';
    this.el.endScore.textContent = String(snapshot.score);
    const found = snapshot.found.length;
    const best = snapshot.found.length > 0
      ? snapshot.found.reduce((a, b) => (a.length >= b.length ? a : b))
      : '—';
    this.el.endStats.innerHTML = ''
      + `Rhymes found: <b>${found} of ${snapshot.totalTargets}</b><br>`
      + `Longest streak: <b>${snapshot.bestStreak}</b><br>`
      + `Longest rhyme: <b>${best.toUpperCase()}</b><br>`
      + `Strikes: <b>${snapshot.strikes} of ${snapshot.maxStrikes}</b>`;
    this.el.endFound.innerHTML = '';
    for (const word of snapshot.found) {
      const chip = document.createElement('span');
      chip.textContent = word.toUpperCase();
      this.el.endFound.appendChild(chip);
    }
    this.el.end.hidden = false;
  }

  hideEnd() {
    this.el.end.hidden = true;
  }

  /** Focus the guess box for the next guess. */
  focusGuess() {
    this.el.guess.focus();
    this.el.guess.select();
  }

  get guessValue() {
    return this.el.guess.value;
  }

  clearGuess() {
    this.el.guess.value = '';
  }
}
