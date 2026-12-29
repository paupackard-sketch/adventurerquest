// The cards a hero holds: an old-school pixel frame (Card Template by Searle, CC0) coloured by kind of card, with a
// painting in the style of old board game cards (made with Google Gemini, see CREDITS.md).
import type { ArtifactId, PotionKind, SkillId, SpellGroup, SpellId } from '../engine/data';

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

/** The paintings in cards/pictures.webp, in reading order (made by art-src/cards/make.sh). */
export const PICTURES: CardFace['id'][] = [
  'spark', 'braveheart', 'fireburst', 'tailwind', 'gust', 'skyfriend', 'coolspring', 'slumber', 'fogcloak', 'mend', 'stonehide', 'rockwalk',
  'heavyarmour', 'challenge', 'guard', 'laststand', 'secondblade', 'flank', 'slip', 'bloodrage', 'strikeback', 'whirlsteel', 'trapsense', 'treasurehunter',
  'dangersense', 'whirlwind', 'flyingdragon', 'stonesense', 'mountain', 'river', 'tide', 'innerflame', 'hellfire', 'demon', 'dreadgaze', 'shadowwings',
  'lightfoot', 'rousingtale', 'lullaby', 'mendingsong', 'bear', 'wisp', 'wispheal', 'bloom', 'healing', 'heal4', 'heal2', 'strength',
  'shielding', 'frenzy', 'stone', 'restoration', 'antidote', 'dexterity', 'battle', 'sunblade', 'wardplate', 'sparkstaff', 'starcloak', 'mindstone',
  'lifeflask', 'twinwand', 'homingring', 'raiderbane', 'echoring', 'throwingdagger', 'firering', 'hareboots', 'mendingbracer', 'slipawaydust', 'curingquill', 'dawnwater',
];
export const SHEET = { columns: 9, w: 292, h: 208 }; // one painting is four times the size of the frame's window
const WINDOW = { x: 9, y: 9, w: 73, h: 52 }; // where the painting goes in the frame

export const GROUP_COLOURS: Record<SpellGroup, string> = { fire: '#c84a1c', air: '#7ab0d8', water: '#3a6ac8', earth: '#5a9a3a' };
export const KIND_COLOURS = { skill: '#b07a34', artifact: '#c8a02c', potion: '#9a4ea8' };

const PAPER = [236, 220, 180];
const W = 91; // the template's width
/** Which rows of the template make up a card, and how often a row is repeated to make room for text. */
export const LAYOUT = {
  hand: [[0, 71], [71, 71, 20], [72, 78], [122, 127]], // picture and a taller name strip, no text box
  big: [[0, 71], [71, 71, 6], [72, 100], [100, 100, 24], [101, 127]], // everything, with a taller text box
};
const rowsOf = (parts: number[][]) => parts.flatMap(([a, b, times]) => (times ? Array(times).fill(a) as number[] : Array.from({ length: b - a + 1 }, (_, n) => a + n)));

export interface CardArt { frame: CanvasImageSource; pictures: CanvasImageSource }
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

/** Frame and painting in one canvas, drawn larger than shown so the painting stays sharp on phones. */
function paint(size: 'hand' | 'big', f: CardFace): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const back = frame(size, f.colour);
  const k = size === 'big' ? 6 : 3;
  c.width = back.width * k;
  c.height = back.height * k;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(back, 0, 0, c.width, c.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const n = PICTURES.indexOf(f.id);
  ctx.drawImage(art!.pictures, (n % SHEET.columns) * SHEET.w, Math.floor(n / SHEET.columns) * SHEET.h, SHEET.w, SHEET.h, WINDOW.x * k, WINDOW.y * k, WINDOW.w * k, WINDOW.h * k);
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
  b.append(div(f.label.length > 20 ? 'cardName long' : 'cardName', f.label), paint('hand', f));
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
