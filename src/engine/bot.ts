// A plain bot that plays the heroes: used by tests and balance runs, and later by the bot panel.
import {
  activeHero, attack, attackTargets, canHurt, forceDoor, forceTargets, itemTargets, useItem, canSearch, canSearchTreasure, castSpell, cellAt, drinkPotion, endTurn, goalsLeft,
  idx, inside, isActiveMonster, isRevealed, lineOfSight, moveTo, reachable, roomOf, rollMove, searchSecretDoors,
  searchTreasure, spellTargets, standable, skillTargets, skillWhyNot, useSkill, type GameState, type Pos,
} from './game';
import type { Hero, Monster } from './game';
import { WEAPONS } from './data';

const DIRS: Pos[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

/** Walking distance for a hero from p to every square, through doors, around monsters and furniture. */
function distances(s: GameState, p: Pos): Map<number, number> {
  const dist = new Map<number, number>([[idx(s, p.x, p.y), 0]]);
  const queue = [p];
  while (queue.length) {
    const c = queue.shift()!;
    for (const d of DIRS) {
      const nx = c.x + d.x, ny = c.y + d.y;
      const k = idx(s, nx, ny);
      if (!inside(s, nx, ny) || dist.has(k) || !standable(s, nx, ny) || isWakeDoor(s, { x: nx, y: ny })) continue;
      if (s.monsters.some((m) => m.x === nx && m.y === ny && isRevealed(s, m.x, m.y))) continue; // unseen monsters aren't known yet
      dist.set(k, dist.get(idx(s, c.x, c.y))! + 1);
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

/** Doors that would wake a frozen or sleeping army: a sensible player leaves them shut. */
const wakeDoors = (s: GameState) => s.monsters.filter((m) => m.dormant && m.frozen && m.wakeDoor && isRevealed(s, m.x, m.y)).map((m) => m.wakeDoor!);
const isWakeDoor = (s: GameState, p: Pos) => wakeDoors(s).some((d) => d.x === p.x && d.y === p.y);

const searchedByAnyone = (s: GameState, room: number) => s.heroes.some((h) => !h.down && h.searchedRooms.includes(room)); // a fallen searcher may have found nothing

function goals(s: GameState): Pos[] {
  const done = !goalsLeft(s).length;
  const out = s.quest.win?.exit ? 'E' : '>';
  const wayOut = s.cells.some((row, y) => [...row].some((c, x) => c === out && isRevealed(s, x, y)));
  const leaving = done && wayOut && (s.quest.win?.exit || s.quest.win?.reach !== false);
  const here = distances(s, activeHero(s));
  const seen = s.monsters.filter((m) => isActiveMonster(s, m) && canHurt(m, activeHero(s))
    && DIRS.some((d) => here.has(idx(s, m.x + d.x, m.y + d.y)))); // only monsters it can get to
  if (seen.length && !leaving) return seen.flatMap((m) => DIRS.map((d) => ({ x: m.x + d.x, y: m.y + d.y })));
  const list: Pos[] = [];
  const me = activeHero(s);
  if (!me.carrying && s.waiting?.length) return s.waiting.flatMap((w) => DIRS.map((d) => ({ x: w.x + d.x, y: w.y + d.y })));
  const beside = (p: Pos) => DIRS.map((d) => ({ x: p.x + d.x, y: p.y + d.y }));
  if (goalsLeft(s).every((g) => g.startsWith('bring '))) { // done, or only the prisoner left to lead out
    if (s.quest.win?.reach !== false) { // stairs are the way out only when the quest says so
      s.cells.forEach((row, y) => [...row].forEach((c, x) => c === '>' && list.push({ x, y })));
      if (list.length) return list;
    }
    if (s.quest.win?.exit) {
      const exits: Pos[] = [];
      s.cells.forEach((row, y) => [...row].forEach((c, x) => c === 'E' && isRevealed(s, x, y) && exits.push({ x, y })));
      if (exits.length) return exits.flatMap((e) => (s.locks?.some((l) => l.x === e.x && l.y === e.y) ? beside(e) : [e]));
    }
  }
  // a locked door that can be forced is worth walking up to
  for (const l of s.locks ?? []) if (l.lock !== 'never' && isRevealed(s, l.x, l.y)) list.push(...beside(l));
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
    if (!isRevealed(s, x, y) || !standable(s, x, y) || (x === me.x && y === me.y)) continue; // not where it already stands
    const room = roomOf(s, x, y);
    if (room > 0 && s.monsters.some((m) => m.dormant && m.frozen && m.wakeDoor && roomOf(s, m.x, m.y) === room)) continue; // leave a frozen army be
    if (room > 0 && !searchedByAnyone(s, room)) list.push({ x, y });
    else if (cellAt(s, x, y) === '+' || DIRS.some((d) => inside(s, x + d.x, y + d.y) && !isRevealed(s, x + d.x, y + d.y))) list.push({ x, y });
  }
  return list;
}

/** With nothing else in reach: the magic doors it can see (each one leads somewhere new). */
function magicDoorGoals(s: GameState): Pos[] {
  const h = activeHero(s);
  const doors = Object.keys(s.quest.magicDoors ?? {}).map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; });
  const others = doors.filter((p) => isRevealed(s, p.x, p.y) && !s.heroes.some((x) => !x.down && x.x === p.x && x.y === p.y));
  // standing in a door with no other door in reach: step well off it (making room for the others), to walk back in next turn
  const near: Pos[] = [];
  if (doors.some((p) => p.x === h.x && p.y === h.y) && score(s, h, others) >= 999) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx) + Math.abs(dy) >= 2) near.push({ x: h.x + dx, y: h.y + dy });
  }
  return [...others, ...near];
}

