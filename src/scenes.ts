// The short scenes before and after each quest: which place, who is there and what they do.
// The words are in the quest files (intro, goal, outro). Drawn by src/ui/stage.ts, shown by src/ui/sceneView.ts.
import { arrival, type Actor, type Fx } from './ui/stage';

export interface Shot {
  place: PlaceId;
  actors: Actor[];
  fx?: Fx[];
  secs?: number; // how long before the next shot (the last one stays)
}
export interface QuestScene { before: Shot[]; after: Shot[] }

export const STAGE_W = 15;
export const STAGE_H = 7;

/** 15 x 7 squares each (letters: see stage.ts). Figures come and go along row 4. */
export const PLACES = {
  village: ['T"RRR"TT"RRR"TT', 'T"RRR""""RRR""T', '""HDW"f""HDW"f"', '"f":"""""":""""', ':::::::::::::::', '""f"""""""""o""', 'T""""T"""T"""TT'],
  hearth: ['###############', '#bb#u##p##u#bb#', '#..,.......,..#', '#t...........t#', '+.............+', '#..,.......,..#', '###############'],
  hill: ['^^^^^^^^^^^^^^^', '^^^^^^^^^^^^O^^', '"f"""""T"""":"g', '"""""""""""":""', '::::::::::::"""', '"T""f""""f""""T', 'T"""T""""""T""T'],
  graves: ['^^^^^^^^^^^^^^^', '^^^^^^^^^^O^^^^', '"g"g"""g"g:"g""', '"""""""""""""""', ':::::::::::::::', 'g""""""""g"g"g"', 'T"""""T"""""TTT'],
  hall: ['###############', '#####+###+#####', '#s...........s#', '#.............#', '+.............+', '#.............#', '###############'],
  den: ['###############', '####x##h##x####', '#u...........r#', '#.............#', '+.............+', '#x..........x.#', '###############'],
  store: ['###############', '#u##u##u##u##u#', '#C............#', '#.............#', '+.............+', '#t...........C#', '###############'],
  maze: ['###############', '###,#######,###', '#s#,,,,,,,,,#s#', '#,,,,,,,,,,,,,#', ',,,,,,,,,,,,,,,', '#,,,,,,#,,,,,,#', '###############'],
  cell: ['###############', '###############', '#....|........#', '#....|........#', '#....|........+', '#x...|......t.#', '###############'],
  library: ['###############', '#bbbb#bb#bbbb##', '#t...........t#', '#.............#', '+.............+', '#b...........b#', '###############'],
  hearthhall: ['###############', '###p###p###p###', '#s...........s#', '#.............#', '+.............+', '#x...........x#', '###############'],
  flood: ['###############', '###+###+###+###', '#.............#', '#.............#', '+.............>', '#..~.~~~..~~~~#', '~~~~~~~~~~~~~~~'],
  crypt: ['###############', '#k##k##k##k##k#', '#.............#', '#.............#', '+.............+', '#k...........k#', '###############'],
  temple: ['###############', '####x##a##x####', '#x...........x#', '#.............#', '+.............+', '#.x.........x.#', '###############'],
  throne: ['###############', '#s##s##h##s##s#', '#.............#', '#.............#', '+.............+', '#s...........s#', '###############'],
  iron: ['###############', '#######E#######', '#s...........s#', '#.............#', ',,,,,,,,,,,,,,,', '#.............#', '###############'],
  stairs: ['###############', '####x#####x####', '#............>#', '#.............#', ',,,,,,,,,,,,,,>', '#............>#', '###############'],
  forge: ['###############', '##F###F###F####', '#r............#', '#.............#', '+.............+', '#t...........C#', '###############'],
  mine: ['###############', '##x###x###x####', '#x............#', ',,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,', '#..x.......C.x#', '###############'],
  ledge: ['###############', '###############', '..............E', '...............', '...............', '               ', '               '],
  camp: ['T""T"""T""T"""T', '"RRR""""""RRR"T', '"HDH""""""HDH""', '"""""""""""""""', '"""""""""""""""', '"f"""""""""f"""', 'T"""T"""T"""T"T'],
  gate: ['###############', '######+E+######', '#.............#', '#s...........s#', ',,,,,,,,,,,,,,,', '#.............#', '###############'],
} as const;
export type PlaceId = keyof typeof PLACES;

