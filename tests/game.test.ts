import { describe, expect, it } from 'vitest';
import { QUESTS } from '../src/quests';
import oldCellars from './fixtures/old-cellars.json';
import {
  attack, attackTargets, canSearchTreasure, castSpell, defaultSpells, defendDice, disarm, disarmTargets, endTurn, findRooms, freshTurn, idx,
  isRevealed, loadText, moveTo, newGame, reachable, roomOf, rollMove, saveText, searchSecretDoors, searchTraps,
  searchTreasure, spellTargets, startingKits, updateSight, type Quest,
} from '../src/engine/game';
import { MONSTERS, faceOf } from '../src/engine/data';
import { MONSTER_ART } from '../src/ui/monsterArt';
import { buy, finishQuest, newCampaign, whyNot } from '../src/engine/campaign';
import { playWholeGame } from '../src/engine/bot';

// a fixed small map for the rule tests (the first version of quest 1)
const quest = oldCellars as unknown as Quest;

/** A tiny test map: one room with a secret door to a second room. */
const tiny: Quest = {
  id: 't', title: 'Test', intro: '', goal: '', wanderer: 'scamp', notes: { A: { text: 'A shiny key.', item: 'the key' } },
  map: [
    '##########',
    '#SS..=...#',
    '#SS..#.>.#',
    '#....#...#',
    '##########',
  ],
  monsters: [], chests: [], furniture: [{ x: 8, y: 1, kind: 'cupboard', note: 'A' }],
  traps: [{ x: 4, y: 2, type: 'spear' }],
  win: { find: 'the key', reach: true },
};

describe('combat dice', () => {
  it('has 3 hit faces, 2 hero shields and 1 monster shield', () => {
    const faces = [1, 2, 3, 4, 5, 6].map(faceOf);
    expect(faces.filter((f) => f === 'hit')).toHaveLength(3);
    expect(faces.filter((f) => f === 'heroShield')).toHaveLength(2);
    expect(faces.filter((f) => f === 'monsterShield')).toHaveLength(1);
  });
});

describe('every quest', () => {
  for (const q of QUESTS) {
    it(`${q.id} ${q.title}: map and pieces are sound`, () => {
      const w = q.map[0].length;
      expect(q.map.every((r) => r.length === w), 'rows of equal width').toBe(true);
      expect(q.map.join('').split('S').length - 1, 'four starts').toBe(4);
      const rooms = findRooms(q.map);
      const floor = (x: number, y: number) => '.,S>'.includes(q.map[y]?.[x] ?? '#');
      for (const m of q.monsters) expect(floor(m.x, m.y), `monster at ${m.x},${m.y}`).toBe(true);
      for (const m of q.monsters) expect(MONSTER_ART[m.sprite ?? MONSTERS[m.kind]?.sprite], `sprite of ${m.name ?? m.kind}`).toBeTruthy();
      for (const c of q.chests) expect(floor(c.x, c.y) && rooms[c.y * w + c.x] > 0, `chest at ${c.x},${c.y}`).toBe(true);
      for (const f of q.furniture ?? []) {
        for (let y = f.y; y < f.y + (f.h ?? 1); y++) for (let x = f.x; x < f.x + (f.w ?? 1); x++) {
          expect(floor(x, y), `${f.kind} at ${x},${y}`).toBe(true);
        }
      }
      for (const t of q.traps ?? []) if (t.type !== 'needle' && t.type !== 'gas' && t.type !== 'blast') expect(floor(t.x, t.y), `trap at ${t.x},${t.y}`).toBe(true);
      for (const n of [...q.chests, ...(q.furniture ?? [])]) if (n.note) expect(q.notes[n.note], `note ${n.note}`).toBeTruthy();
      for (const tag of q.win?.defeat ?? []) expect(q.monsters.some((m) => m.tag === tag), `tag ${tag}`).toBe(true);
      if (q.win?.find) expect((Object.values(q.notes).some((n) => n.item) || q.monsters.some((m) => m.carries)), 'an item note').toBe(true);
      if (q.win?.reach !== false) expect(q.map.join('')).toContain('>');
      // no two things on one square
      const used = new Set<string>();
      const put = (x: number, y: number, what: string) => {
        expect(used.has(`${x},${y}`), `${what} at ${x},${y} overlaps`).toBe(false);
        used.add(`${x},${y}`);
      };
      q.monsters.forEach((m) => put(m.x, m.y, 'monster'));
      q.chests.forEach((c) => put(c.x, c.y, 'chest'));
      (q.furniture ?? []).forEach((f) => {
        for (let y = f.y; y < f.y + (f.h ?? 1); y++) for (let x = f.x; x < f.x + (f.w ?? 1); x++) put(x, y, f.kind);
      });
      // a needle or gas trap sits on its chest by design
      (q.traps ?? []).forEach((t) => {
        if (t.type === 'needle' || t.type === 'gas' || t.type === 'blast') expect(q.chests.some((c) => c.x === t.x && c.y === t.y), `chest trap at ${t.x},${t.y}`).toBe(true);
        else put(t.x, t.y, 'trap');
      });
    });
  }
});

