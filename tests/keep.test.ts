// The rules of the second quest book (the dwarf halls): exits, locks, the boulder, the war party, trap doors and more.
import { describe, expect, it } from 'vitest';
import {
  attack, castSpell, drinkPotion, endTurn, forceDoor, forceTargets, freshTurn, kitsAfter, monsterTurn, moveTo, newGame,
  searchSecretDoors, searchTreasure, useItem, type GameState, type Quest,
} from '../src/engine/game';
import { buy, newCampaign } from '../src/engine/campaign';

const hall = [
  '############',
  'ISS.......,E',
  'ISS........#',
  '#..........#',
  '############',
];
const base = (over: Partial<Quest>): Quest => ({
  id: 'k', title: 'Keep', intro: '', goal: '', wanderer: 'scamp', notes: {}, map: hall,
  monsters: [], chests: [], furniture: [], win: { exit: true, reach: false }, ...over,
});
const at = (s: GameState, x: number, y: number, hero = 0) => {
  Object.assign(s.heroes[hero], { x, y });
  s.turn = freshTurn(hero);
};
const seeAll = (s: GameState) => s.revealed.fill(1);
const walk = (s: GameState, x: number, y: number, steps = 12) => {
  s.turn.moveRoll = [6, 6];
  s.turn.stepsLeft = steps;
  return moveTo(s, x, y);
};

