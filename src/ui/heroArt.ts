// The heroes, drawn for AdventurerQuest in Pixel Dungeon's style (16x16, dark outline).
// Each hero is built from layers: body (with the player's colours and extra), armour, shield and the weapon
// they actually carry, then an outline around it all.
import type { ArmourId, ArtifactId, HeroId, Look, WeaponId } from '../engine/data';

import { ALTS, BODIES, EXTRAS, FRAME } from './heroFigures';

export { ALTS, EXTRAS };

/** Weapons drawn upright; X is the grip, placed in the hero's hand. */
const WEAPON_ART: Record<WeaponId | 'sunblade' | 'sparkstaff', string[]> = {
  dagger: ['m', 'm', 'G', 'X'],
  shortsword: ['.m.', '.m.', '.m.', '.M.', 'gGg', '.X.'],
  broadsword: ['.m.', '.mM', '.mM', '.mM', '.mM', '.mM', 'gGg', '.X.'],
  longsword: ['.m.', '.mM', '.mM', '.mM', '.mM', '.mM', '.mM', '.mM', 'gGg', '.X.'],
  battleaxe: ['.m.', 'mMw', 'mMw', '.mw', '..w', '..w', '..w', '..X', '..w'],
  staff: ['g', 'w', 'w', 'w', 'w', 'w', 'w', 'X', 'w', 'w', 'w'],
  crossbow: ['MmmmM', '.MwM.', '..w..', '..w..', '..X..'],
  sunblade: ['.y.', '.ym', '.ym', '.ym', '.ym', '.ym', 'GgG', '.X.'],
  sparkstaff: ['y', 'g', 'w', 'w', 'w', 'w', 'w', 'X', 'w', 'w', 'w'],
  rapier: ['.m.', '.m.', '.m.', '.m.', '.m.', '.M.', 'gGg', '.X.'],
  wand: ['y', 'W', 'W', 'X'],
  fists: [],
  handaxe: ['mM.', 'mMw', '.Mw', '..w', '..w', '..X'],
};

const SHIELD_ART = ['.MM.', 'MccM', 'McgM', 'MccM', '.MM.'];

export const SKINS = ['#f5d2b4', '#e8b48c', '#c98a5a', '#9a6238', '#6a4024', '#8db45a']; // the last: an orc's green
export const HAIRS = ['#f2d36a', '#d0622a', '#7a4420', '#2e1e14', '#ececec', '#e070b8', '#5a8ae8', '#58b85a'];
export const CLOTHES = ['#b83a3a', '#3c64b4', '#3c9448', '#8a48b0', '#d88a24', '#7a7a80', '#2a8a8a', '#e8d8b0'];

export const DEFAULT_LOOKS: Record<HeroId, Look> = {
  bram: { skin: 1, hair: 1, cloth: 2, extra: false },
  tilda: { skin: 0, hair: 2, cloth: 1, extra: true },
  wren: { skin: 0, hair: 0, cloth: 2, extra: false },
  ossian: { skin: 1, hair: 4, cloth: 1, extra: true },
  knight: { skin: 3, hair: 3, cloth: 0, extra: true },
  rogue: { skin: 0, hair: 0, cloth: 7, extra: false },
  monk: { skin: 1, hair: 3, cloth: 6, extra: false },
  warlock: { skin: 0, hair: 0, cloth: 4, extra: false },
  bard: { skin: 5, hair: 3, cloth: 3, extra: true },
  druid: { skin: 1, hair: 3, cloth: 2, extra: true },
  berserker: { skin: 1, hair: 3, cloth: 0, extra: false },
  explorer: { skin: 1, hair: 1, cloth: 4, extra: true },
};

export interface Gear { weapon: WeaponId; armour: ArmourId[]; artifacts: ArtifactId[] }

type RGB = [number, number, number];
function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const dark = (c: RGB): RGB => [Math.round(c[0] * 0.65), Math.round(c[1] * 0.65), Math.round(c[2] * 0.68)];
const light = (c: RGB): RGB => c.map((v) => Math.round(v + (255 - v) * 0.4)) as RGB;

const FIXED: Record<string, RGB> = {
  o: [26, 18, 8], e: [26, 18, 8], m: [220, 220, 230], M: [130, 130, 150], w: [130, 80, 40], W: [80, 48, 22],
  b: [60, 40, 22], f: [210, 195, 165], F: [150, 135, 105], g: [230, 180, 50], G: [170, 120, 30], y: [200, 245, 255],
  v: [86, 160, 62], V: [46, 104, 40],
};

