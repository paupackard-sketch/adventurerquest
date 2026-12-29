// The cards a hero holds: an old-school pixel frame (Card Template by Searle, CC0) coloured by kind of card, with a
// picture from our own spell drawings or Shattered Pixel Dungeon's icons.
import type { ArtifactId, PotionKind, SkillId, SpellId } from '../engine/data';
import { spellPicture } from './spellArt';

export type CardKind = 'spell' | 'skill' | 'artifact' | 'potion';
export interface CardFace {
  kind: CardKind;
  id: SpellId | SkillId | ArtifactId | PotionKind;
  colour: string;
  label: string; // what it says on the card in the hand, e.g. "Drink Bull Tonic"
  name: string;
  type: string; // "Fire spell", "Artifact"...
  text: string;
  notes: string[]; // small print
}

type Icon = readonly ['items' | 'hero_icons', number, number]; // sheet, column, row (16 pixels each)
const i = (x: number, y: number): Icon => ['items', x, y];
const h = (x: number, y: number): Icon => ['hero_icons', x, y];

export const SKILL_ICONS: Record<SkillId, Icon> = {
  heavyarmour: h(2, 9), challenge: h(4, 13), guard: i(4, 8), laststand: h(4, 9),
  secondblade: i(4, 7), flank: h(5, 13), slip: h(3, 13),
  whirlwind: h(1, 3), flyingdragon: h(3, 3), stonesense: h(7, 9), mountain: i(12, 1), river: i(9, 17), tide: h(5, 10),
  innerflame: h(3, 2), hellfire: i(3, 3),
  demon: h(0, 13), dreadgaze: h(6, 2), shadowwings: i(0, 15),
  lightfoot: i(1, 16), rousingtale: i(6, 15), lullaby: h(3, 9), mendingsong: h(7, 10),
  bear: h(4, 3), wisp: i(3, 17), wispheal: i(6, 16), bloom: i(6, 17),
  bloodrage: i(0, 4), strikeback: i(0, 8), whirlsteel: i(9, 7),
  trapsense: i(3, 15), treasurehunter: i(2, 1), dangersense: i(5, 1),
};
export const ARTIFACT_ICONS: Record<ArtifactId, Icon> = {
  sunblade: i(8, 7), wardplate: i(4, 11), sparkstaff: i(3, 13), starcloak: i(9, 11), mindstone: i(1, 26), lifeflask: i(8, 25),
  twinwand: i(12, 13), homingring: i(5, 14), raiderbane: i(11, 7), echoring: i(8, 14), throwingdagger: i(1, 9), firering: i(1, 14),
  hareboots: i(3, 16), mendingbracer: i(5, 8), slipawaydust: i(1, 30), curingquill: i(8, 17), dawnwater: i(9, 28),
};
export const POTION_ICONS: Record<PotionKind, Icon> = {
  healing: i(0, 22), heal4: i(0, 23), heal2: i(10, 25), strength: i(2, 22), shielding: i(3, 22), frenzy: i(1, 22), stone: i(6, 22),
  restoration: i(8, 22), antidote: i(3, 23), dexterity: i(4, 22), battle: i(9, 22),
};
export const KIND_COLOURS = { skill: '#b07a34', artifact: '#c8a02c', potion: '#9a4ea8' };

const PAPER = [236, 220, 180];
const W = 91; // the template's width
/** Which rows of the template make up a card, and how often a row is repeated to make room for text. */
export const LAYOUT = {
  hand: [[0, 71], [71, 71, 20], [72, 78], [122, 127]], // picture and a taller name strip, no text box
  big: [[0, 71], [71, 71, 6], [72, 100], [100, 100, 24], [101, 127]], // everything, with a taller text box
};
const rowsOf = (parts: number[][]) => parts.flatMap(([a, b, times]) => (times ? Array(times).fill(a) as number[] : Array.from({ length: b - a + 1 }, (_, n) => a + n)));

