// Rules added for the third quest book, "The Grey King Rises" (after the classic "Return of the Witch Lord").
import { describe, expect, it } from 'vitest';
import {
  attack, castSpell, endTurn, freshTurn, itemTargets, monsterTurn, moveTo, newGame, searchTreasure, spellTargets,
  useDust, useItem, type GameState, type Quest,
} from '../src/engine/game';

const room = [
  '############',
  '#S.........#',
  '#S.........#',
  '#SS........#',
  '############',
];
// two rooms joined by a corridor along the bottom
const twoRooms = [
  '##############',
  '#SS..#####...#',
  '#SS..#####...#',
  '###+#######+##',
  '#,,,,,,,,,,,,#',
  '##############',
];
const base = (over: Partial<Quest>): Quest => ({
  id: 't', title: 'Test', intro: '', goal: '', wanderer: 'scamp', notes: {}, map: room, monsters: [], chests: [], furniture: [], ...over,
});
const at = (s: GameState, x: number, y: number, hero = 0) => {
  Object.assign(s.heroes[hero], { x, y });
  s.turn = freshTurn(hero);
};
const walk = (s: GameState, x: number, y: number) => {
  s.turn.moveRoll = [6, 6];
  s.turn.stepsLeft = 12;
  return moveTo(s, x, y);
};

