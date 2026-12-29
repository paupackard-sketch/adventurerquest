// The heroes, drawn for AdventurerQuest in Pixel Dungeon's style (16x16, dark outline).
// Each hero is built from layers: body (with the player's colours and extra), armour, shield and the weapon
// they actually carry, then an outline around it all.
import type { ArmourId, ArtifactId, HeroId, Look, WeaponId } from '../engine/data';

// Legend: . clear, o outline, s/z skin and shade, e eyes, h/H hair, c/C/l clothes (main, shade, light),
// m/M metal, w/W wood and leather, b boots, f/F fur, g/G gold, y bright magic.
// Bodies only: weapons and shields are separate layers. Columns 12-15 are left for the weapon.
const BODIES: Record<HeroId, string[]> = {
  bram: [
    '................',
    '...oooooo.......',
    '..ohhhhhhho.....',
    '.ohhgggggho.....',
    '.ohsssssssho....',
    '.ohsesssesho....',
    '..ohzssszho.....',
    '..offozofffo....',
    '.offfssssfffo...',
    '.ozsfsssszfsso..',
    '.ozzwwwwwwzsso..',
    '..oocccccccoo...',
    '...occcCccco....',
    '...ocCo.oCco....',
    '...obbo.obbo....',
    '...oooo.oooo....',
  ],
  tilda: [
    '................',
    '....oooooo......',
    '...ommmmmmo.....',
    '..ommMMMMmmo....',
    '..oMssssssMo....',
    '..osesssseso....',
    '..ohhsszshho....',
    '.ohhhhhhhhhho...',
    '.occhhhhhhcczs..',
    '.ozcchhhhcczs...',
    '.ozcwwgwwccoo...',
    '..occcccccco....',
    '..occCccCcco....',
    '..obbo..obbo....',
    '..oooo..oooo....',
    '................',
  ],
  wren: [
    '................',
    '....oooooo......',
    '...ohhhhhho.....',
    '..ohhhhhhhho....',
    '.oohssssssho....',
    'oszhsesseshzo...',
    '.ooosssszso.....',
    '..ocohzzhocco...',
    '.occcCllCccco...',
    '.ozccCllCcczo...',
    '.ozzcwwgwcczs...',
    '..occcccccco....',
    '..occcCcccco....',
    '...ocCo.oCco....',
    '...obbo.obbo....',
    '...oooo.oooo....',
  ],
  ossian: [
    '......oo........',
    '.....occo.......',
    '....occcCo......',
    '...occcCCCo.....',
    '..occccccCCo....',
    '.ooooooooooo....',
    '..ohsesssesho...',
    '..ohzssssszho...',
    '..ohhhhhhhhho...',
    '.occhhhhhhhccs..',
    '.ozcchhhhhcczo..',
    '.ozcccchcccco...',
    '..occcccCccco...',
    '..occcCccCcco...',
    '..obbcccccbbo...',
    '..oooooooooo....',
  ],
  knight: [
    '.....oo.........',
    '....occo........',
    '...ommmmmo......',
    '..ommMMMmmo.....',
    '..omMoooMmo.....',
    '..ommmmmmmo.....',
    '..oMmmmmmMo.....',
    '.ommmccmmmmo....',
    '.osmcclccmmso...',
    '.ozmcllllcmzso..',
    '.ozmcclccmzsso..',
    '..omwwgwwmoo....',
    '..occcCccco.....',
    '..ocCo.oCco.....',
    '..obbo.obbo.....',
    '..oooo.oooo.....',
  ],
  rogue: [
    '................',
    '....oooooo......',
    '...occcccco.....',
    '..occcccccco....',
    '..ocssssssco....',
    '..ocseesesco....',
    '..oCCCCCCCCo....',
    '..ocCCCCCCco....',
    '.occcwccccco....',
    '.ozccCwcccczs...',
    '.ozzccCwcczs....',
    '..occcccwcco....',
    '..occcCcccco....',
    '...ocCo.oCco....',
    '...obbo.obbo....',
    '...oooo.oooo....',
  ],
  monk: [
    '................',
    '....oooooo......',
    '...ossssssso....',
    '..osssssssso....',
    '..ozsssssszo....',
    '..osesssesso....',
    '..oozsssszo.....',
    '..oocczcccoo....',
    '.occclllcccco...',
    '.ozscllcccszo...',
    '.ozzcgggggczs...',
    '..occcccccco....',
    '..occcCcccco....',
    '..occCo.oCco....',
    '...obbo.obbo....',
    '...oooo.oooo....',
  ],
  warlock: [
    '...o......o.....',
    '..oCo....oCo....',
    '..oCCoooooCo....',
    '..occcccccco....',
    '..occcccccco....',
    '..ocyysssyyco...',
    '..ocsssssssco...',
    '..ocCszzsCco....',
    '.occcCCCCccco...',
    '.ozcccgycccczo..',
    '.ozcccCyCcczs...',
    '..ocCcccccCo....',
    '..occCcccCcco...',
    '..occcCcCccco...',
    '..obbcccccbbo...',
    '..oooooooooo....',
  ],
  bard: [
    '.......olo......',
    '.....oolo.......',
    '...occcccco.....',
    '..occcccccco....',
    '.oCCCCCCCCCo....',
    '..ohssssssho....',
    '..ohsesssesho...',
    '..oohzssszho....',
    '..occlcllclco...',
    '.ozcclcllclczs..',
    '.ozzcwwgwwczs...',
    '..occCcccCcco...',
    '..occcCcccco....',
    '...ocCo.oCco....',
    '...obbo.obbo....',
    '...oooo.oooo....',
  ],
  druid: [
    '..ow......wo....',
    '..owo.oo.owo....',
    '...owwohhowwo...',
    '..ohhhhhhhhho...',
    '..ohsssssssho...',
    '..ohsesssesho...',
    '..ohzssssszho...',
    '..ohhzsssszhho..',
    '.occchhhhhccco..',
    '.ozccgchhcgczs..',
    '.ozcccwwwwcczs..',
    '..occcccccccco..',
    '..occcCcccCcco..',
    '..occcCcccCcco..',
    '..obbcccccbbo...',
    '..oooooooooo....',
  ],
  berserker: [
    '................',
    '..o.o.o.o.o.....',
    '..ohohohoho.....',
    '..ohhhhhhhho....',
    '.ohsssssssho....',
    '.ohcesssecho....',
    '..ohzssszho.....',
    '..oszzzzzso.....',
    '.osssssssssso...',
    '.ozscssscszsso..',
    '.ozzsszsszzsso..',
    '..owwgwwwwoo....',
    '..occcCccco.....',
    '..ocCo.oCco.....',
    '..obbo.obbo.....',
    '..oooo.oooo.....',
  ],
  explorer: [
    '................',
    '....oooooo......',
    '...owwwwwwo.....',
    '...owWWWWwo.....',
    '.oowwwwwwwwoo...',
    '..ohssssssho....',
    '..ohsesssesho...',
    '..oozsssszho....',
    '..occlcccccco...',
    '.ozclwcccccczs..',
    '.ozzcwwWwwczs...',
    '..occcccwcco....',
    '..occcCcccco....',
    '...ocCo.oCco....',
    '...obbo.obbo....',
    '...oooo.oooo....',
  ],
};

