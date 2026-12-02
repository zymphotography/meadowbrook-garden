// Meadowbrook Garden — small seeded random source.
// Mulberry32: tiny, fast, and repeatable from one integer seed, so a
// screenshot staged with ?seed=11 always stages the same garden.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function chance(rng, p) {
  return rng() < p;
}

export function range(rng, low, high) {
  return low + rng() * (high - low);
}

export function intRange(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}
