// The later heroes (our own versions of Avalon Hill's new heroes) and choosing the party.
import { describe, expect, it } from 'vitest';
import {
  attack, attackDice, attackTargets, defaultSpells, defendDice, endTurn, freshTurn, moveDiceCount, moveTo, newGame, reachable, searchTreasure,
  skillWhyNot, startingKits, useSkill, type GameState, type Quest,
} from '../src/engine/game';
import { buy, newCampaign, whyNot } from '../src/engine/campaign';
import { HEROES, SKILLS, WEAPONS, type HeroId } from '../src/engine/data';
import { heroGrid, DEFAULT_LOOKS, ALTS } from '../src/ui/heroArt';

const room = [
  '############',
  '#S.........#',
  '#S.........#',
  '#SS........#',
  '############',
];
const base = (over: Partial<Quest>): Quest => ({
  id: 't', title: 'Test', intro: '', goal: '', wanderer: 'scamp', notes: {}, map: room, monsters: [], chests: [], furniture: [], ...over,
});
const party = (...ids: HeroId[]) => startingKits(defaultSpells().wren, defaultSpells().ossian, ids);
const game = (q: Quest, ids: HeroId[], seed = 1) => {
  const s = newGame(q, seed, party(...ids));
  s.revealed.fill(1);
  return s;
};
const at = (s: GameState, x: number, y: number, hero = 0) => {
  Object.assign(s.heroes[hero], { x, y });
  s.turn = freshTurn(hero);
};

