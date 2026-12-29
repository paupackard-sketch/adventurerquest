// The scenes before and after each quest: every quest has them, and every figure has a picture and somewhere to stand.
import { describe, expect, it } from 'vitest';
import { QUESTS } from '../src/quests';
import { LOST_SCENE, PLACES, SCENES, STAGE_H, STAGE_W, shotEnd, withNames, type Shot } from '../src/scenes';
import { INDOOR_FURNITURE, KNOWN, SOLID, TILESETS, arrival, poseAt } from '../src/ui/stage';
import { STORY_ART, STORY_PAL } from '../src/ui/storyArt';
import { MONSTER_ART, PAL } from '../src/ui/monsterArt';

const THINGS = ['lantern', 'sunblade', 'strongbox', 'journal', 'whisperstone', 'mappiece', 'keys', 'gold', 'boulder'];

function check(shots: Shot[], what: string): void {
  expect(shots.length, what).toBeGreaterThan(0);
  shots.forEach((s, n) => {
    const map = PLACES[s.place];
    const taken = new Map<string, string>();
    if (n < shots.length - 1) expect(s.secs ?? 4, `${what}: a shot that moves on is short`).toBeLessThan(8);
    expect(shotEnd(s), `${what}: everybody arrives in good time`).toBeLessThan(16);
    for (const a of s.actors) {
      const name = `${what} shot ${n + 1}: ${a.who}`;
      expect.soft(/^h[0-3]$/.test(a.who) || STORY_ART[a.who] || MONSTER_ART[a.who], `${name} has a picture`).toBeTruthy();
      const [x, y] = a.path[a.path.length - 1];
      if (x < 0 || x >= STAGE_W || a.hides !== undefined || a.floats) continue; // walks off, or hovers
      const c = map[Math.round(y)][Math.round(x)];
      expect.soft(SOLID.includes(c), `${name} stands on "${c}" at ${x},${y}`).toBe(false);
      if (a.shows) continue;
      const key = `${x},${y}`;
      expect.soft(taken.get(key), `${name} shares ${key}`).toBeUndefined();
      taken.set(key, a.who);
    }
  });
}

describe('quest scenes', () => {
  it('every quest has its scenes, an ending text and a tileset', () => {
    expect(TILESETS.length).toBe(QUESTS.length);
    expect(Object.keys(SCENES).sort()).toEqual(QUESTS.map((q) => q.id).sort());
    for (const q of QUESTS) {
      expect((q.outro ?? q.reward?.text ?? '').length, `${q.id} ending`).toBeGreaterThan(80);
      check(SCENES[q.id].before, `${q.id} before`);
      check(SCENES[q.id].after, `${q.id} after`);
      const all = [...SCENES[q.id].before, ...SCENES[q.id].after].flatMap((s) => s.actors.map((a) => a.who));
      for (let i = 0; i < 4; i++) expect(all, `${q.id} shows the party`).toContain(`h${i}`);
    }
    check(LOST_SCENE, 'lost');
  });

  it('places are 15 x 7 and use known squares', () => {
    for (const [id, rows] of Object.entries(PLACES)) {
      expect(rows.length, id).toBe(STAGE_H);
      for (const r of rows) {
        expect(r.length, `${id}: ${r}`).toBe(STAGE_W);
        for (const c of r) expect(KNOWN.includes(c), `${id}: "${c}"`).toBe(true);
      }
    }
    for (const c of Object.keys(INDOOR_FURNITURE)) expect(SOLID).toContain(c);
  });

  it('story pictures are 16 x 16 with known colours', () => {
    for (const t of THINGS) expect(STORY_ART[t], t).toBeTruthy();
    for (const [k, rows] of Object.entries(STORY_ART)) {
      expect(rows, k).toHaveLength(16);
      for (const r of rows) {
        expect(r, k).toHaveLength(16);
        for (const c of r) expect(c === '.' || STORY_PAL[c] || PAL[c], `${k}: ${c}`).toBeTruthy();
      }
    }
  });

  it('figures walk their path and stop at the end', () => {
    const a = { who: 'h0', path: [[0, 4], [4, 4], [4, 2]] as [number, number][], at: 1, speed: 2 };
    expect(poseAt(a, 0.5)).toMatchObject({ x: 0, y: 4, moving: false });
    expect(poseAt(a, 2)).toMatchObject({ x: 2, y: 4, moving: true, left: false });
    expect(arrival(a)).toBe(4);
    expect(poseAt(a, 9)).toMatchObject({ x: 4, y: 2, moving: false, there: true });
  });

  it('the story uses the names of the heroes who are really there', () => {
    expect(withNames('Free Bram and Wren.', ['Corwin', 'Tilda', 'Zoe', 'Ossian'])).toBe('Free Corwin and Zoe.');
  });
});
