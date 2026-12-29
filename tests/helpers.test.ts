// Helpers hired in the tavern (the classic mercenaries), and switching heroes at the home base.
import { describe, expect, it } from 'vitest';
import { QUESTS } from '../src/quests';
import { callWolf, wolfComes, whyNoWolf, helpersFor, finishQuest, hire, keepHelper, newCampaign, swapHero, whyNotHire } from '../src/engine/campaign';
import { allyAt, endTurn, givePotion, thirstyWolf, loadText, moveTo, newGame, reachable, rollMove, saveText, startingKits, type GameState, type Quest } from '../src/engine/game';
import { HELPERS, type HelperId } from '../src/engine/data';

const room = (more: Partial<Quest> = {}): Quest => ({
  id: 't', title: 'Test', intro: '', goal: '', wanderer: 'scamp', notes: {}, chests: [], monsters: [],
  map: ['############', '#SS......#.#', '#SS......#.#', '#........#>#', '############'], ...more,
});
const start = (q: Quest, ids: HelperId[], seed = 5): GameState => newGame(q, seed, startingKits(), ids.map((id, i) => ({ id, follows: i % 4 })));
const helper = (s: GameState, i = 0) => s.allies![i];

describe('hired helpers', () => {
  it('have the classic prices and numbers', () => {
    expect(HELPERS.map((h) => [h.id, h.cost, h.move, h.attack, h.defend, h.body])).toEqual([
      ['scout', 50, 9, 2, 3, 2], ['crossbowman', 75, 6, 3, 3, 2], ['halberdier', 75, 6, 3, 3, 2], ['swordsman', 100, 5, 4, 4, 2]]);
  });

  it('start beside the heroes, each on a free square, and saves keep them', () => {
    const s = start(room(), ['scout', 'swordsman', 'halberdier', 'crossbowman']);
    expect(new Set([...s.heroes, ...s.allies!].map((p) => `${p.x},${p.y}`)).size).toBe(8);
    expect(JSON.stringify(loadText(saveText(s)))).toBe(JSON.stringify(s));
  });

  it('walk up and fight after their hero\'s turn; the reward goes to the hero', () => {
    let fell = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = start(room({ monsters: [{ kind: 'scamp', x: 6, y: 2 }], bounty: { scamp: 10 } }), ['swordsman'], seed);
      endTurn(s);
      expect(s.log.join(' ')).toContain('The Swordsman attacks');
      if (!s.monsters.length) { fell++; expect(s.heroes[0].gold).toBe(10); }
    }
    expect(fell).toBeGreaterThan(5);
  });

  it('a crossbowman shoots from afar, a halberdier reaches diagonally', () => {
    const a = start(room({ monsters: [{ kind: 'mummy', x: 8, y: 1 }] }), ['crossbowman']);
    endTurn(a);
    expect(a.log.join(' ')).toContain('The Crossbowman shoots at');
    const b = start(room({ monsters: [{ kind: 'mummy', x: 6, y: 1 }] }), ['halberdier']);
    Object.assign(helper(b), { x: 5, y: 2 });
    endTurn(b);
    expect(helper(b)).toMatchObject({ x: 5, y: 2 });
    expect(b.log.join(' ')).toContain('The Halberdier attacks');
  });

  it('leave statues, waiting kings and proof monsters alone', () => {
    const s = start(room({ monsters: [{ kind: 'statue', x: 4, y: 3, dormant: true }, { kind: 'skeleton', x: 5, y: 1, waits: 'x' }, { kind: 'mummy', x: 6, y: 3, onlyHurtBy: 'sunblade' }] }), ['swordsman']);
    endTurn(s);
    expect(s.log.join(' ')).not.toContain('The Swordsman attacks');
  });

  it('make room when a hero wants their square', () => {
    const s = start(room(), ['scout']);
    Object.assign(helper(s), { x: 5, y: 1 });
    rollMove(s);
    s.turn.stepsLeft = 6;
    expect([...reachable(s).values()].some((p) => p[p.length - 1].x === 5 && p[p.length - 1].y === 1)).toBe(true);
    moveTo(s, 5, 1);
    expect(allyAt(s, 5, 1)).toBeUndefined();
    expect(s.allies).toHaveLength(1);
  });

  it('can fall without losing the quest, and monsters go for them too', () => {
    const s = start(room({ monsters: [{ kind: 'mummy', x: 8, y: 3, attack: 30 }] }), ['scout']);
    s.heroes.forEach((h) => (h.stoneTurns = 9));
    for (let i = 0; i < 8 && s.allies!.length; i++) endTurn(s);
    expect(s.allies).toHaveLength(0);
    expect(s.result).toBe('playing');
  });

  it('the scout finds and disarms traps', () => {
    const s = start(room({ traps: [{ x: 4, y: 3, type: 'spear' }, { x: 7, y: 2, type: 'pit' }] }), ['scout']);
    endTurn(s);
    expect(s.traps.every((t) => t.found)).toBe(true);
    Object.assign(helper(s), { x: 4, y: 2 });
    Object.assign(s.heroes[0], { x: 4, y: 1 });
    for (let i = 0; i < 40 && s.traps.length > 1; i++) endTurn(s);
    expect(s.traps.map((t) => t.type)).toEqual(['pit']);
  });

  it('are hired for one quest, can be kept for 10 gold, and wait in town when the heroes are prisoners', () => {
    const c = newCampaign();
    expect(whyNotHire(c, c.kits[0], 'scout')).toBe('Not enough gold');
    c.kits[0].gold = 400;
    for (const id of ['scout', 'scout', 'halberdier', 'swordsman'] as HelperId[]) expect(hire(c, c.kits[0], id)).toBe(true);
    expect(c.kits[0].gold).toBe(125);
    expect(whyNotHire(c, c.kits[0], 'scout')).toBe('The party is full');
    expect(helpersFor(c, QUESTS[5])).toEqual([]); // Breakout
    const s = newGame(QUESTS[0], 1, c.kits, helpersFor(c, QUESTS[0]));
    expect(s.allies).toHaveLength(4);
    s.allies = s.allies!.slice(0, 2);
    s.result = 'won';
    finishQuest(c, s, 0, QUESTS.length);
    expect(c.helpers).toHaveLength(2);
    expect(helpersFor(c, QUESTS[1])).toEqual([]);
    expect(keepHelper(c, c.helpers![0])).toBe(true);
    expect(c.kits[0].gold).toBe(115);
    expect(helpersFor(c, QUESTS[1])).toEqual([{ id: 'scout', follows: 0 }]);
  });

  it('a prisoner still has to be led out when helpers are along', () => {
    const s = start(room({ win: { escort: true, reach: true } }), ['scout']);
    s.allies!.push({ x: 5, y: 3, name: 'Pell', sprite: 'prisoner', body: 2, defend: 2, follows: 0 });
    s.found = true;
    s.heroes.forEach((h, i) => Object.assign(h, { x: 10, y: 3, down: i > 0, escaped: i > 0 }));
    endTurn(s);
    expect(s.result).toBe('playing');
  });
});

