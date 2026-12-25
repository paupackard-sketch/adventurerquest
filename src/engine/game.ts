// The rules engine: plain data in, plain data out, no drawing. See docs/classic-rules.md.
import {
  HEROES, MONSTERS, POTIONS, faceOf, treasureDeck,
  type Face, type HeroId, type MonsterKind, type PotionKind, type TreasureCard,
} from './data';

export interface Quest {
  id: string;
  title: string;
  intro: string;
  goal: string;
  map: string[];
  monsters: { kind: MonsterKind; x: number; y: number }[];
  chests: { x: number; y: number; note?: string }[];
  notes: Record<string, { gold?: number; text: string }>;
  wanderer: MonsterKind;
}

export interface Pos { x: number; y: number }

export interface Hero extends Pos {
  id: HeroId;
  body: number;
  maxBody: number;
  mind: number;
  attack: number;
  defend: number;
  gold: number;
  potions: PotionKind[];
  down: boolean;
  searchedRooms: number[];
  bonusAttack: number; // from a strength potion, used up by the next attack
  bonusDefend: number; // from a shielding potion, used up by the next defence
  extraAttack: boolean; // frenzy: one more attack this turn
}

export interface Monster extends Pos {
  id: number;
  kind: MonsterKind;
  body: number;
}

export interface CombatRoll {
  attacker: string;
  defender: string;
  attackFaces: Face[];
  defendFaces: Face[];
  hits: number;
  blocks: number;
  damage: number;
}

export interface TurnState {
  hero: number; // index into heroes
  moveRoll: number[] | null; // the two movement dice, once rolled
  moved: boolean;
  acted: boolean;
}

export interface GameState {
  version: 1;
  questId: string;
  width: number;
  height: number;
  cells: string[]; // one string per row; '+' closed door, '/' open door
  rooms: number[]; // per cell: -1 rock or wall, 0 corridor, 1+ room id
  revealed: number[]; // per cell: 1 when seen
  heroes: Hero[];
  monsters: Monster[];
  nextMonsterId: number;
  chests: { x: number; y: number; note?: string }[];
  usedNotes: string[];
  deck: TreasureCard[];
  turn: TurnState;
  round: number;
  rng: number;
  log: string[];
  lastRoll: CombatRoll | null;
  result: 'playing' | 'won' | 'lost';
}

// ---------- random numbers (kept in the state, so saves and replays repeat exactly) ----------

export function random(s: GameState): number {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const d6 = (s: GameState) => Math.floor(random(s) * 6) + 1;

// ---------- the board ----------

const ROOM_FLOOR = new Set(['.', 'S', '>']);
const WALKABLE = new Set(['.', 'S', '>', ',', '+', '/']);

export const idx = (s: GameState, x: number, y: number) => y * s.width + x;
export const inside = (s: GameState, x: number, y: number) => x >= 0 && y >= 0 && x < s.width && y < s.height;
export const cellAt = (s: GameState, x: number, y: number) => (inside(s, x, y) ? s.cells[y][x] : '#');
const DIRS: Pos[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

function setCell(s: GameState, x: number, y: number, c: string): void {
  const row = s.cells[y];
  s.cells[y] = row.slice(0, x) + c + row.slice(x + 1);
}

function findRooms(map: string[], w: number, h: number): number[] {
  const rooms = new Array<number>(w * h).fill(-1);
  let next = 1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = map[y][x];
      if (c === ',') rooms[y * w + x] = 0;
      if (!ROOM_FLOOR.has(c) || rooms[y * w + x] !== -1) continue;
      const stack: Pos[] = [{ x, y }];
      rooms[y * w + x] = next;
      while (stack.length) {
        const p = stack.pop()!;
        for (const d of DIRS) {
          const nx = p.x + d.x, ny = p.y + d.y;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          if (ROOM_FLOOR.has(map[ny][nx]) && rooms[ny * w + nx] === -1) {
            rooms[ny * w + nx] = next;
            stack.push({ x: nx, y: ny });
          }
        }
      }
      next++;
    }
  }
  return rooms;
}

export const roomOf = (s: GameState, x: number, y: number) => (inside(s, x, y) ? s.rooms[idx(s, x, y)] : -1);
export const isRevealed = (s: GameState, x: number, y: number) => inside(s, x, y) && s.revealed[idx(s, x, y)] === 1;

// ---------- setting up ----------

