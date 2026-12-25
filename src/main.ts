// AdventurerQuest: the first playable quest. Board on a canvas, everything else in the side panel.
// The art is from Shattered Pixel Dungeon (GPLv3), see CREDITS.md.
import questJson from './quests/q1-the-old-cellars.json';
import { SAVE_PREFIX } from './config';
import { HEROES, MONSTERS, POTIONS, type Face } from './engine/data';
import {
  activeHero, attack, attackTargets, canSearchTreasure, cellAt, chestAt, drinkPotion, endTurn, heroName, idx,
  isRevealed, loadText, moveTo, newGame, reachable, rollMove, saveText, searchTreasure,
  type GameState, type Pos, type Quest,
} from './engine/game';

const quest = questJson as Quest;
const TILE = 16;
const HERO_W = 12;
const HERO_H = 15;
const HERO_ROW = 6; // class-armour row of the SPD hero sheets
const FONT = 'SpdPixel';
const SAVE_KEY = `${SAVE_PREFIX}save`;

// positions in environment/tiles_sewers.png (SPD DungeonTileSheet)
const T = {
  floor: { x: 0, y: 0 }, floorAlt: { x: 96, y: 0 }, stairs: { x: 16, y: 16 },
  wall: { x: 0, y: 48 }, wallAlt: { x: 64, y: 48 }, door: { x: 128, y: 48 }, doorOpen: { x: 144, y: 48 },
};
const CHEST = { x: 64, y: 32 }; // sprites/items.png

const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
const $ = <E extends HTMLElement>(sel: string) => document.querySelector<E>(sel)!;