/** The hero's layers as a 16x16 grid of legend letters (exported for tests). */
export function heroGrid(id: HeroId, look: Look, gear?: Gear): string[][] {
  const extra = EXTRAS[id];
  const f = FRAME[id];
  const has = (a: ArmourId) => Boolean(gear?.armour.includes(a));
  const alt = look.alt ? ALTS[id] : undefined;
  const base = alt ? alt.body : BODIES[id];
  const extraRows = alt ? alt.extra : extra.rows; // the extra drawn the other way round from the figure
  let showExtra = extraRows ? look.extra : extra.on;
  // a real helmet replaces the cosmetic headgear
  if (has('helmet') && (id === 'tilda' || id === 'wren')) showExtra = id === 'tilda';
  const useRows = Boolean(extraRows) && showExtra !== extra.on;
  const g = base.map((r, i) => [...((useRows && extraRows![i]) || r)]);

  if (has('helmet') && id !== 'tilda') {
    for (let y = f.head[0]; y <= f.head[1]; y++) for (let x = 0; x < 16; x++) {
      const c = g[y][x];
      if (c === 'h' || c === 'g' || c === 'c') g[y][x] = x % 3 === 0 ? 'M' : 'm';
      else if (c === 'H' || c === 'C') g[y][x] = 'M';
    }
  }
  const body = has('plate') ? 'plate' : has('chainmail') ? 'chain' : null;
  if (body) {
    for (let y = f.torso[0]; y <= f.torso[1]; y++) for (let x = 0; x < 12; x++) {
      const c = g[y][x];
      if (!'cClsfF'.includes(c)) continue;
      if (c === 's' && (x <= 1 || x >= 11)) continue; // keep the arms
      g[y][x] = body === 'plate' ? (c === 'C' || c === 'F' ? 'M' : 'm') : (x + y) % 2 ? 'M' : 'm';
    }
  }
  const put = (art: string[], ox: number, oy: number) => art.forEach((row, j) => [...row].forEach((c, i) => {
    const x = ox + i, y = oy + j;
    if (c === '.' || x < 0 || y < 0 || x > 15 || y > 15) return;
    g[y][x] = c === 'X' ? 'W' : c;
  }));
  if (has('shield') && gear && !['battleaxe', 'staff'].includes(gear.weapon)) put(SHIELD_ART, f.shield[0], f.shield[1]);
  if (gear) {
    const wizard = id === 'ossian';
    const key = gear.artifacts.includes('sunblade') && !wizard ? 'sunblade'
      : gear.artifacts.includes('sparkstaff') && (wizard || gear.weapon === 'dagger') ? 'sparkstaff' : gear.weapon;
    const art = WEAPON_ART[key];
    const gy = art.findIndex((r) => r.includes('X'));
    if (gy >= 0) put(art, f.hand[0] - art[gy].indexOf('X'), f.hand[1] - gy);
  }
  // outline: any empty square touching a coloured one
  const out = g.map((r) => [...r]);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (g[y][x] !== '.') continue;
    const touch = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const c = g[y + dy]?.[x + dx];
      return c !== undefined && c !== '.' && c !== 'o';
    });
    if (touch) out[y][x] = 'o';
  }
  return out;
}

const cache = new Map<string, HTMLCanvasElement>();

/** The hero drawn with their look and gear, as a 16x16 canvas (cached). */
export function heroSprite(id: HeroId, look: Look = DEFAULT_LOOKS[id], gear?: Gear): HTMLCanvasElement {
  const key = `${id}:${look.skin}:${look.hair}:${look.cloth}:${look.extra}:${look.alt ? 1 : 0}:${gear ? `${gear.weapon}:${[...gear.armour].sort()}:${[...gear.artifacts].sort()}` : ''}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const skin = rgb(SKINS[look.skin] ?? SKINS[0]);
  const hair = rgb(HAIRS[look.hair] ?? HAIRS[0]);
  const cloth = rgb(CLOTHES[look.cloth] ?? CLOTHES[0]);
  const pal: Record<string, RGB> = { ...FIXED, s: skin, z: dark(skin), h: hair, H: dark(hair), c: cloth, C: dark(cloth), l: light(cloth) };
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(16, 16);
  heroGrid(id, look, gear).forEach((row, y) => row.forEach((ch, x) => {
    const c = pal[ch];
    if (c) img.data.set([c[0], c[1], c[2], 255], (y * 16 + x) * 4);
  }));
  ctx.putImageData(img, 0, 0);
  cache.set(key, canvas);
  return canvas;
}

export const HERO_BODIES = BODIES;
