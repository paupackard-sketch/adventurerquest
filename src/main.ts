// AdventurerQuest: board on a canvas, everything else in the side panel and pop-up windows.
// The art is from Shattered Pixel Dungeon (GPLv3), see CREDITS.md.
import { QUESTS } from './quests';
import { SAVE_PREFIX } from './config';
import {
  ARMOUR, ARTIFACTS, CLASSIC_PARTY, GROUP_NAMES, HEROES, heroDef, type HeroId, POTIONS, SHOP_POTIONS, SPELL_GROUPS, SPELL_HELP, SPELLS, SPRITE_FRAMES, WEAPONS,
  HELPERS, helperDef, KEEP_HELPER, MOST_HELPERS, WOLF,
  type ArmourId, type ArtifactId, type Face, type SpellGroup, type SpellId, type WeaponId, type SkillId, skillDef,
} from './engine/data';
import {
  activeHero, allyAt, attack, attackTargets, canUseDust, useDust, inSpin, canUseRing, furnitureAt, useHomingRing, attackDice, canSearch, canSearchTreasure, castSpell, cellAt, chestAt,
  defendDice, disarm, disarmTargets, drinkPotion, endTurn, goalsLeft, heroName, idx, isRevealed, loadText, moveTo,
  newGame, rangedDice, reachable, rollMove, saveText, searchSecretDoors, searchTraps, searchTreasure, spellDef,
  spellTargets, forceDoor, forceTargets, inCloud, itemTargets, lockAt, useItem, type GameState, type Pos, type TrapType,
  heroSkills, skillButtons, skillSpent, startingKits, defaultSpells, skillTargets, skillWhyNot, useSkill, givePotion, thirstyWolf, wolfPotions,
} from './engine/game';
import {
  buy, callWolf, finishQuest, helpersFor, hire, keeperOf, keepHelper, newCampaign, payingHelpers, swapHero, whyNot, whyNotHire, whyNoWolf, wolfComes, type Campaign, type ShopItem,
} from './engine/campaign';
import { drawFurniture } from './ui/furniture';
import { ALTS, CLOTHES, DEFAULT_LOOKS, EXTRAS, HAIRS, SKINS, heroSprite } from './ui/heroArt';
import { GROUP_COLOURS } from './ui/spellArt';
import { monsterSprite } from './ui/monsterArt';
import { BOSS_INFO, CELL_INFO, FURNITURE_INFO, MONSTER_INFO, TRAP_INFO } from './ui/examine';
import { bigCard, handCard, KIND_COLOURS, setCardArt, type CardFace } from './ui/cards';
import { rollingDice, showDice } from './ui/moveDice';
import type { Kit } from './engine/game';
import { hash, T, TILE, TILESETS } from './ui/stage';
import { LOST_SCENE, SCENES, withNames, type Shot } from './scenes';
import { mountScene } from './ui/sceneView';
import { storySprite } from './ui/storyArt';
import { makeTown } from './ui/townView';

const FONT = 'SpdPixel';
const SAVE_GAME = `${SAVE_PREFIX}save`;
const SAVE_CAMPAIGN = `${SAVE_PREFIX}campaign`;
// positions in environment/terrain_features.png (SPD trap visuals: colour + shape * 16)
const TRAP_ART: Partial<Record<TrapType, Pos>> = { pit: { x: 112, y: 32 }, spear: { x: 0, y: 64 }, block: { x: 16, y: 96 }, stones: { x: 16, y: 96 }, closing: { x: 16, y: 96 } };
const CHEST = { x: 64, y: 32 }; // sprites/items.png

const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
const $ = <E extends HTMLElement>(sel: string) => document.querySelector<E>(sel)!;
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function loadImage(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      // one missing picture shouldn't stop the game: draw nothing for it
      console.warn(`Could not load ${path}`);
      resolve(document.createElement('img'));
    };
    img.src = asset(path);
  });
}

const images: Record<string, HTMLImageElement> = {};
let campaign: Campaign | null = null;
let questIndex = 0;
let state: GameState | null = null;
let animating = false;
let anim: { heroIndex: number; at: Pos } | null = null;
type Mode = { type: 'spell'; id: SpellId } | { type: 'disarm' } | { type: 'item'; a: ArtifactId } | { type: 'force' } | { type: 'skill'; id: SkillId } | null;
let mode: Mode = null;

// ---------- saving ----------

function saveAll(): void {
  try {
    if (campaign) localStorage.setItem(SAVE_CAMPAIGN, JSON.stringify(campaign));
    if (state) localStorage.setItem(SAVE_GAME, JSON.stringify({ questIndex, game: JSON.parse(saveText(state)) }));
    else localStorage.removeItem(SAVE_GAME);
  } catch {
    /* storage full or blocked: play on without saving */
  }
}

function loadAll(): void {
  try {
    const c = JSON.parse(localStorage.getItem(SAVE_CAMPAIGN) ?? 'null') as Campaign | null;
    if (c && c.version === 1) campaign = c;
    const g = JSON.parse(localStorage.getItem(SAVE_GAME) ?? 'null') as { questIndex: number; game: unknown } | null;
    const game = g ? loadText(JSON.stringify(g.game)) : null;
    if (campaign && g && game && game.result === 'playing') {
      questIndex = g.questIndex;
      state = game;
    }
  } catch {
    campaign = null;
    state = null;
  }
}

// ---------- drawing the board ----------

function nearFloor(s: GameState, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const c = cellAt(s, x + dx, y + dy);
    if (c !== '#' && c !== '=') return true;
  }
  return false;
}

