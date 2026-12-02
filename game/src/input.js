// Word Weaver's controls: mouse clicks on tiles and buttons, plus keyboard shortcuts.
// Every handler changes the game and re-renders, so the page always shows the latest state.
import { SCREEN_HOWTO, SCREEN_PLAY, clearSelection, clickTile, finishRound, shuffleRibbon, startRound, submitWord } from './game.js';
import { render } from './render.js';

/**
 * Wire the controls once. `onChange` runs after every move so the host can react
 * (the plain game just re-renders; the screenshot scenes use it to know when to stop).
 */
export function wireInput(game, onChange) {
  const app = document.getElementById('app');

  function after() {
    render(game);
    if (typeof onChange === 'function') onChange(game);
  }

  app.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile !== null) {
      clickTile(game, Number(tile.dataset.tile));
      after();
      return;
    }
    const button = event.target.closest('[data-action]');
    if (button === null || button.disabled) return;
    const action = button.dataset.action;
    if (action === 'start') {
      startRound(game, (Math.random() * 0xffffffff) >>> 0);
    } else if (action === 'again') {
      startRound(game, (Math.random() * 0xffffffff) >>> 0);
    } else if (action === 'howto') {
      game.screen = SCREEN_HOWTO;
    } else if (action === 'slice') {
      submitWord(game);
    } else if (action === 'clear') {
      clearSelection(game);
    } else if (action === 'shuffle') {
      shuffleRibbon(game);
    } else if (action === 'finish') {
      finishRound(game);
    }
    after();
  });

  document.addEventListener('keydown', (event) => {
    if (game.screen === SCREEN_HOWTO && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startRound(game, (Math.random() * 0xffffffff) >>> 0);
      after();
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      submitWord(game);
      after();
    } else if (event.key === 'Escape') {
      clearSelection(game);
      after();
    } else if (event.key === 's' || event.key === 'S') {
      shuffleRibbon(game);
      after();
    } else if (event.key === 'f' || event.key === 'F') {
      finishRound(game);
      after();
    }
  });
}