describe('start of the game', () => {
  it('shows only the starting room', () => {
    const s = newGame(quest, 1);
    expect(isRevealed(s, 1, 1)).toBe(true);
    expect(isRevealed(s, 16, 3)).toBe(false);
    expect(isRevealed(s, 14, 9)).toBe(false);
  });
});

describe('movement', () => {
  it('needs a roll first and never moves diagonally or past the roll', () => {
    const s = newGame(quest, 3);
    expect(reachable(s).size).toBe(0);
    rollMove(s);
    const total = s.turn.moveRoll!.reduce((a, b) => a + b, 0);
    for (const path of reachable(s).values()) {
      expect(path.length).toBeLessThanOrEqual(total);
      let prev = { x: s.heroes[0].x, y: s.heroes[0].y };
      for (const p of path) {
        expect(Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y)).toBe(1);
        prev = p;
      }
    }
  });

  it('passes other heroes but never stops on them', () => {
    const s = newGame(quest, 3);
    s.turn.moveRoll = [1, 1];
    s.turn.stepsLeft = 2;
    const r = reachable(s);
    for (const h of s.heroes.slice(1)) expect(r.has(idx(s, h.x, h.y))).toBe(false);
    expect(r.has(idx(s, 3, 1))).toBe(true);
  });

  it('opens a door on the way and shows what is behind it', () => {
    const s = newGame(quest, 3);
    const h = s.heroes[0];
    h.x = 4; h.y = 4;
    s.turn.moveRoll = [3, 3];
    s.turn.stepsLeft = 6;
    expect(isRevealed(s, 2, 6)).toBe(false);
    expect(moveTo(s, 2, 6)).toBe(null); // not seen yet: can't aim there
    expect(moveTo(s, 2, 5)).not.toBe(null); // walk into the doorway first
    expect(s.cells[5][2]).toBe('/');
    expect(s.turn.stepsLeft).toBe(3);
    expect(isRevealed(s, 2, 6)).toBe(true); // the square past the door is seen now
    expect(moveTo(s, 2, 6)).not.toBe(null); // then on with the squares left
    expect(s.turn.stepsLeft).toBe(2);
    expect(isRevealed(s, 10, 6)).toBe(true); // and the corridor opens up
  });
});

describe('fighting', () => {
  it('only attacks a monster right next to the hero, once per turn', () => {
    const s = newGame(quest, 5);
    const m = s.monsters[0];
    expect(attackTargets(s)).toHaveLength(0);
    s.heroes[0].x = m.x - 1; s.heroes[0].y = m.y;
    updateSight(s);
    expect(attackTargets(s)).toEqual([m]);
    expect(attack(s, m.id)).toBe(true);
    expect(s.lastRoll!.attackFaces).toHaveLength(3);
    expect(s.lastRoll!.defendFaces).toHaveLength(2);
    expect(attackTargets(s)).toHaveLength(0);
  });

  it('lets monsters in sight walk up and attack', () => {
    const s = newGame(quest, 9);
    s.heroes.forEach((h, i) => { h.x = 15 + i; h.y = 1; });
    s.heroes[0].x = 15; s.heroes[0].y = 4;
    updateSight(s);
    for (let i = 0; i < 4; i++) endTurn(s);
    const raider = s.monsters.find((m) => m.id === 1)!;
    expect(s.heroes.some((h) => Math.abs(h.x - raider.x) + Math.abs(h.y - raider.y) === 1)).toBe(true);
  });

  it('counts armour into defend dice', () => {
    const s = newGame(quest, 1);
    const bram = s.heroes[0];
    expect(defendDice(bram)).toBe(2);
    bram.armour = ['helmet', 'shield', 'chainmail'];
    expect(defendDice(bram)).toBe(5);
    bram.weapon = 'battleaxe'; // two hands: the shield doesn't count
    expect(defendDice(bram)).toBe(4);
  });
});