describe("the druid's wolf", () => {
  const party = () => newCampaign('earth', ['druid', 'tilda', 'wren', 'ossian']);

  it('comes only with the druid, for free, on every quest until left at home, and takes a helper place', () => {
    expect(callWolf(newCampaign(), true)).toBe(false);
    const c = party(), gold = c.kits.map((k) => k.gold);
    expect(callWolf(c, true)).toBe(true);
    expect(c.kits.map((k) => k.gold)).toEqual(gold);
    expect(helpersFor(c, QUESTS[0])).toEqual([{ id: 'wolf', follows: 0 }]);
    const s = newGame(QUESTS[0], 1, c.kits, helpersFor(c, QUESTS[0]));
    expect(s.allies![0]).toMatchObject({ name: 'Wolf', body: 5, defend: 2 });
    s.allies = []; // it falls: well again for the next quest
    s.result = 'won';
    finishQuest(c, s, 0, QUESTS.length);
    expect(helpersFor(c, QUESTS[1])).toEqual([{ id: 'wolf', follows: 0 }]);
    c.kits[1].gold = 400;
    for (let i = 0; i < 3; i++) expect(hire(c, c.kits[1], 'scout')).toBe(true);
    expect(whyNotHire(c, c.kits[1], 'scout')).toBe('The party is full');
    callWolf(c, false);
    expect(wolfComes(c)).toBe(false);
    hire(c, c.kits[1], 'scout');
    expect(whyNoWolf(c)).toBe('The party is full');
  });

  it('stays at home with the druid, and is not handed to another hero', () => {
    const c = party();
    callWolf(c, true);
    swapHero(c, 1, 'knight');
    expect(wolfComes(c)).toBe(true);
    swapHero(c, 0, 'bram');
    expect(wolfComes(c)).toBe(false);
  });

  it('bites diagonally after its hero, with 3 dice', () => {
    const s = start(room({ monsters: [{ kind: 'mummy', x: 6, y: 1 }] }), ['wolf']);
    Object.assign(helper(s), { x: 5, y: 2 });
    endTurn(s);
    expect(helper(s)).toMatchObject({ x: 5, y: 2 });
    expect(s.log.join(' ')).toContain('The Wolf attacks');
  });

  it('can be given a healing potion as an action, but not beside a monster', () => {
    const s = start(room(), ['wolf']), h = s.heroes[0];
    Object.assign(h, { x: 5, y: 1, potions: ['strength', 'heal4'] });
    Object.assign(helper(s), { x: 6, y: 1 });
    expect(thirstyWolf(s)).toBeUndefined(); // not hurt
    helper(s).body = 2;
    expect(givePotion(s, 0)).toBe(false);
    expect(givePotion(s, 1)).toBe(true);
    expect([helper(s).body, h.potions, s.turn.acted]).toEqual([5, ['strength'], true]);
    const near = start(room({ monsters: [{ kind: 'mummy', x: 7, y: 1 }] }), ['wolf']);
    Object.assign(near.heroes[0], { x: 5, y: 1, potions: ['heal4'] });
    Object.assign(helper(near), { x: 6, y: 1, body: 2 });
    expect(givePotion(near, 0)).toBe(false);
  });
});