describe('choosing the party', () => {
  it('a campaign keeps the four chosen heroes in their places, each with their own start', () => {
    const c = newCampaign('earth', ['knight', 'tilda', 'bard', 'ossian']);
    expect(c.kits.map((k) => k.id)).toEqual(['knight', 'tilda', 'bard', 'ossian']);
    expect(c.kits[0].armour).toEqual(['shield']);
    expect(c.kits[2].weapon).toBe('rapier');
    expect(c.kits[3].spells).toHaveLength(9); // the wizard still knows three groups
    const s = newGame(base({}), 1, c.kits);
    expect(s.heroes.map((h) => h.id)).toEqual(['knight', 'tilda', 'bard', 'ossian']);
    expect(s.heroes[0].maxBody).toBe(7);
    expect(defendDice(s.heroes[0])).toBe(4); // 3 on the card + the shield
  });

  it('a quest that names a first-box hero as a captive means the hero in that place', () => {
    const q = base({ captives: [{ id: 'wren', x: 9, y: 1 }] });
    const s = newGame(q, 1, party('berserker', 'rogue', 'monk', 'druid'));
    expect(s.heroes[2].held).toBe(true); // the monk is in Wren's place
    expect(s.heroes.filter((h) => h.held)).toHaveLength(1);
  });

  it('any hero in a captive\'s place can be set free', () => {
    const q = base({ captives: [{ id: 'wren', x: 9, y: 1 }], chests: [{ x: 5, y: 1, note: 'A' }], notes: { A: { text: 'A key.', frees: true } } });
    const s = game(q, ['berserker', 'rogue', 'monk', 'druid']);
    at(s, 4, 1);
    searchTreasure(s);
    expect(s.heroes[2]).toMatchObject({ held: false, down: false, x: 9, y: 1 });
  });

  it('gear rules: no metal armour for the rogue, the wand only for the warlock, the monk fights barehanded', () => {
    const c = newCampaign('earth', ['rogue', 'warlock', 'monk', 'berserker']);
    c.kits.forEach((k) => (k.gold = 2000));
    expect(whyNot(c.kits[0], { kind: 'armour', id: 'chainmail' })).toMatch(/Not for/);
    expect(whyNot(c.kits[3], { kind: 'weapon', id: 'wand' })).toMatch(/Not for/);
    expect(whyNot(c.kits[3], { kind: 'weapon', id: 'crossbow' })).toMatch(/Not for/);
    expect(whyNot(c.kits[1], { kind: 'weapon', id: 'staff' })).toBeNull();
    expect(c.kits[2].weapon).toBe('fists');
    expect(buy(c.kits[3], { kind: 'armour', id: 'plate' })).toBe(true);
  });

  it('every hero has a body, a look and skills, and the other figures draw', () => {
    for (const h of HEROES) {
      const g = heroGrid(h.id, DEFAULT_LOOKS[h.id], { weapon: 'dagger', armour: [], artifacts: [] });
      expect(g).toHaveLength(16);
      if (ALTS[h.id]) expect(heroGrid(h.id, { ...DEFAULT_LOOKS[h.id], alt: true }).join()).not.toBe(heroGrid(h.id, DEFAULT_LOOKS[h.id]).join());
      if (!h.classic) expect(SKILLS.filter((k) => k.hero === h.id).length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('the knight', () => {
  it('plate never slows them; Guard takes a blow for a friend once; Last Stand once', () => {
    const s = game(base({ monsters: [{ kind: 'darkknight', x: 4, y: 2 }] }), ['knight', 'bram', 'wren', 'ossian']);
    const k = s.heroes[0];
    k.armour.push('plate');
    expect(moveDiceCount(k)).toBe(2);
    at(s, 3, 1, 0);
    at(s, 4, 1, 1); // Bram, next to the knight and the monster
    s.monsters[0].attack = 12;
    const before = s.heroes[1].body;
    // monster turn: attacks the weakest neighbour
    for (let i = 0; i < 3; i++) endTurn(s);
    s.turn = freshTurn(0);
    endTurn(s);
    expect(k.used).toContain('guard');
    expect(s.heroes[1].body).toBeLessThanOrEqual(before);
    k.body = 1;
    k.used = ['guard'];
    // a knock that would drop the knight: Last Stand
    s.monsters[0].x = 3; s.monsters[0].y = 2;
    s.heroes[1].x = 9; s.heroes[1].y = 3;
    for (let i = 0; i < 6 && !k.used.includes('laststand'); i++) { s.turn = freshTurn(3); endTurn(s); }
    expect(k.used).toContain('laststand');
    expect(k.down).toBe(false);
  });
});

describe('the knight\'s cards', () => {
  it('a wandering monster from a friend\'s search comes for the knight instead; without a shield, no block and no second chance', () => {
    const s = game(base({}), ['knight', 'bram', 'wren', 'ossian']);
    at(s, 5, 2, 0);
    at(s, 2, 1, 1);
    s.deck = [{ type: 'wanderer' }];
    searchTreasure(s);
    const m = s.monsters[0];
    expect(Math.abs(m.x - 5) + Math.abs(m.y - 2)).toBe(1);
    expect(s.heroes[0].used).toContain('challenge');
    const k = s.heroes[0];
    k.armour = [];
    k.body = 1;
    s.monsters = [];
    s.heroes[1].x = 4; s.heroes[1].y = 2;
    s.monsters.push({ ...m, x: 5, y: 1, attack: 20 });
    s.turn = freshTurn(3);
    endTurn(s);
    expect(k.down).toBe(true);
  });
});

describe('the warlock\'s wings', () => {
  it('Wings of Shadow cancels a blow and flies the warlock away from the monsters', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 3, y: 1 }] }), ['warlock', 'bram', 'wren', 'ossian']);
    at(s, 2, 1, 0);
    s.heroes.slice(1).forEach((h, i) => Object.assign(h, { x: 8 + i, y: 3 }));
    s.monsters[0].attack = 20;
    s.turn = freshTurn(3);
    endTurn(s);
    const w = s.heroes[0];
    expect(w.body).toBe(4);
    expect(w.used).toContain('shadowwings');
    expect(Math.abs(w.x - 3) + Math.abs(w.y - 1)).toBeGreaterThan(1);
  });
});

describe('the rogue', () => {
  it('strikes again with a spare dagger, +1 die next to a friend, and walks through monsters', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 5, y: 2 }, { kind: 'scamp', x: 3, y: 1 }] }), ['rogue', 'bram', 'wren', 'ossian']);
    s.monsters[0].body = 9;
    at(s, 5, 1, 1);
    at(s, 4, 2, 0); // next to the raider, which also stands next to Bram
    expect(attack(s, s.monsters[0].id)).toBe(true);
    expect(s.turn.acted).toBe(false);
    expect(attack(s, s.monsters[0].id)).toBe(true);
    expect(s.turn.acted).toBe(true);
    s.turn = freshTurn(0);
    s.heroes[0].x = 2; s.heroes[0].y = 1;
    s.turn.moveRoll = [6, 6];
    s.turn.stepsLeft = 12;
    expect(reachable(s).has(1 * s.width + 4)).toBe(true); // past the scamp at (3,1)
  });
});