type At = [number, number];
const PARTY: At[] = [[4, 3], [4, 5], [2, 3], [2, 5]];

/** The party walks in from the left, one behind the other, and spreads out. */
const enter = (from = 0, spots: At[] = PARTY): Actor[] => spots.map(([x, y], i) => ({
  who: `h${i}`, at: from + i * 0.25, path: [[-1 - i, 4], [x - 1, 4], [x, y]], ...(i === 0 ? { say: '!' } : {}),
}));
/** The party stands there from the start. */
const stand = (spots: At[] = PARTY, more: Partial<Actor> = {}): Actor[] => spots.map((p, i) => ({ who: `h${i}`, path: [p], ...more }));
/** The party walks off to the right. */
const leave = (at = 1.5, spots: At[] = PARTY): Actor[] => spots.map(([x, y], i) => ({ who: `h${i}`, at: at + i * 0.3, path: [[x, y], [x + 1, 4], [16 + i, 4]] }));
/** The party comes home (or out) from the right and jumps for joy. */
const cheer = (spots: At[] = [[6, 3], [6, 5], [8, 3], [8, 5]], from = 0): Actor[] => spots.map(([x, y], i) => ({
  who: `h${i}`, at: from + i * 0.25, path: [[15 + i, 4], [x + 1, 4], [x, y]], hops: true,
}));

const SPOTS: At[] = [[12, 3], [10, 5], [13, 5], [10, 2], [12, 2], [9, 3]];
/** Monsters waiting in the dark; they step forward when the party has come in. The first is the boss, if `big`. */
const lurk = (who: string[], big = false): Actor[] => who.map((w, i) => {
  const [x, y] = big && i === 0 ? [11, 4] as At : SPOTS[i];
  return { who: w, at: 3.2 + i * 0.15, path: [[x, y], [x - 1, y]], speed: 1.5, dark: 2.6, big: big && i === 0, ...(i === 0 ? { say: '!', sayAt: 3 } : {}) };
});
const still = (who: string, x: number, y: number, more: Partial<Actor> = {}): Actor => ({ who, path: [[x, y]], ...more });

/** Old Hesper tells the party what is wrong. */
const told = (place: PlaceId = 'village', fx?: Fx[], more: Actor[] = []): Shot => ({
  place, fx, secs: 4.6,
  actors: [...stand([[6, 3], [6, 5], [4, 3], [4, 5]]), { who: 'hesper', path: [[11, 3], [11, 4], [8, 4]], say: '...' }, ...more],
});
const lair = (place: PlaceId, who: string[], opts: { big?: boolean; fx?: Fx[]; more?: Actor[] } = {}): Shot => ({
  place, fx: opts.fx ?? ['dark'], actors: [...enter(), ...lurk(who, opts.big), ...(opts.more ?? [])],
});
/** Back home with what they went for. */
const home = (thing?: string, folk: string[] = ['hesper'], fx?: Fx[]): Shot => ({
  place: 'village', fx,
  actors: [...cheer(), ...folk.map((w, i): Actor => ({ who: w, path: [[1 + (i % 2), 3], [3 + (i % 2) * 0.5, 3 + i]], at: 1.5 + i * 0.3, hops: i > 0 })),
    ...(thing ? [still(thing, 7, 4, { floats: true, shows: 3 })] : [])],
});
/** On through the next door or stairs, with something found on the way. */
const onward = (place: PlaceId, thing?: string, fx?: Fx[], more: Actor[] = []): Shot => ({
  place, fx, actors: [...leave(thing ? 4 : 1.5, [[5, 3], [5, 5], [3, 3], [3, 5]]), ...(thing ? [still(thing, 7, 4, { floats: true, hides: 5 })] : []), ...more],
});
/** A boss falls: it shakes, then lies down and is gone. */
const falls = (place: PlaceId, boss: string, fx?: Fx[], more: Actor[] = []): Shot => ({
  place, fx, secs: 4,
  actors: [...stand([[6, 3], [6, 5], [4, 3], [4, 5]], { hops: true, at: 0 }), still(boss, 10, 4, { big: true, say: '...', sayAt: 0.3, hides: 2.6 }), still(boss, 10, 4, { shows: 2.6, lying: 99, hides: 3.6 }), ...more],
});

