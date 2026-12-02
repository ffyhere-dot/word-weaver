// A tiny seeded random source, so a screenshot seed always deals the same ribbon.
export function makeRng(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer from 0 to `max - 1`. */
export function randInt(rng, max) {
  return Math.floor(rng() * max);
}

/** One random item from `items`. */
export function pick(rng, items) {
  return items[randInt(rng, items.length)];
}
