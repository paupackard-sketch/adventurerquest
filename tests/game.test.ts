import { describe, expect, it } from 'vitest';
import questJson from '../src/quests/q1-the-old-cellars.json';
import {
  attack, attackTargets, canSearchTreasure, endTurn, idx, isRevealed, loadText, moveTo, newGame, reachable,
  roomOf, rollMove, saveText, searchTreasure, updateSight, type Quest,
} from '../src/engine/game';
import { faceOf } from '../src/engine/data';
import { playWholeGame } from '../src/engine/bot';

const quest = questJson as Quest;

describe('quest map', () => {
  it('has rows of equal width, four starts, stairs, and monsters on floor', () => {
    const w = quest.map[0].length;
    expect(quest.map.every((r) => r.length === w)).toBe(true);
    expect(quest.map.join('').split('S').length - 1).toBe(4);
    expect(quest.map.join('')).toContain('>');
    for (const m of quest.monsters) expect('.,'.includes(quest.map[m.y][m.x])).toBe(true);
    for (const c of quest.chests) expect(quest.map[c.y][c.x]).toBe('.');
  });
});

describe('combat dice', () => {
  it('has 3 hit faces, 2 hero shields and 1 monster shield', () => {
    const faces = [1, 2, 3, 4, 5, 6].map(faceOf);
    expect(faces.filter((f) => f === 'hit')).toHaveLength(3);
    expect(faces.filter((f) => f === 'heroShield')).toHaveLength(2);
    expect(faces.filter((f) => f === 'monsterShield')).toHaveLength(1);
  });
});

describe('start of the game', () => {
  it('shows only the starting room', () => {
    const s = newGame(quest, 1);
    expect(isRevealed(s, 1, 1)).toBe(true);
    expect(isRevealed(s, 16, 3)).toBe(false); // room with a raider
    expect(isRevealed(s, 14, 9)).toBe(false); // stairs
  });
});

describe('movement', () => {
  it('needs a roll first and never moves diagonally or past the roll', () => {
    const s = newGame(quest, 3);
    expect(reachable(s).size).toBe(0);
    rollMove(s);
    const total = s.turn.moveRoll![0] + s.turn.moveRoll![1];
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
    const r = reachable(s);
    for (const h of s.heroes.slice(1)) expect(r.has(idx(s, h.x, h.y))).toBe(false);
    // Bram at (1,1): (3,1) is two steps away, passing Tilda at (2,1)
    expect(r.has(idx(s, 3, 1))).toBe(true);
  });

  it('opens a door on the way and shows what is behind it', () => {
    const s = newGame(quest, 3);
    const h = s.heroes[0];
    h.x = 4; h.y = 4;
    s.turn.moveRoll = [1, 1];
    expect(moveTo(s, 2, 6)).toBe(false); // too far
    s.turn.moveRoll = [3, 3];
    expect(moveTo(s, 2, 6)).toBe(true);
    expect(s.cells[5][2]).toBe('/');
    expect(isRevealed(s, 10, 6)).toBe(true); // corridor in sight
  });
});

describe('fighting', () => {
  it('only attacks a monster right next to the hero, once per turn', () => {
    const s = newGame(quest, 5);
    const m = s.monsters[0];
    expect(attackTargets(s)).toHaveLength(0);
    s.heroes[0].x = m.x - 1; s.heroes[0].y = m.y;
    expect(attackTargets(s)).toEqual([m]);
    expect(attack(s, m.id)).toBe(true);
    expect(s.lastRoll!.attackFaces).toHaveLength(3); // Bram's broadsword
    expect(s.lastRoll!.defendFaces).toHaveLength(2);
    expect(attackTargets(s)).toHaveLength(0);
  });

  it('lets monsters in sight walk up and attack', () => {
    const s = newGame(quest, 9);
    // put the whole party in the raider's room
    s.heroes.forEach((h, i) => { h.x = 15 + i; h.y = 1; });
    s.heroes[0].x = 15; s.heroes[0].y = 4;
    updateSight(s);
    for (let i = 0; i < 4; i++) endTurn(s); // after the last hero the monsters act
    const raider = s.monsters.find((m) => m.id === 1)!;
    expect(s.heroes.some((h) => Math.abs(h.x - raider.x) + Math.abs(h.y - raider.y) === 1)).toBe(true);
  });
});

describe('searching', () => {
  it('finds the chest gold once, and not with monsters in the room', () => {
    const s = newGame(quest, 11);
    const h = s.heroes[0];
    h.x = 18; h.y = 1;
    expect(canSearchTreasure(s)).toBe(false); // the raider is here
    s.monsters = s.monsters.filter((m) => roomOf(s, m.x, m.y) !== roomOf(s, 18, 1));
    expect(searchTreasure(s, quest)).toBe(true);
    expect(h.gold).toBe(40);
    expect(canSearchTreasure(s)).toBe(false);
  });
});

describe('whole games', () => {
  it('saves and loads exactly', () => {
    const s = newGame(quest, 21);
    rollMove(s);
    expect(saveText(loadText(saveText(s))!)).toBe(saveText(s));
  });

  it('a simple bot can finish the quest, and every game ends', () => {
    let won = 0;
    const games = 60;
    for (let seed = 1; seed <= games; seed++) {
      const s = playWholeGame(newGame(quest, seed), quest);
      expect(s.result).not.toBe('playing');
      if (s.result === 'won') won++;
    }
    console.log(`bot won ${won} of ${games} games of ${quest.title}`);
    expect(won).toBeGreaterThan(games / 2);
  });
});
