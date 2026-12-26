// The special rules the classic-style quests use.
import { describe, expect, it } from 'vitest';
import {
  attack, attackDice, drinkPotion, endTurn, searchSecretDoors, freshTurn, goalsLeft, kitsAfter, moveDiceCount, moveTo, newGame, searchTreasure,
  startingKits, useHomingRing, type GameState, type Quest,
} from '../src/engine/game';

const room = [
  '##########',
  '#SS......#',
  '#SS.....>#',
  '#........#',
  '##########',
];
const base = (over: Partial<Quest>): Quest => ({
  id: 'r', title: 'Rules', intro: '', goal: '', wanderer: 'scamp', notes: {}, map: room,
  monsters: [], chests: [], furniture: [], ...over,
});
/** Puts the active hero at (x, y) with a fresh turn. */
const at = (s: GameState, x: number, y: number, hero = 0) => {
  Object.assign(s.heroes[hero], { x, y });
  s.turn = freshTurn(hero);
};

describe('quest rules', () => {
  it('heavy chests: all must be found, carriers move with 1 die', () => {
    const q = base({
      notes: { A: { text: 'A chest.', item: 'chest one', heavy: true }, B: { text: 'Another.', item: 'chest two', heavy: true } },
      chests: [{ x: 5, y: 1, note: 'A' }, { x: 6, y: 3, note: 'B' }],
      win: { find: ['chest one', 'chest two'], reach: true },
    });
    const s = newGame(q, 1);
    s.monsters = [];
    searchTreasure(s);
    expect(s.heroes[0].carrying).toBe(true);
    expect(moveDiceCount(s.heroes[0])).toBe(1);
    expect(goalsLeft(s)).toEqual(['find chest two']);
    for (let x = 0; x < 10; x++) for (let y = 0; y < 5; y++) s.revealed[y * 10 + x] = 1;
    at(s, 6, 1, 1);
    s.turn.moveRoll = [1, 1];
    s.turn.stepsLeft = 2;
    moveTo(s, 6, 2); // next to the second chest: picks it up
    expect(goalsLeft(s)).toEqual([]);
  });

  it('bounty and defeat-all', () => {
    const s = newGame(base({ monsters: [{ kind: 'scamp', x: 3, y: 1, body: 1, defend: 0 }], bounty: { scamp: 10 }, win: { defeatAll: true, reach: false } }), 2);
    at(s, 3, 2);
    s.heroes[0].weapon = 'longsword';
    for (let i = 0; i < 30 && s.monsters.length; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id);
    }
    expect(s.heroes[0].gold).toBe(10);
    expect(s.result).toBe('won');
  });

  it('a boss only the Sunblade can hurt', () => {
    const s = newGame(base({ monsters: [{ kind: 'mummy', x: 3, y: 1, defend: 0, onlyHurtBy: 'sunblade', tag: 'king' }], win: { defeat: ['king'], reach: false } }), 3);
    at(s, 3, 2);
    for (let i = 0; i < 10; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id);
    }
    expect(s.monsters).toHaveLength(1);
    s.heroes[0].artifacts.push('sunblade');
    for (let i = 0; i < 30 && s.monsters.length; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id);
    }
    expect(s.result).toBe('won');
  });

  it('a monster can carry the quest item', () => {
    const s = newGame(base({ monsters: [{ kind: 'zombie', x: 3, y: 1, body: 1, defend: 0, carries: 'the lantern' }], win: { find: 'the lantern', reach: false } }), 4);
    at(s, 3, 2);
    s.heroes[0].weapon = 'longsword';
    for (let i = 0; i < 30 && s.monsters.length; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id);
    }
    expect(s.result).toBe('won');
  });

  it('a dormant statue cannot be hurt until it wakes', () => {
    const s = newGame(base({ monsters: [{ kind: 'statue', x: 3, y: 1, body: 1, defend: 0, dormant: true }] }), 5);
    at(s, 3, 2);
    s.heroes[0].weapon = 'longsword';
    attack(s, s.monsters[0].id);
    expect(s.monsters).toHaveLength(1);
    for (let i = 0; i < 4; i++) endTurn(s); // monsters' turn: it wakes beside a hero
    expect(s.monsters[0]?.dormant ?? false).toBe(false);
  });

  it('no gear until the gear room', () => {
    const kits = startingKits();
    kits[0].artifacts = ['mindstone'];
    const s = newGame(base({ noGear: true, notes: { A: { text: 'Your gear!', gear: true } }, chests: [{ x: 7, y: 3, note: 'A' }] }), 6, kits);
    expect(attackDice(s.heroes[0])).toBe(1);
    expect(s.heroes[0].artifacts).toEqual([]);
    expect(kitsAfter(s, kits)[0].artifacts).toEqual(['mindstone']); // never lost for good
    searchTreasure(s);
    expect(s.heroes.every((h) => !h.stripped)).toBe(true); // all are in the same room
    expect(s.heroes[0].artifacts).toEqual(['mindstone']);
  });

  it('a rescued prisoner follows and must reach the stairs', () => {
    const s = newGame(base({
      notes: { A: { text: 'Pell!', rescue: { name: 'Pell', sprite: 'prisoner', body: 2, defend: 2 } } },
      chests: [{ x: 4, y: 3, note: 'A' }], win: { escort: true, reach: true },
    }), 7);
    expect(goalsLeft(s)).toEqual(['find the prisoner']);
    searchTreasure(s);
    expect(s.allies).toHaveLength(1);
    expect(goalsLeft(s)).toEqual(['bring Pell to the stairs']);
    Object.assign(s.allies![0], { x: 8, y: 1 });
    at(s, 7, 2);
    s.turn.moveRoll = [1, 1];
    s.turn.stepsLeft = 2;
    s.heroes.forEach((h, i) => { if (i !== s.turn.hero) Object.assign(h, { down: true, escaped: true }); }); // the others are out already
    moveTo(s, 8, 2);
    expect(s.result).toBe('won');
  });

  it('loose rocks hurt but block nothing', () => {
    const s = newGame(base({ traps: [{ x: 4, y: 1, type: 'stones' }] }), 8);
    at(s, 3, 1);
    s.turn.moveRoll = [3, 3];
    s.turn.stepsLeft = 6;
    for (let x = 4; x <= 6; x++) s.revealed[1 * 10 + x] = 1;
    expect(moveTo(s, 6, 1)).toHaveLength(3);
    expect(s.cells[1][4]).toBe('.');
  });

  it('the Homing Ring brings everyone back', () => {
    const kits = startingKits();
    kits[2].artifacts = ['homingring'];
    const s = newGame(base({}), 9, kits);
    at(s, 7, 3, 0);
    Object.assign(s.heroes[2], { x: 6, y: 3 });
    s.turn = freshTurn(2);
    expect(useHomingRing(s)).toBe(true);
    expect(s.heroes.map((h) => s.quest.map[h.y][h.x])).toEqual(['S', 'S', 'S', 'S']);
  });

  it('one search finds all three heavy chests; each hero carries one', () => {
    const notes = Object.fromEntries(['A', 'B', 'C'].map((l, i) => [l, { text: 'A strongbox.', item: `box ${i}`, heavy: true }]));
    const s = newGame(base({
      notes, chests: [{ x: 5, y: 1, note: 'A' }, { x: 6, y: 1, note: 'B' }, { x: 7, y: 1, note: 'C' }],
      win: { find: ['box 0', 'box 1', 'box 2'], reach: true },
    }), 10);
    at(s, 5, 2);
    searchTreasure(s);
    expect(s.heroes[0].carrying).toBe(true);
    expect(s.waiting).toHaveLength(2);
    expect(goalsLeft(s)).toHaveLength(2);
    at(s, 3, 3, 1);
    s.turn.moveRoll = [3, 3];
    s.turn.stepsLeft = 6;
    for (let x = 0; x < 10; x++) for (let y = 0; y < 5; y++) s.revealed[y * 10 + x] = 1;
    moveTo(s, 6, 2);
    expect(s.heroes[1].carrying).toBe(true);
    expect(s.waiting).toHaveLength(1);
  });

  it('a trapped chest hurts whoever searches before disarming', () => {
    const s = newGame(base({ notes: { A: { text: 'Gold!', gold: 10 } }, chests: [{ x: 5, y: 1, note: 'A' }], traps: [{ x: 5, y: 1, type: 'gas', damage: 2 }] }), 11);
    searchTreasure(s);
    expect(s.heroes[0].body).toBe(s.heroes[0].maxBody - 2);
    expect(s.heroes[0].gold).toBe(10);
  });

  it('defeating a monster can hand over an artifact', () => {
    const s = newGame(base({ monsters: [{ kind: 'raider', x: 3, y: 1, body: 1, defend: 0, dropsArtifact: 'starcloak' }] }), 12);
    at(s, 3, 2);
    s.heroes[0].weapon = 'longsword';
    for (let i = 0; i < 30 && s.monsters.length; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id);
    }
    expect(s.heroes[3].artifacts).toContain('starcloak'); // the wizard's cloak goes to the wizard
  });

  it('a door only a note can reveal', () => {
    const map = ['##########', '#SS..=...#', '#SS..#.>.#', '#....#...#', '##########'];
    const s = newGame(base({ map, notes: { A: { text: 'A key!', opens: { x: 5, y: 1 } } }, furniture: [{ x: 4, y: 3, kind: 'throne', note: 'A' }] }), 13);
    searchSecretDoors(s);
    expect(s.cells[1][5]).toBe('=');
    s.turn = freshTurn(0);
    searchTreasure(s);
    expect(s.cells[1][5]).toBe('+');
  });

  it('the purple potion turns a hero to stone for 5 turns', () => {
    const kits = startingKits();
    kits[0].potions = ['stone'];
    const s = newGame(base({}), 14, kits);
    drinkPotion(s, 0);
    expect(s.heroes[0].stoneTurns).toBe(5);
    for (let i = 0; i < 4 * 5; i++) endTurn(s);
    expect(s.heroes[0].stoneTurns).toBe(0);
  });

  it('a closing block falls once everyone has passed', () => {
    const s = newGame(base({ traps: [{ x: 4, y: 2, type: 'closing' }] }), 15);
    for (let x = 0; x < 10; x++) for (let y = 0; y < 5; y++) s.revealed[y * 10 + x] = 1;
    for (let i = 0; i < 4; i++) {
      at(s, 3, 2, i);
      s.turn.moveRoll = [3, 3];
      s.turn.stepsLeft = 6;
      moveTo(s, 5 + (i % 2), 1 + Math.floor(i / 2) * 2);
      if (i < 3) expect(s.cells[2][4]).toBe('.');
    }
    expect(s.cells[2][4]).toBe('x');
  });

  it('a magic door sends the hero to another door', () => {
    const map = [
      '##############',
      '#SS..+...#...#',
      '#SS..#...+...#',
      '#....#...#...#',
      '##############',
    ];
    const s = newGame(base({ map, magicDoors: { '5,1': 3, '9,2': 4 } }), 16);
    for (let x = 0; x < 14; x++) for (let y = 0; y < 5; y++) s.revealed[y * 14 + x] = 1;
    at(s, 4, 1);
    s.turn.moveRoll = [3, 3];
    s.turn.stepsLeft = 6;
    moveTo(s, 5, 1);
    const h = s.heroes[0];
    expect(h.teleported).toBe(true);
    expect(s.turn.moved).toBe(true);
    expect(h.x === 5 && h.y === 1).toBe(false);
  });
});
