/** A source of random numbers in [0, 1), like Math.random. */
export type Rng = () => number;

/** mulberry32: a tiny seeded generator, so games and tests can be replayed. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One six-sided die: 1 to 6. */
export function rollD6(rng: Rng): number {
  return Math.floor(rng() * 6) + 1;
}
