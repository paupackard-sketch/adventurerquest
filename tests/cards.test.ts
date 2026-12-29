// The hand of cards: every card has its own painting on the sheet.
// @ts-expect-error the game itself has no Node types
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARTIFACTS, POTIONS, SKILLS, SPELLS } from '../src/engine/data';
import { PICTURES, SHEET } from '../src/ui/cards';

describe('cards', () => {
  it('have a painting each, and none is left over', () => {
    const ids = [...SPELLS.map((s) => s.id), ...SKILLS.map((k) => k.id), ...Object.keys(ARTIFACTS), ...Object.keys(POTIONS)];
    expect(new Set(ids).size).toBe(ids.length); // a painting is found by the card's id alone
    expect([...PICTURES].sort()).toEqual(ids.sort());
  });
  it('the sheet of paintings is the size the cards expect', () => {
    const b = readFileSync('public/assets/cards/pictures.webp');
    expect(b.toString('latin1', 12, 16)).toBe('VP8 ');
    expect([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]).toEqual([SHEET.columns * SHEET.w, Math.ceil(PICTURES.length / SHEET.columns) * SHEET.h]);
  });
  it('the frame is the size the layout was made for', () => {
    const b = readFileSync('public/assets/cards/card-template.png');
    expect([b.readUInt32BE(16), b.readUInt32BE(20)]).toEqual([91, 128]);
  });
});
