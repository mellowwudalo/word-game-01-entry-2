// Input: keyboard and mouse, wired to the game's actions. Enter submits a
// guess, H opens how-to-play, R restarts the round, Esc closes a panel.
// Nothing here judges a guess — it only hands the text to the game.

export class Input {
  /**
   * @param {import('./render.js').Renderer} renderer
   * @param {{ submitGuess: () => void, restart: () => void, showHowto: () => void, hideHowto: () => void }} actions
   */
  constructor(renderer, actions) {
    this.renderer = renderer;
    this.actions = actions;
  }

  bind() {
    const guess = document.getElementById('guess');
    const submitBtn = document.getElementById('submit-btn');
    const howtoBtn = document.getElementById('howto-btn');
    const restartBtn = document.getElementById('restart-btn');
    const howtoClose = document.getElementById('howto-close');
    const endAgain = document.getElementById('end-again');
    const endHowto = document.getElementById('end-howto');

    submitBtn.addEventListener('click', () => this.actions.submitGuess());
    howtoBtn.addEventListener('click', () => this.actions.showHowto());
    restartBtn.addEventListener('click', () => this.actions.restart());
    howtoClose.addEventListener('click', () => this.actions.hideHowto());
    endAgain.addEventListener('click', () => this.actions.restart());
    endHowto.addEventListener('click', () => this.actions.showHowto());

    guess.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.actions.submitGuess();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.target === guess && event.key !== 'Escape') return;
      const key = event.key.toLowerCase();
      if (key === 'h') {
        event.preventDefault();
        this.actions.showHowto();
      } else if (key === 'r') {
        event.preventDefault();
        this.actions.restart();
      } else if (key === 'escape') {
        this.actions.hideHowto();
      }
    });
  }
}
