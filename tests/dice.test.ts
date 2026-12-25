import { describe, expect, it } from 'vitest';
import { mulberry32, rollD6 } from '../src/dice';

const rolls = (seed: number, n: number) => {
  const rng = mulberry32(seed);
  return Array.from({ length: n }, () => rollD6(rng));
};

describe('rollD6', () => {
  it('gives whole numbers from 1 to 6, and all of them', () => {
    const all = rolls(1, 1000);
    expect(all.every((r) => Number.isInteger(r) && r >= 1 && r <= 6)).toBe(true);
    expect(new Set(all).size).toBe(6);
  });

  it('repeats with the same seed and differs with another', () => {
    expect(rolls(42, 50)).toEqual(rolls(42, 50));
    expect(rolls(42, 50)).not.toEqual(rolls(43, 50));
  });
});
