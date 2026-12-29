// A small stage of map squares with walking figures on it: the quest scenes, and the town.
// Indoor squares use a Pixel Dungeon tileset; the outdoor ones are our own drawings.
import type { FurnitureKind, Pos } from '../engine/game';
import { drawFurniture } from './furniture';

export const TILE = 16;

/** The tileset of each quest's board, in campaign order. */
export const TILESETS = ['sewers', 'sewers', 'sewers', 'sewers', 'prison', 'prison', 'prison', 'prison', 'caves', 'caves', 'caves', 'city', 'city', 'halls',
  'city', 'city', 'caves', 'city', 'city', 'city', 'caves', 'caves', 'city', 'caves', // second quest book: the dwarf halls and mines
  'prison', 'caves_crystal', 'city', 'city', 'prison', 'prison', 'prison', 'caves', 'halls', 'halls']; // third: the Grey King's halls

// positions in environment/tiles_*.png (SPD DungeonTileSheet)
export const T = {
  floor: { x: 0, y: 0 }, floorAlt: { x: 96, y: 0 }, stairs: { x: 16, y: 16 },
  wall: { x: 0, y: 48 }, wallAlt: { x: 64, y: 48 }, door: { x: 128, y: 48 }, doorOpen: { x: 144, y: 48 },
  rubble: { x: 16, y: 64 }, wood: { x: 64, y: 0 },
};

export const hash = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

/** Squares nobody can walk on. */
export const SOLID = 'TRHW#|~^= btsalrkhpFuCog';
export const INDOOR_FURNITURE: Record<string, FurnitureKind> = {
  b: 'bookcase', t: 'table', s: 'statue', a: 'altar', l: 'bench', r: 'rack', k: 'tomb', h: 'throne', p: 'fireplace', F: 'forge', u: 'cupboard',
};
const OUTDOOR = '":TfRHWDo^Oc=~g';
export const KNOWN = `${OUTDOOR}#.,_+>xE|C ${Object.keys(INDOOR_FURNITURE).join('')}`;

type Ctx = CanvasRenderingContext2D;
const px = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
};

function grass(ctx: Ctx, x: number, y: number, X: number, Y: number): void {
  px(ctx, '#55803a', X, Y, TILE, TILE);
  for (let i = 0; i < 5; i++) {
    const n = hash(x * 7 + i, y * 13 + i * 3);
    px(ctx, n % 3 ? '#486f31' : '#6a9a48', X + (n % 14), Y + ((n >> 5) % 13), 1, 2);
  }
}