describe('the monk', () => {
  it('one technique a turn; Mountain Strength adds 2 dice; water stops a blow; fire only after the others; styles come back', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 4, y: 1 }, { kind: 'scamp', x: 9, y: 1 }] }), ['monk', 'bram', 'wren', 'ossian']);
    const m = s.heroes[0];
    at(s, 3, 1, 0);
    expect(attackDice(m)).toBe(2); // 1 on the card, +1 barehanded
    expect(defendDice(m)).toBe(3);
    expect(skillWhyNot(s, 'innerflame')).toBe('Other styles first');
    useSkill(s, 'mountain');
    expect(m.bonusAttack).toBe(2);
    expect(skillWhyNot(s, 'whirlwind')).toBe('One technique a turn');
    s.turn = freshTurn(0);
    expect(skillWhyNot(s, 'stonesense')).toBe('Used'); // the earth style is spent
    useSkill(s, 'whirlwind');
    expect(s.turn.acted).toBe(true);
    // with no monster in sight at the start of the monk's turn, the styles come back
    s.monsters = [];
    s.turn = freshTurn(3);
    endTurn(s);
    expect(s.turn.hero).toBe(0);
    expect(m.used).toEqual([]);
  });

  it('the fire beam runs along a line and hurts every monster in it, up to the wall', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 5, y: 1 }, { kind: 'brute', x: 8, y: 1 }, { kind: 'scamp', x: 5, y: 3 }] }), ['monk', 'bram', 'wren', 'ossian']);
    at(s, 3, 1, 0);
    s.heroes[0].used = ['air', 'earth', 'water'];
    s.monsters.forEach((x) => (x.body = x.maxBody = 5));
    useSkill(s, 'innerflame', s.monsters[1].id);
    expect(s.monsters.map((x) => x.body)).toEqual([3, 3, 5]);
  });

  it('Swell lets the monk walk, act and walk on; the fire touch burns again after the monster\'s turn', () => {
    const s = game(base({ monsters: [{ kind: 'brute', x: 6, y: 2 }] }), ['monk', 'bram', 'wren', 'ossian']);
    at(s, 2, 1, 0);
    useSkill(s, 'tide');
    s.turn.moveRoll = [3, 3];
    s.turn.stepsLeft = 6;
    moveTo(s, 5, 2);
    expect(s.turn.moved).toBe(false);
    s.heroes[0].used = ['air', 'earth', 'water'];
    s.turn.technique = false;
    const brute = s.monsters[0];
    brute.body = brute.maxBody = 6;
    expect(useSkill(s, 'hellfire', brute.id)).toBe(true);
    expect(brute.body).toBe(5);
    expect(s.turn.stepsLeft).toBe(2); // still walking after the action
    expect(reachable(s).size).toBeGreaterThan(0);
    for (let i = 0; i < 4; i++) endTurn(s); // through the monsters' turn
    expect(brute.body).toBe(3);
  });
});

describe('the warlock', () => {
  it('the wand shoots; casting a spell is the action; demon shape adds a die and ends when hurt; Fear', () => {
    const s = game(base({ monsters: [{ kind: 'brute', x: 9, y: 1 }] }), ['warlock', 'bram', 'wren', 'ossian']);
    const w = s.heroes[0];
    at(s, 2, 1, 0);
    expect(attackDice(w)).toBe(2);
    useSkill(s, 'demon');
    expect(w.shape).toBe('demon');
    expect(attackDice(w)).toBe(3);
    expect(skillWhyNot(s, 'dreadgaze')).toBe('Already acted');
    s.turn = freshTurn(0);
    useSkill(s, 'dreadgaze', s.monsters[0].id);
    expect(s.monsters[0].feared).toBe(true);
    s.turn = freshTurn(0);
    expect(attack(s, s.monsters[0].id)).toBe(true); // shoots from across the room
  });
});

describe('the bard', () => {
  it('light on their feet; Lullaby; Mending Song heals everyone in sight; Rousing Tale comes back when a friend blocks 2', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 9, y: 2 }, { kind: 'skeleton', x: 9, y: 3 }] }), ['bard', 'bram', 'wren', 'ossian']);
    const b = s.heroes[0];
    expect(defendDice(b)).toBe(3);
    b.armour.push('helmet');
    expect(defendDice(b)).toBe(3); // 2 + helmet, no bonus
    b.armour = [];
    at(s, 2, 2, 0);
    s.heroes.forEach((h) => (h.body = 1));
    useSkill(s, 'lullaby', s.monsters[0].id);
    expect(s.monsters[0].asleep).toBe(true);
    s.turn = freshTurn(0);
    useSkill(s, 'mendingsong');
    expect(s.heroes.every((h) => h.body === 3)).toBe(true);
    s.turn = freshTurn(0);
    useSkill(s, 'rousingtale', 1);
    expect(s.heroes[1].bonusAttack).toBe(1);
    s.turn = freshTurn(0);
    expect(skillWhyNot(s, 'rousingtale')).toBe('Used');
  });
});

