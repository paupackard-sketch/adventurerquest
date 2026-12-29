import { describe, expect, it } from 'vitest';
import { ALTS, DEFAULT_LOOKS, EXTRAS, HERO_BODIES, heroGrid } from '../src/ui/heroArt';
import { MONSTER_ART } from '../src/ui/monsterArt';
import type { HeroId } from '../src/engine/data';

const ids = Object.keys(HERO_BODIES) as HeroId[];

describe('hero art', () => {
  it('has 16x16 bodies and extras', () => {
    for (const id of ids) {
      expect(HERO_BODIES[id]).toHaveLength(16);
      for (const r of HERO_BODIES[id]) expect(r, `${id} row`).toHaveLength(16);
      for (const r of Object.values(EXTRAS[id].rows)) expect(r, `${id} extra`).toHaveLength(16);
    }
  });

  it('draws every hero as a man and as a woman', () => {
    expect(ids).toHaveLength(12);
    for (const id of ids) {
      const alt = ALTS[id];
      expect(['Man', 'Woman']).toContain(alt.name);
      expect(alt.body).toHaveLength(16);
      for (const r of [...alt.body, ...Object.values(alt.extra ?? {})]) expect(r, `${id} other figure`).toHaveLength(16);
      expect(heroGrid(id, { ...DEFAULT_LOOKS[id], alt: true }).join()).not.toBe(heroGrid(id, DEFAULT_LOOKS[id]).join());
    }
  });

  it('draws the weapon the hero carries, and armour', () => {
    const plain = heroGrid('bram', DEFAULT_LOOKS.bram, { weapon: 'dagger', armour: [], artifacts: [] }).flat().join('');
    const axe = heroGrid('bram', DEFAULT_LOOKS.bram, { weapon: 'battleaxe', armour: [], artifacts: [] }).flat().join('');
    const plate = heroGrid('bram', DEFAULT_LOOKS.bram, { weapon: 'dagger', armour: ['plate', 'helmet', 'shield'], artifacts: [] }).flat().join('');
    expect(axe).not.toBe(plain);
    expect(plate.split('m').length).toBeGreaterThan(plain.split('m').length + 10);
  });

  it('has 16x16 monster pictures', () => {
    for (const [k, rows] of Object.entries(MONSTER_ART)) {
      expect(rows, k).toHaveLength(16);
      for (const r of rows) expect(r, k).toHaveLength(16);
    }
  });
});
