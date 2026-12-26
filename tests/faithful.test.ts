// Rules added to match the original quests more closely: escaping one by one, lasting fear, Command, fixed potions and more.
import { describe, expect, it } from 'vitest';
import {
  attack, attackTargets, drinkPotion, endTurn, forceDoor, freshTurn, moveTo, newGame, searchTraps, searchTreasure,
  type GameState, type Quest,
} from '../src/engine/game';

const room = [
  '############',
  '#S........>#',
  '#S.........#',
  '#SS........#',
  '############',
];
const base = (over: Partial<Quest>): Quest => ({
  id: 't', title: 'Test', intro: '', goal: '', wanderer: 'scamp', notes: {}, map: room, monsters: [], chests: [], furniture: [], ...over,
});
const at = (s: GameState, x: number, y: number, hero = 0) => {
  Object.assign(s.heroes[hero], { x, y });
  s.turn = freshTurn(hero);
};

describe('closer to the originals', () => {
  it('every hero has to get out; one on the stairs is not enough', () => {
    const s = newGame(base({}), 1);
    s.revealed.fill(1);
    at(s, 9, 1);
    s.turn.moveRoll = [6, 6];
    s.turn.stepsLeft = 12;
    moveTo(s, 10, 1);
    expect(s.result).toBe('playing');
    endTurn(s);
    expect(s.heroes[0].escaped).toBe(true);
    expect(s.heroes[0].down).toBe(true);
    s.heroes.slice(1).forEach((h, i) => Object.assign(h, { down: true, escaped: i < 2 }));
    endTurn(s);
    expect(s.result).toBe('won'); // the rest were out (or fallen) already
  });

  it('a gas chest that fills the room hurts everyone in it; an exploding lock fires', () => {
    const q = base({ chests: [{ x: 5, y: 2, note: 'A' }, { x: 8, y: 2 }], notes: { A: { text: 'Gold.', gold: 200, shared: true } },
      traps: [{ x: 5, y: 2, type: 'gas', damage: 2, hitsRoom: true }] });
    const s = newGame(q, 2);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 2 + i, y: 3 }));
    at(s, 4, 2);
    searchTreasure(s);
    expect(s.heroes.map((h) => h.maxBody - h.body)).toEqual([2, 2, 2, 2]);
    expect(s.heroes.map((h) => h.gold)).toEqual([50, 50, 50, 50]); // shared out
    const b = newGame(base({ chests: [{ x: 5, y: 2 }], traps: [{ x: 5, y: 2, type: 'blast', damage: 3 }] }), 3);
    at(b, 4, 2);
    searchTreasure(b);
    expect(b.heroes[0].body).toBe(b.heroes[0].maxBody - 3);
  });

  it('notes can hold potions of a fixed size, and happen on entering a room', () => {
    const q = base({ furniture: [{ x: 6, y: 2, kind: 'bench', note: 'P' }], notes: { P: { text: 'A potion on the bench.', heals: 4, onEnter: true } } });
    const s = newGame(q, 4);
    s.revealed.fill(1);
    at(s, 3, 2);
    s.turn.moveRoll = [1, 1];
    s.turn.stepsLeft = 2;
    moveTo(s, 4, 2);
    expect(s.heroes[0].potions).toContain('heal4');
    s.heroes[0].body = 2;
    s.turn = freshTurn(0);
    drinkPotion(s, s.heroes[0].potions.indexOf('heal4'));
    expect(s.heroes[0].body).toBe(6);
  });

  it('fear lasts until the hero rolls a 6 on their Mind dice', () => {
    const s = newGame(base({ monsters: [{ kind: 'raider', x: 6, y: 2, defend: 0, body: 9 }] }), 5);
    at(s, 5, 2);
    s.heroes[0].feared = true;
    attack(s, s.monsters[0].id);
    expect(s.lastRoll?.attackFaces.length).toBe(1); // Bram's broadsword would roll 3
    let freed = false;
    for (let i = 0; i < 40 && !freed; i++) {
      s.turn = freshTurn(3);
      endTurn(s);
      freed = !s.heroes[0].feared;
    }
    expect(freed).toBe(true);
  });

  it('a hero under Command attacks a friend beside them instead of acting', () => {
    const s = newGame(base({}), 6);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 3 + i, y: 2 }));
    s.heroes[1].commanded = true;
    s.heroes[1].mind = 0; // can't break free this time (still rolls 1 die)
    let hurt = false;
    for (let i = 0; i < 20 && !hurt; i++) {
      s.turn = freshTurn(0);
      endTurn(s);
      hurt = s.heroes[0].body < s.heroes[0].maxBody || s.heroes[2].body < s.heroes[2].maxBody;
      if (!s.heroes[1].commanded) s.heroes[1].commanded = true;
    }
    expect(hurt).toBe(true);
  });

  it('whoever carries a two-handed treasure can neither attack nor defend', () => {
    const s = newGame(base({ notes: { G: { text: 'Gold!', item: 'the gold', noFight: true } }, monsters: [{ kind: 'scamp', x: 6, y: 2 }] }), 7);
    at(s, 5, 2);
    s.heroes[0].carried = 'the gold';
    expect(attackTargets(s)).toEqual([]);
  });

  it('a statue with a door trigger only wakes when that door opens', () => {
    const map = ['############', '#S...#.....#', '#S...+.....#', '#SS..#.....#', '############'];
    const s = newGame(base({ map, monsters: [{ kind: 'statue', x: 7, y: 2, dormant: true, wakeDoor: { x: 5, y: 2 } }] }), 8);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 1 + (i % 2), y: 1 + (i >> 1) }));
    at(s, 4, 2);
    s.turn.moveRoll = [1, 1];
    s.turn.stepsLeft = 2;
    expect(s.monsters[0].dormant).toBe(true);
    moveTo(s, 5, 2); // opens the door
    expect(s.monsters[0].dormant).toBe(false);
  });

  it('a Mind gate lets through only the hero who passes the roll', () => {
    const map = ['############', '#S...#.....#', '#S...+.....#', '#SS..#.....#', '############'];
    const q = base({ map, locks: [{ x: 5, y: 2, lock: 'mind', eachHero: true }] });
    let through = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = newGame(q, seed);
      s.revealed.fill(1);
      at(s, 4, 2, 3); // Ossian, Mind 6
      forceDoor(s, 5, 2);
      if (s.heroes[3].x === 6) {
        through++;
        expect(s.locks?.length).toBe(1); // still locked for the others
      }
    }
    expect(through).toBeGreaterThan(10);
  });

  it('some hidden traps show only one at a time', () => {
    const corridor = ['############', '#SS,,,,,,,,#', '#SS#########', '############', '############'];
    const traps = [4, 6, 8].map((x) => ({ x, y: 1, type: 'spear' as const, oneAtATime: true }));
    const s = newGame(base({ map: corridor, traps, win: { reach: false, defeatAll: true } }), 9);
    s.revealed.fill(1);
    at(s, 3, 1);
    searchTraps(s);
    expect(s.traps.filter((t) => t.found).map((t) => t.x)).toEqual([4]);
  });
});
