// Word Weaver's front door: build the game, paint the first screen, and wire the
// controls. With ?shot=start|play|end in the address, stage that screenshot scene
// instead (the same seeded round a player would meet) and raise __shotReady.
import { SCREEN_HOWTO, newGame } from './game.js';
import { wireInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '7') || 7;

let game;
if (shot !== null) {
  const staged = stageShot(shot, seed);
  game = staged.game;
  render(game);
  wireInput(game, () => {});
  window.__shotReady = true;
} else {
  game = newGame((Math.random() * 0xffffffff) >>> 0);
  game.screen = SCREEN_HOWTO;
  render(game);
  wireInput(game, () => {});
}