function shuffle<T>(s: GameState, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random(s) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function newGame(quest: Quest, seed: number): GameState {
  const height = quest.map.length;
  const width = quest.map[0].length;
  const starts: Pos[] = [];
  quest.map.forEach((row, y) => [...row].forEach((c, x) => c === 'S' && starts.push({ x, y })));
  const s: GameState = {
    version: 1,
    questId: quest.id,
    width,
    height,
    cells: quest.map.slice(),
    rooms: findRooms(quest.map, width, height),
    revealed: new Array<number>(width * height).fill(0),
    heroes: HEROES.map((h, i) => ({
      id: h.id, x: starts[i].x, y: starts[i].y, body: h.body, maxBody: h.body, mind: h.mind,
      attack: h.attack, defend: h.defend, gold: 0, potions: [], down: false, searchedRooms: [],
      bonusAttack: 0, bonusDefend: 0, extraAttack: false,
    })),
    monsters: quest.monsters.map((m, i) => ({ id: i + 1, kind: m.kind, x: m.x, y: m.y, body: MONSTERS[m.kind].body })),
    nextMonsterId: quest.monsters.length + 1,
    chests: quest.chests.map((c) => ({ ...c })),
    usedNotes: [],
    deck: [],
    turn: { hero: 0, moveRoll: null, moved: false, acted: false },
    round: 1,
    rng: seed >>> 0,
    log: [],
    lastRoll: null,
    result: 'playing',
  };
  s.deck = shuffle(s, treasureDeck());
  updateSight(s);
  say(s, `${quest.title}. ${quest.goal}`);
  return s;
}

export function say(s: GameState, text: string): void {
  s.log.push(text);
  if (s.log.length > 60) s.log.splice(0, s.log.length - 60);
}

export const heroName = (h: Hero) => HEROES.find((d) => d.id === h.id)!.name;
export const monsterName = (m: Monster) => MONSTERS[m.kind].name;
export const activeHero = (s: GameState) => s.heroes[s.turn.hero];

// ---------- sight ----------

function revealRoom(s: GameState, room: number): void {
  for (let y = 0; y < s.height; y++) {
    for (let x = 0; x < s.width; x++) {
      if (s.rooms[idx(s, x, y)] !== room) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (inside(s, x + dx, y + dy)) s.revealed[idx(s, x + dx, y + dy)] = 1;
      }
    }
  }
}

const blocksSight = (c: string) => c === '#' || c === '+';

/** A straight line between square centres, not passing through walls or closed doors. */
export function lineOfSight(s: GameState, a: Pos, b: Pos): boolean {
  const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) * 4;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = Math.round(a.x + (b.x - a.x) * t);
    const y = Math.round(a.y + (b.y - a.y) * t);
    if ((x === a.x && y === a.y) || (x === b.x && y === b.y)) continue;
    if (blocksSight(cellAt(s, x, y))) return false;
  }
  return true;
}

export function updateSight(s: GameState): void {
  for (const h of s.heroes) {
    if (h.down) continue;
    const room = roomOf(s, h.x, h.y);
    if (room > 0) revealRoom(s, room);
    // the square itself and its neighbours (doorways, corridor ends)
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (inside(s, h.x + dx, h.y + dy)) s.revealed[idx(s, h.x + dx, h.y + dy)] = 1;
    }
    // corridors in sight
    if (room <= 0) {
      for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
        const c = cellAt(s, x, y);
        if ((c === ',' || c === '+' || c === '/') && lineOfSight(s, h, { x, y })) {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (inside(s, x + dx, y + dy) && cellAt(s, x + dx, y + dy) === '#') s.revealed[idx(s, x + dx, y + dy)] = 1;
          }
          s.revealed[idx(s, x, y)] = 1;
        }
      }
    }
  }
}

function openDoor(s: GameState, x: number, y: number): void {
  setCell(s, x, y, '/');
  say(s, 'The door creaks open.');
  for (const d of DIRS) {
    const room = roomOf(s, x + d.x, y + d.y);
    if (room > 0) revealRoom(s, room);
  }
}

// ---------- who is where ----------