/** Where each hero holds a weapon (right hand), where a shield goes (left arm), and which rows are the body. */
const FRAME: Record<HeroId, { hand: [number, number]; shield: [number, number]; torso: [number, number]; head: [number, number] }> = {
  bram: { hand: [13, 10], shield: [0, 8], torso: [7, 10], head: [2, 3] },
  tilda: { hand: [13, 9], shield: [0, 8], torso: [8, 10], head: [2, 4] },
  wren: { hand: [13, 10], shield: [0, 8], torso: [7, 10], head: [2, 3] },
  ossian: { hand: [13, 9], shield: [0, 9], torso: [9, 13], head: [6, 6] },
  knight: { hand: [13, 10], shield: [0, 8], torso: [7, 11], head: [2, 6] },
  rogue: { hand: [12, 10], shield: [0, 8], torso: [8, 12], head: [2, 4] },
  monk: { hand: [13, 10], shield: [0, 8], torso: [7, 12], head: [2, 3] },
  warlock: { hand: [13, 10], shield: [0, 9], torso: [8, 14], head: [2, 4] },
  bard: { hand: [13, 10], shield: [0, 8], torso: [8, 12], head: [2, 4] },
  druid: { hand: [13, 10], shield: [0, 9], torso: [8, 14], head: [3, 3] },
  berserker: { hand: [13, 10], shield: [0, 8], torso: [11, 12], head: [2, 3] },
  explorer: { hand: [13, 10], shield: [0, 8], torso: [8, 12], head: [5, 5] },
};