/** With nothing else to do: rooms whose walls nobody has searched yet (a secret door may be the only way on). */
function wallGoals(s: GameState): Pos[] {
  const list: Pos[] = [];
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
    const room = roomOf(s, x, y);
    if (room > 0 && isRevealed(s, x, y) && standable(s, x, y) && !(s.wallSearched ?? []).includes(room)) list.push({ x, y });
  }
  return list;
}

function score(s: GameState, from: Pos, targets: Pos[]): number {
  const d = distances(s, from);
  let best = 999;
  for (const t of targets) best = Math.min(best, d.get(idx(s, t.x, t.y)) ?? 999);
  return best;
}

function bestMove(s: GameState): Pos | null {
  let targets = goals(s);
  if (score(s, activeHero(s), targets) >= 999) targets = magicDoorGoals(s);
  if (score(s, activeHero(s), targets) >= 999) targets = wallGoals(s);
  if (!targets.length) return null;
  let best: Pos | null = null;
  let bestScore = score(s, activeHero(s), targets);
  for (const path of reachable(s).values()) {
    if (path.some((p) => isWakeDoor(s, p))) continue;
    const end = path[path.length - 1];
    const sc = score(s, end, targets);
    if (sc < bestScore) {
      bestScore = sc;
      best = end;
    }
  }
  return best;
}

/** The later heroes' skills: buffs before a fight, a sweep when crowded. */
function fightSkills(s: GameState): void {
  const h = activeHero(s);
  const targets = attackTargets(s).filter((m) => canHurt(m, h));
  if (!targets.length || s.turn.acted) return;
  const can = (id: Parameters<typeof useSkill>[1]) => !skillWhyNot(s, id);
  const around = s.monsters.filter((m) => canHurt(m, h) && Math.max(Math.abs(m.x - h.x), Math.abs(m.y - h.y)) === 1);
  if (around.length >= 2 && can('whirlwind')) { useSkill(s, 'whirlwind'); return; }
  if (around.length >= 2 && can('whirlsteel')) { useSkill(s, 'whirlsteel'); return; }
  const big = targets.some((m) => m.maxBody >= 2);
  if (big && can('mountain')) useSkill(s, 'mountain');
  const brute = targets.find((m) => m.maxBody >= 2);
  if (brute && h.body >= 5 && can('bloodrage')) { useSkill(s, 'bloodrage', brute.id); return; }
}

function useSkills(s: GameState): void {
  const h = activeHero(s);
  if (s.turn.acted || s.result !== 'playing') return;
  const can = (id: Parameters<typeof useSkill>[1]) => !skillWhyNot(s, id);
  const canAttack = attackTargets(s).some((m) => canHurt(m, h));
  if (can('mendingsong') && s.heroes.filter((x) => !x.down && x.body <= x.maxBody - 2).length >= 2) { useSkill(s, 'mendingsong'); return; }
  for (const id of ['bloom', 'wispheal'] as const) {
    if (!can(id)) continue;
    const hurt = (skillTargets(s, id) as Hero[]).find((x) => x.body <= x.maxBody / 2);
    if (hurt) { useSkill(s, id, s.heroes.indexOf(hurt)); return; }
  }
  // a shape is cast before the fight starts, when a monster is in sight but out of reach
  const seen = s.monsters.some((m) => canHurt(m, h) && isActiveMonster(s, m) && lineOfSight(s, h, m));
  for (const id of ['bear', 'demon'] as const) if (seen && !canAttack && can(id)) { useSkill(s, id); return; }
  if (can('rousingtale') && !canAttack) {
    const friend = (skillTargets(s, 'rousingtale') as Hero[]).find((x) => x.bonusAttack === 0 && s.monsters.some((m) => Math.abs(m.x - x.x) + Math.abs(m.y - x.y) === 1));
    if (friend) { useSkill(s, 'rousingtale', s.heroes.indexOf(friend)); return; }
  }
  if (can('innerflame')) {
    const t = skillTargets(s, 'innerflame') as Monster[];
    if (t.length >= 2 || t.some((m) => m.maxBody >= 2)) { useSkill(s, 'innerflame', t.sort((a, b) => b.maxBody - a.maxBody)[0].id); return; }
  }
  if (can('hellfire')) {
    const m = (skillTargets(s, 'hellfire') as Monster[]).find((x) => x.maxBody >= 3);
    if (m) { useSkill(s, 'hellfire', m.id); return; }
  }
  for (const id of ['lullaby', 'dreadgaze'] as const) {
    if (!can(id)) continue;
    const m = (skillTargets(s, id) as Monster[]).filter((x) => canHurt(x, h) && (x.maxBody >= 2 || x.attack >= 4)).sort((a, b) => b.attack - a.attack)[0];
    if (m) { useSkill(s, id, m.id); return; }
  }
}

