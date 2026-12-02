// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a seeded ribbon, steered by a simple autopilot (find the best word the
// ribbon hides, slice it, repeat), so every frame is what a short round really looks
// like and the same seed always gives the same frame.
import { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY, clickTile, finishRound, hintWord, newGame, startRound, submitWord } from './game.js';

/** Slice the hinted word, one tile click at a time, exactly as a player would. */
function sliceHintedWord(game) {
  const hint = hintWord(game);
  if (hint === null) return false;
  clickTile(game, hint.start);
  clickTile(game, hint.start + hint.length - 1);
  return submitWord(game);
}

/** Weave words until the round ends (or the autopilot runs out of moves). */
function autoplay(game) {
  for (let step = 0; step < 40 && game.screen === SCREEN_PLAY; step += 1) {
    if (!sliceHintedWord(game)) break;
  }
  if (game.screen === SCREEN_PLAY) finishRound(game);
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start).
 * Returns the screen to show.
 */
export function stageShot(name, seed) {
  const game = newGame(seed);
  if (name === 'play') {
    startRound(game, seed);
    // Weave two words for real, then leave a third word selected mid-slice so the
    // frame shows the ribbon, the feedback and the words already woven.
    sliceHintedWord(game);
    sliceHintedWord(game);
    const hint = hintWord(game);
    if (hint !== null) {
      clickTile(game, hint.start);
      clickTile(game, hint.start + hint.length - 1);
    }
    return { game, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    startRound(game, seed);
    autoplay(game);
    return { game, screen: SCREEN_END };
  }
  game.screen = SCREEN_HOWTO;
  return { game, screen: SCREEN_HOWTO };
}
