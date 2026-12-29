// Town: the maps are sound and every place, person and door can be reached.
import { describe, expect, it } from 'vitest';
import { newCampaign } from '../src/engine/campaign';
import { DOORS, route, spotsIn, walkable, ZONES, type ZoneId } from '../src/town';
import { KNOWN } from '../src/ui/stage';
import { STORY_ART } from '../src/ui/storyArt';
import { MONSTER_ART } from '../src/ui/monsterArt';
import { QUESTS } from '../src/quests';

describe('the town', () => {
  const fresh = newCampaign();
  const late = { ...newCampaign(), completed: QUESTS.map((q) => q.id) };
  const druid = newCampaign('earth', ['druid', 'tilda', 'wren', 'ossian']);
  for (const zone of Object.keys(ZONES) as ZoneId[]) {
    it(`${zone}: known squares, and everybody can be reached`, () => {
      const { map, start } = ZONES[zone];
      expect(new Set(map.map((r) => r.length)).size).toBe(1);
      for (const c of map.join('')) expect(KNOWN.includes(c), c).toBe(true);
      for (const c of [fresh, late, druid]) {
        const spots = spotsIn(zone, c);
        expect(walkable(zone, spots, start)).toBe(true);
        expect(new Set(spots.map((s) => `${s.x},${s.y}`)).size).toBe(spots.length);
        for (const s of spots) {
          expect.soft(route(zone, spots, start, s.from), `${s.name} can be reached`).not.toBeNull();
          if (s.who) expect.soft(STORY_ART[s.who] ?? MONSTER_ART[s.who], s.who).toBeTruthy();
          if (s.who || s.hero) expect.soft(walkable(zone, [], s), `${s.name} stands on free floor`).toBe(true);
          expect.soft(Boolean(s.says) !== Boolean(s.does), s.name).toBe(true);
        }
        for (const d of DOORS.filter((x) => x.zone === zone)) {
          expect.soft(route(zone, spots, start, [d]), `door ${d.x},${d.y}`).not.toBeNull();
          expect.soft(walkable(d.to ?? zone, spotsIn(d.to ?? zone, c), d.at), `behind door ${d.x},${d.y}`).toBe(true);
          expect.soft(DOORS.some((x) => x.zone === (d.to ?? zone) && x.x === d.at.x && x.y === d.at.y)).toBe(false);
        }
      }
    });
  }
});