function loadImage(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${path}`));
    img.src = asset(path);
  });
}

const images: Record<string, HTMLImageElement> = {};
let state: GameState;
let zoom = 1;
let animating = false;
let anim: { heroIndex: number; at: Pos } | null = null;

// ---------- saving ----------

function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, saveText(state));
  } catch {
    /* storage full or blocked: play on without saving */
  }
}

function startNew(): void {
  state = newGame(quest, (Date.now() ^ (Math.random() * 1e9)) >>> 0);
  save();
  showIntro();
  render();
}

// ---------- drawing the board ----------

function nearFloor(s: GameState, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (cellAt(s, x + dx, y + dy) !== '#') return true;
  }
  return false;
}

const hash = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

function drawBoard(): void {
  const canvas = $<HTMLCanvasElement>('#game');
  const ctx = canvas.getContext('2d')!;
  const s = state;
  const w = s.width * TILE;
  const h = s.height * TILE;
  const wrap = $('#boardWrap');
  const dpr = window.devicePixelRatio || 1;
  // whole-number zoom keeps pixels even; below 2x that wastes too much room, so allow steps of a half
  const fit = Math.min((wrap.clientWidth * dpr) / w, (wrap.clientHeight * dpr) / h);
  zoom = fit >= 3 ? Math.floor(fit) : Math.max(1, Math.floor(fit * 2) / 2);
  canvas.width = Math.round(w * zoom);
  canvas.height = Math.round(h * zoom);
  canvas.style.width = `${canvas.width / dpr}px`;
  canvas.style.height = `${canvas.height / dpr}px`;
  ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);

  const tiles = images.tiles;
  const tile = (src: Pos, x: number, y: number) => ctx.drawImage(tiles, src.x, src.y, TILE, TILE, x * TILE, y * TILE, TILE, TILE);

  for (let y = 0; y < s.height; y++) {
    for (let x = 0; x < s.width; x++) {
      if (!isRevealed(s, x, y)) continue;
      const c = cellAt(s, x, y);
      const plain = hash(x, y) % 5 !== 0;
      if (c === '#') {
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
      if (chestAt(s, x, y)) ctx.drawImage(images.items, CHEST.x, CHEST.y, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
    }
  }

  // where the active hero can go
  if (!animating && s.result === 'playing') {
    for (const path of reachable(s).values()) {
      const p = path[path.length - 1];
      ctx.fillStyle = 'rgba(255,224,102,0.22)';
      ctx.fillRect(p.x * TILE, p.y * TILE, TILE, TILE);
      ctx.strokeStyle = 'rgba(255,224,102,0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x * TILE + 0.5, p.y * TILE + 0.5, TILE - 1, TILE - 1);
    }
  }

  // monsters in sight
  const targets = animating ? [] : attackTargets(s);
  for (const m of s.monsters) {
    if (!isRevealed(s, m.x, m.y)) continue;
    const def = MONSTERS[m.kind];
    const img = images[def.sprite];
    ctx.drawImage(img, 0, 0, def.frameW, def.frameH,
      m.x * TILE + (TILE - def.frameW) / 2, m.y * TILE + TILE - def.frameH, def.frameW, def.frameH);
    if (targets.includes(m)) {
      ctx.strokeStyle = '#ff4040';
      ctx.lineWidth = 1;
      ctx.strokeRect(m.x * TILE + 0.5, m.y * TILE + 0.5, TILE - 1, TILE - 1);
    }
  }

  // heroes
  s.heroes.forEach((hero, i) => {
    if (hero.down) return;
    const at = anim && anim.heroIndex === i ? anim.at : hero;
    if (i === s.turn.hero && s.result === 'playing') {
      ctx.fillStyle = 'rgba(255,224,102,0.35)';
      ctx.beginPath();
      ctx.ellipse(at.x * TILE + 8, at.y * TILE + 14, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const img = images[HEROES[i].sprite];
    ctx.drawImage(img, 0, HERO_ROW * HERO_H, HERO_W, HERO_H,
      at.x * TILE + (TILE - HERO_W) / 2, at.y * TILE + TILE - HERO_H, HERO_W, HERO_H);
  });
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

function button(label: string, enabled: boolean, onClick: () => void, main = false): HTMLButtonElement {
  const b = document.createElement('button');
  b.textContent = label;
  b.disabled = !enabled || animating;
  if (main) b.className = 'main';
  b.onclick = onClick;
  return b;
}

function act(fn: () => unknown): void {
  fn();
  save();
  render();
}

function renderPanel(): void {
  const s = state;
  const h = activeHero(s);
  const name = heroName(h);
  $('#turn').textContent = s.result === 'playing' ? `${name}'s turn` : s.result === 'won' ? 'Quest complete!' : 'Quest failed';

  let help = '';
  if (s.result === 'playing') {
    if (s.turn.moveRoll && !s.turn.moved) help = 'Tap a yellow square to move there.';
    else if (attackTargets(s).length) help = 'Tap a monster with a red box to attack it.';
    else if (!s.turn.moveRoll && !s.turn.moved) help = s.turn.acted ? 'Roll to move, or end your turn.' : 'Roll to move, or do your action first.';
    else help = 'When you are done, end your turn.';
  }
  $('#turnHelp').textContent = help;

  const actions = $('#actions');
  actions.replaceChildren();
  if (s.result === 'playing') {
    const roll = s.turn.moveRoll;
    actions.append(
      button(roll ? `Moved: ${roll[0]} + ${roll[1]}` : 'Roll to move', !roll && !s.turn.moved, () => act(() => rollMove(s)), !roll),
      button('Search for treasure', canSearchTreasure(s), () => act(() => searchTreasure(s, quest))),
    );
    h.potions.forEach((p, i) => actions.append(button(`Drink ${POTIONS[p].name}`, true, () => act(() => drinkPotion(s, i)))));
    actions.append(button('End turn', true, () => act(() => endTurn(s)), Boolean(roll) || s.turn.acted));
  } else {
    actions.append(button('Play again', true, startNew, true));
  }

  const r = s.lastRoll;
  $('#dice').innerHTML = r
    ? `<div class="diceRow">${r.attacker} attacks: ${diceHtml(r.attackFaces, 'hit')}</div>` +
      `<div class="diceRow">${r.defender} defends: ${diceHtml(r.defendFaces, HEROES.some((d) => d.name === r.defender) ? 'heroShield' : 'monsterShield')}</div>` +
      `<div>${r.damage ? `${r.damage} Body lost` : 'No damage'}</div>`
    : '<div>Fights show their dice here.</div>';

  const heroes = $('#heroes');
  heroes.replaceChildren();
  s.heroes.forEach((hero, i) => {
    const def = HEROES[i];
    const card = document.createElement('div');
    card.className = `hero${i === s.turn.hero && s.result === 'playing' ? ' active' : ''}${hero.down ? ' down' : ''}`;
    const pic = document.createElement('canvas');
    pic.className = 'pic';
    pic.width = HERO_W;
    pic.height = HERO_H;
    const pc = pic.getContext('2d')!;
    pc.drawImage(images[def.sprite], 0, HERO_ROW * HERO_H, HERO_W, HERO_H, 0, 0, HERO_W, HERO_H);
    const info = document.createElement('div');
    info.innerHTML =
      `<div class="name">${def.name}</div>` +
      `<div class="stats">${def.role}<br>Body ${hero.body}/${hero.maxBody} · Gold ${hero.gold}<br>` +
      `Attack ${hero.attack + hero.bonusAttack} · Defend ${hero.defend + hero.bonusDefend}</div>` +
      `<div class="bar"><div style="width:${(100 * hero.body) / hero.maxBody}%"></div></div>`;
    card.append(pic, info);
    heroes.append(card);
  });

  const log = $('#log');
  log.innerHTML = s.log.slice(-30).map((l) => `<div>${l}</div>`).join('');
  log.scrollTop = log.scrollHeight;
}

