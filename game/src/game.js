// Word Weaver's state: one round is eight woven words. Every move answers at once:
// a sliced word scores, a wrong slice says why, and the round ends on a results screen.
import { makeRng } from './random.js';
import { WORDS } from './words.js';
import { buildRibbon, countGolden, findWord, ribbonText, sliceRibbon, MIN_WORD } from './ribbon.js';

export const WORDS_PER_ROUND = 8;
export const SHUFFLES_PER_ROUND = 3;
export const WEAVE_BONUS = 25;

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh, empty round: the how-to screen shows first, the ribbon waits behind it. */
export function newGame(seed) {
  const game = {
    seed,
    rng: makeRng(seed),
    screen: SCREEN_HOWTO,
    tiles: [],
    selection: null,
    woven: [],
    score: 0,
    shufflesLeft: SHUFFLES_PER_ROUND,
    message: { text: 'Slice a word out of the ribbon to begin!', kind: 'info' },
    bestWord: null,
    weaveBonuses: 0,
  };
  game.tiles = buildRibbon(game.rng);
  return game;
}

/** Start (or restart) a round with a fresh ribbon and a clean score. */
export function startRound(game, seed) {
  game.seed = seed;
  game.rng = makeRng(seed);
  game.screen = SCREEN_PLAY;
  game.tiles = buildRibbon(game.rng);
  game.selection = null;
  game.woven = [];
  game.score = 0;
  game.shufflesLeft = SHUFFLES_PER_ROUND;
  game.bestWord = null;
  game.weaveBonuses = 0;
  game.message = { text: 'Slice a word out of the ribbon — click a tile, then another to stretch!', kind: 'info' };
}

/** The word the current selection spells, or '' when nothing is selected. */
export function selectedWord(game) {
  if (game.selection === null) return '';
  const { start, end } = game.selection;
  return ribbonText(game.tiles).slice(start, end + 1);
}

/**
 * Click a tile: the first click anchors the slice, the second stretches it to a
 * run, and clicking inside the run clears it again.
 */
export function clickTile(game, index) {
  if (game.screen !== SCREEN_PLAY) return;
  if (game.selection === null) {
    game.selection = { start: index, end: index };
    return;
  }
  const { start, end } = game.selection;
  if (index >= start && index <= end) {
    game.selection = null;
    return;
  }
  game.selection = { start: Math.min(start, index), end: Math.max(end, index) };
}

/** Drop the current selection without slicing. */
export function clearSelection(game) {
  game.selection = null;
}

/**
 * Slice the selected run: a real word scores and the ribbon closes up and refills;
 * anything else says plainly why it does not count. Returns true on a woven word.
 */
export function submitWord(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  const word = selectedWord(game);
  if (word.length < MIN_WORD) {
    game.message = { text: 'Too short — a word needs at least 3 letters. Stretch your slice!', kind: 'error' };
    return false;
  }
  if (!WORDS.has(word)) {
    game.message = { text: `“${word.toUpperCase()}” is not in the word list — try another slice!`, kind: 'error' };
    return false;
  }
  const { start, end } = game.selection;
  const golden = countGolden(game.tiles, start, end - start + 1);
  let points = word.length * 10 + golden * 10;
  let bonus = 0;
  const last = game.woven.length > 0 ? game.woven[game.woven.length - 1].word : null;
  if (last !== null && word[0] === last[last.length - 1]) {
    bonus = WEAVE_BONUS;
    points += bonus;
    game.weaveBonuses += 1;
  }
  const result = sliceRibbon(game.rng, game.tiles, start, end - start + 1);
  game.tiles = result.tiles;
  game.selection = null;
  game.woven.push({ word, points, bonus, golden });
  game.score += points;
  if (game.bestWord === null || points > game.bestWord.points) game.bestWord = { word, points };
  const goldenNote = golden > 0 ? ` (includes ${golden} golden letter${golden > 1 ? 's' : ''})` : '';
  const bonusNote = bonus > 0 ? ` — WEAVE BONUS +${bonus}! It starts with “${last[last.length - 1].toUpperCase()}”, the last letter of “${last.toUpperCase()}”.` : '';
  game.message = { text: `“${word.toUpperCase()}” woven! +${points} points${goldenNote}${bonusNote}`, kind: 'success' };
  if (game.woven.length >= WORDS_PER_ROUND) {
    game.screen = SCREEN_END;
  }
  return true;
}

/** Deal a fresh ribbon, keeping the score. Only a few shuffles per round. */
export function shuffleRibbon(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  if (game.shufflesLeft <= 0) {
    game.message = { text: 'No shuffles left this round — work with the letters you have!', kind: 'error' };
    return false;
  }
  game.shufflesLeft -= 1;
  game.selection = null;
  game.tiles = buildRibbon(game.rng);
  game.message = { text: 'Fresh ribbon dealt — new words are hiding in it!', kind: 'info' };
  return true;
}

/** End the round early, once at least one word has been woven. */
export function finishRound(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  if (game.woven.length === 0) {
    game.message = { text: 'Weave at least one word before finishing the round!', kind: 'error' };
    return false;
  }
  game.screen = SCREEN_END;
  return true;
}

/** The best word the ribbon hides right now, for the autopilot and hints. */
export function hintWord(game) {
  return findWord(game.tiles);
}