function useSpells(s: GameState): void {
  const h = activeHero(s);
  useSkills(s);
  if (s.turn.acted) return;
  for (const a of ['firering', 'throwingdagger', 'dawnwater'] as const) {
    const t = itemTargets(s, a).filter((m) => canHurt(m, h) && (m.maxBody > 1 || m.attack >= 4));
    if (t.length && !attackTargets(s).some((m) => canHurt(m, h))) {
      useItem(s, a, t[0].id);
      return;
    }
  }
  for (const id of ['mend', 'coolspring'] as const) {
    const hurt = spellTargets(s, id).heroes.find((x) => x.body <= x.maxBody / 2);
    if (hurt) {
      castSpell(s, id, { hero: s.heroes.indexOf(hurt) });
      return;
    }
  }
  for (const id of ['fireburst', 'skyfriend', 'spark', 'slumber', 'gust'] as const) {
    const targets = spellTargets(s, id).monsters.sort((a, b) => b.maxBody - a.maxBody || b.attack - a.attack);
    const near = targets.filter((m) => lineOfSight(s, h, m));
    if (near.length && (near[0].maxBody > 1 || id === 'spark' || near.length > 2)) {
      castSpell(s, id, { monster: near[0].id });
      return;
    }
  }
}

/** The bot keeps its hand axe: it never throws a weapon it would lose. */
const throwsAway = (h: Hero, m: Monster) => Boolean(WEAPONS[h.weapon].thrown) && Math.max(Math.abs(m.x - h.x), Math.abs(m.y - h.y)) > 1;

/** Plays the active hero's whole turn, then ends it. */
export function playHeroTurn(s: GameState): void {
  const h = activeHero(s);
  const heal = h.potions.indexOf('healing');
  if (h.body <= 2 && heal >= 0) drinkPotion(s, heal);
  const tryAttack = () => {
    fightSkills(s);
    let t = attackTargets(s).filter((m) => canHurt(m, activeHero(s)) && !throwsAway(activeHero(s), m));
    while (t.length) {
      attack(s, t.sort((a, b) => a.body - b.body)[0].id);
      t = attackTargets(s).filter((m) => canHurt(m, activeHero(s)) && !throwsAway(activeHero(s), m));
    }
  };
  tryAttack();
  const lock = forceTargets(s).find((l) => s.locks?.find((x) => x.x === l.x && x.y === l.y)?.lock !== 'never');
  if (lock) forceDoor(s, lock.x, lock.y);
  useSpells(s);
  if (s.result !== 'playing') return;
  if (!s.turn.moved && (!s.turn.acted || !attackTargets(s).length)) {
    rollMove(s);
    // walk in short hops so newly seen squares can change the plan
    for (let hop = 0; hop < 4 && !s.turn.moved && s.result === 'playing'; hop++) {
      const to = bestMove(s);
      if (!to || !moveTo(s, to.x, to.y)) break;
      if (attackTargets(s).some((m) => canHurt(m, activeHero(s)))) break;
    }
  }
  if (s.result !== 'playing') return;
  tryAttack();
  useSpells(s);
  const room = roomOf(s, h.x, h.y);
  if (!s.turn.acted && canSearchTreasure(s) && !searchedByAnyone(s, room)) searchTreasure(s);
  const stuck = score(s, h, goals(s)) >= 999;
  for (const id of ['wisp', 'stonesense'] as const) if (!s.turn.acted && stuck && !skillWhyNot(s, id) && !(s.wallSearched ?? []).includes(room)) useSkill(s, id);
  if (!s.turn.acted && canSearch(s) && stuck && (room <= 0 || !(s.wallSearched ?? []).includes(room) || score(s, h, wallGoals(s)) >= 999)) searchSecretDoors(s);
  if (s.result === 'playing') endTurn(s);
}

export function playWholeGame(s: GameState, maxRounds = 250): GameState {
  while (s.result === 'playing' && s.round <= maxRounds) playHeroTurn(s);
  return s;
}