describe('searching', () => {
  it('finds the chest gold once, and not with monsters in sight', () => {
    const s = newGame(quest, 11);
    const h = s.heroes[0];
    h.x = 18; h.y = 1;
    updateSight(s);
    expect(canSearchTreasure(s)).toBe(false);
    s.monsters = s.monsters.filter((m) => roomOf(s, m.x, m.y) !== roomOf(s, 18, 1));
    expect(searchTreasure(s)).toBe(true);
    expect(h.gold).toBe(40);
    expect(canSearchTreasure(s)).toBe(false);
  });

  it('finds traps and secret doors, and Tilda can disarm', () => {
    const s = newGame(tiny, 2);
    expect(s.cells[1][5]).toBe('=');
    s.turn.hero = 1; // Tilda
    expect(searchTraps(s)).toBe(true);
    expect(s.traps[0].found).toBe(true);
    s.turn.acted = false;
    s.heroes[1].x = 3; s.heroes[1].y = 2;
    expect(disarmTargets(s)).toHaveLength(1);
    s.rng = 1;
    disarm(s, 4, 2);
    s.turn.acted = false;
    expect(searchSecretDoors(s)).toBe(true);
    expect(s.cells[1][5]).toBe('+');
  });

  it('needs the quest item before the stairs count', () => {
    const s = newGame(tiny, 4);
    s.cells[1] = s.cells[1].replace('=', '+');
    const h = s.heroes[0];
    h.x = 6; h.y = 1;
    updateSight(s);
    s.turn = { ...freshTurn(0), moveRoll: [1, 1], stepsLeft: 2 };
    moveTo(s, 7, 2);
    expect(s.result).toBe('playing');
    s.turn = freshTurn(0);
    searchTreasure(s);
    expect(s.found).toBe(true);
    h.x = 6; h.y = 2;
    s.turn = { ...freshTurn(0), moveRoll: [1, 1], stepsLeft: 2 };
    s.heroes.forEach((h, i) => { if (i !== s.turn.hero) Object.assign(h, { down: true, escaped: true }); }); // the others are out already
    moveTo(s, 7, 2);
    expect(s.result).toBe('won');
  });
});

describe('spells', () => {
  it('casts each spell once, and heals never above the start', () => {
    const s = newGame(quest, 6);
    s.turn.hero = 2; // Wren, earth by default
    const bram = s.heroes[0];
    bram.body = 3;
    expect(spellTargets(s, 'mend').heroes).toContain(bram);
    castSpell(s, 'mend', { hero: 0 });
    expect(bram.body).toBe(7);
    s.turn.acted = false;
    expect(spellTargets(s, 'mend').heroes).toHaveLength(0);
    castSpell(s, 'stonehide', { hero: 0 });
    expect(defendDice(bram)).toBe(3);
  });
});

describe('campaign', () => {
  it('keeps gold, pays rewards and sells gear with the rules', () => {
    const c = newCampaign('water');
    expect(c.kits.find((k) => k.id === 'wren')!.spells).toContain('coolspring');
    const s = newGame(quest, 1, c.kits);
    s.heroes[0].gold = 300;
    s.result = 'won';
    finishQuest(c, s, 0, 14, 50);
    const bram = c.kits[0];
    expect(bram.gold).toBe(350);
    expect(c.current).toBe(1);
    expect(whyNot(c.kits[3], { kind: 'weapon', id: 'broadsword' })).toMatch(/wizard/);
    expect(buy(bram, { kind: 'armour', id: 'shield' })).toBe(true);
    expect(whyNot(bram, { kind: 'weapon', id: 'battleaxe' })).toMatch(/shield/);
    expect(bram.gold).toBe(200);
  });
});

describe('whole games', () => {
  it('saves and loads exactly', () => {
    const s = newGame(quest, 21);
    rollMove(s);
    expect(saveText(loadText(saveText(s))!)).toBe(saveText(s));
  });

  /** Starting kits plus the artifacts the earlier quests hand out, as a real campaign would have them. */
  const kitsBefore = (i: number) => {
    const kits = startingKits(defaultSpells().wren, defaultSpells().ossian);
    for (const earlier of QUESTS.slice(0, i)) {
      const found = [...Object.values(earlier.notes).map((n) => n.artifact), ...earlier.monsters.map((m) => m.dropsArtifact)];
      for (const a of found) {
        if (!a) continue;
        const wizardThing = a === 'starcloak' || a === 'sparkstaff';
        kits[wizardThing ? 3 : 0].artifacts.push(a);
      }
    }
    if (QUESTS[i]?.pack) { // by the second quest book a party has bought armour and better weapons with its gold
      kits[0].weapon = 'broadsword';
      kits[0].armour = ['helmet', 'shield', 'chainmail'];
      kits[1].weapon = 'broadsword';
      kits[1].armour = ['helmet', 'shield', 'toolkit'];
      kits[2].weapon = 'longsword';
      kits[2].armour = ['helmet', 'chainmail'];
      kits[3].weapon = 'staff';
    }
    return kits;
  };

  QUESTS.forEach((q, qi) => {
    it(`${q.id} ${q.title}: the bot can win it, and every game ends`, () => {
      let won = 0;
      const games = 30;
      for (let seed = 1; seed <= games; seed++) {
        const s = playWholeGame(newGame(q, seed, kitsBefore(qi)));
        expect(s.result, `seed ${seed} still going after 250 rounds`).not.toBe('playing');
        if (s.result === 'won') won++;
      }
      console.log(`bot won ${won} of ${games}: ${q.id} ${q.title}`);
      expect(won).toBeGreaterThan(0);
    });
  });
});