function outdoor(ctx: Ctx, map: string[], x: number, y: number): void {
  const c = map[y][x], X = x * TILE, Y = y * TILE;
  const at = (dx: number, dy: number) => map[y + dy]?.[x + dx] ?? c;
  grass(ctx, x, y, X, Y);
  switch (c) {
    case ':': case 'c':
      px(ctx, '#a88c60', X, Y, TILE, TILE);
      for (let i = 0; i < 4; i++) { const n = hash(x + i * 5, y * 3 + i); px(ctx, i % 2 ? '#947a50' : '#bca074', X + (n % 14), Y + ((n >> 4) % 15), 2, 1); }
      if (at(0, -1) === '"') px(ctx, '#486f31', X, Y, TILE, 1);
      if (at(0, 1) === '"') px(ctx, '#7c6440', X, Y + 15, TILE, 1);
      break;
    case 'T':
      px(ctx, 'rgba(0,0,0,0.25)', X + 2, Y + 13, 12, 3);
      px(ctx, '#5a3a18', X + 6, Y + 10, 4, 5);
      px(ctx, '#1a2a10', X + 1, Y + 1, 14, 10); px(ctx, '#1a2a10', X + 3, Y, 10, 12);
      px(ctx, '#2f6a2c', X + 2, Y + 2, 12, 8); px(ctx, '#2f6a2c', X + 4, Y + 1, 8, 10);
      px(ctx, '#4a8c3c', X + 4, Y + 2, 6, 3); px(ctx, '#4a8c3c', X + 3, Y + 5, 3, 2); px(ctx, '#66a850', X + 5, Y + 2, 3, 1);
      break;
    case 'f':
      [[3, 4, '#f0d060'], [10, 3, '#e87090'], [6, 10, '#ececec'], [12, 11, '#f0d060']].forEach(([a, b, col]) => { px(ctx, col as string, X + (a as number), Y + (b as number), 2, 2); px(ctx, '#2f6a2c', X + (a as number), Y + (b as number) + 2, 1, 2); });
      break;
    case 'R': // roof tiles
      px(ctx, '#8c3a2a', X, Y, TILE, TILE);
      for (let j = 0; j < 4; j++) { px(ctx, '#6a2a1e', X, Y + j * 4 + 3, TILE, 1); for (let i = 0; i < 2; i++) px(ctx, '#6a2a1e', X + ((j % 2 ? 4 : 0) + i * 8), Y + j * 4, 1, 3); }
      if (at(0, -1) !== 'R') px(ctx, '#b85a40', X, Y, TILE, 2);
      if (at(-1, 0) !== 'R') px(ctx, '#3a1610', X, Y, 1, TILE);
      if (at(1, 0) !== 'R') px(ctx, '#3a1610', X + 15, Y, 1, TILE);
      break;
    case 'H': case 'W': case 'D': // house front: plaster and beams
      px(ctx, '#d8c8a0', X, Y, TILE, TILE);
      px(ctx, '#3a1610', X, Y, TILE, 2);
      px(ctx, '#6b4423', X, Y + 14, TILE, 2);
      if (!'HWD'.includes(at(-1, 0))) px(ctx, '#6b4423', X, Y, 2, TILE);
      if (!'HWD'.includes(at(1, 0))) px(ctx, '#6b4423', X + 14, Y, 2, TILE);
      if (c === 'W') { px(ctx, '#4a2e14', X + 4, Y + 4, 8, 7); px(ctx, '#ffd878', X + 5, Y + 5, 6, 5); px(ctx, '#4a2e14', X + 8, Y + 5, 1, 5); }
      if (c === 'D') { px(ctx, '#3a220e', X + 3, Y + 3, 10, 13); px(ctx, '#7a4e26', X + 4, Y + 4, 8, 12); px(ctx, '#5c3a1a', X + 8, Y + 4, 1, 12); px(ctx, '#ffd040', X + 10, Y + 10, 1, 2); }
      break;
    case 'o': // a well
      px(ctx, '#1a120b', X + 2, Y + 4, 12, 11); px(ctx, '#8a8a90', X + 3, Y + 5, 10, 9); px(ctx, '#2a4a80', X + 5, Y + 7, 6, 4); px(ctx, '#6a6a70', X + 3, Y + 12, 10, 2);
      break;
    case '^': case 'O': // a rocky hillside, and the way into it
      px(ctx, '#5a544c', X, Y, TILE, TILE);
      for (let i = 0; i < 5; i++) { const n = hash(x * 3 + i, y * 5 + i * 7); px(ctx, i % 2 ? '#474239' : '#6e675c', X + (n % 12), Y + ((n >> 4) % 13), 4, 2); }
      if (!'^O'.includes(at(0, -1))) px(ctx, '#7c9a50', X, Y, TILE, 3);
      if (!'^O'.includes(at(0, 1))) px(ctx, '#2e2a24', X, Y + 13, TILE, 3);
      if (c === 'O') { px(ctx, '#3a342c', X + 1, Y + 2, 14, 14); px(ctx, '#0a0806', X + 3, Y + 4, 10, 12); px(ctx, '#0a0806', X + 5, Y + 3, 6, 1); }
      break;
    case '=':
      px(ctx, '#6b4423', X, Y + 6, TILE, 2); px(ctx, '#6b4423', X, Y + 11, TILE, 2); px(ctx, '#8a5a2b', X + 2, Y + 4, 2, 11); px(ctx, '#8a5a2b', X + 11, Y + 4, 2, 11);
      break;
    case 'g': // a gravestone
      px(ctx, '#1a120b', X + 3, Y + 3, 10, 12); px(ctx, '#8a8a90', X + 4, Y + 4, 8, 10); px(ctx, '#5a5a60', X + 7, Y + 6, 2, 6); px(ctx, '#5a5a60', X + 5, Y + 8, 6, 1);
      break;
  }
}

