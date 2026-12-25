// A plain bot that plays the heroes: used by tests and balance runs, and later by the bot panel.
import {
  activeHero, adjacent, attack, attackTargets, canSearchTreasure, cellAt, endTurn, idx, inside, isActiveMonster,
  moveTo, reachable, rollMove, searchTreasure, type GameState, type Pos, type Quest,
} from './game';

const DIRS: Pos[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

/** Walking distance for a hero from p to every square, through closed doors, around monsters. */
function distances(s: GameState, p: Pos): Map<number, number> {
  const dist = new Map<number, number>([[idx(s, p.x, p.y), 0]]);
  const queue = [p];
  while (queue.length) {
    const c = queue.shift()!;
    for (const d of DIRS) {
      const nx = c.x + d.x, ny = c.y + d.y;
      const k = idx(s, nx, ny);
      if (!inside(s, nx, ny) || dist.has(k)) continue;
      if (!'.S>,+/'.includes(cellAt(s, nx, ny))) continue;
      if (s.chests.some((ch) => ch.x === nx && ch.y === ny)) continue;
      if (s.monsters.some((m) => m.x === nx && m.y === ny)) continue;
      dist.set(k, dist.get(idx(s, c.x, c.y))! + 1);
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

function goals(s: GameState): Pos[] {
  const seen = s.monsters.filter((m) => isActiveMonster(s, m));
  if (seen.length) return seen.flatMap((m) => DIRS.map((d) => ({ x: m.x + d.x, y: m.y + d.y })));
  const stairs: Pos[] = [];
  s.cells.forEach((row, y) => [...row].forEach((c, x) => c === '>' && stairs.push({ x, y })));
  return stairs;
}

function bestMove(s: GameState): Pos | null {
  const options = reachable(s);
  let best: Pos | null = null;
  let bestScore = Infinity;
  const targets = goals(s);
  for (const path of options.values()) {
    const end = path[path.length - 1];
    const d = distances(s, end);
    const score = Math.min(...targets.map((t) => d.get(idx(s, t.x, t.y)) ?? 999));
    if (score < bestScore) {
      bestScore = score;
      best = end;
    }
  }
  const h = activeHero(s);
  const here = distances(s, h);
  const stay = Math.min(...targets.map((t) => here.get(idx(s, t.x, t.y)) ?? 999));
  return best && bestScore < stay ? best : null;
}

/** Plays the active hero's whole turn, then ends it. */
export function playHeroTurn(s: GameState, quest: Quest): void {
  const tryAttack = () => {
    let t = attackTargets(s);
    while (t.length) {
      attack(s, t.sort((a, b) => a.body - b.body)[0].id);
      t = attackTargets(s);
    }
  };
  tryAttack();
  if (s.result !== 'playing') return;
  const h = activeHero(s);
  const nextToMonster = s.monsters.some((m) => adjacent(h, m));
  if (!nextToMonster) {
    rollMove(s);
    const to = bestMove(s);
    if (to) moveTo(s, to.x, to.y);
  }
  if (s.result !== 'playing') return;
  tryAttack();
  if (!s.turn.acted && canSearchTreasure(s)) searchTreasure(s, quest);
  if (s.result === 'playing') endTurn(s);
}

export function playWholeGame(s: GameState, quest: Quest, maxRounds = 200): GameState {
  while (s.result === 'playing' && s.round <= maxRounds) playHeroTurn(s, quest);
  return s;
}
