// Millbrook between quests: the maps you walk around in, the doors between them, and who is there.
// Drawn and played by src/ui/townView.ts. Map letters: see src/ui/stage.ts ('_' is a wooden floor).
import { HEROES, type HeroId } from './engine/data';
import { wolfComes, type Campaign } from './engine/campaign';
import type { Pos } from './engine/game';
import { SOLID } from './ui/stage';

export type ZoneId = 'village' | 'armoury' | 'tavern' | 'home';
export interface Zone { map: string[]; start: Pos; label?: string }
export type Deed = 'quests' | 'armoury' | 'tavern' | 'home' | 'looks';
/** Somebody or something in town. The leader stands on one of `from` to use it. */
export interface Spot { x: number; y: number; who?: string; hero?: HeroId; name: string; from: Pos[]; says?: string; does?: Deed; hint?: string }

export const ZONES: Record<ZoneId, Zone> = {
  village: {
    start: { x: 12, y: 8 },
    map: [
      'TTTTTTTTTTTT::TTTTTTTTTTTT',
      'T""""""""T"=::="T""""""""T',
      'T"RRRRR"""""::""f""RRRRR"T',
      'T"RRRRR"f"""::"""""RRRRR"T',
      'T"HWDWH"""""::"""f"HWDWH"T',
      'T""":""""f""::""""""":"""T',
      'T"""::::::::::::::::::"""T',
      'Tf""""""""""::""""""""""fT',
      'T""RRRRR""""::""""RRRRR""T',
      'T""RRRRR"o""::""f"RRRRR""T',
      'T""HWDWH""""::""""HWDWHf"T',
      'T"""":""""""::"""""":""""T',
      'T""""::::::::::::::::""""T',
      'TT""""""""f""""""""""""T"T',
      'T"T""""T""""T""f""T"""""TT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },
  armoury: {
    start: { x: 6, y: 6 }, label: 'The Armoury',
    map: [
      '#############',
      '#r#r#uFu#r#r#',
      '#___________#',
      '#___ttttt___#',
      '#___________#',
      '#u_________u#',
      '#___________#',
      '######_######',
    ],
  },
  tavern: {
    start: { x: 7, y: 8 }, label: 'The Lamplighter\'s Rest',
    map: [
      '###############',
      '#b#uuu###p##b##',
      '#_____________#',
      '#_ttt______t__#',
      '#_____________#',
      '#___t_____t___#',
      '#_____________#',
      '#__t_______t__#',
      '#_____________#',
      '#######_#######',
    ],
  },
  home: {
    start: { x: 7, y: 7 }, label: 'Home',
    map: [
      '###############',
      '#b#b#u#p#u#b#b#',
      '#_____________#',
      '#_____________#',
      '#t___________t#',
      '#_____________#',
      '#_____________#',
      '#_____________#',
      '#######_#######',
    ],
  },
};

/** Squares that lead somewhere else. `to` null: the road out of town, where the next quest is chosen. */
export const DOORS: { zone: ZoneId; x: number; y: number; to: ZoneId | null; at: Pos; sign?: string }[] = [
  { zone: 'village', x: 4, y: 4, to: 'armoury', at: { x: 6, y: 6 }, sign: 'Armoury' },
  { zone: 'village', x: 21, y: 4, to: 'tavern', at: { x: 7, y: 8 }, sign: 'Tavern' },
  { zone: 'village', x: 5, y: 10, to: 'home', at: { x: 7, y: 7 }, sign: 'Home' },
  { zone: 'village', x: 12, y: 0, to: null, at: { x: 12, y: 1 }, sign: 'Quests' },
  { zone: 'village', x: 13, y: 0, to: null, at: { x: 13, y: 1 } },
  { zone: 'armoury', x: 6, y: 7, to: 'village', at: { x: 4, y: 5 } },
  { zone: 'tavern', x: 7, y: 9, to: 'village', at: { x: 21, y: 5 } },
  { zone: 'home', x: 7, y: 8, to: 'village', at: { x: 5, y: 11 } },
];
export const doorAt = (zone: ZoneId, p: Pos) => DOORS.find((d) => d.zone === zone && d.x === p.x && d.y === p.y);

const around = (x: number, y: number): Pos[] => [{ x, y: y + 1 }, { x: x - 1, y }, { x: x + 1, y }, { x, y: y - 1 }];
const person = (who: string, name: string, x: number, y: number, says: string, more: Partial<Spot> = {}): Spot => ({ who, name, x, y, from: around(x, y), says, ...more });
const HOME_PLACES: [number, number][] = [[2, 3], [4, 2], [10, 2], [12, 3], [2, 6], [12, 6], [4, 5], [10, 5]];

/** Who is where today; the town changes as the story goes on. */
export function spotsIn(zone: ZoneId, c: Campaign): Spot[] {
  const done = (id: string) => c.completed.includes(id);
  switch (zone) {
    case 'village': return [
      person('hesper', 'Old Hesper', 10, 2, done('w10') ? 'The Grey King is gone for good. Sit down, champions. For once there is nothing to do!'
        : done('k10') ? 'The queen is safe, but the Grey King stirs again. Take the road north when you are ready.'
        : done('q14') ? 'Champions of Millbrook! Rest a little. The road north leads to the mountains now.'
        : 'The road north leads to your next quest. Spend your gold first: a good helmet has saved many a head.'),
      person('farmer', 'Farmer Tobb', 17, 7, done('q8') ? 'The fields are green again, thanks to you. No more fires!' : done('q4') ? 'There is grain for the whole winter. You are always welcome at my table.' : 'Raiders again last night! They took two of my best geese.'),
      person('baker', 'Baker Lise', 8, 11, done('q3') ? 'Chief Grubb used to steal my honey cakes. It has been so quiet lately!' : 'Mind the oven, it is hot! Will you be back in time for supper?'),
      ...(done('q2') ? [person('prisoner', 'Pell', 15, 11, 'I light every lamp myself now, and I am home before dark. Thank you for coming to get me!')] : []),
      ...(done('k10') ? [person('soldier', 'A soldier of the queen', 15, 3, 'Queen Isaveth sends her greetings. We still sing about you in Hammerdeep.')] : []),
      { x: 9, y: 9, name: 'The well', from: around(9, 9), says: 'Clear, cold water. Far below, a coin glitters.' },
      { x: 20, y: 10, name: 'A house', from: [{ x: 20, y: 11 }], says: 'The door is shut. Something smells of onion soup.' },
    ];
    case 'armoury': return [{ x: 6, y: 2, who: 'smith', name: 'The smith', from: [{ x: 4, y: 4 }, { x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }, { x: 8, y: 4 }], does: 'armoury', hint: 'Buy weapons and armour' }];
    case 'tavern': {
      const hired = (c.helpers ?? []).filter((h) => h.paid).map((h) => h.id);
      const waiting = (c.helpers ?? []).some((h) => !h.paid);
      return [
        { x: 3, y: 2, who: 'innkeeper', name: 'The innkeeper', from: [{ x: 2, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4 }], does: 'tavern', hint: waiting ? 'Ask about your helpers' : 'Hire a helper' },
        ...([['scout', 5, 5], ['crossbowman', 9, 5], ['halberdier', 4, 7], ['swordsman', 10, 7]] as const).filter(([id]) => !hired.includes(id))
          .map(([id, x, y]): Spot => ({ x, y, who: id, name: `A ${id}`, from: around(x, y), does: 'tavern', hint: 'Hire a helper' })),
      ];
    }
    case 'home': return [
      ...(wolfComes(c) ? [] : [c.kits.some((k) => k.id === 'druid')
        ? { x: 7, y: 4, who: 'wolf', name: 'The wolf', from: around(7, 4), does: 'home', hint: 'Ask the wolf to come along' } as Spot
        : person('wolf', 'The wolf', 7, 4, 'The wolf yawns, lies down again and waits for the druid.')]),
      ...HEROES.filter((h) => !c.kits.some((k) => k.id === h.id)).map((h, i): Spot => {
        const [x, y] = HOME_PLACES[i];
        return { x, y, hero: h.id, name: h.name, from: around(x, y), does: 'home', hint: `Ask ${h.name} the ${h.role} to join` };
      }),
      { x: 5, y: 1, name: 'The wardrobe', from: [{ x: 5, y: 2 }], does: 'looks', hint: 'Change how your heroes look' },
      { x: 9, y: 1, name: 'The wardrobe', from: [{ x: 9, y: 2 }], does: 'looks', hint: 'Change how your heroes look' },
    ];
  }
}

export const walkable = (zone: ZoneId, spots: Spot[], p: Pos): boolean => {
  const c = ZONES[zone].map[p.y]?.[p.x];
  if (c === undefined) return false;
  if (doorAt(zone, p)) return true;
  return !SOLID.includes(c) && !spots.some((s) => (s.who || s.hero) && s.x === p.x && s.y === p.y);
};

/** The shortest walk from a to the nearest of `goals` (without the first square), or null. Doors are only stepped on as a goal. */
export function route(zone: ZoneId, spots: Spot[], a: Pos, goals: Pos[]): Pos[] | null {
  const key = (p: Pos) => `${p.x},${p.y}`;
  const want = new Set(goals.map(key));
  if (want.has(key(a))) return [];
  const seen = new Map<string, Pos[]>([[key(a), []]]);
  const queue = [a];
  while (queue.length) {
    const p = queue.shift()!;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const q = { x: p.x + dx, y: p.y + dy };
      if (seen.has(key(q)) || !walkable(zone, spots, q)) continue;
      const path = [...seen.get(key(p))!, q];
      if (want.has(key(q))) return path;
      seen.set(key(q), path);
      if (!doorAt(zone, q)) queue.push(q);
    }
  }
  return null;
}
