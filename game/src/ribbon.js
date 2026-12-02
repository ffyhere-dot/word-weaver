// The letter ribbon: one row of tiles the player slices words out of.
// A ribbon always holds at least one word from the list, so a round can never stall.
import { WORDS, wordsOfLength } from './words.js';
import { pick, randInt } from './random.js';

export const RIBBON_LENGTH = 20;
export const MIN_WORD = 3;
export const MAX_WORD = 7;
const GOLDEN_CHANCE = 0.15;
// Letters weighted roughly by how often they appear in English words.
const LETTER_BAG = 'aaaaaaaaabbccddddeeeeeeeeeeeefffggghhiiiiiiiiijkllllmmnnnnnnnooooooooppqrrrrrrsssssssssttttttttuuuuvvwwxyyz';

/** One tile: a letter, and whether it is golden (worth bonus points). */
export function makeTile(letter, golden) {
  return { letter, golden: !!golden };
}

function randomLetter(rng) {
  return LETTER_BAG[randInt(rng, LETTER_BAG.length)];
}

function randomTile(rng) {
  return makeTile(randomLetter(rng), rng() < GOLDEN_CHANCE);
}

/**
 * Deal a fresh ribbon: fill it with random letters, then plant two real words
 * inside it so the player always has something to find.
 */
export function buildRibbon(rng) {
  const tiles = [];
  for (let index = 0; index < RIBBON_LENGTH; index += 1) tiles.push(randomTile(rng));
  plantWord(rng, tiles);
  plantWord(rng, tiles);
  return tiles;
}

/** Overwrite a random run of tiles with one real word from the list. */
function plantWord(rng, tiles) {
  const length = 3 + randInt(rng, 3);
  const word = pick(rng, wordsOfLength(length));
  const start = randInt(rng, tiles.length - length + 1);
  for (let index = 0; index < length; index += 1) {
    tiles[start + index] = makeTile(word[index], tiles[start + index].golden);
  }
}

/** The ribbon's letters as one string. */
export function ribbonText(tiles) {
  return tiles.map((tile) => tile.letter).join('');
}

/**
 * The best word hidden in the ribbon right now: the longest word starting at the
 * earliest position (ties go to the one with more golden letters). Null when none.
 */
export function findWord(tiles) {
  const text = ribbonText(tiles);
  let best = null;
  for (let start = 0; start <= text.length - MIN_WORD; start += 1) {
    const maxLength = Math.min(MAX_WORD, text.length - start);
    for (let length = maxLength; length >= MIN_WORD; length -= 1) {
      const word = text.slice(start, start + length);
      if (!WORDS.has(word)) continue;
      const golden = countGolden(tiles, start, length);
      const score = length * 10 + golden * 10;
      if (best === null || score > best.score) {
        best = { word, start, length, golden, score };
      }
      break;
    }
  }
  return best;
}

/** How many golden tiles sit inside tiles[start .. start + length). */
export function countGolden(tiles, start, length) {
  let count = 0;
  for (let index = start; index < start + length; index += 1) {
    if (tiles[index].golden) count += 1;
  }
  return count;
}

/**
 * Cut tiles[start .. start + length) out of the ribbon, close the gap, and deal
 * fresh tiles in from the right. When the refill leaves no word at all, plant one.
 */
export function sliceRibbon(rng, tiles, start, length) {
  const cut = tiles.slice(start, start + length);
  const kept = tiles.slice(0, start).concat(tiles.slice(start + length));
  while (kept.length < RIBBON_LENGTH) kept.push(randomTile(rng));
  if (findWord(kept) === null) plantWord(rng, kept);
  return { tiles: kept, cut };
}