/** The extra each hero can switch: rows that replace the plain ones. `on` says whether BODIES shows it. */
export const EXTRAS: Record<HeroId, { name: string; on: boolean; rows: Record<number, string> }> = {
  bram: { name: 'Beard', on: false, rows: {
    6: '..ohzhhhzho.....',
    7: '..offhhhfffo....',
    8: '.offfshhsfffo...',
  } },
  tilda: { name: 'Helmet', on: true, rows: {
    2: '...ohhhhhho.....',
    3: '..ohhhhhhhho....',
    4: '..ohssssssho....',
  } },
  wren: { name: 'Hood', on: false, rows: {
    2: '...occcccco.....',
    3: '..occcccccco....',
    4: '.oocssssssco....',
  } },
  ossian: { name: 'Hat', on: true, rows: {
    0: '................',
    1: '................',
    2: '................',
    3: '....oooooo......',
    4: '...ohhhhhho.....',
    5: '..ohhhhhhhho....',
  } },
  knight: { name: 'Plume', on: true, rows: { 0: '................', 1: '................' } },
  rogue: { name: 'Mask', on: true, rows: { 6: '..ocssssssco....', 7: '..ocCzzzzCco....' } },
  monk: { name: 'Headband', on: false, rows: { 3: '..oggggggggo....' } },
  warlock: { name: 'Horns', on: true, rows: { 0: '................', 1: '....oooooo......', 2: '...occcccco.....' } },
  bard: { name: 'Feather', on: true, rows: { 0: '................', 1: '................' } },
  druid: { name: 'Antlers', on: true, rows: { 0: '................', 1: '....oooooo......', 2: '...ohhhhhhho....' } },
  berserker: { name: 'Horned helmet', on: false, rows: { 1: '.oo.oooooo.oo...', 2: '.oMommmmmmoMo...', 3: '..ommMMMMmmo....' } },
  explorer: { name: 'Hat', on: true, rows: { 1: '................', 2: '....oooooo......', 3: '...ohhhhhho.....', 4: '..ohhhhhhhho....' } },
};

/** The other figure some heroes come with (the woman barbarian, the man elf, and both for most new heroes):
 *  rows that replace the plain ones, before the extra. `noExtra`: the extra can't be worn with it. */
export const ALTS: Partial<Record<HeroId, { name: string; rows: Record<number, string>; noExtra?: boolean }>> = {
  bram: { name: 'Woman', noExtra: true, rows: { 2: '..ohhhhhhhho....', 6: '.ohhssssshho....', 7: '.ohfffsfffho....' } },
  wren: { name: 'Man', rows: { 4: '.ooosssssso.....', 7: '..ococzzcocco...' } },
  rogue: { name: 'Woman', rows: { 7: '..ocCCCCCCcoh...', 8: '.occcwcccccoh...', 9: '.ozccCwcccczh...' } },
  monk: { name: 'Woman', rows: { 0: '.....oooo.......', 1: '....ohhhho......', 2: '...ohhhhhhho....', 3: '..ohssssssho....' } },
  druid: { name: 'Woman', rows: { 8: '.occclllllccco..', 9: '.ozccgclllgczs..' } },
  berserker: { name: 'Woman', rows: { 6: '.ohhzssszhho....', 7: '.ohhszzzshho....', 8: '.oscccccccsso...', 9: '.ozscccccczsso..' } },
  explorer: { name: 'Woman', rows: { 5: '..ohsssssshho...', 7: '..oozsssszhho...' } },
};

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

export const SKINS = ['#f5d2b4', '#e8b48c', '#c98a5a', '#9a6238', '#6a4024'];
export const HAIRS = ['#f2d36a', '#d0622a', '#7a4420', '#2e1e14', '#ececec', '#e070b8', '#5a8ae8', '#58b85a'];
export const CLOTHES = ['#b83a3a', '#3c64b4', '#3c9448', '#8a48b0', '#d88a24', '#7a7a80', '#2a8a8a', '#e8d8b0'];

export const DEFAULT_LOOKS: Record<HeroId, Look> = {
  bram: { skin: 1, hair: 1, cloth: 2, extra: false },
  tilda: { skin: 0, hair: 2, cloth: 1, extra: true },
  wren: { skin: 0, hair: 0, cloth: 2, extra: false },
  ossian: { skin: 1, hair: 4, cloth: 1, extra: true },
  knight: { skin: 1, hair: 2, cloth: 0, extra: true },
  rogue: { skin: 0, hair: 3, cloth: 5, extra: true },
  monk: { skin: 2, hair: 3, cloth: 4, extra: false },
  warlock: { skin: 0, hair: 3, cloth: 3, extra: true },
  bard: { skin: 1, hair: 1, cloth: 6, extra: true },
  druid: { skin: 1, hair: 2, cloth: 2, extra: true },
  berserker: { skin: 1, hair: 1, cloth: 0, extra: false },
  explorer: { skin: 2, hair: 3, cloth: 7, extra: true },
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
};

/** The hero's layers as a 16x16 grid of legend letters (exported for tests). */
export function heroGrid(id: HeroId, look: Look, gear?: Gear): string[][] {
  const extra = EXTRAS[id];
  const f = FRAME[id];
  const has = (a: ArmourId) => Boolean(gear?.armour.includes(a));
  // a real helmet replaces the cosmetic headgear
  const alt = look.alt ? ALTS[id] : undefined;
  let showExtra = alt?.noExtra ? extra.on : look.extra;
  if (has('helmet') && (id === 'tilda' || id === 'wren')) showExtra = id === 'tilda';
  const useRows = showExtra !== extra.on;
  const g = BODIES[id].map((r, i) => [...((useRows && extra.rows[i]) || alt?.rows[i] || r)]);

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