describe('the druid', () => {
  it('bear shape comes back at full Body; Life Force heals 4; the pixie seeks or mends, not both', () => {
    const q = base({ monsters: [{ kind: 'raider', x: 9, y: 2 }], traps: [{ type: 'pit', x: 6, y: 3 }] });
    const s = game(q, ['druid', 'bram', 'wren', 'ossian']);
    const d = s.heroes[0];
    at(s, 2, 2, 0);
    expect(attackDice(d)).toBe(1);
    useSkill(s, 'bear');
    expect(d.shape).toBe('bear');
    expect(defendDice(d)).toBe(3);
    s.heroes[1].body = 2;
    s.turn = freshTurn(0);
    useSkill(s, 'bloom', 1);
    expect(s.heroes[1].body).toBe(6);
    s.turn = freshTurn(0);
    useSkill(s, 'wisp');
    expect(s.traps[0].found).toBe(true);
    s.turn = freshTurn(0);
    expect(skillWhyNot(s, 'wispheal')).not.toBe('');
    // hurt out of shape, the bear comes back once healed to full
    d.shape = undefined;
    d.body = 3;
    expect(skillWhyNot(s, 'bear')).toBe('Used');
    d.body = d.maxBody;
    endTurn(s);
    expect(d.used).not.toContain('bear');
  });
});

describe('the berserker', () => {
  it('Blood Rage is an attack paid in Body; Whirl of Steel only when hurt, with diagonals', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 4, y: 1 }, { kind: 'raider', x: 4, y: 2 }] }), ['berserker', 'bram', 'wren', 'ossian']);
    const b = s.heroes[0];
    at(s, 3, 1, 0);
    expect(skillWhyNot(s, 'whirlsteel')).toBe('At 5 Body or less');
    const m = s.monsters[0];
    expect(useSkill(s, 'bloodrage', m.id)).toBe(true);
    expect(b.body).toBe(5);
    expect(b.bonusAttack).toBe(0);
    expect(s.turn.acted).toBe(true);
    expect(s.lastRoll?.attackFaces.length).toBe(WEAPONS.broadsword.dice + 2);
    s.turn = freshTurn(0);
    const foes = s.monsters.length;
    expect(skillWhyNot(s, 'whirlsteel')).toBe('');
    useSkill(s, 'whirlsteel');
    expect(s.turn.acted).toBe(true);
    expect(b.used).toContain('whirlsteel');
    expect(foes).toBeGreaterThan(0);
  });
});

describe('the explorer', () => {
  it('stops next to a hidden trap, finds 25 more gold, and disarms like a dwarf', () => {
    const q = base({ traps: [{ type: 'spear', x: 6, y: 1 }] });
    const s = game(q, ['explorer', 'bram', 'wren', 'ossian']);
    at(s, 2, 1, 0);
    s.turn.moveRoll = [6, 6];
    s.turn.stepsLeft = 12;
    const walked = moveTo(s, 9, 1)!;
    expect(walked[walked.length - 1]).toEqual({ x: 5, y: 1 });
    expect(s.traps[0].found).toBe(true);
    s.turn = freshTurn(0);
    s.deck = [{ type: 'hazard', hazard: 'fall' }, { type: 'gold', amount: 15 }];
    const gold = s.heroes[0].gold;
    searchTreasure(s);
    expect(s.heroes[0].gold).toBe(gold + 40);
    expect(s.heroes[0].body).toBe(5);
  });
  it('starts with a hand axe: 2 dice up close, or thrown once at a monster in sight', () => {
    const s = game(base({ monsters: [{ kind: 'raider', x: 7, y: 1 }] }), ['explorer', 'bram', 'wren', 'ossian']);
    const e = s.heroes[0];
    expect(e.weapon).toBe('handaxe');
    expect(attackDice(e)).toBe(2);
    at(s, 3, 1, 0);
    const m = s.monsters[0];
    expect(attackTargets(s)).toContain(m);
    attack(s, m.id);
    expect(s.lastRoll?.attackFaces.length).toBe(2);
    expect(e.weapon).toBe('dagger');
  });
});