describe('the home base', () => {
  it('swaps heroes; whoever stays at home keeps their gold and gear', () => {
    const c = newCampaign();
    c.kits[1].gold = 90;
    c.kits[1].armour.push('helmet');
    expect(swapHero(c, 1, 'knight')).toEqual([]);
    expect(c.kits.map((k) => k.id)).toEqual(['bram', 'knight', 'wren', 'ossian']);
    expect(c.party).toEqual(['bram', 'knight', 'wren', 'ossian']);
    swapHero(c, 0, 'tilda');
    expect(c.kits[0]).toMatchObject({ id: 'tilda', gold: 90, armour: ['helmet'] });
    expect(c.bench!.map((k) => k.id)).toEqual(['bram']);
    swapHero(c, 0, 'knight'); // both in the party: they change places
    expect(c.kits.map((k) => k.id)).toEqual(['knight', 'tilda', 'wren', 'ossian']);
  });

  it('the Sunblade never stays at home while somebody can use it', () => {
    const c = newCampaign();
    c.kits[0].artifacts.push('sunblade');
    expect(swapHero(c, 0, 'knight')[0]).toContain('now carries the Sunblade');
    expect(c.kits.filter((k) => k.artifacts.includes('sunblade'))).toHaveLength(1);
    expect(c.bench![0].artifacts).toEqual([]);
  });
});