export const SCENES: Record<string, QuestScene> = {
  // ---- the first quest book ----
  q1: { before: [told(), lair('hall', ['warden', 'raider', 'skeleton', 'scamp'], { big: true })], after: [falls('hall', 'warden', ['dust']), home()] },
  q2: { before: [told('village', ['night']), lair('store', ['raider', 'scamp', 'raider'], { more: [still('prisoner', 7, 2, { say: '...', sayAt: 1 })] })],
    after: [home('lantern', ['hesper', 'prisoner'], ['night'])] },
  q3: { before: [{ place: 'hill', secs: 4, actors: enter() }, lair('den', ['grubb', 'raider', 'scamp', 'scamp'], { big: true })], after: [falls('den', 'grubb'), home(undefined, ['hesper', 'prisoner'])] },
  q4: { before: [told('village', undefined, [still('farmer', 9, 5, { say: '!' })]), lair('store', ['darkknight', 'raider', 'raider'], { more: [still('strongbox', 7, 2), still('strongbox', 8, 2), still('strongbox', 6, 2)] })],
    after: [home('strongbox', ['farmer', 'baker'])] },
  q5: { before: [told('graves', ['mist']), lair('maze', ['mummy', 'skeleton', 'zombie'], { fx: ['dark', 'magic'] })], after: [home('whisperstone', ['hesper'], ['magic'])] },
  q6: { before: [{ place: 'cell', fx: ['dark'], actors: [
    ...stand([[2, 3], [3, 5], [1, 2], [4, 3]], { lying: 2.2 }), still('grubb', 8, 4, { big: true, say: '!', sayAt: 3 }), { who: 'raider', path: [[13, 4], [11, 3], [11, 5]], at: 1, speed: 1 }] }],
    after: [{ place: 'hill', fx: ['dawn'], actors: [...[0, 1, 2, 3].map((i): Actor => ({ who: `h${i}`, at: i * 0.4, path: [[12, 2], [12, 3], [8 - i * 2, 3 + (i % 2) * 2]], hops: true }))] }] },
  q7: { before: [told(), lair('library', ['morvane', 'skeleton', 'darkknight', 'skeleton'], { more: [still('journal', 7, 2, { floats: true })] })], after: [falls('library', 'morvane'), home('journal')] },
  q8: { before: [{ place: 'village', fx: ['embers', 'night'], secs: 4, actors: [...enter(), { who: 'farmer', path: [[9, 3], [9, 4], [16, 4]], say: '!', sayAt: 0.3, at: 0.8 }, { who: 'baker', path: [[11, 5], [16, 5]], at: 0.4 }] },
    lair('hearthhall', ['sildra', 'raider', 'skeleton', 'skeleton'], { big: true, fx: ['dark', 'embers'] })], after: [falls('hearthhall', 'sildra', ['embers']), home(undefined, ['hesper', 'farmer', 'baker'])] },
  q9: { before: [lair('flood', ['scamp', 'raider'], { fx: ['dark', 'dust'] })], after: [{ place: 'hill', fx: ['rain'], actors: cheer([[6, 3], [6, 5], [8, 3], [8, 5]]) }] },
  q10: { before: [told('hill', ['magic']), lair('hall', ['darkknight', 'raider', 'skeleton'], { fx: ['dark', 'magic'] })], after: [{ place: 'hill', actors: [...cheer(), still('gold', 7, 4, { floats: true, shows: 3, hides: 6 })] }] },
  q11: { before: [told('village', undefined, [still('baker', 9, 5), still('gold', 9, 3, { floats: true })]), lair('hall', ['darkknight', 'brute', 'raider', 'scamp'], { more: [still('statue', 7, 2)] })], after: [home('gold', ['baker', 'farmer', 'hesper'])] },
  q12: { before: [{ place: 'graves', fx: ['mist', 'night'], secs: 4, actors: enter() }, lair('crypt', ['greyking', 'zombie', 'skeleton', 'mummy'], { big: true, more: [still('lantern', 8, 5, { floats: true })] })],
    after: [{ place: 'graves', fx: ['dawn', 'mist'], actors: [...cheer(), still('lantern', 7, 4, { floats: true }), still('hesper', 3, 4)] }] },
  q13: { before: [told(), lair('temple', ['raider', 'skeleton', 'darkknight'], { fx: ['dark', 'dust'], more: [still('sunblade', 7, 2, { floats: true })] })], after: [home('sunblade', ['hesper'], ['dawn'])] },
  q14: { before: [{ place: 'graves', fx: ['night', 'mist'], secs: 4, actors: [...enter(), still('hesper', 1, 3, { shows: 0 })] }, lair('throne', ['greyking', 'mummy', 'skeleton', 'mummy', 'skeleton'], { big: true })],
    after: [falls('throne', 'greyking', ['dawn']), home('sunblade', ['hesper', 'prisoner', 'farmer'], ['dawn'])] },
  // ---- the second: the dwarf halls ----
  k1: { before: [told('hill'), lair('iron', ['raider', 'scamp', 'scamp'])], after: [onward('iron')] },
  k2: { before: [lair('hall', ['darkknight', 'darkknight', 'skeleton'], { more: [still('hesper', 1, 3, { say: '...', sayAt: 0.5 })] })], after: [onward('hall')] },
  k3: { before: [{ place: 'mine', fx: ['dark', 'dust'], actors: [...enter(), { who: 'boulder', path: [[16, 3], [9, 3]], at: 3, speed: 4 }, still('raider', 12, 5, { dark: 2.6 })] }], after: [onward('stairs')] },
  k4: { before: [lair('forge', ['brute', 'raider', 'scamp'], { fx: ['dark', 'embers'] })], after: [onward('forge', 'mappiece', ['embers'])] },
  k5: { before: [lair('crypt', ['skeleton', 'skeleton', 'skeleton', 'skeleton'], { fx: ['dark', 'mist'] })], after: [onward('crypt', 'mappiece')] },
  k6: { before: [lair('throne', ['sildra', 'brute', 'raider', 'scamp', 'scamp'], { big: true })], after: [onward('store', 'mappiece')] },
  k7: { before: [lair('gate', ['raider', 'brute', 'raider'])], after: [onward('iron', 'mappiece')] },
  k8: { before: [lair('mine', ['zombie', 'skeleton', 'raider'], { fx: ['dark', 'dust'], more: [still('gold', 8, 5)] })], after: [onward('mine', undefined, ['dust'])] },
  k9: { before: [lair('gate', ['warden', 'darkknight', 'brute'], { big: true })], after: [onward('gate', undefined, ['dawn', 'magic'])] },
  k10: { before: [{ place: 'ledge', fx: ['dark'], actors: [...enter(0, [[4, 3], [3, 4], [2, 3], [1, 4]]), { who: 'statue', path: [[9, 3]], dark: 2.6, big: true, say: '!', sayAt: 3 }, { who: 'raider', path: [[12, 3], [11, 3]], at: 3.2, dark: 2.6 }] }],
    after: [{ place: 'ledge', secs: 6, actors: [...stand([[2, 2], [4, 2], [6, 2], [8, 2]]), { who: 'queen', path: [[14, 3], [-2, 3]], speed: 2.4 }, ...[0, 1, 2, 3].map((i): Actor => ({ who: 'soldier', path: [[15.5 + i * 1.4, 3], [-2, 3]], speed: 2.4 })), still('captain', 13, 2)] },
      { place: 'camp', fx: ['dawn'], actors: [...stand([[4, 3], [4, 5], [2, 3], [2, 5]], { hops: true }), still('queen', 7, 4, { say: '!' }), still('soldier', 9, 3), still('soldier', 9, 5), still('captain', 11, 4), still('gold', 5.5, 4, { floats: true }), still('hesper', 6, 6 - 1)] }] },
  // ---- the third: the Grey King's halls ----
  w1: { before: [told('hill', ['night']), { place: 'gate', fx: ['dark', 'mist'], actors: [...enter(2.5), ...['skeleton', 'darkknight', 'skeleton', 'mummy', 'skeleton'].map((w, i): Actor => ({ who: w, path: [[4 + i * 1.4, 4], [16, 4]], speed: 2.4, at: i * 0.1, dark: 99 }))] }], after: [onward('iron', undefined, ['mist'])] },
  w2: { before: [lair('crypt', ['skeleton', 'mummy', 'skeleton', 'zombie'], { fx: ['dark', 'snow'] })], after: [onward('stairs', undefined, ['snow'])] },
  w3: { before: [{ place: 'maze', fx: ['dark', 'mist'], actors: [...enter(), { who: 'mist', path: [[14, 3], [8, 3]], at: 2, speed: 1 }] }], after: [onward('iron', undefined, ['mist'])] },
  w4: { before: [lair('library', ['mummy', 'skeleton', 'mummy'], { fx: ['dark', 'magic'], more: [still('keys', 7, 2, { floats: true })] })], after: [onward('hall', 'keys', ['magic'], [still('mummy', 11, 2), still('mummy', 12, 5)])] },
  w5: { before: [lair('gate', ['statue', 'skeleton', 'darkknight'], { big: true })],
    after: [{ place: 'gate', fx: ['dark'], actors: [...stand([[6, 3], [6, 5], [4, 3], [4, 5]], { lying: 99 }), still('darkknight', 9, 3), still('darkknight', 9, 5), still('morvane', 11, 4, { shows: 1.5, say: '!', sayAt: 1.8 })] }] },
  w6: { before: [{ place: 'cell', fx: ['dark'], actors: [
    { who: 'h1', path: [[2, 3]], lying: 3 }, { who: 'h3', path: [[3, 5]], lying: 3.4, say: '!', sayAt: 4 },
    { who: 'h0', path: [[8, 4], [16, 4]], speed: 2 }, { who: 'h2', path: [[10, 4], [18, 4]], speed: 2 }, { who: 'darkknight', path: [[6.8, 4], [15, 4]], speed: 2 }, { who: 'darkknight', path: [[11.4, 4], [19, 4]], speed: 2 }] }],
    after: [{ place: 'throne', fx: ['mist'], secs: 4, actors: [still('greyking', 10, 4, { big: true, say: '!', sayAt: 0.3, hides: 2.4 }), ...stand([[6, 3], [6, 5], [4, 3], [4, 5]])] }, onward('stairs')] },
  w7: { before: [lair('hall', ['darkknight', 'skeleton', 'skeleton', 'mummy'], { big: true, fx: ['dark', 'mist'] })], after: [onward('iron')] },
  w8: { before: [{ place: 'mine', fx: ['dark', 'dust'], actors: [...enter(), ...['zombie', 'skeleton', 'zombie'].map((w, i): Actor => ({ who: w, path: [SPOTS[i]], lying: 3 + i * 0.5, say: i ? undefined : '!', sayAt: 3.2 }))] }], after: [onward('mine', undefined, ['dust'])] },
  w9: { before: [lair('gate', ['sildra', 'darkknight', 'darkknight', 'skeleton'], { big: true, fx: ['dark', 'magic'] })], after: [onward('stairs')] },
  w10: { before: [lair('throne', ['greyking', 'darkknight', 'darkknight', 'mummy', 'skeleton'], { big: true, more: [still('statue', 7, 2), still('statue', 5, 2)] })],
    after: [falls('throne', 'greyking', ['dawn']), home('sunblade', ['hesper', 'farmer', 'baker'], ['dawn'])] },
};

/** All four heroes fell: they wake up by the fire at home. */
export const LOST_SCENE: Shot[] = [{ place: 'hearth', actors: [
  ...stand([[5, 3], [6, 5], [9, 3], [10, 5]]).map((a, i) => ({ ...a, lying: 2 + i * 0.7 })), { who: 'hesper', path: [[13, 4], [8, 4]], say: '...' }] }];

/** Seconds until everybody in a shot has arrived. */
export const shotEnd = (s: Shot): number => Math.max(...s.actors.map(arrival));

const FIRST_BOX = ['Bram', 'Tilda', 'Wren', 'Ossian'];
/** The story names the first box's heroes; another party (or renamed heroes) gets the names of whoever has that place. */
export const withNames = (text: string, names: string[]): string =>
  text.replace(/\b(Bram|Tilda|Wren|Ossian)\b/g, (n) => names[FIRST_BOX.indexOf(n)] ?? n);