/** Paints the parts of a map that never move. */
export function paintMap(map: string[], tiles: CanvasImageSource, items?: CanvasImageSource, open = false): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = map[0].length * TILE;
  canvas.height = map.length * TILE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  px(ctx, '#000', 0, 0, canvas.width, canvas.height);
  const tile = (src: Pos, x: number, y: number) => ctx.drawImage(tiles, src.x, src.y, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
  map.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === ' ') return;
    if (c === '~') { px(ctx, open ? '#3a6ca8' : '#24466e', x * TILE, y * TILE, TILE, TILE); return; }
    if (OUTDOOR.includes(c)) { outdoor(ctx, map, x, y); return; }
    const plain = hash(x, y) % 5 !== 0;
    if (c === '#') { tile(plain ? T.wall : T.wallAlt, x, y); return; }
    const wooden = c === '_' || (INDOOR_FURNITURE[c] && [map[y][x - 1], map[y][x + 1], map[y + 1]?.[x]].includes('_'));
    tile(wooden ? T.wood : plain ? T.floor : T.floorAlt, x, y);
    if (c === ',') px(ctx, 'rgba(0,0,0,0.3)', x * TILE, y * TILE, TILE, TILE);
    if (c === '>') tile(T.stairs, x, y);
    if (c === '+' || c === 'E') tile(T.door, x, y);
    if (c === 'E') px(ctx, 'rgba(60,140,60,0.35)', x * TILE + 2, y * TILE + 2, 12, 12);
    if (c === 'x') tile(T.rubble, x, y);
    if (c === 'C' && items) ctx.drawImage(items, 64, 32, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
    if (c === '|') for (let i = 1; i < 16; i += 4) { px(ctx, '#15120e', x * TILE + i, y * TILE, 3, TILE); px(ctx, '#8a8a94', x * TILE + i, y * TILE, 1, TILE); }
    const kind = INDOOR_FURNITURE[c];
    if (kind) drawFurniture(ctx, tiles as HTMLImageElement, { x, y, kind });
  }));
  return canvas;
}

/** The parts that do move: water, and the flicker of fires. */
export function paintMoving(ctx: Ctx, map: string[], t: number): void {
  map.forEach((row, y) => [...row].forEach((c, x) => {
    const X = x * TILE, Y = y * TILE;
    if (c === '~') {
      for (let i = 0; i < 3; i++) px(ctx, 'rgba(180,220,255,0.35)', X + ((hash(x + i, y) + Math.floor(t * 4)) % 13), Y + 2 + i * 5, 4, 1);
    } else if (c === 'c' || c === 'p' || c === 'F') {
      const n = Math.floor(t * 8) % 3;
      if (c === 'c') { px(ctx, '#5a3a18', X + 3, Y + 12, 10, 2); px(ctx, '#e06010', X + 5, Y + 6 - n, 6, 7 + n); px(ctx, '#ffc030', X + 6 + (n % 2), Y + 8, 3, 5); }
      ctx.fillStyle = `rgba(255,150,40,${0.10 + n * 0.03})`;
      ctx.beginPath();
      ctx.arc(X + 8, Y + 10, 24 + n, 0, Math.PI * 2);
      ctx.fill();
    }
  }));
}

// ---------- figures ----------

/** A figure with somewhere to go. Times are in seconds from the start of the shot. */
export interface Actor {
  who: string; // 'h0'..'h3': the party; otherwise a monster or story picture
  path: [number, number][]; // squares it walks through; it stays on the last one
  at?: number; // when it sets off (default 0)
  speed?: number; // squares a second (default 3)
  say?: string; // a short sign over its head: '!' '?' '...' 'z'
  sayAt?: number; // when (default: on arrival)
  shows?: number; // it only appears then
  hides?: number; // and is gone from then on
  big?: boolean; // drawn twice as large (bosses)
  lying?: number; // lies on the floor until this time
  dark?: number; // only a dark shape until this time
  hops?: boolean; // jumps for joy once it is there
  floats?: boolean; // a thing that hovers and glitters
}

export interface ActorPose { x: number; y: number; moving: boolean; left: boolean; there: boolean }

/** When an actor reaches the end of its path. */
export function arrival(a: Actor): number {
  let d = 0;
  for (let i = 1; i < a.path.length; i++) d += Math.hypot(a.path[i][0] - a.path[i - 1][0], a.path[i][1] - a.path[i - 1][1]);
  return (a.at ?? 0) + d / (a.speed ?? 3);
}