function render(): void {
  const app = $('#app');
  app.className = innerWidth > innerHeight * 1.15 ? 'wide' : 'tall';
  renderPanel();
  drawBoard();
  if (state.result !== 'playing') showEnd();
}

// ---------- overlays ----------

function overlay(html: string, buttonLabel: string, onClose: () => void): void {
  const o = $('#overlay');
  const box = o.querySelector<HTMLElement>('.box')!;
  box.innerHTML = html;
  const b = document.createElement('button');
  b.className = 'main';
  b.textContent = buttonLabel;
  b.onclick = () => {
    o.classList.remove('show');
    onClose();
  };
  box.append(b);
  o.classList.add('show');
}

function showIntro(): void {
  overlay(`<h1>${quest.title}</h1><p>${quest.intro}</p><p><b>Goal:</b> ${quest.goal}</p>`, 'Begin', render);
}

let endShown = false;
function showEnd(): void {
  if (endShown) return;
  endShown = true;
  const gold = state.heroes.reduce((a, h) => a + h.gold, 0);
  overlay(
    state.result === 'won'
      ? `<h1>Quest complete!</h1><p>The heroes found the stairs, with ${gold} gold between them.</p>`
      : '<h1>The quest has failed</h1><p>All four heroes have fallen. Try again!</p>',
    'Play again',
    () => {
      endShown = false;
      startNew();
    },
  );
}

// ---------- input ----------

function cellFromEvent(e: MouseEvent): Pos {
  const canvas = $<HTMLCanvasElement>('#game');
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.floor(((e.clientX - rect.left) / rect.width) * state.width),
    y: Math.floor(((e.clientY - rect.top) / rect.height) * state.height),
  };
}

async function walk(path: Pos[], to: Pos): Promise<void> {
  animating = true;
  for (const p of path) {
    anim = { heroIndex: state.turn.hero, at: p };
    drawBoard();
    await new Promise((r) => setTimeout(r, 110));
  }
  anim = null;
  animating = false;
  act(() => moveTo(state, to.x, to.y));
}

function onBoardClick(e: MouseEvent): void {
  if (animating || state.result !== 'playing') return;
  const c = cellFromEvent(e);
  const target = attackTargets(state).find((m) => m.x === c.x && m.y === c.y);
  if (target) {
    act(() => attack(state, target.id));
    return;
  }
  const path = reachable(state).get(idx(state, c.x, c.y));
  if (path) void walk(path, c);
}

// ---------- start ----------

async function start(): Promise<void> {
  const sheets = ['warrior', 'duelist', 'huntress', 'mage', ...new Set(Object.values(MONSTERS).map((m) => m.sprite))];
  const [tiles, items, ...rest] = await Promise.all([
    loadImage('environment/tiles_sewers.png'),
    loadImage('sprites/items.png'),
    ...sheets.map((n) => loadImage(`sprites/${n}.png`)),
  ]);
  images.tiles = tiles;
  images.items = items;
  sheets.forEach((n, i) => (images[n] = rest[i]));
  try {
    const font = new FontFace(FONT, `url(${asset('fonts/pixel_font.ttf')})`);
    document.fonts.add(await font.load());
  } catch {
    /* falls back to monospace */
  }

  $<HTMLCanvasElement>('#game').addEventListener('click', onBoardClick);
  addEventListener('resize', render);

  const saved = loadText(localStorage.getItem(SAVE_KEY) ?? '');
  if (saved && saved.result === 'playing' && saved.questId === quest.id) {
    state = saved;
    render();
  } else {
    startNew();
  }
}

start().catch((error: unknown) => {
  document.body.textContent = error instanceof Error ? error.message : String(error);
});