export const heroAt = (s: GameState, x: number, y: number) => s.heroes.find((h) => !h.down && h.x === x && h.y === y);
export const monsterAt = (s: GameState, x: number, y: number) => s.monsters.find((m) => m.x === x && m.y === y);
export const chestAt = (s: GameState, x: number, y: number) => s.chests.find((c) => c.x === x && c.y === y);
export const isActiveMonster = (s: GameState, m: Monster) => isRevealed(s, m.x, m.y);
export const adjacent = (a: Pos, b: Pos) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

const walkable = (s: GameState, x: number, y: number) => WALKABLE.has(cellAt(s, x, y)) && !chestAt(s, x, y);

// ---------- hero movement ----------

/** Squares the active hero can end on with the rolled dice, with the path to each. */
export function reachable(s: GameState): Map<number, Pos[]> {
  const result = new Map<number, Pos[]>();
  const h = activeHero(s);
  if (!s.turn.moveRoll || s.turn.moved) return result;
  const steps = s.turn.moveRoll.reduce((a, b) => a + b, 0);
  const seen = new Map<number, Pos[]>([[idx(s, h.x, h.y), []]]);
  let frontier: Pos[] = [{ x: h.x, y: h.y }];
  for (let step = 1; step <= steps && frontier.length; step++) {
    const next: Pos[] = [];
    for (const p of frontier) {
      for (const d of DIRS) {
        const nx = p.x + d.x, ny = p.y + d.y;
        const k = idx(s, nx, ny);
        if (!inside(s, nx, ny) || seen.has(k) || !walkable(s, nx, ny)) continue;
        if (monsterAt(s, nx, ny)) continue; // can't pass monsters
        const path = [...seen.get(idx(s, p.x, p.y))!, { x: nx, y: ny }];
        seen.set(k, path);
        next.push({ x: nx, y: ny });
        if (!heroAt(s, nx, ny)) result.set(k, path); // can pass heroes, not stop on them
      }
    }
    frontier = next;
  }
  return result;
}

export function rollMove(s: GameState): boolean {
  if (s.result !== 'playing' || s.turn.moveRoll || s.turn.moved) return false;
  s.turn.moveRoll = [d6(s), d6(s)];
  const total = s.turn.moveRoll[0] + s.turn.moveRoll[1];
  say(s, `${heroName(activeHero(s))} rolls ${s.turn.moveRoll.join(' + ')} = ${total} to move.`);
  return true;
}

export function moveTo(s: GameState, x: number, y: number): boolean {
  if (s.result !== 'playing') return false;
  const path = reachable(s).get(idx(s, x, y));
  if (!path) return false;
  const h = activeHero(s);
  for (const p of path) {
    if (cellAt(s, p.x, p.y) === '+') openDoor(s, p.x, p.y);
  }
  h.x = x;
  h.y = y;
  s.turn.moved = true;
  updateSight(s);
  checkWin(s);
  return true;
}

function checkWin(s: GameState): void {
  if (s.heroes.some((h) => !h.down && cellAt(s, h.x, h.y) === '>')) {
    s.result = 'won';
    say(s, 'The party reaches the stairs. Quest complete!');
  }
}

// ---------- combat ----------

function rollFaces(s: GameState, n: number): Face[] {
  return Array.from({ length: Math.max(0, n) }, () => faceOf(d6(s)));
}

function combat(s: GameState, attacker: string, attackDice: number, defender: string, defendDice: number, defenderIsHero: boolean): CombatRoll {
  const attackFaces = rollFaces(s, attackDice);
  const defendFaces = rollFaces(s, defendDice);
  const hits = attackFaces.filter((f) => f === 'hit').length;
  const shield: Face = defenderIsHero ? 'heroShield' : 'monsterShield';
  const blocks = defendFaces.filter((f) => f === shield).length;
  const damage = Math.max(0, hits - blocks);
  const roll = { attacker, defender, attackFaces, defendFaces, hits, blocks, damage };
  s.lastRoll = roll;
  return roll;
}

/** Monsters the active hero may attack now (next to them, not diagonal). */
export function attackTargets(s: GameState): Monster[] {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.acted) return [];
  return s.monsters.filter((m) => adjacent(h, m));
}

