// A plain bot that plays the heroes: used by tests and balance runs, and later by the bot panel.
import {
  activeHero, attack, attackTargets, canHurt, canSearch, canSearchTreasure, castSpell, cellAt, drinkPotion, endTurn, goalsLeft,
  idx, inside, isActiveMonster, isRevealed, lineOfSight, moveTo, reachable, roomOf, rollMove, searchSecretDoors,
  searchTreasure, spellTargets, standable, type GameState, type Pos,
} from './game';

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
      if (!inside(s, nx, ny) || dist.has(k) || !standable(s, nx, ny)) continue;
      if (s.monsters.some((m) => m.x === nx && m.y === ny && isRevealed(s, m.x, m.y))) continue; // unseen monsters aren't known yet
      dist.set(k, dist.get(idx(s, c.x, c.y))! + 1);
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

const searchedByAnyone = (s: GameState, room: number) => s.heroes.some((h) => h.searchedRooms.includes(room));

function goals(s: GameState): Pos[] {
  const seen = s.monsters.filter((m) => isActiveMonster(s, m) && canHurt(m, activeHero(s)));
  if (seen.length) return seen.flatMap((m) => DIRS.map((d) => ({ x: m.x + d.x, y: m.y + d.y })));
  const list: Pos[] = [];
  const me = activeHero(s);
  if (!me.carrying && s.waiting?.length) return s.waiting.flatMap((w) => DIRS.map((d) => ({ x: w.x + d.x, y: w.y + d.y })));
  if (goalsLeft(s).every((g) => g.startsWith('bring '))) { // done, or only the prisoner left to lead out
    s.cells.forEach((row, y) => [...row].forEach((c, x) => c === '>' && list.push({ x, y })));
    if (s.quest.win?.reach !== false && list.length) return list;
  }
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
    if (!isRevealed(s, x, y) || !standable(s, x, y)) continue;
    const room = roomOf(s, x, y);
    if (room > 0 && !searchedByAnyone(s, room)) list.push({ x, y });
    else if (cellAt(s, x, y) === '+' || DIRS.some((d) => inside(s, x + d.x, y + d.y) && !isRevealed(s, x + d.x, y + d.y))) list.push({ x, y });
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
  const targets = goals(s);
  if (!targets.length) return null;
  let best: Pos | null = null;
  let bestScore = score(s, activeHero(s), targets);
  for (const path of reachable(s).values()) {
    const end = path[path.length - 1];
    const sc = score(s, end, targets);
    if (sc < bestScore) {
      bestScore = sc;
      best = end;
    }
  }
  return best;
}

function useSpells(s: GameState): void {
  const h = activeHero(s);
  if (s.turn.acted) return;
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

/** Plays the active hero's whole turn, then ends it. */
export function playHeroTurn(s: GameState): void {
  const h = activeHero(s);
  const heal = h.potions.indexOf('healing');
  if (h.body <= 2 && heal >= 0) drinkPotion(s, heal);
  const tryAttack = () => {
    let t = attackTargets(s).filter((m) => canHurt(m, activeHero(s)));
    while (t.length) {
      attack(s, t.sort((a, b) => a.body - b.body)[0].id);
      t = attackTargets(s).filter((m) => canHurt(m, activeHero(s)));
    }
  };
  tryAttack();
  useSpells(s);
  if (s.result !== 'playing') return;
  if (!s.turn.acted || !attackTargets(s).length) {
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
  if (!s.turn.acted && canSearch(s) && score(s, h, goals(s)) >= 999) searchSecretDoors(s);
  if (s.result === 'playing') endTurn(s);
}

export function playWholeGame(s: GameState, maxRounds = 250): GameState {
  while (s.result === 'playing' && s.round <= maxRounds) playHeroTurn(s);
  return s;
}