describe('the third quest book', () => {
  it('a throwing dagger always takes 1 Body; Dawn Water ends a plain undead', () => {
    const s = newGame(base({ monsters: [{ kind: 'darkknight', x: 8, y: 1 }, { kind: 'mummy', x: 8, y: 3 }] }), 1);
    s.revealed.fill(1);
    at(s, 3, 1);
    s.heroes[0].artifacts = ['throwingdagger', 'dawnwater'];
    useItem(s, 'throwingdagger', s.monsters[0].id);
    expect(s.monsters[0].body).toBe(2);
    s.turn = freshTurn(0);
    expect(itemTargets(s, 'dawnwater').map((m) => m.kind)).toEqual(['mummy']); // not the knight
    useItem(s, 'dawnwater', s.monsters[1].id);
    expect(s.monsters.map((m) => m.kind)).toEqual(['darkknight']);
  });

  it('a statue that breaks weapons: the sword is lost, the Sunblade only rings', () => {
    const q = base({ monsters: [{ kind: 'raider', x: 5, y: 1, harmless: true, breaksWeapons: true, name: 'Raider Statue' }] });
    const s = newGame(q, 2);
    at(s, 4, 1);
    expect(s.heroes[0].weapon).toBe('broadsword');
    attack(s, s.monsters[0].id);
    expect(s.heroes[0].weapon).toBe('dagger');
    expect(s.monsters).toHaveLength(1);
    s.heroes[0].artifacts = ['sunblade'];
    s.heroes[0].weapon = 'longsword';
    s.turn = freshTurn(0);
    attack(s, s.monsters[0].id);
    expect(s.heroes[0].weapon).toBe('longsword');
  });

  it('the death mist drifts through a hero, and only a Gust or the Sunblade stops it', () => {
    const q = base({ map: twoRooms, monsters: [{ kind: 'skeleton', name: 'Death Mist', sprite: 'mist', x: 12, y: 4, mist: [[1, 4, 12, 4]] }] });
    const s = newGame(q, 3);
    s.revealed.fill(1);
    s.heroes.forEach((h, i) => Object.assign(h, { x: 1 + (i % 2), y: 1 + Math.floor(i / 2) }));
    s.heroes[0].x = 8;
    s.heroes[0].y = 4;
    const before = s.heroes[0].body;
    monsterTurn(s);
    expect(s.heroes[0].body).toBe(before - 1); // it flowed over her
    expect(s.monsters[0].x).toBe(7);
    at(s, 8, 4);
    attack(s, s.monsters[0].id); // a plain sword passes through
    expect(s.monsters).toHaveLength(1);
    at(s, 8, 4, 3);
    s.heroes[3].spells = ['gust', 'spark'];
    expect(spellTargets(s, 'spark').monsters).toHaveLength(0);
    castSpell(s, 'gust', { monster: s.monsters[0].id });
    expect(s.monsters).toHaveLength(0);
  });

  it('captured heroes are freed by a note; their gold is gone and their gear waits elsewhere', () => {
    const q = base({
      map: twoRooms, loseGold: true, captives: [{ id: 'bram', x: 12, y: 1 }, { id: 'wren', x: 12, y: 2 }],
      furniture: [{ x: 11, y: 1, kind: 'throne', note: 'K' }, { x: 3, y: 2, kind: 'cupboard', note: 'C' }],
      notes: { K: { text: 'The King curses you and vanishes!', onEnter: true, frees: true }, C: { text: 'Their gear.', gear: true } },
    });
    const kits = newGame(base({}), 1).heroes.map((h) => ({ id: h.id, gold: 300, weapon: h.weapon, armour: ['helmet' as const], artifacts: [], potions: [], spells: h.spells }));
    const s = newGame(q, 4, kits as never);
    expect(s.heroes.map((h) => h.gold)).toEqual([0, 0, 0, 0]);
    expect(s.heroes[0].held && s.heroes[0].down).toBe(true);
    expect(s.heroes[1].x).toBe(1); // tilda and ossian start on the two free squares
    s.revealed.fill(1);
    at(s, 11, 3, 1);
    walk(s, 10, 2);
    expect(s.heroes[0].held).toBe(false);
    expect(s.heroes[0].down).toBe(false);
    expect(s.heroes[0].armour).toEqual([]); // unarmed until they reach the gear
    expect(s.heroes[2].spells.length).toBeGreaterThan(0); // Wren kept her spells
  });

  it('a capture quest ends, and counts as done, when the guardian falls', () => {
    const q = base({ win: { capture: 'g', reach: false }, monsters: [{ kind: 'statue', x: 5, y: 1, tag: 'g', body: 1, defend: 0 }] });
    const s = newGame(q, 5);
    s.revealed.fill(1);
    at(s, 4, 1);
    for (let i = 0; i < 20 && s.result === 'playing'; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id);
    }
    expect(s.result).toBe('won');
  });

  it('a guardian waits until everyone is in its hall; then the door seals and its breath takes Mind', () => {
    const q = base({
      map: twoRooms, sealRoom: { at: { x: 11, y: 1 }, door: { x: 11, y: 3 } },
      monsters: [{ kind: 'statue', x: 12, y: 1, dormant: true, wakeAllIn: true, breath: 6, attack: 0 }],
    });
    const s = newGame(q, 6);
    s.revealed.fill(1);
    [[10, 1], [10, 2], [12, 2], [6, 4]].forEach(([x, y], i) => Object.assign(s.heroes[i], { x, y }));
    monsterTurn(s);
    expect(s.monsters[0].dormant).toBe(true); // not everyone is in
    s.heroes[3].x = 11;
    s.heroes[3].y = 4;
    at(s, 11, 4, 3);
    walk(s, 11, 1);
    expect(s.sealed).toBe(true);
    expect(s.cells[3][11]).toBe('#');
    Object.assign(s.heroes[0], { x: 11, y: 1 });
    Object.assign(s.heroes[3], { x: 12, y: 2 });
    const minds = s.heroes.reduce((a, h) => a + h.mind, 0);
    for (let i = 0; i < 5; i++) monsterTurn(s);
    expect(s.monsters[0].dormant).toBeFalsy();
    expect(s.heroes.reduce((a, h) => a + h.mind, 0)).toBeLessThan(minds);
  });

  it('new undead rise each monster turn until the pool runs out', () => {
    const q = base({ spawns: { at: [{ x: 9, y: 1 }, { x: 9, y: 3 }, { x: 10, y: 2 }], kinds: ['skeleton'], each: 2, pool: 3 } });
    const s = newGame(q, 7);
    s.heroes.forEach((h) => (h.down = false));
    monsterTurn(s);
    expect(s.monsters.length).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < 4; i++) monsterTurn(s);
    expect(s.spawnLeft).toBe(0);
  });

  it('once the keys are found, mummies leave the heroes alone', () => {
    const q = base({ spare: { kinds: ['mummy'], after: 'keys' }, chests: [{ x: 3, y: 1, note: 'K' }],
      notes: { K: { text: 'Keys!', item: 'keys' } }, monsters: [{ kind: 'mummy', x: 5, y: 2 }] });
    const s = newGame(q, 8);
    s.revealed.fill(1);
    s.foundItems = ['keys'];
    at(s, 4, 2);
    const body = s.heroes[0].body;
    for (let i = 0; i < 6; i++) monsterTurn(s);
    expect(s.heroes[0].body).toBe(body);
  });

  it('a hurt boss runs for the stairs, opening doors, and leaves the board', () => {
    const q = base({ map: twoRooms, monsters: [{ kind: 'darkknight', x: 12, y: 1, tag: 'n', flees: { x: 2, y: 4 }, move: 20 }] });
    const s = newGame(q, 9);
    s.revealed.fill(1);
    s.monsters[0].body = 1;
    s.heroes.forEach((h) => (h.down = true));
    s.heroes[0].down = false;
    Object.assign(s.heroes[0], { x: 1, y: 1 });
    monsterTurn(s);
    expect(s.monsters).toHaveLength(0);
    expect(s.defeated).not.toContain('n');
  });

  it('only the listed things (or fire) hurt the King; a hex queen ignores all but fire spells', () => {
    const q = base({ monsters: [
      { kind: 'darkknight', x: 5, y: 1, onlyHurtBy: ['sunblade', 'throwingdagger'], fireHurts: true, body: 4, defend: 0 },
      { kind: 'darkknight', x: 7, y: 3, immune: 'allButFire' },
    ] });
    const s = newGame(q, 10);
    s.revealed.fill(1);
    at(s, 4, 1);
    s.heroes[0].artifacts = ['throwingdagger'];
    for (let i = 0; i < 5; i++) {
      s.turn = freshTurn(0);
      attack(s, s.monsters[0].id); // a plain broadsword
    }
    expect(s.monsters[0].body).toBe(4);
    s.turn = freshTurn(0);
    useItem(s, 'throwingdagger', s.monsters[0].id);
    expect(s.monsters[0].body).toBe(3);
    at(s, 3, 3, 3);
    s.heroes[3].spells = ['gust', 'spark'];
    expect(spellTargets(s, 'gust').monsters.map((m) => m.x)).toEqual([5]); // the queen shrugs off a Gust
    expect(spellTargets(s, 'spark').monsters.map((m) => m.x)).toEqual([5, 7]);
  });

  it('the revolving room turns a leaving hero out of the door the die picks', () => {
    const q = base({ map: twoRooms, spin: { x: 11, y: 1, exits: [{ rolls: [1, 2, 3, 4, 5, 6], door: { x: 11, y: 3 }, to: { x: 6, y: 4 } }] } });
    const s = newGame(q, 11);
    s.revealed.fill(1);
    at(s, 11, 2);
    walk(s, 11, 4);
    expect([s.heroes[0].x, s.heroes[0].y]).toEqual([6, 4]);
  });

  it('a cursed tomb destroys the named artifacts; the quill draws out poison; the bracer saves a fall', () => {
    const q = base({ furniture: [{ x: 6, y: 1, kind: 'tomb', note: 'T' }], chests: [{ x: 8, y: 3, note: 'N' }],
      traps: [{ x: 8, y: 3, type: 'needle', damage: 3 }],
      notes: { T: { text: 'A glittering mist.', destroys: ['wardplate'] }, N: { text: 'Gold.', gold: 10, scrollList: ['mend'] } } });
    const s = newGame(q, 12);
    s.heroes[0].artifacts = ['wardplate', 'curingquill', 'mendingbracer'];
    at(s, 5, 2);
    searchTreasure(s); // the tomb room and the chest room are the same room here
    expect(s.heroes[0].artifacts).not.toContain('wardplate');
    expect(s.heroes[0].artifacts).not.toContain('curingquill');
    expect(s.heroes[0].body).toBe(s.heroes[0].maxBody);
    expect(s.heroes[0].scrolls).toEqual(['mend']);
    s.heroes[0].body = 1;
    s.monsters.push({ ...newGame(base({ monsters: [{ kind: 'darkknight', x: 5, y: 1, attack: 12 }] }), 1).monsters[0], id: 99 });
    s.revealed.fill(1);
    monsterTurn(s);
    expect(s.heroes[0].down).toBe(false);
    expect(s.heroes[0].bracerUsed).toBe(true);
  });

  it('Slipaway Dust lets a hero walk past monsters this turn', () => {
    const s = newGame(base({ monsters: [{ kind: 'raider', x: 3, y: 1 }] }), 13);
    s.revealed.fill(1);
    at(s, 2, 1);
    s.heroes[0].artifacts = ['slipawaydust'];
    useDust(s);
    walk(s, 5, 1);
    expect(s.heroes[0].x).toBe(5);
    endTurn(s);
  });
});