export function attack(s: GameState, monsterId: number): boolean {
  const h = activeHero(s);
  const m = s.monsters.find((x) => x.id === monsterId);
  if (!m || !attackTargets(s).includes(m)) return false;
  const def = MONSTERS[m.kind];
  const r = combat(s, heroName(h), h.attack + h.bonusAttack, def.name, def.defend, false);
  h.bonusAttack = 0;
  m.body -= r.damage;
  say(s, `${heroName(h)} attacks the ${def.name}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.` +
    (m.body <= 0 ? ` The ${def.name} is defeated!` : r.damage ? ` It has ${m.body} Body left.` : ''));
  if (m.body <= 0) s.monsters = s.monsters.filter((x) => x !== m);
  if (h.extraAttack) h.extraAttack = false;
  else s.turn.acted = true;
  return true;
}

function monsterAttacks(s: GameState, m: Monster, h: Hero): void {
  const def = MONSTERS[m.kind];
  const r = combat(s, def.name, def.attack, heroName(h), h.defend + h.bonusDefend, true);
  h.bonusDefend = 0;
  h.body = Math.max(0, h.body - r.damage);
  say(s, `The ${def.name} attacks ${heroName(h)}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked` +
    (r.damage ? `, ${r.damage} Body lost.` : '.'));
  if (h.body === 0) heroDown(s, h);
}

function heroDown(s: GameState, h: Hero): void {
  // a healing potion saves a fallen hero straight away
  const potion = h.potions.indexOf('healing');
  if (potion >= 0) {
    h.potions.splice(potion, 1);
    h.body = Math.min(h.maxBody, d6(s));
    say(s, `${heroName(h)} falls, but drinks a ${POTIONS.healing.name} just in time: ${h.body} Body.`);
    return;
  }
  h.down = true;
  say(s, `${heroName(h)} has fallen and is out of the quest.`);
  if (s.heroes.every((x) => x.down)) {
    s.result = 'lost';
    say(s, 'All the heroes have fallen. The quest has failed.');
  }
}

// ---------- searching ----------

export function canSearchTreasure(s: GameState): boolean {
  const h = activeHero(s);
  const room = roomOf(s, h.x, h.y);
  if (s.result !== 'playing' || s.turn.acted || room <= 0 || h.searchedRooms.includes(room)) return false;
  return !s.monsters.some((m) => roomOf(s, m.x, m.y) === room); // not with monsters in the room
}

export function searchTreasure(s: GameState, quest: Quest): boolean {
  if (!canSearchTreasure(s)) return false;
  const h = activeHero(s);
  const room = roomOf(s, h.x, h.y);
  h.searchedRooms.push(room);
  s.turn.acted = true;
  const chest = s.chests.find((c) => roomOf(s, c.x, c.y) === room && c.note && !s.usedNotes.includes(c.note));
  if (chest?.note) {
    const note = quest.notes[chest.note];
    s.usedNotes.push(chest.note);
    h.gold += note.gold ?? 0;
    say(s, `${heroName(h)} searches the room. ${note.text}`);
    return true;
  }
  const card = s.deck.shift()!;
  let back = true;
  switch (card.type) {
    case 'gold':
      h.gold += card.amount;
      back = false;
      say(s, `${heroName(h)} finds ${card.gem ? `a gem worth ${card.amount}` : `${card.amount}`} gold.`);
      break;
    case 'potion':
      h.potions.push(card.potion);
      back = false;
      say(s, `${heroName(h)} finds a ${POTIONS[card.potion].name}. ${POTIONS[card.potion].text}`);
      break;
    case 'hazard':
      say(s, card.hazard === 'arrow' ? `An arrow shoots from the wall at ${heroName(h)}!` : `The floor gives way under ${heroName(h)}!`);
      h.body = Math.max(0, h.body - 1);
      say(s, `${heroName(h)} loses 1 Body.`);
      if (h.body === 0) heroDown(s, h);
      break;
    case 'wanderer':
      wanderer(s, quest, h);
      break;
    case 'nothing':
      say(s, `${heroName(h)} searches the room but finds nothing.`);
      break;
  }
  if (back) s.deck.push(card);
  return true;
}

function wanderer(s: GameState, quest: Quest, h: Hero): void {
  const spot = DIRS.map((d) => ({ x: h.x + d.x, y: h.y + d.y }))
    .find((p) => walkable(s, p.x, p.y) && !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y));
  const def = MONSTERS[quest.wanderer];
  if (!spot) {
    say(s, `${heroName(h)} hears something moving in the dark, but nothing comes.`);
    return;
  }
  const m: Monster = { id: s.nextMonsterId++, kind: quest.wanderer, x: spot.x, y: spot.y, body: def.body };
  s.monsters.push(m);
  say(s, `A wandering ${def.name} jumps out!`);
  monsterAttacks(s, m, h);
}