export interface CardArt { frame: CanvasImageSource; items: CanvasImageSource; hero_icons: CanvasImageSource }
let art: CardArt | null = null;
export function setCardArt(a: CardArt): void { art = a; }

const frames = new Map<string, HTMLCanvasElement>();
function frame(size: 'hand' | 'big', colour: string): HTMLCanvasElement {
  const key = size + colour;
  const had = frames.get(key);
  if (had) return had;
  const rows = rowsOf(LAYOUT[size]);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = rows.length;
  const ctx = c.getContext('2d')!;
  rows.forEach((y, n) => ctx.drawImage(art!.frame, 0, y, W, 1, 0, n, W, 1));
  const px = ctx.getImageData(0, 0, W, rows.length);
  const tint = [1, 3, 5].map((k) => parseInt(colour.slice(k, k + 2), 16));
  rows.forEach((y, n) => {
    for (let x = 0; x < W; x++) {
      const at = (n * W + x) * 4, grey = px.data[at];
      const inside = x > 8 && x < 83 && grey > 140 && y > 7 && y < 122;
      const to = inside && y > 64 ? PAPER : inside ? tint.map((v) => 40 + v * 0.45) : tint;
      for (let k = 0; k < 3; k++) px.data[at + k] = Math.min(255, (to[k] * grey) / (inside ? 179 : 150));
    }
  });
  ctx.putImageData(px, 0, 0);
  frames.set(key, c);
  return c;
}

function picture(f: CardFace): HTMLCanvasElement {
  if (f.kind === 'spell') return spellPicture(f.id as SpellId);
  const [sheet, x, y] = f.kind === 'skill' ? SKILL_ICONS[f.id as SkillId] : f.kind === 'artifact' ? ARTIFACT_ICONS[f.id as ArtifactId] : POTION_ICONS[f.id as PotionKind];
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(art![sheet], x * 16, y * 16, 16, 16, 0, 0, 16, 16);
  // the icons sit in a corner of their square: keep only the drawn part, so it can go in the middle
  const { data } = ctx.getImageData(0, 0, 16, 16);
  const xs: number[] = [], ys: number[] = [];
  for (let n = 0; n < 256; n++) if (data[n * 4 + 3]) { xs.push(n % 16); ys.push(n >> 4); }
  if (!xs.length) return c;
  const left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left + 1, hh = Math.max(...ys) - top + 1;
  const cut = document.createElement('canvas');
  cut.width = w;
  cut.height = hh;
  cut.getContext('2d')!.drawImage(c, left, top, w, hh, 0, 0, w, hh);
  return cut;
}

/** Frame and picture in one canvas. */
function paint(size: 'hand' | 'big', f: CardFace): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const back = frame(size, f.colour);
  c.width = back.width;
  c.height = back.height;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(back, 0, 0);
  const pic = picture(f);
  const k = f.kind === 'spell' ? 4 : 3;
  const x = Math.round(45.5 - (pic.width * k) / 2), y = Math.round(35 - (pic.height * k) / 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(x + 3, y + pic.height * k - 1, pic.width * k - 6, 3);
  ctx.drawImage(pic, x, y, pic.width * k, pic.height * k);
  return c;
}

const div = (cls: string, text: string) => {
  const d = document.createElement('span');
  d.className = cls;
  d.textContent = text;
  return d;
};

/** A small card for the hand: a button with its picture and name; `tag` says why it can't be played now. */
export function handCard(f: CardFace, tag: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.className = `card ${f.kind}`;
  b.append(div('cardName', f.label), paint('hand', f));
  if (tag) b.append(div('cardTag', tag));
  return b;
}

/** The whole card, with its text. */
export function bigCard(f: CardFace): HTMLElement {
  const box = document.createElement('div');
  box.className = 'bigCard';
  const text = div('bigText', '');
  text.append(div('bigType', f.type), div('', f.text), ...f.notes.map((n) => div('bigNote', n)));
  box.append(paint('big', f), div('bigName', f.name), text);
  return box;
}
