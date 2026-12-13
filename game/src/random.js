export function hashSeed(str) {
  let hash = 2166136261;
  const s = String(str || 'sunbanner');
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createRandom(seedInput) {
  let seed = typeof seedInput === 'number' ? seedInput : hashSeed(seedInput);
  let counter = 0;

  function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    counter++;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function range(a, b) {
    return a + next() * (b - a);
  }

  function int(a, b) {
    return Math.floor(range(a, b + 1));
  }

  function pick(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(next() * arr.length)];
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function chance(p) {
    return next() < p;
  }

  return {
    get seed() {
      return seed;
    },
    get counter() {
      return counter;
    },
    next,
    range,
    int,
    pick,
    shuffle,
    chance
  };
}