// ---------- potions (free) ----------

export function drinkPotion(s: GameState, potionIndex: number): boolean {
  const h = activeHero(s);
  const p = h.potions[potionIndex];
  if (!p || s.result !== 'playing') return false;
  h.potions.splice(potionIndex, 1);
  if (p === 'healing') {
    const roll = d6(s);
    h.body = Math.min(h.maxBody, h.body + roll);
    say(s, `${heroName(h)} drinks a ${POTIONS.healing.name}: +${roll}, now ${h.body} Body.`);
  } else if (p === 'strength') {
    h.bonusAttack = 2;
    say(s, `${heroName(h)} drinks a ${POTIONS.strength.name}: +2 attack dice next attack.`);
  } else if (p === 'shielding') {
    h.bonusDefend = 2;
    say(s, `${heroName(h)} drinks ${POTIONS.shielding.name}: +2 defend dice next time.`);
  } else {
    h.extraAttack = true;
    say(s, `${heroName(h)} drinks a ${POTIONS.frenzy.name}: two attacks this turn.`);
  }
  return true;
}

// ---------- turns ----------

export function endTurn(s: GameState): void {
  if (s.result !== 'playing') return;
  activeHero(s).extraAttack = false;
  let next = s.turn.hero + 1;
  while (next < s.heroes.length && s.heroes[next].down) next++;
  if (next >= s.heroes.length) {
    monsterTurn(s);
    if (s.result !== 'playing') return;
    s.round++;
    next = s.heroes.findIndex((h) => !h.down);
  }
  s.turn = { hero: next, moveRoll: null, moved: false, acted: false };
  say(s, `${heroName(s.heroes[next])}'s turn.`);
}

/** Shortest walking distance for a monster to every square (closed doors and heroes block; monsters don't). */
function monsterDistances(s: GameState, from: Pos): Map<number, Pos[]> {
  const seen = new Map<number, Pos[]>([[idx(s, from.x, from.y), []]]);
  const queue: Pos[] = [from];
  while (queue.length) {
    const p = queue.shift()!;
    for (const d of DIRS) {
      const nx = p.x + d.x, ny = p.y + d.y;
      const k = idx(s, nx, ny);
      if (!inside(s, nx, ny) || seen.has(k)) continue;
      const c = cellAt(s, nx, ny);
      if (!WALKABLE.has(c) || c === '+' || chestAt(s, nx, ny) || heroAt(s, nx, ny)) continue;
      seen.set(k, [...seen.get(idx(s, p.x, p.y))!, { x: nx, y: ny }]);
      queue.push({ x: nx, y: ny });
    }
  }
  return seen;
}

export function monsterTurn(s: GameState): void {
  for (const m of [...s.monsters]) {
    if (s.result !== 'playing') return;
    if (!s.monsters.includes(m) || !isActiveMonster(s, m)) continue;
    const def = MONSTERS[m.kind];
    const living = s.heroes.filter((h) => !h.down);
    let target = living.filter((h) => adjacent(h, m)).sort((a, b) => a.body - b.body)[0];
    if (!target) {
      // walk towards the closest hero it can reach, and stop next to them
      const dist = monsterDistances(s, m);
      let best: Pos[] | null = null;
      for (const h of living) {
        for (const d of DIRS) {
          const p = dist.get(idx(s, h.x + d.x, h.y + d.y));
          if (p && (best === null || p.length < best.length)) best = p;
        }
      }
      if (best) {
        // go as far as Move allows, but don't end on another monster
        let stop = Math.min(def.move, best.length);
        while (stop > 0 && monsterAt(s, best[stop - 1].x, best[stop - 1].y)) stop--;
        if (stop > 0) {
          m.x = best[stop - 1].x;
          m.y = best[stop - 1].y;
        }
      }
      target = living.filter((h) => adjacent(h, m)).sort((a, b) => a.body - b.body)[0];
    }
    if (target) monsterAttacks(s, m, target);
  }
}

// ---------- saving ----------

export const saveText = (s: GameState) => JSON.stringify(s);
export function loadText(text: string): GameState | null {
  try {
    const s = JSON.parse(text) as GameState;
    return s && s.version === 1 && Array.isArray(s.cells) ? s : null;
  } catch {
    return null;
  }
}