function drawBoard(): void {
  const canvas = $<HTMLCanvasElement>('#game');
  const ctx = canvas.getContext('2d')!;
  const s = state;
  if (!s) {
    if (!town.isOn()) canvas.width = canvas.height = 1; // in town the canvas is the town's
    return;
  }
  const w = s.width * TILE;
  const h = s.height * TILE;
  const wrap = $('#boardWrap');
  const dpr = window.devicePixelRatio || 1;
  // whole-number zoom keeps pixels even; below 3x that wastes too much room, so allow steps of a half
  const fit = Math.min((wrap.clientWidth * dpr) / w, (wrap.clientHeight * dpr) / h);
  const zoom = fit >= 3 ? Math.floor(fit) : fit < 1 ? fit : Math.floor(fit * 2) / 2; // a small window shows the whole board, never cut off
  canvas.width = Math.round(w * zoom);
  canvas.height = Math.round(h * zoom);
  canvas.style.width = `${canvas.width / dpr}px`;
  canvas.style.height = `${canvas.height / dpr}px`;
  ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);

  const tiles = images[`tiles_${TILESETS[questIndex] ?? 'sewers'}`];
  const tile = (src: Pos, x: number, y: number) => ctx.drawImage(tiles, src.x, src.y, TILE, TILE, x * TILE, y * TILE, TILE, TILE);

  for (let y = 0; y < s.height; y++) {
    for (let x = 0; x < s.width; x++) {
      if (!isRevealed(s, x, y)) continue;
      const c = cellAt(s, x, y);
      const plain = hash(x, y) % 5 !== 0;
      if (c === '#' || c === '=') {
        if (nearFloor(s, x, y)) tile(plain ? T.wall : T.wallAlt, x, y);
        continue;
      }
      tile(plain ? T.floor : T.floorAlt, x, y);
      if (c === ',') {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
      if (c === '>') tile(T.stairs, x, y);
      if (c === '+') tile(T.door, x, y);
      if (c === '/') tile(T.doorOpen, x, y);
      if (c === 'x') tile(T.rubble, x, y);
      if (c === 'I' || c === 'E' || c === 'F') {
        tile(c === 'I' ? T.door : T.door, x, y);
        ctx.fillStyle = c === 'I' ? 'rgba(90,100,120,0.65)' : 'rgba(60,140,60,0.35)'; // iron grey, or the green of a way out
        ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
      }
      if (lockAt(s, x, y)) { // a padlock
        ctx.fillStyle = '#ffd040';
        ctx.fillRect(x * TILE + 6, y * TILE + 8, 5, 4);
        ctx.strokeStyle = '#ffd040';
        ctx.strokeRect(x * TILE + 7.5, y * TILE + 5.5, 2, 3);
      }
      if (inCloud(s, x, y)) {
        ctx.fillStyle = 'rgba(150,60,200,0.45)';
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
      if (s.quest.trapDoors?.some((q) => q.x === x && q.y === y)) { // a wooden hatch
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
        ctx.fillStyle = '#3a220e';
        for (let i = 4; i < 14; i += 3) ctx.fillRect(x * TILE + 2, y * TILE + i, TILE - 4, 1);
      }
      if (chestAt(s, x, y)) ctx.drawImage(images.items, CHEST.x, CHEST.y, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
      const magic = s.quest.magicDoors?.[`${x},${y}`];
      if (magic !== undefined && (c === '+' || c === '/')) {
        ctx.fillStyle = '#c8a0ff';
        ctx.font = `7px ${FONT}, monospace`;
        ctx.fillText(String(magic), x * TILE + 1, y * TILE + 7);
      }
    }
  }
  if (s.boulder?.on && !s.boulder.done && isRevealed(s, s.boulder.x, s.boulder.y)) {
    const b = s.boulder;
    ctx.fillStyle = '#1a120b';
    ctx.beginPath();
    ctx.arc(b.x * TILE + 8, b.y * TILE + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8478';
    ctx.beginPath();
    ctx.arc(b.x * TILE + 8, b.y * TILE + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8a294';
    ctx.fillRect(b.x * TILE + 5, b.y * TILE + 4, 3, 2);
  }
  for (const f of s.furniture) if (isRevealed(s, f.x, f.y)) drawFurniture(ctx, tiles, f);
  for (const t of s.traps) {
    if (!t.found || !isRevealed(s, t.x, t.y)) continue;
    const a = TRAP_ART[t.type];
    if (a) ctx.drawImage(images.terrain_features, a.x, a.y, TILE, TILE, t.x * TILE, t.y * TILE, TILE, TILE);
    else { // a trapped chest: a red mark on it
      ctx.fillStyle = '#ff4040';
      ctx.fillRect(t.x * TILE + 12, t.y * TILE + 1, 3, 3);
    }
  }

  const box = (p: Pos, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(p.x * TILE + 0.5, p.y * TILE + 0.5, TILE - 1, TILE - 1);
  };

  if (!animating && s.result === 'playing' && !mode) {
    for (const path of reachable(s).values()) {
      const p = path[path.length - 1];
      ctx.fillStyle = 'rgba(255,224,102,0.22)';
      ctx.fillRect(p.x * TILE, p.y * TILE, TILE, TILE);
      box(p, 'rgba(255,224,102,0.6)');
    }
  }

  const targets = animating || mode ? [] : attackTargets(s);
  for (const m of s.monsters) {
    if (!isRevealed(s, m.x, m.y)) continue;
    const own = monsterSprite(m.sprite);
    if (own) ctx.drawImage(own, m.x * TILE, m.y * TILE);
    else {
      const [fw, fh] = SPRITE_FRAMES[m.sprite] ?? [12, 15];
      const img = images[m.sprite];
      const dw = Math.min(fw, TILE), dh = Math.min(fh, TILE);
      if (img) ctx.drawImage(img, 0, 0, fw, fh, m.x * TILE + (TILE - dw) / 2, m.y * TILE + TILE - dh, dw, dh);
    }
    if (m.maxBody > 1) {
      ctx.fillStyle = '#400';
      ctx.fillRect(m.x * TILE + 2, m.y * TILE, TILE - 4, 2);
      ctx.fillStyle = '#e33';
      ctx.fillRect(m.x * TILE + 2, m.y * TILE, ((TILE - 4) * m.body) / m.maxBody, 2);
    }
    if (m.asleep) zz(ctx, m);
    if (targets.includes(m)) box(m, '#ff4040');
  }

  for (const a of s.allies ?? []) {
    const pic = monsterSprite(a.sprite) ?? storySprite(a.sprite);
    if (pic && isRevealed(s, a.x, a.y)) ctx.drawImage(pic, a.x * TILE, a.y * TILE);
  }
  s.heroes.forEach((hero, i) => {
    if (hero.down) return;
    const at = anim && anim.heroIndex === i ? anim.at : hero;
    if (i === s.turn.hero && s.result === 'playing') {
      ctx.fillStyle = 'rgba(255,224,102,0.35)';
      ctx.beginPath();
      ctx.ellipse(at.x * TILE + 8, at.y * TILE + 14, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (hero.stoneTurns) ctx.filter = 'grayscale(1) brightness(1.2)';
    ctx.drawImage(heroSprite(hero.id, hero.look ?? DEFAULT_LOOKS[hero.id], hero), at.x * TILE, at.y * TILE);
    ctx.filter = 'none';
    if (hero.asleep) zz(ctx, at);
  });

  if (mode?.type === 'spell') {
    const t = spellTargets(s, mode.id);
    t.heroes.forEach((x) => box(x, '#60ff80'));
    t.monsters.forEach((m) => box(m, '#c070ff'));
  } else if (mode?.type === 'disarm') {
    disarmTargets(s).forEach((t) => box(t, '#ffe066'));
  } else if (mode?.type === 'item') {
    itemTargets(s, mode.a).forEach((m) => box(m, '#ff8040'));
  } else if (mode?.type === 'force') {
    forceTargets(s).forEach((p) => box(p, '#ffe066'));
  } else if (mode?.type === 'skill') {
    skillTargets(s, mode.id).forEach((x) => box(x, 'kind' in x ? '#ff8040' : '#60ff80'));
  }
}

function zz(ctx: CanvasRenderingContext2D, p: Pos): void {
  ctx.fillStyle = '#aaf';
  ctx.font = `6px ${FONT}, monospace`;
  ctx.fillText('z', p.x * TILE + 11, p.y * TILE + 4);
}

// ---------- the side panel ----------

const FACE_SVG: Record<Face, string> = {
  hit: '<svg viewBox="0 0 10 10"><path d="M2 8 L8 2 M6 2 H8 V4 M2.5 6 L4 7.5 M1.5 8.5 L2.5 7.5" stroke="#b01818" stroke-width="1.3" fill="none"/></svg>',
  heroShield: '<svg viewBox="0 0 10 10"><path d="M5 1 L8.5 2.5 V5 C8.5 7 6.5 8.5 5 9 C3.5 8.5 1.5 7 1.5 5 V2.5 Z" fill="#fff" stroke="#333" stroke-width="0.8"/></svg>',
  monsterShield: '<svg viewBox="0 0 10 10"><path d="M5 1 L8.5 2.5 V5 C8.5 7 6.5 8.5 5 9 C3.5 8.5 1.5 7 1.5 5 V2.5 Z" fill="#222" stroke="#000" stroke-width="0.8"/></svg>',
};

function diceHtml(faces: Face[], counts: Face): string {
  return faces.map((f) => `<span class="die${f === counts ? ' used' : ''}">${FACE_SVG[f]}</span>`).join('');
}

function button(label: string, enabled: boolean, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.textContent = label;
  // Buttons inside an open window (Close above all) never wait for a walk or dice roll to finish.
  const inWindow = $('#overlay').classList.contains('show');
  b.disabled = !enabled || (animating && !inWindow);
  if (cls) b.className = cls;
  b.onclick = onClick;
  return b;
}

function act(fn: () => unknown): void {
  fn();
  mode = null;
  saveAll();
  render();
}

/** A hero (in a quest) or a kit (between quests) drawn big, with their look and gear. */
/** How a hero looks before the campaign starts: their starting weapon and armour. */
const startKit = (id: HeroId): Kit => startingKits(defaultSpells().wren, defaultSpells().ossian, [id])[0];

function heroPic(who: Kit | GameState['heroes'][number], scale = 3): HTMLCanvasElement {
  const pic = document.createElement('canvas');
  pic.className = 'pic';
  pic.width = 16;
  pic.height = 16;
  pic.style.width = `${16 * scale}px`;
  pic.style.height = `${16 * scale}px`;
  pic.getContext('2d')!.drawImage(heroSprite(who.id, who.look ?? DEFAULT_LOOKS[who.id], who), 0, 0);
  return pic;
}

// ---------- spell cards ----------

function spellFace(id: SpellId, scroll = false): CardFace {
  const sp = spellDef(id);
  return {
    kind: 'spell', id, colour: GROUP_COLOURS[sp.group], label: `${scroll ? 'Scroll: ' : ''}${sp.name}`, name: sp.name,
    type: `${GROUP_NAMES[sp.group]} spell${scroll ? ' on a scroll' : ''}`, text: SPELL_HELP[id],
    notes: [sp.target === 'hero' ? 'Cast on a hero you can see, or yourself.' : 'Cast at a monster you can see.',
      scroll ? 'Used up when cast. Casting is your action.' : 'Once per quest. Casting is your action.'],
  };
}

/** A card in the hand of the hero whose turn it is. `why`: the reason it can't be played now ('' when it can). */
interface HandCard { face: CardFace; why: string; play: () => void; button: boolean }

function cardsOf(s: GameState): HandCard[] {
  const h = activeHero(s);
  const cards: HandCard[] = [];
  const busy = h.asleep ? 'Asleep' : s.turn.acted ? 'Already acted' : '';
  for (const id of h.spells) cards.push({ face: spellFace(id), why: busy, play: () => openSpell(id), button: true });
  const active = skillButtons(h);
  for (const k of [...active, ...heroSkills(h.id).filter((x) => !active.includes(x))]) {
    const own = active.includes(k);
    cards.push({
      face: {
        kind: 'skill', id: k.id, colour: KIND_COLOURS.skill, label: k.name, name: k.name, type: `${heroDef(h.id).role}'s skill`, text: k.text,
        notes: [{ free: "Doesn't use your action.", action: 'This is your action.', auto: 'Happens by itself.', passive: 'Always on.' }[k.use]],
      },
      why: own ? skillWhyNot(s, k.id) : k.use === 'passive' ? 'Always on' : k.use !== 'auto' ? 'Not now' : skillSpent(h, k.id) ? 'Used' : 'By itself',
      button: own,
      play: () => {
        if (!k.target) { act(() => useSkill(s, k.id)); return; }
        const t = skillTargets(s, k.id);
        if (t.length === 1) act(() => useSkill(s, k.id, 'kind' in t[0] ? t[0].id : s.heroes.indexOf(t[0])));
        else { mode = { type: 'skill', id: k.id }; render(); }
      },
    });
  }
  for (const a of new Set(h.artifacts)) {
    const n = h.artifacts.filter((x) => x === a).length;
    const t = itemTargets(s, a);
    const ring = a === 'homingring' && canUseRing(s), dust = a === 'slipawaydust' && canUseDust(s);
    const can = t.length > 0 || ring || dust;
    const thing = ARTIFACTS[a];
    cards.push({
      face: {
        kind: 'artifact', id: a, colour: KIND_COLOURS.artifact, name: thing.name, type: 'Artifact', text: thing.text, notes: [],
        label: `${!can ? '' : ring ? 'Use the ' : a === 'throwingdagger' ? 'Throw ' : 'Use '}${thing.name}${n > 1 ? ` (${n})` : ''}`,
      },
      why: can ? '' : ' ', button: can,
      play: () => {
        if (ring) act(() => useHomingRing(s));
        else if (dust) act(() => useDust(s));
        else if (t.length === 1) act(() => useItem(s, a, t[0].id));
        else { mode = { type: 'item', a }; render(); }
      },
    });
  }
  for (const id of h.scrolls ?? []) cards.push({ face: spellFace(id, true), why: busy, play: () => openSpell(id), button: true });
  h.potions.forEach((p, i) => cards.push({
    face: { kind: 'potion', id: p, colour: KIND_COLOURS.potion, label: `Drink ${POTIONS[p].name}`, name: POTIONS[p].name, type: 'Potion', text: POTIONS[p].text, notes: ['Used up when you drink it.'] },
    why: '', play: () => act(() => drinkPotion(s, i)), button: true,
  }));
  return cards;
}

/** A card to read, when it can't be played (or Examine is on). */
function openCard(c: HandCard): void {
  hideTip();
  if (animating) return;
  const box = windowBox();
  box.append(bigCard(c.face));
  if (c.why.trim()) box.append(el('p', `${esc(c.why)}.`));
  const row = el('div', '', 'row center');
  row.append(button('Close', true, closeWindow, 'main'));
  box.append(row);
}

// The hand can be hidden; then the same things are plain buttons in the panel.
const HAND_KEY = 'aqboard.hand';
let handShown = innerHeight >= 520;
try { const kept = localStorage.getItem(HAND_KEY); if (kept) handShown = kept === 'shown'; } catch { /* no storage: the default */ }
let handOf = -1; // whose hand was drawn last

function drawHand(s: GameState, actions: HTMLElement, scrolled: number): void {
  const hand = el('div', '', 'hand');
  hand.id = 'hand';
  const cards = cardsOf(s);
  for (const c of cards) {
    const b = handCard(c.face, c.why.trim());
    const chosen = mode && ((mode.type === 'spell' && mode.id === c.face.id) || (mode.type === 'skill' && mode.id === c.face.id) || (mode.type === 'item' && mode.a === c.face.id));
    if (chosen) b.classList.add('chosen');
    if (c.why && c.why !== 'Always on' && c.why !== 'By itself') b.classList.add('dim');
    b.disabled = animating || mode !== null;
    b.onclick = () => {
      hideTip();
      if (examining) { setExamining(false); openCard(c); }
      else if (!c.button || (c.why && c.face.kind !== 'spell')) openCard(c);
      else c.play();
    };
    b.onmouseenter = () => showTip(c.face, b);
    b.onmouseleave = hideTip;
    hand.append(b);
  }
  if (!cards.length) hand.append(el('div', `${esc(heroName(activeHero(s)))} has no cards.`, 'noCards'));
  hand.addEventListener('wheel', (e) => { if (!e.deltaX) hand.scrollLeft += e.deltaY; }, { passive: true }); // the mouse wheel goes sideways here
  actions.append(hand);
  if (handOf === s.turn.hero) hand.scrollLeft = scrolled;
  handOf = s.turn.hero;
}

let tip: HTMLElement | null = null;
function showTip(face: CardFace, near: HTMLElement): void {
  hideTip();
  if (!matchMedia('(hover: hover)').matches) return; // a finger can't hover: tap Examine, then the card
  tip = bigCard(face);
  tip.classList.add('tip');
  document.body.append(tip);
  const r = near.getBoundingClientRect();
  const tr = tip.getBoundingClientRect();
  tip.style.left = `${Math.max(4, Math.min(innerWidth - tr.width - 4, r.left + r.width / 2 - tr.width / 2))}px`;
  const above = r.top - tr.height - 6;
  tip.style.top = `${above > 4 || r.bottom + tr.height + 6 > innerHeight ? Math.max(4, above) : r.bottom + 6}px`;
}
function hideTip(): void {
  tip?.remove();
  tip = null;
}

function openSpell(id: SpellId): void {
  hideTip();
  if (animating) return;
  const s = state!;
  const h = activeHero(s);
  const box = windowBox();
  box.append(bigCard(spellFace(id, !h.spells.includes(id))));
  const row = el('div', '', 'row center');
  const t = spellTargets(s, id);
  const can = t.heroes.length + t.monsters.length > 0;
  row.append(
    button(can ? 'Cast it' : s.turn.acted ? 'You already did your action' : 'Nobody to cast it on', can, () => {
      closeWindow();
      mode = { type: 'spell', id };
      render();
    }, 'main'),
    button('Close', true, closeWindow),
  );
  box.append(row);
}

function renderPanel(): void {
  const s = state!;
  const h = activeHero(s);
  const name = heroName(h);
  $('#turn').textContent = s.result === 'playing' ? `${name}'s turn` : s.result === 'won' ? 'Quest complete!' : 'Quest failed';

  let help = '';
  if (s.result === 'playing') {
    if (mode?.type === 'spell') help = `Tap who to cast ${spellDef(mode.id).name} on.`;
    else if (mode?.type === 'disarm') help = 'Tap the trap to disarm.';
    else if (mode?.type === 'item') help = `Tap a monster to use the ${ARTIFACTS[mode.a].name} on.`;
    else if (mode?.type === 'force') help = 'Tap the locked door to try.';
    else if (mode?.type === 'skill') help = `Tap who to use ${skillDef(mode.id).name} on.`;
    else if (s.turn.moveRoll && !s.turn.moved) help = `Tap a yellow square to walk there: ${s.turn.stepsLeft} square${s.turn.stepsLeft === 1 ? '' : 's'} left. You can stop on the way and look around.`;
    else if (attackTargets(s).length) help = 'Tap a monster with a red box to attack it.';
    else if (!s.turn.moveRoll && !s.turn.moved) help = s.turn.acted ? 'Tap the dice to roll and move, or end your turn.' : 'Tap the dice to roll and move, or do your action first.';
    else help = s.turn.acted ? 'End your turn.' : 'Do an action, or end your turn.';
    const left = goalsLeft(s);
    help += left.length ? ` Goal: ${left.join(', ')}.` : s.quest.win?.exit ? ' Goal: everyone leaves by the exit door (end your turn on it).' : s.quest.win?.reach !== false ? ' Goal: everyone gets back to the stairs (end your turn on them).' : '';
  }
  $('#turnHelp').textContent = help;

  const actions = $('#actions');
  hideTip();
  const scrolled = $('#hand')?.scrollLeft ?? 0;
  actions.replaceChildren();
  if (s.result === 'playing') {
    if (mode) {
      actions.append(button('Cancel', true, () => { mode = null; render(); }, 'main'));
    } else {
      const roll = s.turn.moveRoll;
      const row = (...b: HTMLButtonElement[]) => {
        const d = document.createElement('div');
        d.className = 'row';
        d.append(...b);
        actions.append(d);
      };
      row(
        button(roll ? (s.turn.moved ? 'Move done' : `Steps left: ${s.turn.stepsLeft}`) : 'Roll to move', !roll && !s.turn.moved, doRoll, !roll && !s.turn.moved ? 'main' : ''),
        button('End turn', true, () => act(() => endTurn(s)), roll || s.turn.acted ? 'main' : ''),
      );
      row(
        button('Search treasure', canSearchTreasure(s), () => act(() => searchTreasure(s))),
        button('Search traps', canSearch(s), () => act(() => searchTraps(s))),
        button('Search secret doors', canSearch(s), () => act(() => searchSecretDoors(s))),
      );
      const disarms = disarmTargets(s);
      if (disarms.length) row(button('Disarm a trap', true, () => {
        if (disarms.length === 1) act(() => disarm(s, disarms[0].x, disarms[0].y));
        else { mode = { type: 'disarm' }; render(); }
      }));
      const h = activeHero(s);
      const gifts = thirstyWolf(s) ? wolfPotions(h) : [];
      if (gifts.length) row(...gifts.map((i) => button(`Give the wolf a ${POTIONS[h.potions[i]].name}`, true, () => act(() => givePotion(s, i)))));
      const locks = forceTargets(s);
      if (locks.length) row(button('Try the locked door', true, () => {
        if (locks.length === 1) act(() => forceDoor(s, locks[0].x, locks[0].y));
        else { mode = { type: 'force' }; render(); }
      }));
      if (!handShown) {
        const cards = cardsOf(s).filter((c) => c.button);
        for (const kind of ['spell', 'skill', 'artifact', 'potion']) {
          const those = cards.filter((c) => c.face.kind === kind);
          if (those.length) row(...those.map((c) => {
            const spell = kind === 'spell';
            const b = button(c.why && !spell ? `${c.face.label} (${c.why.toLowerCase()})` : c.face.label, spell || !c.why, () => { hideTip(); c.play(); }, spell || kind === 'skill' ? kind : '');
            b.onmouseenter = () => showTip(c.face, b);
            b.onmouseleave = hideTip;
            if (c.why) b.classList.add('dim');
            return b;
          }));
        }
      }
    }
    if (handShown) drawHand(s, actions, scrolled);
  }

  const r = s.lastRoll;
  $('#dice').innerHTML = r
    ? `<div class="diceRow">${esc(r.attacker)} attacks: ${diceHtml(r.attackFaces, 'hit')}</div>` +
      `<div class="diceRow">${esc(r.defender)} defends: ${diceHtml(r.defendFaces, r.defenderIsHero ? 'heroShield' : 'monsterShield')}</div>` +
      `<div>${r.damage ? `${r.damage} Body lost` : 'No damage'}</div>`
    : '<div>Fights show their dice here.</div>';

  const heroes = $('#heroes');
  heroes.replaceChildren();
  s.heroes.forEach((hero, i) => {
    const def = heroDef(hero.id);
    const card = document.createElement('div');
    card.className = `hero${i === s.turn.hero && s.result === 'playing' ? ' active' : ''}${hero.down ? ' down' : ''}`;
    const info = document.createElement('div');
    const status = hero.held ? ' (captured)' : hero.escaped ? ' (out)' : hero.down ? ' (fallen)' : hero.asleep ? ' (asleep)' : hero.skipTurn ? ' (dizzy)' : hero.commanded ? ' (spellbound)' : hero.feared ? ' (afraid)' : hero.shape ? ` (${hero.shape})` : '';
    const ranged = rangedDice(hero);
    info.innerHTML =
      `<div class="name">${def.name}${status}</div>` +
      `<div class="stats">Body ${hero.body}/${hero.maxBody} · Mind ${hero.mind} · Gold ${hero.gold}<br>` +
      `Attack ${attackDice(hero) + hero.bonusAttack}${ranged ? ` (${WEAPONS[hero.weapon].thrown ? 'throw' : 'bow'} ${ranged})` : ''} · Defend ${defendDice(hero)}` +
      `${hero.spells.length ? ` · ${hero.spells.length} spells` : ''}</div>` +
      `<div class="bar"><div style="width:${(100 * hero.body) / hero.maxBody}%"></div></div>`;
    card.title = `${WEAPONS[hero.weapon].name}${hero.armour.map((a) => `, ${ARMOUR[a].name}`).join('')}` +
      `${hero.artifacts.map((a) => `, ${ARTIFACTS[a].name}`).join('')}` +
      heroSkills(hero.id).map((k) => `\n${k.name}${skillSpent(hero, k.id) && k.use !== 'passive' ? ' (used)' : ''}: ${k.text}`).join('');
    card.append(heroPic(hero), info);
    heroes.append(card);
  });

  const hired = (s.allies ?? []).filter((a) => a.hire);
  if (hired.length) {
    heroes.append(el('div', `Helpers: ${hired.map((a) => `${a.name} (Body ${a.body}, with ${esc(heroName(s.heroes[a.follows]))})`).join(' · ')}`, 'helperLine'));
  }

  const log = $('#log');
  log.innerHTML = s.log.slice(-40).map((l) => `<div>${esc(l)}</div>`).join('');
  log.scrollTop = log.scrollHeight;
}

function render(): void {
  $('#app').className = innerWidth > innerHeight * 1.15 ? 'wide' : 'tall';
  $('#panel').style.display = state ? '' : 'none';
  $('#app').classList.toggle('withHand', handShown && state?.result === 'playing');
  $('#cardsButton').classList.toggle('on', handShown);
  if (state) renderPanel();
  drawBoard();
  if (state && !animating) {
    const t = state.turn;
    showDice($('#moveDice'), state.result === 'playing' ? t.moveRoll : null, t.moved ? 'Move done' : t.moveRoll ? `${t.stepsLeft} left` : 'Tap to roll',
      state.result === 'playing' && !t.moveRoll && !t.moved);
  }
  $('#moveDice').style.display = state && state.result === 'playing' ? '' : 'none';
  if (state && state.result !== 'playing') showEnd();
}

// ---------- windows ----------

function windowBox(): HTMLElement {
  const o = $('#overlay');
  const box = o.querySelector<HTMLElement>('.box')!;
  box.replaceChildren();
  box.classList.remove('scene');
  story = null;
  o.classList.add('show');
  return box;
}
/** A window with a scene on top: heading, stage, story text. `q` picks the look of the place. */
let story: { finish: () => boolean } | null = null;
function sceneWindow(q: number, title: string, shots: Shot[], text: string): HTMLElement {
  const box = windowBox();
  box.classList.add('scene');
  box.append(el('h1', esc(title)));
  const kits = campaign!.kits;
  story = mountScene(box, shots, withNames(text, kits.map((k) => k.name || heroDef(k.id).name)), {
    tiles: images[`tiles_${TILESETS[q] ?? 'sewers'}`], items: images.items,
    party: kits.map((k) => heroSprite(k.id, k.look ?? DEFAULT_LOOKS[k.id], k)),
  });
  return box;
}
function closeWindow(): void {
  $('#overlay').classList.remove('show');
}
function el(tag: string, html = '', cls = ''): HTMLElement {
  const e = document.createElement(tag);
  e.innerHTML = html;
  if (cls) e.className = cls;
  return e;
}

function showTitle(): void {
  state = null;
  town.stop();
  render();
  const box = windowBox();
  box.append(el('h1', 'AdventurerQuest'), el('p', 'Four heroes, one dungeon at a time. Play alone with all four, or pass the screen around: one player per hero.'));
  const row = el('div', '', 'row center');
  if (campaign) row.append(button('Continue', true, showCampaign, 'main'));
  row.append(button('New campaign', true, showNewCampaign, campaign ? '' : 'main'));
  box.append(row);
  box.append(el('p', '<small>Free software under the GPLv3, with art from Pixel Dungeon and Shattered Pixel Dungeon (GPLv3). '
    + '<a href="https://github.com/paupackard-sketch/adventurerquest" target="_blank" rel="noopener">Source code and credits</a>.</small>'));
}

let pickParty: HeroId[] = [...CLASSIC_PARTY];
let pickSlot = 0;

/** All twelve heroes, each with a button to put them in the chosen place. */
function heroList(placeOf: (id: HeroId) => number, slot: number, pick: (id: HeroId, where: number) => void, kitOf: (id: HeroId) => Kit = startKit): HTMLElement {
  const list = el('div', '', 'heroList');
  for (const h of HEROES) {
    const where = placeOf(h.id);
    const kit = kitOf(h.id);
    const line = el('div', '', `heroLine${where >= 0 ? ' chosen' : ''}`);
    line.append(heroPic(kit, 3), el('div', `<b>${esc(kit.name || h.name)} the ${h.role}</b>${h.from ? ` <small>(${esc(h.from)})</small>` : ''}${kit.gold ? ` <small>${kit.gold} gold</small>` : ''}<br>`
      + `<small>Attack ${h.attack} · Defend ${h.defend} · Body ${h.body} · Mind ${h.mind}<br>${esc(h.text ?? '')}`
      + `${heroSkills(h.id).length ? `<br><i>${heroSkills(h.id).map((k) => esc(k.name)).join(' · ')}</i>` : ''}</small>`));
    line.title = heroSkills(h.id).map((k) => `${k.name}: ${k.text}`).join('\n');
    line.append(button(where === slot ? 'Chosen' : where >= 0 ? 'Swap in' : 'Choose', where !== slot, () => pick(h.id, where)));
    list.append(line);
  }
  return list;
}

/** Step 1 of a new campaign: the four heroes. Tap a place in the party, then the hero to put there. */
function showNewCampaign(): void {
  const box = windowBox();
  box.append(el('h1', 'Choose your heroes'),
    el('p', 'Tap one of the four places, then the hero you want there. The first four are the heroes of the first box; the others come from the later quest books and hero packs.'));
  const party = el('div', '', 'row center');
  pickParty.forEach((id, i) => {
    const b = document.createElement('button');
    b.className = `partySlot${i === pickSlot ? ' on' : ''}`;
    b.append(heroPic(startKit(id), 3), el('div', `${heroDef(id).name}<br><small>${heroDef(id).role}</small>`));
    b.onclick = () => { pickSlot = i; showNewCampaign(); };
    party.append(b);
  });
  box.append(party);
  const list = heroList((id) => pickParty.indexOf(id), pickSlot, (id, where) => {
    if (where >= 0) pickParty[where] = pickParty[pickSlot]; // swap places
    pickParty[pickSlot] = id;
    pickSlot = (pickSlot + 1) % 4;
    showNewCampaign();
  });
  box.append(list);
  const row = el('div', '', 'row center');
  row.append(button('Next', true, () => showChooseSpells(), 'main'),
    button('First box four', true, () => { pickParty = [...CLASSIC_PARTY]; pickSlot = 0; showNewCampaign(); }),
    button('Back', true, showTitle));
  box.append(row);
}

/** Step 2: the spell groups of the Ranger and the Wizard, if they are in the party. */
function showChooseSpells(): void {
  const party = [...pickParty];
  const begin = (g: SpellGroup) => {
    campaign = newCampaign(g, party);
    state = null;
    saveAll();
    showCampaign();
  };
  const wren = party.includes('wren');
  const ossian = party.includes('ossian');
  if (!wren && !ossian) { begin('earth'); return; }
  const box = windowBox();
  box.append(el('h1', 'Choose the spells'), el('p', wren
    ? `Wren the Ranger knows one group of spells${ossian ? ', and Ossian the Wizard the other three' : ''}. Pick Wren's group:`
    : 'Ossian the Wizard knows three of the four groups of spells. Pick the group he leaves out:'));
  for (const g of SPELL_GROUPS) {
    const list = SPELLS.filter((sp) => sp.group === g).map((sp) => `<b>${sp.name}</b>: ${sp.text}`).join('<br>');
    const b = button(wren ? `Wren takes ${GROUP_NAMES[g as SpellGroup]}` : `Ossian leaves out ${GROUP_NAMES[g as SpellGroup]}`, true, () => begin(g), g === 'earth' ? 'main' : '');
    box.append(b, el('p', `<small>${list}</small>`, 'spellList'));
  }
  box.append(button('Back', true, showNewCampaign));
}

// ---------- town ----------

let walking = false; // out in the streets, not in the quest list: windows then lead back to town
const town = makeTown({
  canvas: $<HTMLCanvasElement>('#game'),
  bar: $('#townBar'),
  campaign: () => campaign,
  art: () => ({
    tiles: images.tiles_sewers, items: images.items,
    hero: (who) => {
      const c = campaign!;
      const kit = typeof who === 'number' ? c.kits[who] : kitAtHome(who!);
      return heroSprite(kit.id, kit.look ?? DEFAULT_LOOKS[kit.id], kit);
    },
  }),
  busy: () => $('#overlay').classList.contains('show'),
  does: (deed, spot) => {
    if (deed === 'quests') showCampaign();
    else if (deed === 'armoury') showArmoury(0);
    else if (deed === 'tavern') showTavern(0);
    else if (deed === 'looks') showLooks(0);
    else showHome(0, spot?.hero);
  },
});

/** A hero's things as they are now: in the party, waiting at home, or (never played yet) a fresh start. */
const kitAtHome = (id: HeroId): Kit => campaign!.kits.find((k) => k.id === id) ?? campaign!.bench?.find((k) => k.id === id) ?? startKit(id);
const backButton = () => (walking ? button('Back to town', true, closeWindow, 'main') : button('Back to the campaign', true, showCampaign, 'main'));

/** Tabs with the four heroes on top of a window. */
function heroTabs(heroIndex: number, open: (i: number) => void): HTMLElement {
  const tabs = el('div', '', 'row center');
  campaign!.kits.forEach((k, i) => tabs.append(button(k.name || heroDef(k.id).name, i !== heroIndex, () => open(i), i === heroIndex ? 'main' : '')));
  return tabs;
}

function showTavern(heroIndex: number): void {
  const c = campaign!;
  const kit = c.kits[heroIndex];
  const nameOf = (k: Kit) => esc(k.name || heroDef(k.id).name);
  const box = windowBox();
  box.append(el('h1', "The Lamplighter's Rest"), el('p', 'Helpers for hire, for one quest. A helper follows the hero who pays, and moves and fights right after them. '
    + `They take no treasure, and the gold is gone even if they fall. If they come home, you can keep them for the next quest for ${KEEP_HELPER} gold.`));
  const waiting = (c.helpers ?? []).filter((h) => !h.paid);
  const paid = payingHelpers(c);
  if (paid.length) box.append(el('p', `Coming along (${paid.length} of ${MOST_HELPERS}): ${paid.map((h) => `<b>${helperDef(h.id).name}</b> with ${nameOf(keeperOf(c, h))}`).join(', ')}.`));
  const table = el('div', '', 'heroList');
  const line = (id: (typeof HELPERS)[number]['id'], text: string, b: HTMLButtonElement) => {
    const l = el('div', '', 'heroLine');
    l.append(picCanvas(storySprite(id), 3), el('div', text), b);
    table.append(l);
  };
  for (const h of waiting) {
    const payer = keeperOf(c, h);
    const can = payer.gold >= KEEP_HELPER && paid.length < MOST_HELPERS;
    line(h.id, `<b>${helperDef(h.id).name}</b><br><small>Back from the last quest with ${nameOf(payer)}. Leaves town when you set out, unless you keep them.</small>`,
      button(can ? `Keep (${KEEP_HELPER} gold)` : paid.length >= MOST_HELPERS ? 'The party is full' : 'Not enough gold', can, () => { keepHelper(c, h); saveAll(); showTavern(heroIndex); }));
  }
  box.append(el('p', 'Who pays?'), heroTabs(heroIndex, showTavern), el('p', `${nameOf(kit)} has ${kit.gold} gold.`));
  for (const h of HELPERS) {
    const why = whyNotHire(c, kit, h.id);
    line(h.id, `<b>${h.name}</b> (${h.cost} gold)<br><small>Move ${h.move} · Attack ${h.attack} · Defend ${h.defend} · Body ${h.body} · Mind ${h.mind}<br>${h.text}</small>`,
      button(why ?? 'Hire', !why, () => { hire(c, kit, h.id); saveAll(); showTavern(heroIndex); }));
  }
  box.append(table, backButton());
}

/** The home base: another hero for a place in the party. */
function showHome(slot: number, wanted?: HeroId, notes: string[] = []): void {
  const c = campaign!;
  const box = windowBox();
  box.append(el('h1', 'Home'), el('p', wanted
    ? `${esc(kitAtHome(wanted).name || heroDef(wanted).name)} is ready to go. Whose place will they take?`
    : 'Tap one of the four places, then the hero you want there. Whoever stays at home keeps their gold and gear.'));
  notes.forEach((n) => box.append(el('p', `<b>${esc(n)}</b>`)));
  const swap = (i: number, id: HeroId) => {
    const said = swapHero(c, i, id);
    saveAll();
    showHome(i, undefined, said);
  };
  const party = el('div', '', 'row center');
  c.kits.forEach((k, i) => {
    const b = document.createElement('button');
    b.className = `partySlot${!wanted && i === slot ? ' on' : ''}`;
    b.append(heroPic(k, 3), el('div', `${esc(k.name || heroDef(k.id).name)}<br><small>${heroDef(k.id).role}</small>`));
    b.onclick = () => (wanted ? swap(i, wanted) : showHome(i));
    party.append(b);
  });
  box.append(party);
  const druid = c.kits.find((k) => k.id === 'druid');
  if (druid && !wanted) {
    const along = wolfComes(c), why = along ? null : whyNoWolf(c), name = esc(druid.name || heroDef('druid').name);
    const line = el('div', '', 'heroLine');
    line.append(picCanvas(storySprite('wolf'), 3),
      el('div', `<b>${name}'s wolf</b> (${along ? 'comes along' : 'stays at home'})<br><small>Move ${WOLF.move} · Attack ${WOLF.attack} · Defend ${WOLF.defend} · Body ${WOLF.body} · Mind ${WOLF.mind}</small>`),
      button(along ? 'Stay home' : why ?? 'Bring along', !why, () => { callWolf(c, !along); saveAll(); showHome(slot); }));
    const wolf = el('div', '', 'heroList');
    wolf.append(line);
    box.append(wolf, el('p', `<small>${WOLF.text} It moves and fights by itself, right after ${name}. It costs nothing, takes one of the ${MOST_HELPERS} places for helpers, and is well again for the next quest if it falls.</small>`));
  }
  if (!wanted) box.append(heroList((id) => c.kits.findIndex((k) => k.id === id), slot, (id) => swap(slot, id), kitAtHome));
  const row = el('div', '', 'row center');
  row.append(button('Change looks', true, () => showLooks(slot)), backButton());
  box.append(row);
}

function showCampaign(): void {
  state = null;
  walking = false;
  town.start();
  saveAll();
  render();
  const c = campaign!;
  const box = windowBox();
  box.append(el('h1', 'The Campaign'));
  const gold = c.kits.map((k) => `${k.name || heroDef(k.id).name} ${k.gold}`).join(' · ');
  box.append(el('p', `Gold: ${gold}`));
  if (c.helpers?.length) {
    const some = (paid: boolean) => c.helpers!.filter((h) => h.paid === paid).map((h) => helperDef(h.id).name).join(', ');
    box.append(el('p', [some(true) && `Coming along: ${some(true)}.`, some(false) && `Waiting at the tavern to hear if you keep them: ${some(false)}.`].filter(Boolean).join(' ')));
  }
  if (!whyNoWolf(c) && !wolfComes(c)) box.append(el('p', "The druid's wolf waits at the home base. It can come along for free."));
  const walk = el('div', '', 'row center');
  walk.append(button('Walk around town', true, () => { walking = true; closeWindow(); }));
  box.append(walk);
  const list = el('div', '', 'questList');
  QUESTS.forEach((q, i) => {
    if (q.pack && q.pack !== QUESTS[i - 1]?.pack) list.append(el('h2', esc(q.pack)));
    const done = c.completed.includes(q.id);
    const open = done || i <= c.current;
    const b = button(`${i + 1}. ${q.title}${done ? ' ✓' : ''}`, open, () => startQuest(i), i === c.current && !done ? 'main' : '');
    list.append(b);
  });
  box.append(list);
  const row = el('div', '', 'row center');
  row.append(button('Heroes', true, () => showLooks(0)), button('Armoury', true, () => showArmoury(0)),
    button('Tavern', true, () => showTavern(0)), button('Home base', true, () => showHome(0)), button('Title screen', true, showTitle));
  box.append(row);
}

function showArmoury(heroIndex: number): void {
  const c = campaign!;
  const kit = c.kits[heroIndex];
  const def = heroDef(kit.id);
  const box = windowBox();
  box.append(el('h1', 'The Armoury'));
  box.append(heroTabs(heroIndex, showArmoury));
  const head = el('div', '', 'row center');
  head.append(heroPic(kit, 4), el('div', `<b>${kit.name || def.name} the ${def.role}</b><br>Gold: ${kit.gold}<br>` +
    `Weapon: ${WEAPONS[kit.weapon].name}<br>Armour: ${kit.armour.map((a) => ARMOUR[a].name).join(', ') || 'none'}` +
    `${kit.artifacts.length ? `<br>Treasures: ${kit.artifacts.map((a) => ARTIFACTS[a].name).join(', ')}` : ''}` +
    `${kit.potions.length ? `<br>Potions: ${kit.potions.map((p) => POTIONS[p].name).join(', ')}` : ''}` +
    `${kit.scrolls?.length ? `<br>Scrolls: ${kit.scrolls.map((id) => spellDef(id).name).join(', ')}` : ''}`));
  box.append(head);
  const table = el('div', '', 'shop');
  const item = (it: ShopItem, label: string, cost: number, text: string) => {
    const why = whyNot(kit, it);
    const line = el('div', `<span><b>${label}</b> (${cost} gold): ${text}</span>`, 'shopLine');
    line.append(button(why ?? 'Buy', !why, () => { buy(kit, it); saveAll(); showArmoury(heroIndex); }));
    table.append(line);
  };
  (Object.keys(WEAPONS) as WeaponId[]).filter((id) => !WEAPONS[id].notSold && (!WEAPONS[id].only || WEAPONS[id].only!.includes(kit.id))).forEach((id) => {
    const w = WEAPONS[id];
    const notes = [w.diagonal && 'attacks diagonally', w.ranged && 'shoots, not at a monster next to you', w.shoots && 'also shoots at monsters in sight', w.thrown && 'can be thrown at a monster in sight, then it is lost', w.twoHanded && 'two hands'].filter(Boolean).join(', ');
    item({ kind: 'weapon', id }, w.name, w.cost, `${w.dice} attack ${w.dice === 1 ? 'die' : 'dice'}${notes ? `; ${notes}` : ''}.`);
  });
  (Object.keys(ARMOUR) as ArmourId[]).forEach((id) => item({ kind: 'armour', id }, ARMOUR[id].name, ARMOUR[id].cost, ARMOUR[id].text));
  if (QUESTS.findIndex((q) => q.pack) >= 0 && c.current >= QUESTS.findIndex((q) => q.pack)) { // the dwarves sell potions from the second book on
    SHOP_POTIONS.forEach((p) => item({ kind: 'potion', id: p.id }, POTIONS[p.id].name, p.cost, POTIONS[p.id].text));
  }
  box.append(table);
  box.append(backButton());
}

function startQuest(i: number): void {
  questIndex = i;
  town.stop();
  const c = campaign!;
  const along = helpersFor(c, QUESTS[i]);
  if (along.length || !payingHelpers(c).length) c.helpers = payingHelpers(c); // whoever wasn't kept leaves town
  state = newGame(QUESTS[i], (Date.now() ^ (Math.random() * 1e9)) >>> 0, c.kits, along);
  mode = null;
  endShown = false;
  saveAll();
  const q = QUESTS[i];
  const box = sceneWindow(i, q.title, SCENES[q.id].before, q.intro);
  const names = campaign!.kits.map((k) => k.name || heroDef(k.id).name);
  box.append(el('p', `<b>Goal:</b> ${esc(withNames(q.goal, names))}`));
  box.append(button('Begin', true, () => { closeWindow(); render(); }, 'main'));
  render();
}

let endShown = false;
function showEnd(): void {
  if (endShown || !state || !campaign) return;
  endShown = true;
  const s = state;
  const q = QUESTS[questIndex];
  const notes = finishQuest(campaign, s, questIndex, QUESTS.length, q.reward?.gold ?? 0);
  const gold = s.heroes.reduce((a, h) => a + h.gold, 0);
  state = null;
  saveAll();
  state = s; // keep the board on screen behind the window
  const won = s.result === 'won';
  const box = won
    ? sceneWindow(questIndex, q.win?.capture ? 'Captured!' : 'Quest complete!', SCENES[q.id].after, q.outro ?? q.reward?.text ?? 'Old Hesper is proud of you.')
    : sceneWindow(questIndex, 'The quest has failed', LOST_SCENE, 'All four heroes have fallen. They wake up back in Millbrook with what they had before. Try again!');
  if (won) {
    box.append(el('p', `The party carries ${gold} gold${q.win?.capture ? ', for now...' : '.'}`));
    notes.forEach((n) => box.append(el('p', esc(n))));
    if (campaign.completed.length === QUESTS.length && questIndex === QUESTS.length - 1) {
      box.append(el('p', '<b>Morvane is beaten and Millbrook is safe. You are true champions!</b>'));
    }
  }
  box.append(button('Back to the campaign', true, () => { state = null; showCampaign(); }, 'main'));
}

// ---------- examine (free, any time) ----------

let examining = false;

function setExamining(on: boolean): void {
  examining = on;
  $('#examineButton').classList.toggle('on', on);
  $('#boardWrap').classList.toggle('examining', on);
}

function picCanvas(src: HTMLCanvasElement | null, scale = 6): HTMLCanvasElement {
  const pic = document.createElement('canvas');
  pic.className = 'pic';
  pic.width = 16;
  pic.height = 16;
  pic.style.width = `${16 * scale}px`;
  pic.style.height = `${16 * scale}px`;
  if (src) pic.getContext('2d')!.drawImage(src, 0, 0);
  return pic;
}

function examineAt(s: GameState, c: Pos): void {
  setExamining(false);
  if (c.x < 0 || c.y < 0 || c.y >= s.cells.length || c.x >= s.cells[0].length) return;
  const card = el('div', '', 'examCard');
  const show = (title: string, text: string, pic?: HTMLCanvasElement, extra = '') => {
    card.append(el('div', `<b>${title}</b>`, 'spellName'));
    if (pic) card.append(pic);
    if (extra) card.append(el('div', extra, 'examStats'));
    card.append(el('div', text, 'spellText'));
  };
  if (!isRevealed(s, c.x, c.y)) {
    show('Unknown', 'Your heroes haven\'t seen this place yet.');
  } else {
    const hero = s.heroes.find((h) => !h.down && h.x === c.x && h.y === c.y);
    const m = s.monsters.find((x) => x.x === c.x && x.y === c.y);
    const f = furnitureAt(s, c.x, c.y);
    const ally = allyAt(s, c.x, c.y);
    const trap = s.traps.find((t) => t.found && t.x === c.x && t.y === c.y);
    if (m) {
      const boss = m.tag && BOSS_INFO[m.tag];
      show(m.name, boss || MONSTER_INFO[m.kind], picCanvas(monsterSprite(m.sprite)),
        `Move ${m.move} · Attack ${m.attack} · Defend ${m.defend}<br>Body ${m.body} of ${m.maxBody} · Mind ${m.mind}${m.asleep ? '<br>Asleep' : ''}`);
    } else if (hero) {
      show(`${heroName(hero)} the ${heroDef(hero.id).role}`, 'One of your heroes.', picCanvas(heroSprite(hero.id, hero.look ?? DEFAULT_LOOKS[hero.id], hero)),
        `Attack ${attackDice(hero)} · Defend ${defendDice(hero)}<br>Body ${hero.body} of ${hero.maxBody} · Mind ${hero.mind}`);
    } else if (ally?.hire) {
      const def = helperDef(ally.hire);
      show(ally.name, `${def.text} ${ally.hire === 'wolf' ? 'A friend of' : 'Hired by'} ${esc(heroName(s.heroes[ally.follows]))}, and moves and fights right after them.`, picCanvas(storySprite(ally.sprite)),
        `Move ${def.move} · Attack ${def.attack} · Defend ${def.defend}<br>Body ${ally.body} of ${def.body} · Mind ${def.mind}`);
    } else if (ally) {
      show(ally.name, 'A prisoner you rescued. They follow the hero who found them. Keep them safe and get them to the stairs!',
        picCanvas(monsterSprite(ally.sprite)), `Defend ${ally.defend} · Body ${ally.body}`);
    } else if (f) {
      show(...FURNITURE_INFO[f.kind]);
    } else if (trap) {
      show(...TRAP_INFO[trap.type]);
    } else if (chestAt(s, c.x, c.y)) {
      show('Chest', 'A wooden chest. Search the room for treasure to open it.');
    } else if (s.boulder?.on && !s.boulder.done && s.boulder.x === c.x && s.boulder.y === c.y) {
      show('Giant boulder', 'A huge round stone rolling down the passage. Each monster turn it rolls 2 dice squares, and hurts anyone it rolls over. Get out of its way!');
    } else if (lockAt(s, c.x, c.y)) {
      const l = lockAt(s, c.x, c.y)!;
      show('Locked door', l.lock === 'body' ? 'This door is stuck fast. A hero beside it can try to force it open: roll 2 dice, and it opens on less than their starting Body. A failed try ends the turn.'
        : l.lock === 'mind' ? 'A magic lock seals this door. A hero beside it can try: roll 2 dice, and it opens on their Mind or less (Tilda, a dwarf, rolls only 1 die). A failed try ends the turn.'
        : 'This door will not budge, however hard you push. Something else must open it.');
    } else if (s.quest.trapDoors?.some((q) => q.x === c.x && q.y === c.y)) {
      show('Trap door', 'A wooden hatch in the floor. Step on it to drop into a tunnel and come out at the other trap door. The tunnel is rough: it may cost 1 Body.');
    } else if (inSpin(s, c)) {
      show('Revolving room', 'The whole room can turn like a wheel. A hero who steps out of it rolls 1 die, and the room turns them to one of its doors.');
    } else if (inCloud(s, c.x, c.y)) {
      show('Cloud of Chaos', 'A thick purple cloud fills this room. Monsters stay out. A hero who steps in gets lost and rolls a die: they may stumble back out, find a hidden door, or get bitten by the cloud.');
    } else {
      const magic = s.quest.magicDoors?.[`${c.x},${c.y}`];
      if (magic !== undefined && '+/'.includes(cellAt(s, c.x, c.y))) show(`Magic door ${magic}`, 'Walk into it and roll 2 dice: you step out of the door with that number. A 2 or a 12 sends you back to the start.');
      else show(...(CELL_INFO[cellAt(s, c.x, c.y)] ?? ['Floor', 'Just floor.']));
    }
  }
  const box = windowBox();
  box.append(card, button('Close', true, closeWindow, 'main'));
}

// ---------- hero looks ----------

function showLooks(heroIndex: number): void {
  const c = campaign!;
  const kit = c.kits[heroIndex];
  const def = heroDef(kit.id);
  const look = (kit.look ??= { ...DEFAULT_LOOKS[kit.id] });
  const box = windowBox();
  box.append(el('h1', 'Your Heroes'));
  box.append(heroTabs(heroIndex, showLooks));
  const redraw = () => { saveAll(); showLooks(heroIndex); };
  const head = el('div', '', 'row center');
  head.append(heroPic(kit, 6));
  const nameBox = el('div', `<div>${def.role}</div>`);
  const input = document.createElement('input');
  input.className = 'nameInput';
  input.maxLength = 12;
  input.value = kit.name || def.name;
  input.onchange = () => { kit.name = input.value.trim() && input.value.trim() !== def.name ? input.value.trim() : undefined; saveAll(); };
  nameBox.prepend(input);
  head.append(nameBox);
  box.append(head);
  const swatches = (label: string, colours: string[], value: number, set: (i: number) => void) => {
    const row = el('div', `<span class="swLabel">${label}</span>`, 'row swRow');
    colours.forEach((col, i) => {
      const b = document.createElement('button');
      b.className = `swatch${i === value ? ' on' : ''}`;
      b.style.background = col;
      b.title = label;
      b.onclick = () => { set(i); redraw(); };
      row.append(b);
    });
    box.append(row);
  };
  swatches('Skin', SKINS, look.skin, (i) => (look.skin = i));
  swatches('Hair', HAIRS, look.hair, (i) => (look.hair = i));
  swatches('Clothes', CLOTHES, look.cloth, (i) => (look.cloth = i));
  const extra = EXTRAS[kit.id];
  const row = el('div', '', 'row center');
  const alt = ALTS[kit.id];
  if (alt) row.append(button(`${alt.name}: ${look.alt ? 'yes' : 'no'}`, true, () => { look.alt = !look.alt; redraw(); }));
  if (!look.alt || alt?.extra) row.append(button(`${extra.name}: ${look.extra ? 'yes' : 'no'}`, true, () => { look.extra = !look.extra; redraw(); }));
  row.append(button('Reset look', true, () => { kit.look = { ...DEFAULT_LOOKS[kit.id] }; redraw(); }));
  box.append(row);
  box.append(el('p', '<small>Weapons and armour bought in the armoury show on the hero too.</small>'));
  box.append(backButton());
}

// ---------- movement dice ----------

function doRoll(): void {
  const s = state;
  if (!s || animating || s.turn.moveRoll || s.turn.moved || s.result !== 'playing') return;
  rollMove(s);
  saveAll();
  animating = true;
  render();
  void rollingDice($('#moveDice'), s.turn.moveRoll!).then(() => {
    animating = false;
    render();
  });
}

// ---------- input ----------

function cellFromEvent(e: MouseEvent): Pos {
  const canvas = $<HTMLCanvasElement>('#game');
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.floor(((e.clientX - rect.left) / rect.width) * state!.width),
    y: Math.floor(((e.clientY - rect.top) / rect.height) * state!.height),
  };
}

async function walk(heroIndex: number, path: Pos[]): Promise<void> {
  animating = true;
  hideTip();
  renderPanel();
  for (const p of path) {
    anim = { heroIndex, at: p };
    drawBoard();
    await new Promise((r) => setTimeout(r, 110));
  }
  anim = null;
  animating = false;
  render();
}

/** Two heroes can share a square (both fell into the same pit): ask which one is meant. */
function chooseHero(heroes: GameState['heroes'], then: (h: GameState['heroes'][number]) => void): void {
  const box = windowBox();
  box.append(el('p', 'They are on the same square. Who do you mean?'));
  const row = el('div', '', 'row center');
  row.append(
    ...heroes.map((h) => button(`${heroName(h)} (Body ${h.body}/${h.maxBody})`, true, () => { closeWindow(); then(h); }, 'main')),
    button('Close', true, closeWindow),
  );
  box.append(row);
}

function onBoardClick(e: MouseEvent): void {
  const s = state;
  if (s && examining) {
    examineAt(s, cellFromEvent(e));
    return;
  }
  if (!s || animating || s.result !== 'playing') return;
  const c = cellFromEvent(e);
  if (mode?.type === 'spell') {
    const id = mode.id;
    const t = spellTargets(s, id);
    const here = t.heroes.filter((x) => x.x === c.x && x.y === c.y);
    const m = t.monsters.find((x) => x.x === c.x && x.y === c.y);
    if (here.length > 1) chooseHero(here, (h) => act(() => castSpell(s, id, { hero: s.heroes.indexOf(h) })));
    else if (here.length) act(() => castSpell(s, id, { hero: s.heroes.indexOf(here[0]) }));
    else if (m) act(() => castSpell(s, id, { monster: m.id }));
    return;
  }
  if (mode?.type === 'disarm') {
    if (disarmTargets(s).some((t) => t.x === c.x && t.y === c.y)) act(() => disarm(s, c.x, c.y));
    return;
  }
  if (mode?.type === 'item') {
    const a = mode.a;
    const m = itemTargets(s, a).find((x) => x.x === c.x && x.y === c.y);
    if (m) act(() => useItem(s, a, m.id));
    return;
  }
  if (mode?.type === 'force') {
    if (forceTargets(s).some((p) => p.x === c.x && p.y === c.y)) act(() => forceDoor(s, c.x, c.y));
    return;
  }
  if (mode?.type === 'skill') {
    const id = mode.id;
    const here = skillTargets(s, id).filter((x) => x.x === c.x && x.y === c.y);
    const m = here.find((x) => 'kind' in x);
    const hs = here.filter((x) => !('kind' in x)) as GameState['heroes'];
    if (m) act(() => useSkill(s, id, m.id));
    else if (hs.length > 1) chooseHero(hs, (x) => act(() => useSkill(s, id, s.heroes.indexOf(x))));
    else if (hs.length) act(() => useSkill(s, id, s.heroes.indexOf(hs[0])));
    return;
  }
  const target = attackTargets(s).find((m) => m.x === c.x && m.y === c.y);
  if (target) {
    act(() => attack(s, target.id));
    return;
  }
  if (!s.turn.moveRoll && !s.turn.moved) {
    doRoll();
    return;
  }
  if (reachable(s).has(idx(s, c.x, c.y))) {
    const heroIndex = s.turn.hero;
    const walked = moveTo(s, c.x, c.y);
    saveAll();
    if (walked) void walk(heroIndex, walked);
  }
}

// ---------- start ----------

async function start(): Promise<void> {
  const sprites = [...new Set(['warrior', 'duelist', 'huntress', 'mage', 'items', ...Object.keys(SPRITE_FRAMES)])];
  const tilesets = [...new Set(TILESETS)];
  const loaded = await Promise.all([
    ...sprites.map((n) => loadImage(`sprites/${n}.png`)),
    ...tilesets.map((n) => loadImage(`environment/tiles_${n}.png`)),
    loadImage('environment/terrain_features.png'),
  ]);
  sprites.forEach((n, i) => (images[n] = loaded[i]));
  tilesets.forEach((n, i) => (images[`tiles_${n}`] = loaded[sprites.length + i]));
  images.terrain_features = loaded[loaded.length - 1];
  const [cardFrame, icons] = await Promise.all([loadImage('cards/card-template.png'), loadImage('interfaces/hero_icons.png')]);
  setCardArt({ frame: cardFrame, items: images.items, hero_icons: icons });
  try {
    const font = new FontFace(FONT, `url(${asset('fonts/pixel_font.ttf')})`);
    document.fonts.add(await font.load());
  } catch {
    /* falls back to monospace */
  }

  $<HTMLCanvasElement>('#game').addEventListener('click', onBoardClick);
  $('#menuButton').addEventListener('click', () => { if (!animating) showCampaign(); });
  $('#cardsButton').addEventListener('click', () => {
    handShown = !handShown;
    try { localStorage.setItem(HAND_KEY, handShown ? 'shown' : 'hidden'); } catch { /* not kept, that's fine */ }
    render();
  });
  $('#examineButton').addEventListener('click', () => setExamining(!examining));
  $('#moveDice').addEventListener('click', doRoll);
  addEventListener('resize', render);
  addEventListener('keydown', (e) => { // in a scene, Enter or the space bar first shows all the text, then goes on
    if (!story || e.repeat || (e.key !== 'Enter' && e.key !== ' ') || !$('#overlay').classList.contains('show')) return;
    e.preventDefault();
    if (!story.finish()) $('#overlay button.main')?.click();
  });

  loadAll();
  if (state) {
    closeWindow();
    render();
  } else {
    showTitle();
  }
}

start().catch((error: unknown) => {
  document.body.textContent = error instanceof Error ? error.message : String(error);
});