describe('second quest book rules', () => {
  it('the quest is won by walking out of the exit door', () => {
    const s = newGame(base({}), 1);
    seeAll(s);
    at(s, 9, 1);
    expect(s.result).toBe('playing');
    walk(s, 11, 1);
    expect(s.result).toBe('playing'); // the others are still inside
    endTurn(s);
    expect(s.heroes[0].escaped).toBe(true);
    for (let i = 1; i < 4; i++) {
      at(s, 10, 1, i);
      walk(s, 11, 1);
      if (i < 3) endTurn(s);
    }
    expect(s.result).toBe('won');
  });

  it('a stuck door: a hero beside it tries, and a failure ends the turn', () => {
    const map = ['############', 'ISS......+.E', 'ISS......#.#', '#........#.#', '############'];
    const s = newGame(base({ map, locks: [{ x: 9, y: 1, lock: 'body' }] }), 4);
    seeAll(s);
    at(s, 8, 1);
    expect(walk(s, 10, 1)).toBeNull(); // can't walk through a locked door
    let opened = false;
    for (let i = 0; i < 20 && !opened; i++) {
      at(s, 8, 1);
      expect(forceTargets(s).length).toBe(1);
      forceDoor(s, 9, 1);
      opened = !s.locks?.length;
      if (!opened) expect(s.turn.moved && s.turn.acted).toBe(true);
    }
    expect(opened).toBe(true);
    expect(s.cells[1][9]).toBe('/');
  });

  it('a door that never opens, until its guard is defeated', () => {
    const map = hall.map((r, y) => (y === 1 ? 'ISS......+.E' : r));
    const s = newGame(base({ map, locks: [{ x: 9, y: 1, lock: 'never' }], monsters: [{ kind: 'scamp', x: 5, y: 3, body: 1, defend: 0, opensDoor: { x: 9, y: 1 } }] }), 5);
    seeAll(s);
    at(s, 8, 1);
    forceDoor(s, 9, 1);
    expect(s.locks?.length).toBe(1);
    for (let i = 0; i < 30 && s.monsters.length; i++) {
      at(s, 5, 2);
      s.heroes[0].weapon = 'battleaxe';
      attack(s, s.monsters[0].id);
    }
    expect(s.monsters.length).toBe(0);
    expect(s.locks?.length).toBe(0);
    expect(s.cells[1][9]).toBe('/');
  });

  it('sneaky secret doors open by themselves and are never found by searching', () => {
    const map = ['############', 'ISS...#...,E', 'ISS...=.....', '#.....#....#', '############'].map((r) => r.padEnd(12, '#').slice(0, 12));
    const s = newGame(base({ map, sneakDoors: [{ x: 6, y: 2 }] }), 6);
    at(s, 1, 1);
    s.heroes.forEach((h) => Object.assign(h, { x: 1, y: 1 }));
    monsterTurn(s);
    expect(s.cells[2][6]).toBe('='); // too far away
    at(s, 4, 2);
    searchSecretDoors(s);
    expect(s.cells[2][6]).toBe('=');
    monsterTurn(s);
    expect(s.cells[2][6]).toBe('/');
  });

  it('the boulder drops once everyone has passed, rolls and blocks the way', () => {
    const s = newGame(base({ boulder: { x: 4, y: 1, dir: 'right', end: { x: 10, y: 1 } } }), 7);
    seeAll(s);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 1 + (i % 2), y: 1 + Math.floor(i / 2) }));
    for (let i = 0; i < 4; i++) {
      at(s, 3, 1, i);
      walk(s, 5 + i, 1, 2 + i);
    }
    expect(s.boulder?.on).toBe(true);
    for (let i = 0; i < 10 && !s.boulder?.done; i++) monsterTurn(s);
    expect(s.boulder?.done).toBe(true);
    expect(s.cells[1][10]).toBe('x');
  });

  it('the war party keeps coming, a die of monsters each turn, until the pool is used up', () => {
    const s = newGame(base({ reinforce: { x: 4, y: 3, at: { x: 1, y: 3 }, kinds: ['raider'], pool: 7, text: 'Drums!' } }), 8);
    seeAll(s);
    for (let i = 0; i < 4; i++) {
      at(s, 4, 2, i);
      walk(s, 4, 3);
      at(s, 6 + i, 3, i);
    }
    expect(s.reinforceLeft).toBe(7);
    for (let i = 0; i < 10; i++) monsterTurn(s);
    expect(s.reinforceLeft).toBe(0);
    expect(s.monsters.length + 0).toBeLessThanOrEqual(7);
  });

  it('trap doors carry a hero to the other one and end the move', () => {
    const s = newGame(base({ trapDoors: [{ x: 5, y: 1 }, { x: 8, y: 3 }] }), 9);
    seeAll(s);
    at(s, 3, 1);
    walk(s, 7, 1);
    expect([s.heroes[0].x, s.heroes[0].y]).toEqual([8, 3]);
    expect(s.turn.moved).toBe(true);
  });

  it('a mind attack: at 0 Mind the hero is out', () => {
    const s = newGame(base({ monsters: [{ kind: 'darkknight', x: 9, y: 3, attack: 9, mindAttack: true }] }), 10);
    seeAll(s);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 1 + i, y: 1 }));
    for (let i = 0; i < 20 && !s.heroes[0].down; i++) monsterTurn(s);
    expect(s.heroes[0].down).toBe(true); // Bram has the lowest Mind
    expect(s.heroes[0].mind).toBe(0);
  });

  it('a shape-changer comes back in a new shape until the shape repeats', () => {
    const s = newGame(base({ monsters: [{ kind: 'brute', x: 5, y: 2, defend: 0, body: 1, shapechanger: true }] }), 11);
    seeAll(s);
    let shapes = 0;
    for (let i = 0; i < 200 && s.monsters.length; i++) {
      at(s, 4, 2);
      s.heroes[0].weapon = 'battleaxe';
      const before = s.monsters[0].kind;
      s.monsters[0].defend = 0;
      attack(s, s.monsters[0].id);
      if (s.monsters.length && s.monsters[0].kind !== before) shapes++;
    }
    expect(s.monsters.length).toBe(0);
    expect(shapes).toBeGreaterThan(0);
  });

  it('a harmless statue never acts and never stops searching', () => {
    const s = newGame(base({ monsters: [{ kind: 'statue', x: 5, y: 2, harmless: true }], chests: [{ x: 8, y: 3, note: 'A' }], notes: { A: { text: 'Gold.', gold: 30 } } }), 12);
    seeAll(s);
    at(s, 4, 2);
    attack(s, s.monsters[0].id);
    expect(s.monsters[0].body).toBe(3);
    at(s, 4, 2);
    expect(searchTreasure(s)).toBe(true);
    expect(s.heroes[0].gold).toBe(30);
  });

  it('skeleton kings wait until one of them is attacked', () => {
    const s = newGame(base({ monsters: [{ kind: 'skeleton', x: 5, y: 3, waits: 'kings' }, { kind: 'skeleton', x: 8, y: 3, waits: 'kings' }] }), 13);
    seeAll(s);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 1 + i, y: 1 }));
    monsterTurn(s);
    expect([s.monsters[1].x, s.monsters[1].y]).toEqual([8, 3]);
    at(s, 4, 3);
    attack(s, s.monsters[0].id);
    monsterTurn(s);
    expect(s.monsters.some((m) => m.x !== 8 || m.y !== 3)).toBe(true);
  });

  it('daggers and scrolls are used up; any hero can read a scroll', () => {
    const q = base({ chests: [{ x: 8, y: 3, note: 'A' }], notes: { A: { text: 'An armoury!', artifacts: ['throwingdagger', 'throwingdagger'], scrolls: 1 } },
      monsters: [{ kind: 'raider', x: 9, y: 1 }] });
    const s = newGame(q, 14);
    seeAll(s);
    const kept = s.monsters.splice(0);
    at(s, 7, 3);
    searchTreasure(s);
    s.monsters.push(...kept);
    const daggers = s.heroes.flatMap((h) => h.artifacts).filter((a) => a === 'throwingdagger').length;
    expect(daggers).toBe(2);
    const thrower = s.heroes.findIndex((h) => h.artifacts.includes('throwingdagger'));
    at(s, 3, 1, thrower);
    useItem(s, 'throwingdagger', s.monsters[0]?.id ?? -1);
    expect(s.heroes.flatMap((h) => h.artifacts).filter((a) => a === 'throwingdagger').length).toBe(1);
    const reader = s.heroes[0];
    const scroll = reader.scrolls![0];
    at(s, 2, 2, 0);
    const target = ['mend', 'coolspring', 'braveheart', 'tailwind', 'fogcloak', 'stonehide', 'rockwalk'].includes(scroll) ? { hero: 0 } : { monster: s.monsters[0]?.id };
    if (!s.monsters.length && !('hero' in target)) return;
    s.heroes[0].body = 3;
    expect(castSpell(s, scroll, target)).toBe(true);
    expect(reader.scrolls).toEqual([]);
    expect(kitsAfter(s, newCampaign().kits)[0].scrolls).toEqual([]);
  });

  it('the forge burns heroes who end a turn in it, but not Tilda', () => {
    const q = base({ hazards: [{ x: 5, y: 2, type: 'forge' }] });
    let burnt = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = newGame(q, seed);
      at(s, 5, 2, 0);
      endTurn(s);
      if (s.heroes[0].body < 8) burnt++;
      at(s, 5, 2, 1);
      endTurn(s);
      expect(s.heroes[1].body).toBe(7);
    }
    expect(burnt).toBeGreaterThan(0);
  });

  it('the Cloud of Chaos stops a hero, who rolls: back out, out of a new door, or bitten', () => {
    const map = ['############', 'ISS,,+....#E', 'ISS,,#....#,', '#,,,,#....##', '############'];
    const q = base({ map, cloud: { x: 7, y: 2, back: { x: 4, y: 1 }, exits: [3, 4, 5].map((roll) => ({ roll, door: { x: 10, y: 2 }, to: { x: 11, y: 2 } })) } });
    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const s = newGame(q, seed);
      s.revealed.fill(1);
      at(s, 4, 1);
      walk(s, 7, 1);
      expect(s.turn.moved).toBe(true);
      const h = s.heroes[0];
      seen.add(h.x === 4 ? 'back' : h.x === 11 ? 'door' : 'stayed');
      if (h.x === 11) expect(s.cells[2][10]).toBe('/');
    }
    expect(seen).toEqual(new Set(['back', 'door', 'stayed']));
  });

  it('the dwarves sell potions, and the Quickstep Tonic adds 5 squares', () => {
    const c = newCampaign();
    c.kits[0].gold = 150;
    expect(buy(c.kits[0], { kind: 'potion', id: 'dexterity' })).toBe(true);
    expect(c.kits[0].gold).toBe(50);
    expect(buy(c.kits[0], { kind: 'potion', id: 'battle' })).toBe(false);
    const s = newGame(base({}), 15, c.kits);
    at(s, 1, 1);
    drinkPotion(s, 0);
    expect(s.heroes[0].bonusMove).toBe(5);
  });
});