export function poseAt(a: Actor, t: number): ActorPose {
  let left = (a.speed ?? 3) * Math.max(0, t - (a.at ?? 0));
  let facing = false;
  for (let i = 1; i < a.path.length; i++) {
    const [x0, y0] = a.path[i - 1], [x1, y1] = a.path[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (x1 !== x0) facing = x1 < x0;
    if (left < d) return { x: x0 + ((x1 - x0) * left) / d, y: y0 + ((y1 - y0) * left) / d, moving: t > (a.at ?? 0), left: facing, there: false };
    left -= d;
  }
  const [x, y] = a.path[a.path.length - 1];
  return { x, y, moving: false, left: facing, there: true };
}

export function drawActor(ctx: Ctx, pic: CanvasImageSource, a: Actor, t: number): void {
  if (t < (a.shows ?? 0) || t >= (a.hides ?? Infinity)) return;
  const p = poseAt(a, t);
  const size = a.big ? 32 : 16;
  let X = Math.round(p.x * TILE) - (size - 16) / 2;
  let Y = Math.round(p.y * TILE) - (size - 16);
  if (p.moving) Y -= Math.floor(t * 8) % 2;
  else if (a.floats) Y -= 3 + Math.round(Math.sin(t * 2.5) * 2);
  else if (a.hops && p.there) Y -= Math.round(Math.abs(Math.sin(t * 5 + p.x)) * 5);
  if (!a.floats) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x * TILE + 8, p.y * TILE + 15, size * 0.36, size * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  if (t < (a.dark ?? 0)) ctx.filter = 'brightness(0.18)';
  if (t < (a.lying ?? 0)) {
    ctx.translate(X + 8, Y + 9);
    ctx.rotate(-Math.PI / 2);
    X = Y = -8;
  } else if (p.left) {
    ctx.translate(X + size, 0);
    ctx.scale(-1, 1);
    X = 0;
  }
  ctx.drawImage(pic, X, Y, size, size);
  ctx.restore();
  if (a.floats) for (let i = 0; i < 4; i++) {
    const k = (t * 0.8 + i / 4) % 1, n = hash(i, Math.floor(t * 0.8 + i / 4));
    px(ctx, `rgba(255,240,160,${1 - k})`, Math.round(p.x * TILE) + (n % 16), Math.round(p.y * TILE + 12 - k * 16), 1, 1);
  }
  const from = a.sayAt ?? arrival(a);
  if (a.say && t >= from && t < from + 2.2) bubble(ctx, a.say, Math.round(p.x * TILE) + 8, Math.round(p.y * TILE) - (size - 16) - 3);
}

function bubble(ctx: Ctx, text: string, x: number, y: number): void {
  const w = text.length * 4 + 7;
  px(ctx, '#1a1208', x - w / 2 - 1, y - 11, w + 2, 12);
  px(ctx, '#f8f0dc', x - w / 2, y - 10, w, 10);
  px(ctx, '#f8f0dc', x - 1, y, 2, 2);
  ctx.fillStyle = text === '!' ? '#c02020' : '#2a1a10';
  ctx.font = '9px SpdPixel, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 2);
  ctx.textAlign = 'left';
}

// ---------- weather and light ----------

export type Fx = 'snow' | 'rain' | 'embers' | 'dust' | 'mist' | 'night' | 'dawn' | 'dark' | 'magic';

export function drawFx(ctx: Ctx, fx: Fx, t: number, w: number, h: number): void {
  const many = (n: number, each: (i: number, a: number, b: number) => void) => { for (let i = 0; i < n; i++) each(i, hash(i, 7) % w, hash(i * 3, 11) % h); };
  const wrap = (v: number, m: number) => ((v % m) + m) % m;
  switch (fx) {
    case 'snow': many(40, (i, a, b) => px(ctx, 'rgba(235,245,255,0.85)', Math.round(wrap(a + Math.sin(t + i) * 5, w)), Math.round(wrap(b + t * (12 + (i % 5) * 3), h)), 1, 1)); break;
    case 'rain': many(45, (i, a, b) => px(ctx, 'rgba(150,190,240,0.5)', Math.round(wrap(a - t * 20, w)), Math.round(wrap(b + t * (150 + (i % 4) * 20), h)), 1, 4)); break;
    case 'embers': many(26, (i, a, b) => px(ctx, i % 3 ? '#ff9020' : '#ffe040', Math.round(wrap(a + Math.sin(t * 2 + i) * 4, w)), Math.round(wrap(b - t * (14 + (i % 4) * 5), h)), 1, 1)); break;
    case 'dust': many(24, (i, a, b) => px(ctx, 'rgba(190,175,150,0.7)', a, Math.round(wrap(b + t * (40 + (i % 5) * 12), h)), 1, i % 4 === 0 ? 2 : 1)); break;
    case 'magic': many(22, (i, a, b) => px(ctx, i % 2 ? 'rgba(200,140,255,0.8)' : 'rgba(150,220,255,0.8)', Math.round(wrap(a + Math.sin(t + i * 2) * 8, w)), Math.round(wrap(b - t * 9, h)), 1, 1)); break;
    case 'mist': many(9, (i, a, b) => {
      ctx.fillStyle = 'rgba(200,205,215,0.10)';
      ctx.beginPath();
      ctx.ellipse(wrap(a + t * (5 + (i % 3) * 3), w + 80) - 40, b, 42, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }); break;
    case 'night': px(ctx, 'rgba(16,20,60,0.45)', 0, 0, w, h); break;
    case 'dawn': px(ctx, 'rgba(255,170,70,0.16)', 0, 0, w, h); break;
    case 'dark': {
      const g = ctx.createRadialGradient(w * 0.35, h * 0.6, 20, w * 0.35, h * 0.6, w * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.75)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
