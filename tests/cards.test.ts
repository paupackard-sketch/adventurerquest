// The hand of cards: every card has a picture on the sheets, and its text fits.
// @ts-expect-error the game itself has no Node types
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARTIFACTS, POTIONS, SKILLS, SPELLS } from '../src/engine/data';
import { ARTIFACT_ICONS, POTION_ICONS, SKILL_ICONS } from '../src/ui/cards';
import { SPELL_ART } from '../src/ui/spellArt';

const size = (file: string) => { const b = readFileSync(`public/assets/${file}`); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

describe('cards', () => {
  it('have a picture each, inside its sheet, and no two of a kind look the same', () => {
    const sheets = { items: size('sprites/items.png'), hero_icons: size('interfaces/hero_icons.png') };
    for (const [ids, icons] of [[SKILLS.map((k) => k.id), SKILL_ICONS], [Object.keys(ARTIFACTS), ARTIFACT_ICONS], [Object.keys(POTIONS), POTION_ICONS]] as const) {
      const all = icons as Record<string, readonly ['items' | 'hero_icons', number, number]>;
      expect(Object.keys(all).sort()).toEqual([...ids].sort());
      for (const [sheet, x, y] of Object.values(all)) expect((x + 1) * 16 <= sheets[sheet][0] && (y + 1) * 16 <= sheets[sheet][1]).toBe(true);
      expect(new Set(Object.values(all).map(String)).size).toBe(ids.length);
    }
    for (const s of SPELLS) expect(SPELL_ART[s.id], s.id).toBeTruthy();
  });
  it('the frame is the size the layout was made for', () => expect(size('cards/card-template.png')).toEqual([91, 128]));
});
