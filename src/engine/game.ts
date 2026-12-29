// The rules engine: plain data in, plain data out, no drawing. See docs/classic-rules.md.
import {
  ARMOUR, ARTIFACTS, CLASSIC_PARTY, DARK_SPELLS, MONSTERS, SKILLS, heroDef, skillDef, type ClassicHeroId, type SkillId, POTIONS, SPELLS, WEAPONS, faceOf, treasureDeck,
  type ArmourId, type ArtifactId, type DarkSpellId, type Face, type HeroId, type Look, type MonsterKind, type PotionKind,
  type SpellId, type TreasureCard, type WeaponId, SINGLE_USE,
 helperDef, type HelperId } from './data';

// ---------- quests ----------

export interface QuestMonster {
  kind: MonsterKind;
  x: number;
  y: number;
  name?: string;
  tag?: string; // goals refer to monsters by tag
  sprite?: string;
  move?: number;
  attack?: number;
  defend?: number;
  body?: number;
  mind?: number;
  spells?: DarkSpellId[];
  onlyHurtBy?: ArtifactId | ArtifactId[]; // nothing else can harm it (a used-up one, like a throwing dagger, only when thrown)
  fireHurts?: boolean; // with onlyHurtBy: fire spells and the Ember Ring hurt it too
  immune?: 'fire' | 'spells' | 'allButFire'; // fire spells; all spells and magic rings; every spell except fire spells
  dormant?: boolean; // looks like a statue: can't be hurt until it wakes and acts
  carries?: string; // a quest item it drops when defeated
  escapeTo?: Pos; // where Vanish takes it
  dropsArtifact?: ArtifactId; // the hero who defeats it gets this (the wizard, for wizard things)
  // ---- second quest book ----
  opensDoor?: Pos; // when it is defeated, this door (also a locked one, or the exit) opens
  waits?: string; // monsters with the same name here stand still until one of them is attacked
  shapechanger?: boolean; // when defeated it comes back as a random monster, until the new shape repeats the old one
  mindAttack?: boolean; // instead of fighting, it attacks the Mind of a hero it can see (0 Mind: out of the quest)
  harmless?: boolean; // only a statue: never acts, can't be hurt, doesn't stop searching
  summons?: MonsterKind | MonsterKind[]; // what its Summon spell calls, picked at random (default: the quest's wanderer)
  wakeDoor?: Pos; // a dormant statue that wakes when this door opens
  appearsAt?: Pos; // not on the board until a hero steps on this square
  // ---- third quest book ----
  mist?: [number, number, number, number][]; // a moving death mist, kept to corridor squares inside these x0,y0,x1,y1 boxes
  flees?: Pos; // once hurt it runs for this square (opening doors, even secret ones) and leaves the board there
  breaksWeapons?: boolean; // with harmless: a statue that breaks any weapon that strikes it (not the Sunblade)
  breath?: number; // after attacking, it breathes on a hero in its room: this many dice, each hit costs 1 Mind
  wakeAllIn?: boolean; // dormant until every hero still standing is in its room
  dropsScroll?: SpellId; // the hero who defeats it also gets this spell scroll
  frozen?: boolean; // dormant monsters held in magic ice (only changes what the game says)
}

export interface QuestNote {
  text: string;
  gold?: number;
  potion?: PotionKind;
  artifact?: ArtifactId;
  item?: string; // a quest item: finding it fulfils win.find
  heavy?: boolean; // the item is heavy: its carrier moves with 1 die
  alarm?: boolean; // every door opens and every monster comes
  gear?: boolean; // the heroes' confiscated gear is here (quest.noGear)
  rescue?: { name: string; sprite: string; body: number; defend: number }; // a prisoner who then follows the finder
  weapon?: WeaponId; // a weapon found here (goes to whoever can use it best)
  armour?: ArmourId; // a piece of armour found here
  opens?: Pos; // a secret door that only this note reveals (searching the walls never finds it)
  artifacts?: ArtifactId[]; // several artifacts at once (shared out: each goes to a different hero where it can)
  scrolls?: number; // spell scrolls drawn at random: any hero can read one, once
  heals?: number; // a healing potion that heals up to this many Body (2 or 4)
  shared?: boolean; // the gold is divided among the heroes still in the quest
  onEnter?: boolean; // happens as soon as a hero walks into the room (no search needed)
  noFight?: boolean; // whoever carries the item can neither attack nor defend
  // ---- third quest book ----
  scrollList?: SpellId[]; // these spell scrolls (not random ones)
  unlessOwned?: boolean; // the artifact is only here if no hero has it already
  destroys?: ArtifactId[]; // a curse on the room: these artifacts crumble on any hero in it, now or later
  frees?: boolean; // the captured heroes (quest.captives) are set free
  weapons?: WeaponId[]; // several weapons, shared out among the heroes who can use them
}

export interface Ally extends Pos { name: string; sprite: string; body: number; defend: number; follows: number; hire?: HelperId; searched?: number[] }

export type FurnitureKind = 'table' | 'rack' | 'tomb' | 'bookcase' | 'throne' | 'altar' | 'bench' | 'cupboard'
  | 'fireplace' | 'statue' | 'well' | 'forge';

export interface Furniture { x: number; y: number; w?: number; h?: number; kind: FurnitureKind; note?: string }
// stones: falling rocks that hurt but block nothing; needle, gas: on a chest, they hurt whoever searches the room
// before the trap is disarmed; closing: a block that falls by itself once every hero has passed it
// blast: an exploding lock on a chest (like a needle, but louder)
export type TrapType = 'pit' | 'spear' | 'block' | 'stones' | 'needle' | 'gas' | 'closing' | 'blast';
export interface QuestTrap {
  x: number; y: number; type: TrapType; damage?: number; wakes?: boolean;
  hitsRoom?: boolean; // a gas chest that hurts every hero in the room
  oneAtATime?: boolean; // a search for traps finds only the nearest of these
}

export interface Quest {
  id: string;
  title: string;
  intro: string;
  goal: string;
  outro?: string; // the end of the story, read out after the quest is won
  map: string[]; // '#' rock, '.' room, ',' corridor, '+' door, '=' secret door, 'S' start, '>' stairs
  monsters: QuestMonster[];
  chests: { x: number; y: number; note?: string }[];
  furniture?: Furniture[];
  traps?: QuestTrap[];
  notes: Record<string, QuestNote>;
  wanderer: MonsterKind | null; // null: no wandering monster (wandererText says what happens instead)
  wandererText?: string;
  win?: { defeat?: string[]; find?: string | string[]; reach?: boolean; defeatAll?: boolean; escort?: boolean; exit?: boolean; leaveAtStart?: boolean; capture?: string };
  // capture: the quest can't be won: it ends (and the story goes on) when the monster with this tag falls or every hero is down
  // leaveAtStart: the quest also ends once every hero still standing has left from a start square
  // exit: leave by the wooden exit door 'E' (then set reach: false)
  reward?: { gold?: number; text?: string };
  bounty?: Partial<Record<MonsterKind, number>>; // gold to the hero who defeats each monster of that kind
  noGear?: boolean; // heroes start without weapons, armour, artifacts, potions or spells
  magicDoors?: Record<string, number>; // "x,y" of a door -> its number (2-12); walking into a door sends you to another
  // ---- second quest book ----
  // map: 'I' the iron door the heroes come in by (a wall), 'E' the wooden exit door (on the board edge; win.exit),
  // 'F' a fake exit door (a wall that looks like one)
  sneakDoors?: Pos[]; // secret doors ('=') the monsters open themselves, once a hero comes within 5 squares
  locks?: { x: number; y: number; lock: 'body' | 'mind' | 'never'; eachHero?: boolean }[]; // doors ('+' or 'E') that won't simply open:
  //   body: a hero beside it rolls 2 dice and opens it on less than their starting Body; mind: 2 dice, at most their
  //   Mind (the dwarf, Tilda, rolls 1 die); never: only a monster's opensDoor opens it. A failed try ends the turn.
  doorGroups?: Pos[][]; // when one door of a group opens, all of them do
  hazards?: { x: number; y: number; type: 'forge' }[]; // any square of the room: a hero (not Tilda) who ends a turn there
  //   rolls 1 combat die and loses 1 Body on a hit
  cloud?: { x: number; y: number; back: Pos; exits: { roll: number; door: Pos; to: Pos }[] }; // a room (any square) full of
  //   blinding cloud: no monster goes in; a hero who steps in stops and rolls 1 die: 1-2 back to `back`; 3-5 the exit
  //   with that roll (its door appears, the hero steps out to `to`; if taken, it counts as a 6); 6 the cloud bites:
  //   1 combat die, on a hit every hero in the room loses 1 Body
  boulder?: { x: number; y: number; dir: 'left' | 'right' | 'up' | 'down'; end: Pos }; // once every hero has passed
  //   (x,y) a boulder drops there; each monster turn it rolls 2 dice squares toward `end`, and everyone it passes rolls
  //   5 combat dice and loses 1 Body per hit (no defence). At `end` it stops and blocks the way for good.
  reinforce?: { x: number; y: number; at: Pos; kinds: MonsterKind[]; pool: number; text: string }; // once every hero has
  //   passed (x,y), `text` is read out, and each monster turn 1 die of monsters (from `kinds`, `pool` in all) come in at `at`
  trapDoors?: [Pos, Pos]; // stepping on one drops you out of the other: 1 combat die, a hit costs 1 Body; the move ends
  pack?: string; // the quest book this quest belongs to (a heading in the quest list)
  // ---- third quest book ----
  spin?: { x: number; y: number; exits: { rolls: number[]; door: Pos; to: Pos }[] }; // a revolving room (any square of it):
  //   a hero stepping out of it rolls 1 die and comes out of the exit for that roll instead
  spare?: { kinds: MonsterKind[]; after: string }; // once the item is found, these monsters leave the heroes alone
  sealRoom?: { at: Pos; door: Pos }; // once every hero standing is in the room at `at`, its door turns to stone
  noRing?: boolean; // the Homing Ring doesn't work here
  captives?: { id: HeroId; x: number; y: number }[]; // heroes held captive: off the board, unarmed, until a `frees` note
  loseGold?: boolean; // the heroes start with no gold (it was taken from them for good)
  spawns?: { at: Pos[]; kinds: MonsterKind[]; each: number; pool: number }; // each monster turn, `each` more monsters
  //   (random kinds) appear on free `at` squares, `pool` in all
}

export interface Pos { x: number; y: number }

// ---------- the party between quests ----------

export interface Kit {
  id: HeroId;
  gold: number;
  weapon: WeaponId;
  armour: ArmourId[];
  artifacts: ArtifactId[];
  potions: PotionKind[];
  spells: SpellId[]; // spells known (refilled every quest)
  scrolls?: SpellId[]; // spell scrolls: any hero can read each one once
  name?: string; // the player's own name for the hero
  look?: Look;
}

export const STARTING_WEAPON: Record<HeroId, WeaponId> = {
  bram: 'broadsword', tilda: 'shortsword', wren: 'shortsword', ossian: 'dagger',
  knight: 'shortsword', rogue: 'dagger', monk: 'fists', warlock: 'wand', bard: 'rapier', druid: 'dagger', berserker: 'broadsword', explorer: 'handaxe',
};
export const STARTING_ARMOUR: Partial<Record<HeroId, ArmourId[]>> = { knight: ['shield'] };
export const STARTING_SPELLS: Partial<Record<HeroId, SpellId[]>> = {};

export function startingKits(wrenGroup: SpellId[] = [], ossianGroups: SpellId[] = [], party: HeroId[] = CLASSIC_PARTY): Kit[] {
  return party.map((id) => ({
    id, gold: 0, weapon: STARTING_WEAPON[id], armour: [...(STARTING_ARMOUR[id] ?? [])], artifacts: [], potions: [],
    spells: id === 'wren' ? wrenGroup : id === 'ossian' ? ossianGroups : [...(STARTING_SPELLS[id] ?? [])],
  }));
}

/** Default spell choice: Wren takes Earth, Ossian the other three. */
export function defaultSpells(wrenGroup: 'fire' | 'air' | 'water' | 'earth' = 'earth'): { wren: SpellId[]; ossian: SpellId[] } {
  return {
    wren: SPELLS.filter((sp) => sp.group === wrenGroup).map((sp) => sp.id),
    ossian: SPELLS.filter((sp) => sp.group !== wrenGroup).map((sp) => sp.id),
  };
}

// ---------- game state ----------

export interface Hero extends Pos {
  id: HeroId;
  name?: string;
  look?: Look;
  body: number;
  maxBody: number;
  mind: number;
  gold: number;
  weapon: WeaponId;
  armour: ArmourId[];
  artifacts: ArtifactId[];
  potions: PotionKind[];
  spells: SpellId[]; // left to cast this quest
  down: boolean;
  searchedRooms: number[];
  bonusAttack: number;
  bonusDefend: number;
  extraAttack: boolean;
  doubleMove: boolean;
  passMonsters: boolean;
  passWalls: boolean;
  stoneHide: boolean;
  asleep: boolean;
  skipTurn: boolean;
  carrying?: boolean; // a heavy quest item
  carried?: string; // which one
  stoneTurns?: number; // turned to stone: can't act and can't be hurt for this many of their turns
  teleported?: boolean; // used a magic door this turn
  echoUsed?: boolean;
  ringUsed?: boolean;
  escaped?: boolean; // got out of the dungeon (then also counted as down: off the board)
  feared?: boolean; // Fear: only 1 attack die until they roll a 6 on their Mind dice
  commanded?: boolean; // Command: under the villain's control until they roll a 6 on their Mind dice
  stripped?: Pick<Hero, 'weapon' | 'armour' | 'artifacts' | 'potions' | 'spells'>; // gear taken away (quest.noGear)
  scrolls?: SpellId[];
  rusted?: boolean; // a Rust spell: 1 attack die less this quest
  poisoned?: number; // Body lost to needles, darts and gas (a Venom Cure heals it)
  bonusMove?: number; // added to the next move roll
  sureJump?: boolean; // jumps pits safely this turn
  battle?: boolean; // the next attack is rolled twice, the better one kept
  held?: boolean; // captured (quest.captives): off the board until set free
  bracerUsed?: boolean;
  used?: string[]; // the later heroes' skills (and the monk's styles) spent this quest; some come back
  shape?: 'bear' | 'demon'; // the druid's and the warlock's other shapes, until they next lose Body
}

export interface Monster extends Pos {
  id: number;
  kind: MonsterKind;
  name: string;
  sprite: string;
  tag?: string;
  move: number;
  attack: number;
  defend: number;
  body: number;
  maxBody: number;
  mind: number;
  spells: DarkSpellId[];
  asleep: boolean;
  skipTurn: boolean;
  onlyHurtBy?: ArtifactId | ArtifactId[];
  fireHurts?: boolean;
  immune?: 'fire' | 'spells' | 'allButFire';
  dormant?: boolean;
  carries?: string;
  escapeTo?: Pos;
  dropsArtifact?: ArtifactId;
  opensDoor?: Pos;
  waits?: string;
  shapechanger?: boolean;
  mindAttack?: boolean;
  harmless?: boolean;
  summons?: MonsterKind | MonsterKind[];
  wakeDoor?: Pos;
  mist?: [number, number, number, number][];
  flees?: Pos;
  breaksWeapons?: boolean;
  breath?: number;
  wakeAllIn?: boolean;
  dropsScroll?: SpellId;
  frozen?: boolean;
  feared?: boolean; // the warlock's Fear: attacks with 1 die until it rolls a 6
  burning?: boolean; // the monk's fire touch: 2 more Body at the end of its next turn
}

export interface CombatRoll {
  attacker: string;
  defender: string;
  attackFaces: Face[];
  defendFaces: Face[];
  defenderIsHero: boolean;
  hits: number;
  blocks: number;
  damage: number;
}

export interface TurnState {
  hero: number;
  moveRoll: number[] | null;
  stepsLeft: number; // squares still to walk from the roll
  stepsTaken: number;
  moved: boolean; // movement over for this turn
  acted: boolean;
  spellsCast?: number;
  baneUsed?: boolean;
  secondBlade?: boolean; // the rogue has made her first blade attack this turn
  bladeDone?: boolean;
  flanked?: boolean;
  technique?: boolean; // the monk has used a technique this turn
  tide?: boolean; // the monk splits the move around the action
  sensed?: boolean; // the explorer has spotted a trap this turn
  dangerSensed?: boolean;
}

export const freshTurn = (hero: number): TurnState => ({ hero, moveRoll: null, stepsLeft: 0, stepsTaken: 0, moved: false, acted: false });

/** Starting an action after walking part of the roll ends the move (move then act, or act then move). */
function startAction(s: GameState): void {
  if (s.turn.stepsTaken > 0 && !s.turn.tide) finishMove(s);
}

function finishMove(s: GameState): void {
  const h = activeHero(s);
  s.turn.moved = true;
  s.turn.stepsLeft = 0;
  h.passMonsters = false;
  h.passWalls = false;
}

export interface GameState {
  version: 2;
  quest: Quest;
  width: number;
  height: number;
  cells: string[]; // '+' closed door, '/' open door, 'x' rubble; '=' unfound secret door
  rooms: number[];
  revealed: number[];
  heroes: Hero[];
  monsters: Monster[];
  nextMonsterId: number;
  chests: { x: number; y: number; note?: string }[];
  furniture: Furniture[];
  traps: (QuestTrap & { found: boolean; passed?: number[] })[];
  usedNotes: string[];
  defeated: string[];
  found: boolean;
  foundItems?: string[];
  allies?: Ally[];
  gearRoom?: number;
  waiting?: { x: number; y: number; item: string }[]; // heavy items found but not yet picked up
  locks?: { x: number; y: number; lock: 'body' | 'mind' | 'never'; eachHero?: boolean }[];
  marks?: Record<string, number[]>; // which heroes have passed a trigger square ('boulder', 'reinforce')
  boulder?: { x: number; y: number; on: boolean; done: boolean };
  reinforceLeft?: number; // monsters still to come in (-1: not started)
  pending?: QuestMonster[]; // monsters that appear when a hero steps on their square
  awake?: string[]; // `waits` groups that have been attacked
  wallSearched?: number[]; // rooms whose walls someone has searched for secret doors
  cursed?: { room: number; artifacts: ArtifactId[] }[];
  spawnLeft?: number;
  sealed?: boolean;
  deck: TreasureCard[];
  turn: TurnState;
  round: number;
  rng: number;
  log: string[];
  lastRoll: CombatRoll | null;
  result: 'playing' | 'won' | 'lost';
}

// ---------- random numbers (kept in the state, so saves and replays repeat exactly) ----------

export function random(s: GameState): number {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const d6 = (s: GameState) => Math.floor(random(s) * 6) + 1;

// ---------- the board ----------

const ROOM_FLOOR = new Set(['.', 'S', '>']);
const WALKABLE = new Set(['.', 'S', '>', ',', '+', '/', 'E']);
const DIRS: Pos[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

export const idx = (s: GameState, x: number, y: number) => y * s.width + x;
export const inside = (s: GameState, x: number, y: number) => x >= 0 && y >= 0 && x < s.width && y < s.height;
export const cellAt = (s: GameState, x: number, y: number) => (inside(s, x, y) ? s.cells[y][x] : '#');

function setCell(s: GameState, x: number, y: number, c: string): void {
  const row = s.cells[y];
  s.cells[y] = row.slice(0, x) + c + row.slice(x + 1);
}

export function findRooms(map: string[]): number[] {
  const h = map.length;
  const w = map[0].length;
  const rooms = new Array<number>(w * h).fill(-1);
  let next = 1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = map[y][x];
      if (c === ',') rooms[y * w + x] = 0;
      if (!ROOM_FLOOR.has(c) || rooms[y * w + x] !== -1) continue;
      const stack: Pos[] = [{ x, y }];
      rooms[y * w + x] = next;
      while (stack.length) {
        const p = stack.pop()!;
        for (const d of DIRS) {
          const nx = p.x + d.x, ny = p.y + d.y;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          if (ROOM_FLOOR.has(map[ny][nx]) && rooms[ny * w + nx] === -1) {
            rooms[ny * w + nx] = next;
            stack.push({ x: nx, y: ny });
          }
        }
      }
      next++;
    }
  }
  return rooms;
}

export const roomOf = (s: GameState, x: number, y: number) => (inside(s, x, y) ? s.rooms[idx(s, x, y)] : -1);
export const isRevealed = (s: GameState, x: number, y: number) => inside(s, x, y) && s.revealed[idx(s, x, y)] === 1;

export function furnitureAt(s: GameState, x: number, y: number): Furniture | undefined {
  return s.furniture.find((f) => x >= f.x && y >= f.y && x < f.x + (f.w ?? 1) && y < f.y + (f.h ?? 1));
}
export const chestAt = (s: GameState, x: number, y: number) => s.chests.find((c) => c.x === x && c.y === y);
export const trapAt = (s: GameState, x: number, y: number) => s.traps.find((t) => t.x === x && t.y === y);
export const heroAt = (s: GameState, x: number, y: number) => s.heroes.find((h) => !h.down && h.x === x && h.y === y);
export const monsterAt = (s: GameState, x: number, y: number) => s.monsters.find((m) => m.x === x && m.y === y);
export const isActiveMonster = (s: GameState, m: Monster) => isRevealed(s, m.x, m.y);
export const adjacent = (a: Pos, b: Pos) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
const diagonal = (a: Pos, b: Pos) => Math.abs(a.x - b.x) === 1 && Math.abs(a.y - b.y) === 1;

/** Floor a figure can stand on (furniture, chests and rubble block). */
export const standable = (s: GameState, x: number, y: number) =>
  WALKABLE.has(cellAt(s, x, y)) && !chestAt(s, x, y) && !furnitureAt(s, x, y) && !lockAt(s, x, y)
  && !(s.boulder?.on && !s.boulder.done && s.boulder.x === x && s.boulder.y === y);
export const lockAt = (s: GameState, x: number, y: number) => s.locks?.find((l) => l.x === x && l.y === y);
/** Squares of the cloud room, if the quest has one. */
export const inCloud = (s: GameState, x: number, y: number) =>
  !!s.quest.cloud && roomOf(s, x, y) > 0 && roomOf(s, x, y) === roomOf(s, s.quest.cloud.x, s.quest.cloud.y);

// ---------- setting up ----------

function shuffle<T>(s: GameState, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random(s) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function makeMonster(id: number, q: QuestMonster): Monster {
  const def = MONSTERS[q.kind];
  const body = q.body ?? def.body;
  return {
    id, kind: q.kind, x: q.x, y: q.y, name: q.name ?? def.name, sprite: q.sprite ?? def.sprite, tag: q.tag,
    move: q.move ?? def.move, attack: q.attack ?? def.attack, defend: q.defend ?? def.defend, body, maxBody: body,
    mind: q.mind ?? def.mind, spells: [...(q.spells ?? [])], asleep: false, skipTurn: false,
    ...(q.onlyHurtBy ? { onlyHurtBy: q.onlyHurtBy } : {}), ...(q.immune ? { immune: q.immune } : {}),
    ...(q.dormant ? { dormant: true } : {}), ...(q.carries ? { carries: q.carries } : {}),
    ...(q.escapeTo ? { escapeTo: { ...q.escapeTo } } : {}), ...(q.dropsArtifact ? { dropsArtifact: q.dropsArtifact } : {}),
    ...(q.opensDoor ? { opensDoor: { ...q.opensDoor } } : {}), ...(q.waits ? { waits: q.waits } : {}),
    ...(q.shapechanger ? { shapechanger: true } : {}), ...(q.mindAttack ? { mindAttack: true } : {}),
    ...(q.harmless ? { harmless: true } : {}), ...(q.summons ? { summons: q.summons } : {}), ...(q.wakeDoor ? { wakeDoor: q.wakeDoor } : {}),
    ...(q.fireHurts ? { fireHurts: true } : {}), ...(q.mist ? { mist: q.mist } : {}), ...(q.flees ? { flees: { ...q.flees } } : {}),
    ...(q.breaksWeapons ? { breaksWeapons: true } : {}), ...(q.breath ? { breath: q.breath } : {}), ...(q.wakeAllIn ? { wakeAllIn: true } : {}),
    ...(q.dropsScroll ? { dropsScroll: q.dropsScroll } : {}), ...(q.frozen ? { frozen: true } : {}),
  };
}

export function newGame(quest: Quest, seed: number, kits: Kit[] = startingKits(defaultSpells().wren, defaultSpells().ossian), helpers: { id: HelperId; follows: number }[] = []): GameState {
  const starts: Pos[] = [];
  quest.map.forEach((row, y) => [...row].forEach((c, x) => c === 'S' && starts.push({ x, y })));
  const s: GameState = {
    version: 2,
    quest,
    width: quest.map[0].length,
    height: quest.map.length,
    cells: quest.map.slice(),
    rooms: findRooms(quest.map),
    revealed: new Array<number>(quest.map[0].length * quest.map.length).fill(0),
    heroes: kits.map((kit, slot) => {
      const h = heroDef(kit.id);
      const mind = h.mind + (kit.artifacts.includes('mindstone') ? 1 : 0);
      const cell = captiveAt(quest, slot);
      const free = kits.map((_, i) => i).filter((i) => !captiveAt(quest, i));
      const at = cell ?? starts[free.indexOf(slot)] ?? starts[0];
      return {
        id: h.id, name: kit.name, look: kit.look, x: at.x, y: at.y, body: h.body, maxBody: h.body, mind, gold: quest.loseGold ? 0 : kit.gold,
        weapon: kit.weapon, armour: [...kit.armour], artifacts: [...kit.artifacts], potions: [...kit.potions],
        spells: [...kit.spells], scrolls: [...(kit.scrolls ?? [])], down: false, searchedRooms: [], bonusAttack: 0, bonusDefend: 0, extraAttack: false,
        doubleMove: false, passMonsters: false, passWalls: false, stoneHide: false, asleep: false, skipTurn: false,
      };
    }),
    monsters: quest.monsters.filter((m) => !m.appearsAt).map((m, i) => makeMonster(i + 1, m)),
    nextMonsterId: quest.monsters.length + 1,
    pending: quest.monsters.filter((m) => m.appearsAt).map((m) => ({ ...m })),
    locks: (quest.locks ?? []).map((l) => ({ ...l })),
    ...(quest.boulder ? { boulder: { x: quest.boulder.x, y: quest.boulder.y, on: false, done: false } } : {}),
    reinforceLeft: quest.reinforce ? -1 : 0,
    chests: quest.chests.map((c) => ({ ...c })),
    furniture: (quest.furniture ?? []).map((f) => ({ ...f })),
    traps: (quest.traps ?? []).map((t) => ({ ...t, found: false })),
    usedNotes: [],
    defeated: [],
    found: false,
    deck: [],
    turn: freshTurn(0),
    round: 1,
    rng: seed >>> 0,
    log: [],
    lastRoll: null,
    result: 'playing',
  };
  s.deck = shuffle(s, treasureDeck());
  if (quest.noGear) {
    for (const h of s.heroes) {
      h.stripped = { weapon: h.weapon, armour: h.armour, artifacts: h.artifacts, potions: h.potions, spells: h.spells };
      h.armour = [];
      h.artifacts = [];
      h.potions = [];
      h.spells = [];
    }
  }
  for (const [slot, h] of s.heroes.entries()) if (captiveAt(quest, slot)) { // unarmed, but they keep their spells
    h.held = true;
    h.down = true;
    h.stripped = { weapon: h.weapon, armour: h.armour, artifacts: h.artifacts, potions: h.potions, spells: [] };
    h.armour = [];
    h.artifacts = [];
    h.potions = [];
  }
  if (quest.spawns) s.spawnLeft = quest.spawns.pool;
  updateSight(s);
  if (helpersMayCome(quest)) placeHelpers(s, helpers);
  say(s, `${quest.title}. ${quest.goal}`);
  return s;
}

export function say(s: GameState, text: string): void {
  s.log.push(text);
  if (s.log.length > 80) s.log.splice(0, s.log.length - 80);
}

export const heroName = (h: Hero) => h.name || heroDef(h.id).name;
/** Quests name captives by the first box's heroes: each means the hero in that party slot. */
const captiveAt = (quest: Quest, slot: number) => quest.captives?.find((c) => CLASSIC_PARTY.indexOf(c.id as ClassicHeroId) === slot);
export const activeHero = (s: GameState) => s.heroes[s.turn.hero];
export const isWizard = (h: { id: HeroId }) => h.id === 'ossian';
/** Whether a hero may use a weapon or wear armour (the wizard: only a dagger or staff, and no armour). */
export const canWield = (id: HeroId, w: WeaponId) => (!WEAPONS[w].only || WEAPONS[w].only!.includes(id)) && (!heroDef(id).weapons || heroDef(id).weapons!.includes(w));
export const canWear = (id: HeroId, a: ArmourId) => !heroDef(id).armour || heroDef(id).armour!.includes(a);
/** Artifacts that are weapons or armour follow the same rules. */
export function artifactOk(id: HeroId, a: ArtifactId): boolean {
  if (a === 'sunblade') return canWield(id, 'broadsword');
  if (a === 'raiderbane') return canWield(id, 'shortsword');
  if (a === 'wardplate') return canWear(id, 'chainmail');
  if (a === 'starcloak') return !canWear(id, 'chainmail'); // made for those who wear no armour
  return true;
}
const isUndead = (m: Monster) => m.mind === 0;

// ---------- hero numbers from gear ----------

export function attackDice(h: Hero, target?: Monster): number {
  if (h.stripped) return 1; // bare hands
  let dice = WEAPONS[h.weapon].ranged ? 1 : WEAPONS[h.weapon].dice; // a crossbow fights hand to hand with 1 die
  if (h.shape) dice++; // demon: every attack; bear: next to the monster (all hand-to-hand attacks are)
  if (h.artifacts.includes('sunblade') && artifactOk(h.id, 'sunblade')) dice = Math.max(dice, target && isUndead(target) ? 4 : 3);
  if (h.artifacts.includes('sparkstaff')) dice = Math.max(dice, 2);
  if (h.artifacts.includes('raiderbane') && artifactOk(h.id, 'raiderbane')) dice = Math.max(dice, 2);
  if (h.rusted) dice = Math.max(1, dice - 1);
  return dice;
}

export function rangedDice(h: Hero): number {
  if (h.stripped) return 0;
  const w = WEAPONS[h.weapon];
  return w.ranged || w.shoots || w.thrown ? w.dice + (h.shape === 'demon' ? 1 : 0) : 0;
}

export function reachesDiagonally(h: Hero): boolean {
  if (h.stripped) return false; // bare hands
  return Boolean(WEAPONS[h.weapon].diagonal) || h.artifacts.includes('sparkstaff');
}

export function defendDice(h: Hero): number {
  if (h.asleep) return 0;
  const base = heroDef(h.id).defend;
  let body = base;
  if (h.armour.includes('plate')) body = base + 2;
  else if (h.armour.includes('chainmail')) body = base + 1;
  if (h.artifacts.includes('wardplate') && artifactOk(h.id, 'wardplate')) body = Math.max(body, base + 2);
  let dice = body;
  if (h.armour.includes('helmet')) dice++;
  if (h.armour.includes('shield') && !h.stripped && !WEAPONS[h.weapon].twoHanded) dice++;
  if (h.artifacts.includes('starcloak') && artifactOk(h.id, 'starcloak')) dice++;
  if (h.stoneHide) dice++;
  if (h.shape === 'bear') dice++;
  if (h.id === 'bard' && !h.armour.some((a) => a !== 'toolkit')) dice++; // light on their feet
  return dice + h.bonusDefend;
}

export function moveDiceCount(h: Hero): number {
  const n = h.carrying || (h.armour.includes('plate') && !h.artifacts.includes('wardplate') && h.id !== 'knight') ? 1 : 2;
  return h.doubleMove ? n * 2 : n;
}

export const inPit = (s: GameState, p: Pos) => s.traps.some((t) => t.type === 'pit' && t.found && t.x === p.x && t.y === p.y);

// ---------- sight ----------

function revealRoom(s: GameState, room: number): void {
  for (let y = 0; y < s.height; y++) {
    for (let x = 0; x < s.width; x++) {
      if (s.rooms[idx(s, x, y)] !== room) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (inside(s, x + dx, y + dy)) s.revealed[idx(s, x + dx, y + dy)] = 1;
      }
    }
  }
}

const blocksSight = (c: string) => c === '#' || c === '+' || c === '=';

/** A straight line between square centres, not passing through walls or closed doors. */
export function lineOfSight(s: GameState, a: Pos, b: Pos, figuresBlock = false): boolean {
  const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) * 4;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = Math.round(a.x + (b.x - a.x) * t);
    const y = Math.round(a.y + (b.y - a.y) * t);
    if ((x === a.x && y === a.y) || (x === b.x && y === b.y)) continue;
    if (blocksSight(cellAt(s, x, y))) return false;
    if (figuresBlock && (heroAt(s, x, y) || monsterAt(s, x, y))) return false;
  }
  return true;
}

/** Corridor squares the hero can see from where they stand. */
function corridorInSight(s: GameState, h: Pos): Pos[] {
  const seen: Pos[] = [];
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
    const c = cellAt(s, x, y);
    if ((c === ',' || c === '+' || c === '/' || c === 'E') && lineOfSight(s, h, { x, y })) seen.push({ x, y });
  }
  return seen;
}

export function updateSight(s: GameState): void {
  for (const h of s.heroes) {
    if (h.down) continue;
    const room = roomOf(s, h.x, h.y);
    if (room > 0) revealRoom(s, room);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = h.x + dx, y = h.y + dy;
      if (inside(s, x, y) && cellAt(s, x, y) !== '=') s.revealed[idx(s, x, y)] = 1;
      else if (inside(s, x, y)) s.revealed[idx(s, x, y)] = 1; // a secret door looks like wall
    }
    if (room <= 0) {
      for (const p of corridorInSight(s, h)) {
        s.revealed[idx(s, p.x, p.y)] = 1;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const c = cellAt(s, p.x + dx, p.y + dy);
          if (inside(s, p.x + dx, p.y + dy) && (c === '#' || c === '=')) s.revealed[idx(s, p.x + dx, p.y + dy)] = 1;
        }
      }
    }
  }
}

function openDoor(s: GameState, x: number, y: number, quiet = false): void {
  setCell(s, x, y, '/');
  s.revealed[idx(s, x, y)] = 1;
  if (!quiet) say(s, 'The door creaks open.');
  for (const d of DIRS) {
    const room = roomOf(s, x + d.x, y + d.y);
    if (room > 0) revealRoom(s, room);
    if (cellAt(s, x + d.x, y + d.y) === ',') s.revealed[idx(s, x + d.x, y + d.y)] = 1;
  }
  const woken = s.monsters.filter((m) => m.dormant && m.wakeDoor?.x === x && m.wakeDoor?.y === y);
  for (const m of woken) {
    m.dormant = false;
    s.revealed[idx(s, m.x, m.y)] = 1;
  }
  if (woken.some((m) => m.frozen)) say(s, `CRACK! The magic ice shatters, and ${woken.length > 1 ? `${woken.length} frozen warriors break free` : `the ${woken[0].name} breaks free`}!`);
  else for (const m of woken) say(s, `The ${m.name} was no statue: it comes to life!`);
  const group = s.quest.doorGroups?.find((g) => g.some((p) => p.x === x && p.y === y));
  if (group && !quiet) {
    const others = group.filter((p) => cellAt(s, p.x, p.y) === '+' || cellAt(s, p.x, p.y) === '=');
    for (const p of others) openDoor(s, p.x, p.y, true);
    if (others.length) say(s, 'All the other doors of the hall swing open at once!');
  }
}

/** Unlocks and opens a door (a monster's opensDoor, or a forced lock). */
function unlock(s: GameState, p: Pos): void {
  s.locks = (s.locks ?? []).filter((l) => !(l.x === p.x && l.y === p.y));
  if (cellAt(s, p.x, p.y) === '+' || cellAt(s, p.x, p.y) === '=') openDoor(s, p.x, p.y);
  else s.revealed[idx(s, p.x, p.y)] = 1;
}

/** Locked doors next to the active hero that they could try to open. */
export function forceTargets(s: GameState): Pos[] {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.acted || h.asleep) return [];
  return (s.locks ?? []).filter((l) => adjacent(h, l) && isRevealed(s, l.x, l.y));
}

/** Tries to open a locked door: body locks need 2 dice under the hero's starting Body, mind locks 2 dice up to
 * their Mind (Tilda the dwarf rolls 1 die). A failed try ends the turn. */
export function forceDoor(s: GameState, x: number, y: number): boolean {
  const h = activeHero(s);
  const l = forceTargets(s).find((p) => p.x === x && p.y === y);
  if (!l) return false;
  const lock = lockAt(s, x, y)!;
  startAction(s);
  s.turn.acted = true;
  if (lock.lock === 'never') {
    say(s, `${heroName(h)} pushes with all their might, but the door won't budge.`);
    finishMove(s);
    return true;
  }
  const dice = lock.lock === 'mind' && h.id === 'tilda' ? 1 : 2;
  const roll = Array.from({ length: dice }, () => d6(s)).reduce((a, b) => a + b, 0);
  const ok = lock.lock === 'body' ? roll < h.maxBody : roll <= h.mind;
  say(s, `${heroName(h)} tries the ${lock.lock === 'body' ? 'stuck door' : 'magic lock'}: rolls ${roll}${ok ? ' and it opens!' : '. It holds fast.'}`);
  if (ok && lock.eachHero) { // the magic lets this hero through; the next one must try for themselves
    const to = cellAt(s, x, y) === 'E' ? { x, y } : { x: 2 * x - h.x, y: 2 * y - h.y }; // a gated exit: onto the door, to leave by it
    if ((standable(s, to.x, to.y) || (to.x === x && to.y === y)) && !heroAt(s, to.x, to.y) && !monsterAt(s, to.x, to.y)) {
      Object.assign(h, to);
      say(s, `${heroName(h)} steps through the magic of the door.`);
      s.revealed[idx(s, x, y)] = 1;
      updateSight(s);
    } else say(s, 'But something stands on the other side.');
    finishMove(s);
  } else if (ok) unlock(s, lock);
  else finishMove(s);
  return true;
}

/** Monsters that can see this square. */
export function monstersInSight(s: GameState, p: Pos): Monster[] {
  return s.monsters.filter((m) => isActiveMonster(s, m) && !m.dormant && !m.harmless && !m.mist && lineOfSight(s, p, m)); // a still statue doesn't count
}

// ---------- hero movement ----------

/** Squares the active hero can end on with the rolled dice, with the path to each. */
export function reachable(s: GameState): Map<number, Pos[]> {
  const result = new Map<number, Pos[]>();
  const h = activeHero(s);
  if (!s.turn.moveRoll || s.turn.moved || s.result !== 'playing') return result;
  const steps = s.turn.stepsLeft;
  const seen = new Map<number, Pos[]>([[idx(s, h.x, h.y), []]]);
  let frontier: Pos[] = [{ x: h.x, y: h.y }];
  for (let step = 1; step <= steps && frontier.length; step++) {
    const next: Pos[] = [];
    for (const p of frontier) {
      for (const d of DIRS) {
        const nx = p.x + d.x, ny = p.y + d.y;
        const k = idx(s, nx, ny);
        if (!inside(s, nx, ny) || seen.has(k) || !isRevealed(s, nx, ny)) continue; // only squares already seen
        const c = cellAt(s, nx, ny);
        const throughWall = h.passWalls && (c === '#' || c === '=') && nx > 0 && ny > 0 && nx < s.width - 1 && ny < s.height - 1;
        if (!throughWall && !standable(s, nx, ny)) continue;
        if (monsterAt(s, nx, ny) && !h.passMonsters && h.id !== 'rogue') continue;
        const path = [...seen.get(idx(s, p.x, p.y))!, { x: nx, y: ny }];
        seen.set(k, path);
        next.push({ x: nx, y: ny });
        if (!throughWall && !heroAt(s, nx, ny) && !monsterAt(s, nx, ny) && (allyAt(s, nx, ny)?.hire || !allyAt(s, nx, ny))) result.set(k, path); // a helper makes room
      }
    }
    frontier = next;
  }
  return result;
}

export function rollMove(s: GameState): boolean {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.moveRoll || s.turn.moved) return false;
  s.turn.moveRoll = Array.from({ length: moveDiceCount(h) }, () => d6(s));
  const total = s.turn.moveRoll.reduce((a, b) => a + b, 0) + (h.bonusMove ?? 0);
  if (h.bonusMove) say(s, `The Quickstep Tonic adds ${h.bonusMove} squares.`);
  h.bonusMove = 0;
  s.turn.stepsLeft = total;
  h.doubleMove = false;
  say(s, `${heroName(h)} rolls ${s.turn.moveRoll.join(' + ')} = ${total} to move.`);
  return true;
}

/** Moves along the path to (x, y). Traps can stop the move early. Returns the squares actually walked. */
export function moveTo(s: GameState, x: number, y: number): Pos[] | null {
  if (s.result !== 'playing') return null;
  const path = reachable(s).get(idx(s, x, y));
  if (!path) return null;
  const h = activeHero(s);
  const walked: Pos[] = [];
  const start: Pos = { x: h.x, y: h.y };
  let stop = false;
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    const last = i === path.length - 1;
    const door = cellAt(s, p.x, p.y) === '+' || cellAt(s, p.x, p.y) === '/';
    if (cellAt(s, p.x, p.y) === '+') openDoor(s, p.x, p.y);
    h.x = p.x;
    h.y = p.y;
    walked.push(p);
    const sp = s.quest.spin;
    const prev = i ? path[i - 1] : start;
    if (sp && !h.teleported && door && inSpin(s, prev) && !inSpin(s, p)) {
      spinOut(s, h);
      stop = true;
      break;
    }
    if (door && !h.teleported && s.quest.magicDoors?.[`${p.x},${p.y}`] !== undefined) {
      magicDoor(s, h);
      stop = true;
      break;
    }
    markPassed(s, h, p);
    const appear = (s.pending ?? []).filter((m) => m.appearsAt!.x === p.x && m.appearsAt!.y === p.y);
    for (const q of appear) {
      s.pending = s.pending!.filter((x) => x !== q);
      const m = makeMonster(s.nextMonsterId++, q);
      s.monsters.push(m);
      s.revealed[idx(s, m.x, m.y)] = 1;
      say(s, `The ${m.name} rises to guard the way!`);
    }
    if (appear.length) {
      stop = true;
      break;
    }
    const td = s.quest.trapDoors;
    if (td && !h.teleported && td.some((q) => q.x === p.x && q.y === p.y)) {
      const to = td.find((q) => q.x !== p.x || q.y !== p.y)!;
      if (!heroAt(s, to.x, to.y) && !monsterAt(s, to.x, to.y)) {
        h.teleported = true;
        say(s, `${heroName(h)} drops through a trap door and crawls along a dark tunnel...`);
        h.x = to.x;
        h.y = to.y;
        s.revealed[idx(s, to.x, to.y)] = 1;
        if (faceOf(d6(s)) === 'hit') {
          say(s, 'Rocks scrape them on the way.');
          hurtHero(s, h, 1);
        }
        stop = true;
        break;
      }
    }
    if (inCloud(s, p.x, p.y)) {
      cloudRoll(s, h);
      stop = true;
      break;
    }
    const trap = trapAt(s, p.x, p.y);
    if (trap && trap.type === 'closing') {
      trap.passed = [...new Set([...(trap.passed ?? []), s.heroes.indexOf(h)])];
      continue;
    }
    if (trap && trap.type === 'stones') {
      fallingStones(s, h, trap);
      if (h.down) break;
      continue;
    }
    if (trap && !trap.found && (trap.type === 'pit' || trap.type === 'spear' || trap.type === 'block')) {
      // falling stones push the hero back to the last free square they walked through
      const back = [...walked.slice(0, -1)].reverse().find((q) => !heroAt(s, q.x, q.y)) ?? start;
      springTrap(s, h, trap, back);
      break;
    }
    if (trap && trap.found && trap.type === 'pit' && !last) {
      // jumping a known pit: a sword face means a fall
      const face = h.sureJump || h.shape === 'demon' ? 'heroShield' : faceOf(d6(s));
      if (h.artifacts.includes('hareboots') ? face === 'monsterShield' : face === 'hit') {
        say(s, `${heroName(h)} tries to jump the pit, but falls in!`);
        hurtHero(s, h, 1);
        break;
      }
      say(s, `${heroName(h)} jumps over the pit.`);
    }
    if (h.id === 'explorer' && !s.turn.sensed && !last) { // Trap Sense: stops next to a hidden trap
      const near = s.traps.filter((t) => !t.found && t.type !== 'closing' && !['needle', 'gas', 'blast'].includes(t.type) && adjacent(t, p));
      if (near.length) {
        s.turn.sensed = true;
        near.forEach((t) => (t.found = true));
        say(s, `${heroName(h)} stops: there's a trap just ahead!`);
        stop = true;
        break;
      }
    }
  }
  s.turn.stepsTaken += walked.length;
  s.turn.stepsLeft = Math.max(0, s.turn.stepsLeft - walked.length);
  if (stop || walked.length < path.length || s.turn.stepsLeft === 0) finishMove(s); // a trap or a magic door stops the move
  collectGear(s, h);
  pickUp(s, h);
  enterNotes(s, h);
  closeBehind(s);
  triggers(s);
  applyCurses(s);
  sealRoom(s);
  makeRoom(s);
  updateSight(s);
  checkWin(s);
  return walked;
}

/** Squares of the revolving room, if the quest has one. */
export const inSpin = (s: GameState, p: Pos) =>
  !!s.quest.spin && roomOf(s, p.x, p.y) > 0 && roomOf(s, p.x, p.y) === roomOf(s, s.quest.spin.x, s.quest.spin.y);

/** Leaving the revolving room: the room turns, and the hero comes out of the door the die picks. */
function spinOut(s: GameState, h: Hero): void {
  h.teleported = true;
  const roll = d6(s);
  const exit = s.quest.spin!.exits.find((e) => e.rolls.includes(roll));
  say(s, `The room turns with a grinding of stone! ${heroName(h)} rolls ${roll}.`);
  if (!exit || heroAt(s, exit.to.x, exit.to.y) || monsterAt(s, exit.to.x, exit.to.y)) {
    say(s, 'The room stops, and they are back where they were.');
    const back = s.quest.spin!;
    const spot = [{ x: back.x, y: back.y }, ...DIRS.map((d) => ({ x: back.x + d.x, y: back.y + d.y }))].find((q) => standable(s, q.x, q.y) && !heroAt(s, q.x, q.y) && !monsterAt(s, q.x, q.y));
    if (spot) Object.assign(h, spot);
    return;
  }
  if (cellAt(s, exit.door.x, exit.door.y) === '+') openDoor(s, exit.door.x, exit.door.y, true);
  Object.assign(h, { x: exit.to.x, y: exit.to.y });
  s.revealed[idx(s, exit.to.x, exit.to.y)] = 1;
  say(s, 'When it stops, they step out of another door.');
}

/** A cursed room: the artifacts it hates crumble on any hero who is in it. */
function applyCurses(s: GameState): void {
  for (const c of s.cursed ?? []) for (const h of s.heroes) {
    if (h.down || roomOf(s, h.x, h.y) !== c.room) continue;
    const lost = h.artifacts.filter((a) => c.artifacts.includes(a));
    if (!lost.length) continue;
    h.artifacts = h.artifacts.filter((a) => !c.artifacts.includes(a));
    say(s, `A glittering mist swirls round ${heroName(h)}: the ${[...new Set(lost)].map((a) => ARTIFACTS[a].name).join(' and the ')} crumble${lost.length === 1 ? 's' : ''} to dust!`);
  }
}

/** Once every hero still standing is inside, the door of the sealed room turns to stone. */
function sealRoom(s: GameState): void {
  const q = s.quest.sealRoom;
  if (!q || s.sealed) return;
  const room = roomOf(s, q.at.x, q.at.y);
  const living = s.heroes.filter((h) => !h.down);
  if (!living.length || !living.every((h) => roomOf(s, h.x, h.y) === room)) return;
  s.sealed = true;
  setCell(s, q.door.x, q.door.y, '#');
  say(s, 'Behind you, the door melts into solid stone. There is no way back!');
}

/** Notes marked onEnter happen as soon as a hero is in their room. */
function enterNotes(s: GameState, h: Hero): void {
  const room = roomOf(s, h.x, h.y);
  if (room <= 0 || h.down) return;
  for (const c of [...s.chests, ...s.furniture]) {
    if (c.note && s.quest.notes[c.note]?.onEnter && !s.usedNotes.includes(c.note) && roomOf(s, c.x, c.y) === room) giveNote(s, h, c.note, { x: c.x, y: c.y });
  }
}

/** Records that a hero walked over a trigger square (the boulder's or the war party's). */
function markPassed(s: GameState, h: Hero, p: Pos): void {
  const i = s.heroes.indexOf(h);
  const marks = (s.marks ??= {});
  const add = (key: string) => (marks[key] = [...new Set([...(marks[key] ?? []), i])]);
  if (s.quest.boulder && s.quest.boulder.x === p.x && s.quest.boulder.y === p.y) add('boulder');
  if (s.quest.reinforce && s.quest.reinforce.x === p.x && s.quest.reinforce.y === p.y) add('reinforce');
}

const allPassed = (s: GameState, key: string) => {
  const living = s.heroes.map((h, i) => (h.down ? -1 : i)).filter((i) => i >= 0);
  return living.length > 0 && living.every((i) => s.marks?.[key]?.includes(i));
};

/** Once every hero has passed: the boulder drops, the war party comes. */
function triggers(s: GameState): void {
  const b = s.boulder;
  if (b && !b.on && allPassed(s, 'boulder') && !heroAt(s, b.x, b.y) && !monsterAt(s, b.x, b.y)) {
    b.on = true;
    s.revealed[idx(s, b.x, b.y)] = 1;
    say(s, 'CRASH! A giant stone boulder drops from the ceiling behind you, and starts to roll!');
  }
  const r = s.quest.reinforce;
  if (r && s.reinforceLeft === -1 && allPassed(s, 'reinforce')) {
    s.reinforceLeft = r.pool;
    say(s, r.text);
  }
}

/** The Cloud of Chaos: a hero who steps in stops and rolls a die. */
function cloudRoll(s: GameState, h: Hero): void {
  const c = s.quest.cloud!;
  let roll = d6(s);
  say(s, `${heroName(h)} is lost in the swirling purple cloud, and rolls ${roll}.`);
  if (roll <= 2) {
    if (!heroAt(s, c.back.x, c.back.y) && !monsterAt(s, c.back.x, c.back.y)) {
      Object.assign(h, { x: c.back.x, y: c.back.y });
      say(s, 'The cloud spins them round and back out where they came in.');
    } else say(s, 'The cloud spins them round and round.');
    return;
  }
  const exit = c.exits.find((e) => e.roll === roll);
  if (exit && !heroAt(s, exit.to.x, exit.to.y) && !monsterAt(s, exit.to.x, exit.to.y)) {
    if (cellAt(s, exit.door.x, exit.door.y) !== '/') openDoor(s, exit.door.x, exit.door.y, true);
    Object.assign(h, { x: exit.to.x, y: exit.to.y });
    s.revealed[idx(s, exit.to.x, exit.to.y)] = 1;
    say(s, 'They find a door in the mist and stumble out through it.');
    return;
  }
  roll = 6;
  say(s, 'The cloud crackles and bites!');
  if (faceOf(d6(s)) === 'hit') for (const x of s.heroes.filter((x) => !x.down && inCloud(s, x.x, x.y))) hurtHero(s, x, 1);
  else say(s, 'Nobody is hurt.');
}

/** A magic door: roll 2 dice and step out of the door with that number (2 or 12: back to the start room). */
function magicDoor(s: GameState, h: Hero): void {
  h.teleported = true;
  const doors = Object.entries(s.quest.magicDoors ?? {});
  for (let tries = 0; tries < 40; tries++) {
    const roll = d6(s) + d6(s);
    let to: Pos | undefined;
    if (roll === 2 || roll === 12) {
      const starts: Pos[] = [];
      s.quest.map.forEach((row, y) => [...row].forEach((c, x) => c === 'S' && starts.push({ x, y })));
      to = starts.find((p) => !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y)) ?? starts[0];
    } else {
      const hit = doors.find(([key, n]) => {
        const [x, y] = key.split(',').map(Number);
        return n === roll && '+/'.includes(cellAt(s, x, y));
      });
      if (!hit) continue; // no such door: roll again
      const [x, y] = hit[0].split(',').map(Number);
      to = { x, y };
    }
    if (!to || (to.x === h.x && to.y === h.y)) continue;
    say(s, `The door glows: ${heroName(h)} rolls ${roll}${roll === 2 || roll === 12 ? ' and is sent back to the start!' : ` and steps out of door ${roll}.`}`);
    const m = monsterAt(s, to.x, to.y);
    const other = heroAt(s, to.x, to.y);
    if (m) damageMonster(s, m, 1, heroName(h));
    else if (other && other !== h) hurtHero(s, other, 1);
    if (monsterAt(s, to.x, to.y) || (heroAt(s, to.x, to.y) && heroAt(s, to.x, to.y) !== h)) continue; // still taken: roll again
    if (cellAt(s, to.x, to.y) === '+') setCell(s, to.x, to.y, '/');
    h.x = to.x;
    h.y = to.y;
    return;
  }
  say(s, 'The door flickers, but nothing happens.');
}

/** A closing block falls once every hero still standing has walked past it. */
function closeBehind(s: GameState): void {
  for (const t of [...s.traps]) {
    if (t.type !== 'closing') continue;
    const living = s.heroes.map((h, i) => (h.down ? -1 : i)).filter((i) => i >= 0);
    if (!living.every((i) => t.passed?.includes(i)) || heroAt(s, t.x, t.y) || monsterAt(s, t.x, t.y)) continue;
    s.traps = s.traps.filter((x) => x !== t);
    setCell(s, t.x, t.y, 'x');
    say(s, 'With a great rumble, a block of stone falls behind you. That way is closed for good!');
  }
}

/** A hero who isn't carrying anything picks up a heavy item lying next to them. */
function pickUp(s: GameState, h: Hero): void {
  if (h.carrying || !s.waiting?.length) return;
  const w = s.waiting.find((x) => Math.abs(x.x - h.x) <= 1 && Math.abs(x.y - h.y) <= 1);
  if (!w) return;
  s.waiting = s.waiting.filter((x) => x !== w);
  s.chests = s.chests.filter((c) => !(c.x === w.x && c.y === w.y));
  h.carrying = true;
  h.carried = w.item;
  foundItem(s, w.item);
  say(s, `${heroName(h)} picks up ${w.item}, moving with only 1 die.`);
}

/** Gives an artifact to the hero who can use it: the wizard's things to the wizard, blades and armour to the others. */
function giveArtifact(s: GameState, h: Hero, a: ArtifactId): void {
  const wizardOnly = a === 'starcloak';
  const casterThing = a === 'twinwand' || a === 'echoring' || a === 'sparkstaff';
  const caster = (x: Hero) => x.spells.length > 0 || Boolean(x.stripped?.spells.length);
  let taker = h;
  if (wizardOnly) taker = s.heroes.find((x) => !x.down && isWizard(x)) ?? s.heroes.find((x) => !x.down && artifactOk(x.id, a)) ?? h;
  else if (casterThing && !caster(h)) taker = s.heroes.find((x) => !x.down && isWizard(x)) ?? s.heroes.find((x) => !x.down && caster(x)) ?? h;
  else if (!artifactOk(h.id, a)) taker = s.heroes.find((x) => !x.down && artifactOk(x.id, a)) ?? h;
  if (!taker.artifacts.includes(a) || SINGLE_USE.includes(a)) taker.artifacts.push(a);
  say(s, taker === h ? `${heroName(h)} takes the ${ARTIFACTS[a].name}.` : `The ${ARTIFACTS[a].name} goes to ${heroName(taker)}.`);
}

/** Loose rocks: every hero who walks onto the square risks a knock on the head. */
function fallingStones(s: GameState, h: Hero, trap: GameState['traps'][number]): void {
  trap.found = true;
  const roll = d6(s);
  const hurt = h.armour.includes('helmet') ? roll === 6 : roll >= 4;
  say(s, hurt ? `Rocks fall on ${heroName(h)}!` : `Rocks fall around ${heroName(h)}, who dodges them.`);
  if (hurt) hurtHero(s, h, 1);
}

/** With quest.noGear, a hero standing in the room with the gear takes theirs back. */
function collectGear(s: GameState, h: Hero): void {
  if (!h.stripped || !s.gearRoom || roomOf(s, h.x, h.y) !== s.gearRoom) return;
  Object.assign(h, { armour: h.stripped.armour, artifacts: h.stripped.artifacts, potions: h.stripped.potions, spells: [...new Set([...h.spells, ...h.stripped.spells])] });
  h.stripped = undefined;
  say(s, `${heroName(h)} gets their gear back.`);
}

function wakeStatues(s: GameState, near: Pos): void {
  for (const m of s.monsters) {
    if (!m.dormant || roomOf(s, m.x, m.y) !== roomOf(s, near.x, near.y) || roomOf(s, m.x, m.y) < 0) continue;
    m.dormant = false;
    s.revealed[idx(s, m.x, m.y)] = 1;
    say(s, `The ${m.name} was no statue: it comes to life!`);
    const h = s.heroes.find((x) => !x.down && adjacent(x, m));
    if (h) monsterAttacks(s, m, h);
  }
}

function springTrap(s: GameState, h: Hero, trap: GameState['traps'][number], prev: Pos): void {
  if (h.shape === 'demon' && trap.type === 'pit') {
    trap.found = true;
    say(s, `${heroName(h)} hovers over a hidden pit in demon shape.`);
    return;
  }
  if (trap.type === 'pit') {
    trap.found = true;
    say(s, `${heroName(h)} falls into a hidden pit!`);
    hurtHero(s, h, 1);
  } else if (trap.type === 'needle' || trap.type === 'gas' || trap.type === 'blast') {
    s.traps = s.traps.filter((t) => t !== trap);
    const dmg = trap.damage ?? 1;
    say(s, dmg === 0 ? `Something clicks inside the chest...` : trap.type === 'needle' ? `A poisoned needle pricks ${heroName(h)}!`
      : trap.type === 'gas' ? `Green gas puffs out of the chest at ${heroName(h)}!` : `The lock explodes in ${heroName(h)}'s face!`);
    const hit = trap.hitsRoom ? s.heroes.filter((x) => !x.down && roomOf(s, x.x, x.y) > 0 && roomOf(s, x.x, x.y) === roomOf(s, trap.x, trap.y)) : [h];
    if (trap.hitsRoom && hit.length > 1) say(s, 'The gas fills the whole room!');
    for (const x of hit.includes(h) ? hit : [h, ...hit]) {
      if (trap.type !== 'blast' && dmg && x.artifacts.includes('curingquill')) {
        x.artifacts.splice(x.artifacts.indexOf('curingquill'), 1);
        say(s, `${heroName(x)}'s ${ARTIFACTS.curingquill.name} draws the poison out: no harm done.`);
        continue;
      }
      if (trap.type !== 'blast' && dmg) x.poisoned = (x.poisoned ?? 0) + dmg;
      hurtHero(s, x, dmg);
    }
    if (trap.wakes) wakeStatues(s, trap);
    return;
  } else if (trap.type === 'spear') {
    s.traps = s.traps.filter((t) => t !== trap);
    say(s, `A spear shoots out of the wall at ${heroName(h)}!`);
    if (faceOf(d6(s)) === 'hit') hurtHero(s, h, 1);
    else say(s, `${heroName(h)} dodges it.`);
  } else {
    s.traps = s.traps.filter((t) => t !== trap);
    const hits = Array.from({ length: 3 }, () => faceOf(d6(s))).filter((f) => f === 'hit').length;
    say(s, `Stones fall from the ceiling onto ${heroName(h)}!`);
    h.x = prev.x;
    h.y = prev.y;
    setCell(s, trap.x, trap.y, 'x');
    if (hits) hurtHero(s, h, hits);
    else say(s, `${heroName(h)} jumps clear. The way is blocked by rubble.`);
  }
}

// ---------- winning ----------

export function goalsLeft(s: GameState): string[] {
  const win = s.quest.win ?? { reach: true };
  const left: string[] = [];
  for (const tag of win.defeat ?? []) {
    if (s.monsters.some((m) => m.tag === tag)) left.push(`defeat ${s.monsters.find((m) => m.tag === tag)!.name}`);
  }
  for (const item of findList(s)) if (!(s.foundItems ?? []).includes(item) && !(s.found && typeof win.find === 'string')) left.push(`find ${item}`);
  const foes = s.monsters.filter((m) => !m.harmless).length;
  if (win.defeatAll && foes) left.push(`defeat every monster (${foes} left)`);
  const saved = (s.allies ?? []).find((a) => !a.hire);
  if (win.escort && saved) {
    const a = saved;
    if (!nearStairs(s, a)) left.push(`bring ${a.name} to the stairs`);
  } else if (win.escort && !(s.foundItems ?? []).length && !s.found) left.push('find the prisoner');
  const held = s.heroes.filter((h) => h.held);
  if (held.length) left.push(`free ${held.map(heroName).join(' and ')}`);
  if (win.capture) left.push('face what waits ahead');
  return left;
}

const findList = (s: GameState): string[] => {
  const f = s.quest.win?.find;
  return f === undefined ? [] : Array.isArray(f) ? f : [f];
};

/** The square the heroes leave by: the exit door, the stairs, or none (the quest ends where the goals are met). */
export function exitCell(s: GameState): string | null {
  const win = s.quest.win ?? { reach: true };
  return win.exit ? 'E' : win.reach !== false ? '>' : null;
}

/** With the goals met, a hero who ends their turn on the way out leaves the dungeon. */
function escape(s: GameState, h: Hero): void {
  if (s.quest.win?.leaveAtStart && !h.down && s.quest.map[h.y]?.[h.x] === 'S' && s.round > 1) {
    h.escaped = true;
    h.down = true;
    say(s, `${heroName(h)} slips away the way they came in.`);
    return;
  }
  const way = exitCell(s);
  if (!way || h.down || cellAt(s, h.x, h.y) !== way || goalsLeft(s).length) return;
  h.escaped = true;
  h.down = true;
  say(s, `${heroName(h)} ${way === 'E' ? 'slips out through the exit door' : 'climbs the stairs out of the dungeon'}.`);
}

function nearStairs(s: GameState, p: Pos): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (cellAt(s, p.x + dx, p.y + dy) === '>') return true;
  return false;
}

function foundItem(s: GameState, item: string): void {
  s.foundItems = [...(s.foundItems ?? []), item];
  if (findList(s).every((i) => s.foundItems!.includes(i))) s.found = true;
}

function checkWin(s: GameState): void {
  if (s.result !== 'playing') return;
  const cap = s.quest.win?.capture;
  if (cap && (s.defeated.includes(cap) || s.heroes.every((h) => h.down))) {
    for (const h of s.heroes) h.escaped = false;
    s.result = 'won';
    say(s, s.defeated.includes(cap) ? 'As it falls it bursts into a cloud of sleeping gas. Everything goes dark... The heroes have been captured! The story goes on.'
      : 'Everything goes dark... The heroes have been captured! The story goes on.');
    return;
  }
  if (s.quest.win?.leaveAtStart && s.heroes.every((h) => h.down) && s.heroes.some((h) => h.escaped)) {
    s.result = 'won';
    say(s, 'The heroes leave the way they came in. The quest is over.');
    return;
  }
  const living = s.heroes.filter((x) => !x.down);
  const needed = (s.waiting ?? []).filter((w) => findList(s).includes(w.item));
  if (living.length && needed.length && living.every((x) => x.carrying)) {
    s.result = 'lost';
    say(s, 'There are not enough free hands left to carry everything out. The quest has failed.');
    return;
  }
  const win = s.quest.win ?? { reach: true };
  if (goalsLeft(s).length) return;
  const way = exitCell(s);
  if (way) { // everyone still inside has to get out: those on the way out now, the rest escaped already
    const inside = s.heroes.filter((h) => !h.down);
    const out = s.heroes.some((h) => h.escaped);
    if (!inside.every((h) => cellAt(s, h.x, h.y) === way) || (!inside.length && !out)) return;
  }
  s.result = 'won';
  say(s, win.exit ? 'The party is out through the exit door. Quest complete!'
    : win.reach !== false ? 'The party reaches the stairs. Quest complete!' : 'Quest complete!');
}

// ---------- combat ----------

function rollFaces(s: GameState, n: number): Face[] {
  return Array.from({ length: Math.max(0, n) }, () => faceOf(d6(s)));
}

function combat(s: GameState, attacker: string, attackDiceN: number, defender: string, defendDiceN: number, defenderIsHero: boolean): CombatRoll {
  const attackFaces = rollFaces(s, attackDiceN);
  const defendFaces = rollFaces(s, defendDiceN);
  const hits = attackFaces.filter((f) => f === 'hit').length;
  const shield: Face = defenderIsHero ? 'heroShield' : 'monsterShield';
  const blocks = defendFaces.filter((f) => f === shield).length;
  const damage = Math.max(0, hits - blocks);
  const roll = { attacker, defender, attackFaces, defendFaces, defenderIsHero, hits, blocks, damage };
  s.lastRoll = roll;
  return roll;
}

/** Monsters the active hero may attack now: next to them (diagonal with some weapons), or in sight with a crossbow. */
export function attackTargets(s: GameState): Monster[] {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.acted || h.asleep || cantFight(s, h)) return [];
  return s.monsters.filter((m) => isActiveMonster(s, m) && (adjacent(h, m) || (reachesDiagonally(h) && diagonal(h, m)) ||
    (rangedDice(h) > 0 && !adjacent(h, m) && !diagonal(h, m) && lineOfSight(s, h, m, true))));
}

/** Carrying an item that needs both hands (a note's noFight): no attacking, no defending. */
const cantFight = (s: GameState, h: Hero) => Boolean(h.carried && Object.values(s.quest.notes).some((n) => n.item === h.carried && n.noFight));

/** Why a monster can't be hurt right now, or '' if it can. */
/** Whether this hero could hurt the monster at all right now (bots use this to leave the rest alone). */
export const canHurt = (m: Monster, h: Hero) => unharmable(m, h) === '';

function unharmable(m: Monster, h: Hero | null, fire = false, item?: ArtifactId): string {
  if (m.breaksWeapons) return `Clang! Nothing can harm the ${m.name}.`;
  if (m.harmless) return `Clang! It's only a stone statue after all.`;
  if (m.dormant) return m.frozen ? `The ${m.name} is sealed in magic ice. Nothing can break it.` : `The ${m.name} is solid stone. Nothing happens.`;
  if (m.mist) return item || fire || !(h && h.artifacts.includes('sunblade') && artifactOk(h.id, 'sunblade')) ? `It passes straight through the ${m.name}. Only the Sunblade or a Gust can stop it.` : '';
  const only = m.onlyHurtBy === undefined ? [] : Array.isArray(m.onlyHurtBy) ? m.onlyHurtBy : [m.onlyHurtBy];
  if (only.length) {
    const ok = (item && only.includes(item)) || (fire && m.fireHurts)
      || (!item && !fire && h && only.some((a) => !SINGLE_USE.includes(a) && h.artifacts.includes(a) && artifactOk(h.id, a)));
    if (!ok) return `Only the ${only.map((a) => ARTIFACTS[a].name).join(' or the ')}${m.fireHurts ? ' or fire magic' : ''} can hurt the ${m.name}!`;
  }
  if (fire && m.immune === 'fire') return `Fire does nothing to the ${m.name}.`;
  return '';
}

function damageMonster(s: GameState, m: Monster, damage: number, who: string, h: Hero | null = activeHero(s), fire = false, item?: ArtifactId): void {
  if (m.waits && !(s.awake ?? []).includes(m.waits)) {
    s.awake = [...(s.awake ?? []), m.waits];
    say(s, `The ${m.name}s stir: they will all fight now!`);
  }
  const why = damage > 0 || m.harmless ? unharmable(m, h, fire, item) : '';
  if (why) {
    say(s, why);
    return;
  }
  m.body -= damage;
  if (m.body <= 0 && m.shapechanger) {
    const kinds = Object.keys(MONSTERS) as MonsterKind[];
    const next = kinds[Math.floor(random(s) * kinds.length)];
    if (next !== m.kind) {
      const n = makeMonster(m.id, { kind: next, x: m.x, y: m.y, shapechanger: true });
      Object.assign(m, n);
      say(s, `The creature falls... and twists into a ${m.name}!`);
      return;
    }
    say(s, `The creature tries to change again, but takes the same shape: it is gone for good!`);
  }
  if (m.body <= 0) {
    s.monsters = s.monsters.filter((x) => x !== m);
    if (m.opensDoor) unlock(s, m.opensDoor);
    if (m.tag) s.defeated.push(m.tag);
    say(s, `The ${m.name} is defeated${who ? ` by ${who}` : ''}!`);
    if (h?.id === 'warlock' && !h.shape && h.used?.includes('demon')) {
      h.used = h.used.filter((k) => k !== 'demon');
      say(s, `${heroName(h)} feels the demon shape stir again.`);
    }
    const bounty = s.quest.bounty?.[m.kind];
    if (bounty && h) {
      h.gold += bounty;
      say(s, `${heroName(h)} earns a bounty of ${bounty} gold.`);
    }
    if (m.dropsArtifact && h) giveArtifact(s, h, m.dropsArtifact);
    if (m.dropsScroll && h) {
      h.scrolls = [...(h.scrolls ?? []), m.dropsScroll];
      say(s, `${heroName(h)} also finds a spell scroll: ${spellDef(m.dropsScroll).name}.`);
    }
    if (m.carries) {
      say(s, `It drops ${m.carries}!`);
      foundItem(s, m.carries);
    }
    checkWin(s);
  } else if (damage) {
    say(s, `The ${m.name} has ${m.body} Body left.`);
  }
}

export function attack(s: GameState, monsterId: number): boolean {
  const h = activeHero(s);
  const m = s.monsters.find((x) => x.id === monsterId);
  if (!m || !attackTargets(s).includes(m)) return false;
  startAction(s);
  const ranged = !adjacent(h, m) && !diagonal(h, m);
  if (m.breaksWeapons) {
    s.turn.acted = true;
    if (h.artifacts.includes('sunblade') && artifactOk(h.id, 'sunblade')) say(s, `The Sunblade rings against the ${m.name}, but does it no harm.`);
    else if (h.stripped || h.weapon === 'dagger') say(s, `${heroName(h)} strikes the ${m.name} and hurts their hand. Nothing happens.`);
    else {
      say(s, `CRACK! ${heroName(h)}'s ${WEAPONS[h.weapon].name} shatters against the ${m.name}! They are left with an old dagger.`);
      h.weapon = 'dagger';
    }
    return true;
  }
  if (m.mist) {
    s.turn.acted = true;
    if (canHurt(m, h)) {
      s.monsters = s.monsters.filter((x) => x !== m);
      say(s, `The Sunblade blazes, and the ${m.name} melts away!`);
    } else say(s, unharmable(m, h));
    return true;
  }
  const second = h.id === 'rogue' && s.turn.secondBlade; // the spare dagger: 1 die
  const flank = h.id === 'rogue' && !ranged && !s.turn.flanked && s.heroes.some((x) => x !== h && !x.down && adjacent(x, m)) ? 1 : 0;
  if (flank) s.turn.flanked = true;
  const base = (second ? 1 : ranged ? rangedDice(h) : attackDice(h, m)) + flank;
  const dice = h.feared ? 1 : Math.max(1, base + h.bonusAttack - (inPit(s, h) ? 1 : 0));
  let r = combat(s, heroName(h), dice, m.name, m.asleep ? 0 : m.defend, false);
  if (h.battle) {
    h.battle = false;
    const again = combat(s, heroName(h), dice, m.name, m.asleep ? 0 : m.defend, false);
    say(s, `The Battle Brew lets ${heroName(h)} roll twice: ${r.damage} or ${again.damage}.`);
    if (again.damage >= r.damage) r = again;
    s.lastRoll = r;
  }
  h.bonusAttack = 0;
  const thrown = ranged && WEAPONS[h.weapon].thrown;
  say(s, `${heroName(h)} ${thrown ? `throws the ${WEAPONS[h.weapon].name} at` : ranged ? 'shoots at' : 'attacks'} the ${m.name}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.`);
  damageMonster(s, m, r.damage, '');
  if (thrown) {
    say(s, `The ${WEAPONS[h.weapon].name} is lost. ${heroName(h)} draws an old dagger.`);
    h.weapon = 'dagger';
  }
  if (h.extraAttack) h.extraAttack = false;
  else if (h.id === 'rogue' && !second && !s.turn.bladeDone && !ranged && (h.weapon === 'dagger' || h.weapon === 'shortsword') && !h.stripped) {
    s.turn.secondBlade = true;
    s.turn.bladeDone = true;
    say(s, `${heroName(h)} has a spare dagger ready: one more attack this turn.`);
  } else if (h.artifacts.includes('raiderbane') && artifactOk(h.id, 'raiderbane') && !s.turn.baneUsed && (m.kind === 'scamp' || m.kind === 'raider')) {
    s.turn.baneUsed = true;
    say(s, `The Raiderbane hums: ${heroName(h)} may strike again.`);
  } else s.turn.acted = true;
  return true;
}

function hurtHero(s: GameState, h: Hero, damage: number): void {
  if (damage <= 0) return;
  if (h.stoneTurns) {
    say(s, `${heroName(h)} is made of stone and takes no harm.`);
    return;
  }
  h.body = Math.max(0, h.body - damage);
  h.stoneHide = false;
  say(s, `${heroName(h)} loses ${damage} Body.`);
  if (h.shape) {
    say(s, `${heroName(h)} is back in their own shape.`);
    h.shape = undefined;
  }
  if (h.body === 0) heroDown(s, h);
}

function monsterAttacksAlly(s: GameState, m: Monster, a: Ally): void {
  const r = combat(s, m.name, m.feared ? 1 : m.attack, a.name, a.defend, true);
  const the = a.hire ? `the ${a.name}` : a.name;
  say(s, `The ${m.name} attacks ${the}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.`);
  if (!r.damage) return;
  a.body -= r.damage;
  if (a.body > 0) {
    say(s, `${a.hire ? 'The ' : ''}${a.name} has ${a.body} Body left.`);
    return;
  }
  s.allies = (s.allies ?? []).filter((x) => x !== a);
  if (a.hire) {
    say(s, `The ${a.name} has fallen.`);
    return;
  }
  say(s, `${a.name} has fallen. The quest has failed.`);
  s.result = 'lost';
}

function monsterAttacks(s: GameState, m: Monster, h: Hero): void {
  const r = combat(s, m.name, m.feared ? 1 : m.attack, heroName(h), cantFight(s, h) ? 0 : defendDice(h), true);
  h.bonusDefend = 0;
  say(s, `The ${m.name} attacks ${heroName(h)}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.`);
  const bard = r.blocks >= 2 && s.heroes.find((x) => x.id === 'bard' && x !== h && !x.down && spent(x, 'rousingtale') && lineOfSight(s, x, h));
  if (bard) {
    bard.used = bard.used!.filter((k) => k !== 'rousingtale');
    say(s, `${heroName(bard)} sees ${heroName(h)} hold firm, and thinks of a new tale to tell.`);
  }
  if (r.damage > 0 && h.body > 0 && blockBlow(s, m, h)) return;
  hurtHero(s, h, r.damage);
  if (r.damage > 0 && h.id === 'berserker' && !h.down && h.body <= 5 && !spent(h, 'strikeback') && adjacent(h, m) && s.monsters.includes(m)) {
    spend(h, 'strikeback');
    const back = combat(s, heroName(h), Math.max(1, attackDice(h, m)), m.name, m.asleep ? 0 : m.defend, false);
    say(s, `${heroName(h)} roars and strikes back at once: ${back.hits} hit${back.hits === 1 ? '' : 's'}, ${back.blocks} blocked.`);
    damageMonster(s, m, back.damage, heroName(h), h);
  }
}

/** The skills that stop a blow: the monk's Flowing Water, the warlock's Shadow Wings, a knight's Guard. */
function blockBlow(s: GameState, m: Monster, h: Hero): boolean {
  if (h.id === 'monk' && !spent(h, 'water')) {
    spend(h, 'water');
    say(s, `${heroName(h)} spins like a torrent: the ${m.name}'s blow does no harm.`);
    return true;
  }
  if (h.id === 'warlock' && !spent(h, 'shadowwings')) {
    spend(h, 'shadowwings');
    say(s, `${heroName(h)} melts into shadow: the ${m.name}'s blow passes through.`);
    shadowFlight(s, h);
    return true;
  }
  const knight = s.heroes.find((x) => x !== h && x.id === 'knight' && !x.down && !x.stoneTurns && adjacent(x, h) && !spent(x, 'guard') && x.armour.includes('shield'));
  if (knight) {
    spend(knight, 'guard');
    say(s, `${heroName(knight)} steps in and takes the ${m.name}'s blow on their shield!`);
    return true;
  }
  return false;
}

function heroDown(s: GameState, h: Hero): void {
  if (h.id === 'knight' && !spent(h, 'laststand') && h.armour.includes('shield')) {
    spend(h, 'laststand');
    h.body = 1;
    say(s, `${heroName(h)} staggers but stands firm behind the shield, with 1 Body. Not yet!`);
    return;
  }
  if (h.artifacts.includes('mendingbracer') && !h.bracerUsed && h.mind > 0) {
    h.bracerUsed = true;
    h.body = Math.min(h.maxBody, 2);
    say(s, `${heroName(h)} falls, but the ${ARTIFACTS.mendingbracer.name} glows: back up with ${h.body} Body.`);
    return;
  }
  const potion = h.potions.findIndex((p) => p === 'healing' || p === 'heal4' || p === 'heal2');
  if (potion >= 0) {
    const kind = h.potions.splice(potion, 1)[0];
    h.body = Math.min(h.maxBody, kind === 'heal4' ? 4 : kind === 'heal2' ? 2 : d6(s));
    say(s, `${heroName(h)} falls, but drinks a ${POTIONS[kind].name} just in time: ${h.body} Body.`);
    return;
  }
  const flask = [h, ...s.heroes.filter((x) => x !== h && !x.down)].find((x) => x.artifacts.includes('lifeflask'));
  if (flask) { // the holder drinks it, or gives it to a friend who has just fallen
    flask.artifacts = flask.artifacts.filter((a) => a !== 'lifeflask');
    h.body = h.maxBody;
    say(s, flask === h ? `${heroName(h)} falls, but the ${ARTIFACTS.lifeflask.name} brings them back at full strength!`
      : `${heroName(h)} falls, but ${heroName(flask)} pours the ${ARTIFACTS.lifeflask.name} between their lips: back at full strength!`);
    return;
  }
  h.down = true;
  say(s, `${heroName(h)} has fallen and is out of the quest.`);
  if (h.carried) { // the heavy item drops where they fell
    s.waiting = [...(s.waiting ?? []), { x: h.x, y: h.y, item: h.carried }];
    s.foundItems = (s.foundItems ?? []).filter((i) => i !== h.carried);
    s.found = false;
    say(s, `${h.carried} falls to the floor.`);
    h.carried = undefined;
    h.carrying = false;
  }
  checkWin(s);
  if (s.result === 'playing' && s.heroes.every((x) => x.down)) {
    s.result = 'lost';
    say(s, 'All the heroes have fallen. The quest has failed.');
  }
}

// ---------- searching (one action each; not with a monster in sight) ----------

export function canSearch(s: GameState): boolean {
  const h = activeHero(s);
  return s.result === 'playing' && !s.turn.acted && !h.asleep && monstersInSight(s, h).length === 0;
}

export function canSearchTreasure(s: GameState): boolean {
  const h = activeHero(s);
  const room = roomOf(s, h.x, h.y);
  return canSearch(s) && room > 0 && !h.searchedRooms.includes(room);
}

function giveNote(s: GameState, h: Hero, letter: string, at?: Pos): void {
  const note = s.quest.notes[letter];
  s.usedNotes.push(letter);
  say(s, note.text);
  if (note.gold && note.shared) {
    const living = s.heroes.filter((x) => !x.down);
    const each = Math.floor(note.gold / living.length);
    living.forEach((x) => (x.gold += each));
    say(s, `The ${note.gold} gold is shared out: ${each} each.`);
  } else if (note.gold) h.gold += note.gold;
  if (note.potion) h.potions.push(note.potion);
  if (note.heals) h.potions.push(note.heals >= 4 ? 'heal4' : 'heal2');
  if (note.artifact && !(note.unlessOwned && s.heroes.some((x) => x.artifacts.includes(note.artifact!) || x.stripped?.artifacts.includes(note.artifact!))))
    giveArtifact(s, h, note.artifact);
  (note.artifacts ?? []).forEach((a, i) => {
    const living = s.heroes.filter((x) => !x.down);
    const start = Math.max(0, living.indexOf(h));
    giveArtifact(s, living[(start + i) % living.length] ?? h, a); // shared out, one each
  });
  for (const id of note.scrollList ?? []) {
    h.scrolls = [...(h.scrolls ?? []), id];
    say(s, `${heroName(h)} finds a spell scroll: ${spellDef(id).name}. Any hero can read it, once.`);
  }
  for (const w of note.weapons ?? []) {
    const taker = [h, ...s.heroes].find((x) => !x.down && canWield(x.id, w) && !isWizard(x) && WEAPONS[w].dice > WEAPONS[x.weapon].dice && !(WEAPONS[w].twoHanded && x.armour.includes('shield')));
    if (taker) {
      taker.weapon = w;
      say(s, `${heroName(taker)} takes a ${WEAPONS[w].name}.`);
    } else say(s, `Nobody needs the ${WEAPONS[w].name}.`);
  }
  if (note.destroys) {
    s.cursed = [...(s.cursed ?? []), { room: roomOf(s, at?.x ?? h.x, at?.y ?? h.y), artifacts: note.destroys }];
    applyCurses(s);
  }
  if (note.frees) freeCaptives(s);
  for (let i = 0; i < (note.scrolls ?? 0); i++) {
    const sp = SPELLS[Math.floor(random(s) * SPELLS.length)];
    h.scrolls = [...(h.scrolls ?? []), sp.id];
    say(s, `${heroName(h)} finds a spell scroll: ${sp.name}. Any hero can read it, once.`);
  }
  if (note.weapon) {
    const w = note.weapon;
    const wizardWeapon = w === 'staff' || w === 'dagger';
    const taker = wizardWeapon ? s.heroes.find((x) => !x.down && isWizard(x) && x.weapon === 'dagger') ?? h
      : canWield(h.id, w) && !isWizard(h) ? h : s.heroes.find((x) => !x.down && canWield(x.id, w) && !isWizard(x)) ?? h;
    if (WEAPONS[w].dice > WEAPONS[taker.weapon].dice || (wizardWeapon && isWizard(taker))) {
      taker.weapon = w;
      say(s, `${heroName(taker)} takes the ${WEAPONS[w].name}.`);
    } else say(s, `Nobody needs the ${WEAPONS[w].name}.`);
  }
  if (note.armour) {
    const a = note.armour;
    const taker = [h, ...s.heroes].find((x) => !x.down && !isWizard(x) && canWear(x.id, a) && !x.armour.includes(a));
    if (taker) {
      taker.armour.push(a);
      say(s, `${heroName(taker)} takes the ${ARMOUR[a].name}.`);
    } else say(s, `Nobody needs the ${ARMOUR[a].name}.`);
  }
  if (note.opens) {
    setCell(s, note.opens.x, note.opens.y, '+');
    s.revealed[idx(s, note.opens.x, note.opens.y)] = 1;
    say(s, 'Something clicks, and a hidden door swings into view!');
  }
  if (note.item && note.heavy) {
    if (h.carrying || !at) {
      s.waiting = [...(s.waiting ?? []), { x: at?.x ?? h.x, y: at?.y ?? h.y, item: note.item }];
      say(s, `${heroName(h)} can only carry one. Another hero must come and pick up ${note.item}.`);
    } else { // the searcher takes this one at once
      s.chests = s.chests.filter((c) => !(c.x === at.x && c.y === at.y));
      h.carrying = true;
      h.carried = note.item;
      foundItem(s, note.item);
      say(s, `${heroName(h)} takes ${note.item}, moving with only 1 die.`);
    }
  } else if (note.item) foundItem(s, note.item);
  if (note.alarm) soundAlarm(s);
  if (note.gear) {
    s.gearRoom = roomOf(s, h.x, h.y);
    for (const x of s.heroes) if (!x.down) collectGear(s, x);
  }
  if (note.rescue) {
    const spot = DIRS.map((d) => ({ x: h.x + d.x, y: h.y + d.y })).find((p) => standable(s, p.x, p.y) && !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y) && !allyAt(s, p.x, p.y))
      ?? { x: h.x, y: h.y };
    s.allies = [...(s.allies ?? []), { ...note.rescue, ...spot, follows: s.heroes.indexOf(h) }];
    s.found = true;
    say(s, `${note.rescue.name} will follow ${heroName(h)}.`);
  }
  checkWin(s);
}

/** The captured heroes come back on the board, on their squares (or the nearest free ones), unarmed. */
function freeCaptives(s: GameState): void {
  for (const h of s.heroes.filter((x) => x.held)) {
    const c = captiveAt(s.quest, s.heroes.indexOf(h))!;
    const spots: Pos[] = [{ x: c.x, y: c.y }];
    for (let i = 0; i < spots.length && spots.length < 60; i++) for (const d of DIRS) {
      const p = { x: spots[i].x + d.x, y: spots[i].y + d.y };
      if (standable(s, p.x, p.y) && !spots.some((q) => q.x === p.x && q.y === p.y)) spots.push(p);
    }
    const spot = spots.find((p) => standable(s, p.x, p.y) && !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y) && !allyAt(s, p.x, p.y)) ?? spots[0];
    Object.assign(h, { x: spot.x, y: spot.y, held: false, down: false });
    s.revealed[idx(s, spot.x, spot.y)] = 1;
    say(s, `${heroName(h)} is free! Their weapons and things must be somewhere close.`);
  }
  updateSight(s);
}

/** An alarm: every door flies open and every monster comes. */
function soundAlarm(s: GameState): void {
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (cellAt(s, x, y) === '+') setCell(s, x, y, '/');
  for (const m of s.monsters) s.revealed[idx(s, m.x, m.y)] = 1;
  updateSight(s);
  say(s, 'An alarm rings out! Every door bursts open.');
}

/** A rescued prisoner walks up to 1 die of squares toward the hero they follow. */
function allyFollows(s: GameState, a: Ally): void {
  const h = s.heroes[a.follows];
  const leader = h && !h.down ? h : s.heroes.find((x) => !x.down);
  if (!leader || adjacent(a, leader)) return;
  const paths = monsterPaths(s, a, false, true);
  let best: Pos[] | null = null;
  for (const d of DIRS) {
    const p = paths.get(idx(s, leader.x + d.x, leader.y + d.y));
    if (p && (best === null || p.length < best.length)) best = p;
  }
  if (!best) return;
  let stop = Math.min(d6(s), best.length);
  while (stop > 0 && (monsterAt(s, best[stop - 1].x, best[stop - 1].y) || (s.allies ?? []).some((o) => !o.hire && o.x === best![stop - 1].x && o.y === best![stop - 1].y))) stop--; // helpers step aside
  if (stop > 0) {
    a.x = best[stop - 1].x;
    a.y = best[stop - 1].y;
    makeRoom(s);
  }
}

// ---------- hired helpers ----------

const helpersOf = (s: GameState) => (s.allies ?? []).filter((a) => a.hire);
/** Helpers stay in town when the heroes are captured before the quest begins. */
export const helpersMayCome = (q: Quest) => !q.noGear && !q.captives && !q.loseGold;

/** A square a helper may stop on: out of doorways and off the stairs, exits and known traps, so nobody is ever stuck behind one. */
const helperSpot = (s: GameState, p: Pos, a?: Ally) =>
  standable(s, p.x, p.y) && '.,S'.includes(cellAt(s, p.x, p.y)) && !(s.quest.win?.leaveAtStart && s.quest.map[p.y][p.x] === 'S' && s.round > 1)
  && !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y) && (!allyAt(s, p.x, p.y) || allyAt(s, p.x, p.y) === a)
  && !s.traps.some((t) => t.x === p.x && t.y === p.y && (t.found || t.type === 'closing')) && !inCloud(s, p.x, p.y);

/** Where a helper can walk: past friends, not past monsters, and never through a closed door. */
function helperPaths(s: GameState, from: Pos): Map<number, Pos[]> {
  const seen = new Map<number, Pos[]>([[idx(s, from.x, from.y), []]]);
  const queue: Pos[] = [from];
  while (queue.length) {
    const p = queue.shift()!;
    for (const d of DIRS) {
      const x = p.x + d.x, y = p.y + d.y, k = idx(s, x, y);
      if (!inside(s, x, y) || seen.has(k) || !isRevealed(s, x, y) || !standable(s, x, y) || cellAt(s, x, y) === '+' || monsterAt(s, x, y)
        || inCloud(s, x, y) || s.traps.some((t) => t.found && t.x === x && t.y === y)) continue;
      seen.set(k, [...seen.get(idx(s, p.x, p.y))!, { x, y }]);
      queue.push({ x, y });
    }
  }
  return seen;
}

/** The free square nearest to p. */
function spotNear(s: GameState, p: Pos, a?: Ally): Pos | undefined {
  if (helperSpot(s, p, a)) return p;
  return [...helperPaths(s, p).values()].map((path) => path[path.length - 1]).find((q) => q && helperSpot(s, q, a));
}

function placeHelpers(s: GameState, list: { id: HelperId; follows: number }[]): void {
  for (const { id, follows } of list) {
    const spot = spotNear(s, s.heroes[follows]);
    if (!spot) continue;
    const def = helperDef(id);
    s.allies = [...(s.allies ?? []), { ...spot, name: def.name, sprite: id, body: def.body, defend: def.defend, follows, hire: id }];
  }
}

/** A helper steps aside when a hero (or a monster) ends on their square. */
function makeRoom(s: GameState): void {
  for (const a of helpersOf(s)) if (heroAt(s, a.x, a.y) || monsterAt(s, a.x, a.y) || s.allies!.some((o) => !o.hire && o.x === a.x && o.y === a.y)) Object.assign(a, spotNear(s, { x: a.x, y: a.y }, a) ?? {});
}

/** Monsters a helper would fight: awake, dangerous, and not proof against ordinary weapons. */
const helperFoes = (s: GameState) => {
  const spared = s.quest.spare && (s.foundItems ?? []).includes(s.quest.spare.after) ? s.quest.spare.kinds : [];
  return s.monsters.filter((m) => isActiveMonster(s, m) && !m.harmless && !m.dormant && !m.mist && !spared.includes(m.kind)
    && !(m.waits && !(s.awake ?? []).includes(m.waits)) && unharmable(m, null) === '');
};

/** The dice a helper standing at p rolls against a monster, or 0 if they can't reach it. */
function helperReach(s: GameState, a: Ally, p: Pos, m: Monster): number {
  const def = helperDef(a.hire!);
  if (adjacent(p, m)) return a.hire === 'crossbowman' ? 2 : def.attack;
  if (diagonal(p, m)) return a.hire === 'halberdier' || a.hire === 'wolf' ? def.attack : 0;
  return a.hire === 'crossbowman' && lineOfSight(s, p, m, true) ? def.attack : 0;
}

/** After their hero's turn a helper fights what they can reach; with nobody to fight they stay close to the hero. */
function helperTurn(s: GameState, a: Ally): void {
  const own = s.heroes[a.follows];
  const leader = own && !own.down ? own : s.heroes.find((h) => !h.down);
  if (!leader) return;
  const move = helperDef(a.hire!).move;
  const strike = (): boolean => {
    const m = helperFoes(s).map((x) => ({ x, dice: helperReach(s, a, a, x) })).filter((t) => t.dice > 0).sort((p, q) => q.dice - p.dice || p.x.body - q.x.body)[0];
    if (!m) return false;
    const far = !adjacent(a, m.x) && !diagonal(a, m.x);
    const r = combat(s, a.name, m.dice, m.x.name, m.x.asleep ? 0 : m.x.defend, false);
    say(s, `The ${a.name} ${far ? 'shoots at' : 'attacks'} the ${m.x.name}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.`);
    damageMonster(s, m.x, r.damage, '', leader); // rewards go to the hero, never to the helper
    return true;
  };
  const go = (path: Pos[]): void => {
    let stop = Math.min(move, path.length);
    while (stop > 0 && !helperSpot(s, path[stop - 1], a)) stop--;
    if (stop > 0) Object.assign(a, { x: path[stop - 1].x, y: path[stop - 1].y });
  };
  if (strike()) return;
  const paths = helperPaths(s, a);
  const foes = helperFoes(s).filter((m) => lineOfSight(s, a, m) || lineOfSight(s, leader, m));
  const steps = [...paths.values()].filter((p) => p.length && helperSpot(s, p[p.length - 1], a)); // nearest first
  const fight = steps.find((p) => foes.some((m) => helperReach(s, a, p[p.length - 1], m) > 0));
  if (fight) {
    go(fight);
    strike();
    return;
  }
  if (Math.abs(a.x - leader.x) + Math.abs(a.y - leader.y) > 2 || !lineOfSight(s, a, leader)) {
    const gap = (p: Pos) => Math.abs(p.x - leader.x) + Math.abs(p.y - leader.y);
    if (!paths.has(idx(s, leader.x, leader.y))) { // the hero went where nobody can walk: through a magic door, a trap door or a cloud
      const spot = s.quest.magicDoors || s.quest.trapDoors || s.quest.spin || s.quest.cloud ? spotNear(s, leader, a) : undefined;
      if (spot) Object.assign(a, spot);
    } else {
      const near = steps.filter((p) => gap(p[p.length - 1]) <= 2 && lineOfSight(s, p[p.length - 1], leader))[0];
      if (near) go(near);
      else go(paths.get(idx(s, leader.x, leader.y))!);
    }
    if (strike()) return;
  }
  if (a.hire === 'scout' && !foes.length) scoutTraps(s, a);
}

/** The scout looks over each new room or corridor once, and disarms what is within reach (like a dwarf). */
function scoutTraps(s: GameState, a: Ally): void {
  const near = s.traps.find((t) => t.found && ['spear', 'block', 'needle', 'gas', 'blast'].includes(t.type) && (adjacent(a, t) || diagonal(a, t)));
  if (near) {
    if (faceOf(d6(s)) !== 'monsterShield') {
      s.traps = s.traps.filter((t) => t !== near);
      say(s, 'The Scout disarms a trap.');
    } else say(s, 'The Scout works on a trap, but it will not come loose yet.');
    return;
  }
  const room = roomOf(s, a.x, a.y);
  const key = room > 0 ? room : -1 - idx(s, a.x, a.y); // in a corridor: from every new place
  if (a.searched?.includes(key)) return;
  a.searched = [...(a.searched ?? []), key];
  const area = room > 0 ? null : [{ x: a.x, y: a.y }, ...corridorInSight(s, a)];
  let found = s.traps.filter((t) => !t.found && t.type !== 'closing' && (area ? area.some((p) => p.x === t.x && p.y === t.y) : roomOf(s, t.x, t.y) === room));
  const sly = found.filter((t) => t.oneAtATime);
  if (sly.length > 1) found = found.filter((t) => !t.oneAtATime || t === sly[0]);
  found.forEach((t) => (t.found = true));
  if (found.length) say(s, `The Scout finds ${found.length} trap${found.length > 1 ? 's' : ''}!`);
}

export const allyAt = (s: GameState, x: number, y: number) => s.allies?.find((a) => a.x === x && a.y === y);

export function searchTreasure(s: GameState): boolean {
  if (!canSearchTreasure(s)) return false;
  const h = activeHero(s);
  const room = roomOf(s, h.x, h.y);
  startAction(s);
  h.searchedRooms.push(room);
  s.turn.acted = true;
  say(s, `${heroName(h)} searches the room for treasure.`);
  for (const t of s.traps.filter((x) => (x.type === 'needle' || x.type === 'gas' || x.type === 'blast') && roomOf(s, x.x, x.y) === room)) {
    springTrap(s, h, t, h);
    if (h.down) return true;
  }
  const holders = [...s.chests, ...s.furniture].filter((c) => c.note && roomOf(s, c.x, c.y) === room && !s.usedNotes.includes(c.note));
  if (holders.length) {
    for (const c of holders) giveNote(s, h, c.note!, { x: c.x, y: c.y });
    return true;
  }
  let card = s.deck.shift()!;
  if (card.type === 'hazard' && h.id === 'explorer' && !s.turn.dangerSensed) {
    s.turn.dangerSensed = true;
    s.deck.push(card);
    say(s, `${heroName(h)} senses danger and backs away from ${card.hazard === 'arrow' ? 'a hidden arrow trap' : 'a weak floor'}, then looks again.`);
    card = s.deck.shift()!;
  }
  let back = true;
  switch (card.type) {
    case 'gold': {
      const extra = h.id === 'explorer' ? 25 : 0;
      h.gold += card.amount + extra;
      back = false;
      say(s, `${heroName(h)} finds ${card.gem ? `a gem worth ${card.amount}` : `${card.amount}`} gold${extra ? `, and a treasure hunter's eye finds ${extra} more` : ''}.`);
      break;
    }
    case 'potion':
      h.potions.push(card.potion);
      back = false;
      say(s, `${heroName(h)} finds a ${POTIONS[card.potion].name}. ${POTIONS[card.potion].text}`);
      break;
    case 'hazard':
      say(s, card.hazard === 'arrow' ? `An arrow shoots from the wall at ${heroName(h)}!` : `The floor gives way under ${heroName(h)}!`);
      hurtHero(s, h, 1);
      break;
    case 'wanderer':
      wanderer(s, h);
      break;
    case 'nothing':
      say(s, 'There is nothing here.');
      break;
  }
  if (back) s.deck.push(card);
  return true;
}

/** Squares a search covers: the whole room, or the corridor the hero can see. */
function searchArea(s: GameState, h: Hero): Pos[] {
  const room = roomOf(s, h.x, h.y);
  if (room > 0) {
    const area: Pos[] = [];
    for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (s.rooms[idx(s, x, y)] === room) area.push({ x, y });
    return area;
  }
  return [{ x: h.x, y: h.y }, ...corridorInSight(s, h)];
}

export function searchTraps(s: GameState): boolean {
  if (!canSearch(s)) return false;
  const h = activeHero(s);
  startAction(s);
  s.turn.acted = true;
  findTraps(s, h);
  return true;
}

function findTraps(s: GameState, h: Hero): void {
  const area = searchArea(s, h);
  let found = s.traps.filter((t) => !t.found && area.some((p) => p.x === t.x && p.y === t.y));
  const sly = found.filter((t) => t.oneAtATime).sort((a, b) => Math.abs(a.x - h.x) + Math.abs(a.y - h.y) - Math.abs(b.x - h.x) - Math.abs(b.y - h.y));
  if (sly.length > 1) found = found.filter((t) => !t.oneAtATime || t === sly[0]); // these hide well: only the nearest shows
  found.forEach((t) => (t.found = true));
  say(s, found.length ? `${heroName(h)} finds ${found.length} trap${found.length > 1 ? 's' : ''}!` : `${heroName(h)} searches for traps and finds none.`);
}

export function searchSecretDoors(s: GameState): boolean {
  if (!canSearch(s)) return false;
  const h = activeHero(s);
  startAction(s);
  s.turn.acted = true;
  findSecretDoors(s, h);
  return true;
}

function findSecretDoors(s: GameState, h: Hero): void {
  const area = searchArea(s, h);
  s.wallSearched = [...new Set([...(s.wallSearched ?? []), roomOf(s, h.x, h.y)])];
  let found = 0;
  for (const p of area) {
    for (const d of DIRS) {
      const hiddenByNote = Object.values(s.quest.notes).some((n) => n.opens && n.opens.x === p.x + d.x && n.opens.y === p.y + d.y)
        || (s.quest.sneakDoors ?? []).some((q) => q.x === p.x + d.x && q.y === p.y + d.y);
      if (cellAt(s, p.x + d.x, p.y + d.y) === '=' && !hiddenByNote) {
        setCell(s, p.x + d.x, p.y + d.y, '+');
        s.revealed[idx(s, p.x + d.x, p.y + d.y)] = 1;
        found++;
      }
    }
  }
  say(s, found ? `${heroName(h)} finds a secret door!` : `${heroName(h)} searches the walls and finds no secret door.`);
}

export function canDisarm(s: GameState, h: Hero = activeHero(s)): boolean {
  return h.id === 'tilda' || h.id === 'explorer' || h.armour.includes('toolkit');
}

export function disarmTargets(s: GameState): GameState['traps'] {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.acted || h.asleep || !canDisarm(s)) return [];
  return s.traps.filter((t) => t.found && ['spear', 'block', 'needle', 'gas', 'blast'].includes(t.type) && (adjacent(h, t) || diagonal(h, t) || (t.x === h.x && t.y === h.y)));
}

export function disarm(s: GameState, x: number, y: number): boolean {
  const h = activeHero(s);
  const trap = disarmTargets(s).find((t) => t.x === x && t.y === y);
  if (!trap) return false;
  startAction(s);
  s.turn.acted = true;
  const face = faceOf(d6(s));
  const fail = h.id === 'tilda' || h.id === 'explorer' ? face === 'monsterShield' : face === 'hit';
  if (!fail) {
    s.traps = s.traps.filter((t) => t !== trap);
    say(s, `${heroName(h)} disarms the trap.`);
  } else {
    say(s, `${heroName(h)} slips while disarming the trap!`);
    springTrap(s, h, trap, { x: h.x, y: h.y });
  }
  return true;
}

function wanderer(s: GameState, h: Hero): void {
  if (!s.quest.wanderer) {
    say(s, s.quest.wandererText ?? 'Something laughs in the dark, then all is still.');
    return;
  }
  const room = roomOf(s, h.x, h.y);
  const knight = s.heroes.find((x) => x !== h && x.id === 'knight' && !x.down && !x.stoneTurns && room > 0 && roomOf(s, x.x, x.y) === room && !spent(x, 'challenge'));
  if (knight) {
    spend(knight, 'challenge');
    say(s, `${heroName(knight)} steps forward: "Face me instead!"`);
    h = knight;
  }
  const spot = DIRS.map((d) => ({ x: h.x + d.x, y: h.y + d.y }))
    .find((p) => standable(s, p.x, p.y) && !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y) && !allyAt(s, p.x, p.y));
  if (!spot) {
    say(s, 'Something moves in the dark, but nothing comes.');
    return;
  }
  const m = makeMonster(s.nextMonsterId++, { kind: s.quest.wanderer!, x: spot.x, y: spot.y });
  s.monsters.push(m);
  say(s, `A wandering ${m.name} jumps out!`);
  monsterAttacks(s, m, h);
}

// ---------- throwing daggers and the Ember Ring (used up after one use) ----------

/** Monsters the active hero could throw a dagger at, or blast with the Ember Ring. */
export function itemTargets(s: GameState, a: ArtifactId): Monster[] {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.acted || h.asleep || !h.artifacts.includes(a) || !SINGLE_USE.includes(a)) return [];
  if (a === 'slipawaydust' || a === 'curingquill') return [];
  return s.monsters.filter((m) => isActiveMonster(s, m) && !m.harmless && !m.mist && !(a === 'firering' && m.immune === 'spells')
    && !(a === 'dawnwater' && (!isUndead(m) || m.tag || m.mist)) && lineOfSight(s, h, m, a !== 'firering'));
}

/** Slipaway Dust: thrown over yourself, you can walk past monsters this turn. */
export const canUseDust = (s: GameState) => {
  const h = activeHero(s);
  return s.result === 'playing' && h.artifacts.includes('slipawaydust') && !s.turn.moved && !h.passMonsters;
};
export function useDust(s: GameState): boolean {
  if (!canUseDust(s)) return false;
  const h = activeHero(s);
  h.artifacts.splice(h.artifacts.indexOf('slipawaydust'), 1);
  h.passMonsters = true;
  say(s, `${heroName(h)} throws the ${ARTIFACTS.slipawaydust.name} over themself and fades from sight: this turn they can walk past monsters.`);
  return true;
}

export function useItem(s: GameState, a: ArtifactId, monsterId: number): boolean {
  const h = activeHero(s);
  const m = itemTargets(s, a).find((x) => x.id === monsterId);
  if (!m) return false;
  startAction(s);
  s.turn.acted = true;
  h.artifacts.splice(h.artifacts.indexOf(a), 1);
  if (a === 'throwingdagger') {
    say(s, `${heroName(h)} throws a dagger at the ${m.name}. It strikes home!`);
    damageMonster(s, m, 1, heroName(h), h, false, 'throwingdagger');
  } else if (a === 'dawnwater') {
    say(s, `${heroName(h)} throws the ${ARTIFACTS.dawnwater.name} at the ${m.name}: it shines like sunrise!`);
    damageMonster(s, m, m.body, heroName(h), h, false, 'dawnwater');
  } else {
    say(s, `${heroName(h)} points the Ember Ring at the ${m.name}: a blast of fire!`);
    const saved = [d6(s), d6(s)].filter((r) => r >= 5).length;
    if (saved) say(s, `The ${m.name} saves ${saved}.`);
    damageMonster(s, m, 2 - saved, heroName(h), h, true);
    say(s, 'The ring crumbles to ash.');
  }
  return true;
}

// ---------- the Homing Ring ----------

export const canUseRing = (s: GameState) => {
  const h = activeHero(s);
  return s.result === 'playing' && !s.quest.noRing && h.artifacts.includes('homingring') && !h.ringUsed && !s.turn.acted;
};

/** Every standing hero (and any prisoner) is carried back to the start squares. */
export function useHomingRing(s: GameState): boolean {
  if (!canUseRing(s)) return false;
  const h = activeHero(s);
  startAction(s);
  h.ringUsed = true;
  s.turn.acted = true;
  const starts: Pos[] = [];
  s.quest.map.forEach((row, y) => [...row].forEach((c, x) => c === 'S' && starts.push({ x, y })));
  const free = starts.filter((p) => !monsterAt(s, p.x, p.y));
  s.heroes.filter((x) => !x.down).forEach((x, i) => {
    const p = free[i % Math.max(1, free.length)];
    if (p) Object.assign(x, { x: p.x, y: p.y });
  });
  finishMove(s);
  updateSight(s);
  say(s, `${heroName(h)} turns the Homing Ring: the heroes are carried back to the start!`);
  return true;
}

// ---------- potions (free) ----------

export function drinkPotion(s: GameState, potionIndex: number): boolean {
  const h = activeHero(s);
  const p = h.potions[potionIndex];
  if (!p || s.result !== 'playing') return false;
  h.potions.splice(potionIndex, 1);
  if (p === 'heal4' || p === 'heal2') {
    h.body = Math.min(h.maxBody, h.body + (p === 'heal4' ? 4 : 2));
    say(s, `${heroName(h)} drinks a ${POTIONS[p].name}: now ${h.body} Body.`);
  } else if (p === 'healing') {
    const roll = d6(s);
    h.body = Math.min(h.maxBody, h.body + roll);
    say(s, `${heroName(h)} drinks a ${POTIONS.healing.name}: now ${h.body} Body.`);
  } else if (p === 'strength') {
    h.bonusAttack = 2;
    say(s, `${heroName(h)} drinks a ${POTIONS.strength.name}: +2 attack dice next attack.`);
  } else if (p === 'shielding') {
    h.bonusDefend = 2;
    say(s, `${heroName(h)} drinks ${POTIONS.shielding.name}: +2 defend dice next time.`);
  } else if (p === 'restoration') {
    const startMind = heroDef(h.id).mind + (h.artifacts.includes('mindstone') ? 1 : 0);
    h.body = Math.min(h.maxBody, h.body + 1);
    h.mind = Math.min(startMind, h.mind + 1);
    say(s, `${heroName(h)} drinks a ${POTIONS.restoration.name}: ${h.body} Body, ${h.mind} Mind.`);
  } else if (p === 'antidote') {
    const heal = Math.min(2, h.poisoned ?? 0, h.maxBody - h.body);
    h.body += heal;
    h.poisoned = Math.max(0, (h.poisoned ?? 0) - heal);
    say(s, heal ? `${heroName(h)} drinks a ${POTIONS.antidote.name} and gets back ${heal} Body.` : `${heroName(h)} drinks a ${POTIONS.antidote.name}, but there was no poison to cure.`);
  } else if (p === 'dexterity') {
    h.sureJump = true;
    if (s.turn.moveRoll && !s.turn.moved) s.turn.stepsLeft += 5;
    else h.bonusMove = 5;
    say(s, `${heroName(h)} drinks a ${POTIONS.dexterity.name}: 5 extra squares, and pits are easy to jump.`);
  } else if (p === 'battle') {
    h.battle = true;
    say(s, `${heroName(h)} drinks a ${POTIONS.battle.name}: the next attack is rolled twice.`);
  } else if (p === 'stone') {
    h.stoneTurns = 5;
    s.turn.moved = true;
    s.turn.acted = true;
    say(s, `${heroName(h)} drinks the purple potion and turns to stone! Nothing can hurt them, but they can't move for 5 turns.`);
  } else {
    h.extraAttack = true;
    say(s, `${heroName(h)} drinks a ${POTIONS.frenzy.name}: two attacks this turn.`);
  }
  return true;
}

const HEALING: PotionKind[] = ['healing', 'heal4', 'heal2'];
/** The hurt wolf next to the active hero, if they can give it a potion now: an action, with no monster beside either of them. */
export function thirstyWolf(s: GameState): Ally | undefined {
  const h = activeHero(s);
  if (s.result !== 'playing' || s.turn.acted || h.asleep || h.stoneTurns || h.down) return undefined;
  const calm = (p: Pos) => !s.monsters.some((m) => isActiveMonster(s, m) && adjacent(m, p));
  return (s.allies ?? []).find((a) => a.hire === 'wolf' && adjacent(a, h) && a.body < helperDef('wolf').body && calm(a) && calm(h));
}
/** Which of the hero's potions help a wolf. */
export const wolfPotions = (h: Hero): number[] => h.potions.flatMap((p, i) => (HEALING.includes(p) && h.potions.indexOf(p) === i ? [i] : []));

export function givePotion(s: GameState, potionIndex: number): boolean {
  const wolf = thirstyWolf(s);
  const h = activeHero(s);
  if (!wolf || !wolfPotions(h).includes(potionIndex)) return false;
  startAction(s);
  s.turn.acted = true;
  const [p] = h.potions.splice(potionIndex, 1);
  wolf.body = Math.min(helperDef('wolf').body, wolf.body + (p === 'heal4' ? 4 : p === 'heal2' ? 2 : d6(s)));
  say(s, `${heroName(h)} gives the Wolf a ${POTIONS[p].name}: now ${wolf.body} Body.`);
  return true;
}

// ---------- spells (an action; each spell once per quest) ----------

export const spellDef = (id: SpellId) => SPELLS.find((sp) => sp.id === id)!;

export function spellTargets(s: GameState, id: SpellId): { heroes: Hero[]; monsters: Monster[] } {
  const h = activeHero(s);
  const none = { heroes: [], monsters: [] };
  if (s.result !== 'playing' || s.turn.acted || h.asleep || !(h.spells.includes(id) || h.scrolls?.includes(id))) return none;
  const sp = spellDef(id);
  if (sp.target === 'hero') {
    const healing = id === 'mend' || id === 'coolspring';
    return { heroes: s.heroes.filter((x) => !x.down && (x === h || lineOfSight(s, h, x)) && (!healing || x.body < x.maxBody)), monsters: [] };
  }
  return { heroes: [], monsters: s.monsters.filter((m) => isActiveMonster(s, m) && m.immune !== 'spells' && !(m.immune === 'allButFire' && sp.group !== 'fire')
    && !m.harmless && !(m.mist && id !== 'gust') && lineOfSight(s, h, m)) };
}

export function castSpell(s: GameState, id: SpellId, target: { hero?: number; monster?: number }): boolean {
  const h = activeHero(s);
  const t = spellTargets(s, id);
  const th = target.hero !== undefined ? s.heroes[target.hero] : undefined;
  const tm = target.monster !== undefined ? s.monsters.find((m) => m.id === target.monster) : undefined;
  if ((th && !t.heroes.includes(th)) || (tm && !t.monsters.includes(tm)) || (!th && !tm)) return false;
  startAction(s);
  if (!h.spells.includes(id)) {
    h.scrolls!.splice(h.scrolls!.indexOf(id), 1); // a scroll crumbles once read
    say(s, `${heroName(h)} reads a spell scroll, and it crumbles to dust.`);
  } else if (h.artifacts.includes('echoring') && !h.echoUsed) {
    h.echoUsed = true;
    say(s, 'The Echo Ring glows: this spell will come back.');
  } else h.spells = h.spells.filter((x) => x !== id);
  s.turn.spellsCast = (s.turn.spellsCast ?? 0) + 1;
  s.turn.acted = !(h.artifacts.includes('twinwand') && s.turn.spellsCast < 2);
  const sp = spellDef(id);
  say(s, `${heroName(h)} casts ${sp.name}${th ? ` on ${th === h ? 'themself' : heroName(th)}` : tm ? ` at the ${tm.name}` : ''}.`);
  switch (id) {
    case 'spark': {
      if (d6(s) >= 5) say(s, `The ${tm!.name} shrugs it off.`);
      else damageMonster(s, tm!, 1, heroName(h), h, true);
      break;
    }
    case 'fireburst': {
      const saved = [d6(s), d6(s)].filter((r) => r >= 5).length;
      if (saved) say(s, `The ${tm!.name} saves ${saved}.`);
      damageMonster(s, tm!, 2 - saved, heroName(h), h, true);
      break;
    }
    case 'skyfriend': {
      const r = combat(s, 'Sky Friend', 5, tm!.name, tm!.asleep ? 0 : tm!.defend, false);
      say(s, `The spirit strikes: ${r.hits} hits, ${r.blocks} blocked.`);
      damageMonster(s, tm!, r.damage, 'the spirit');
      break;
    }
    case 'gust':
      if (tm!.mist) {
        s.monsters = s.monsters.filter((x) => x !== tm);
        say(s, `The wind tears the ${tm!.name} apart. It is gone!`);
        break;
      }
      tm!.skipTurn = true;
      say(s, `The ${tm!.name} is spun around and will lose its next turn.`);
      break;
    case 'slumber':
      if (isUndead(tm!) || tm!.onlyHurtBy) say(s, `The ${tm!.name} never sleeps. Nothing happens.`);
      else {
        tm!.asleep = true;
        say(s, `The ${tm!.name} falls asleep.`);
      }
      break;
    case 'braveheart':
      th!.bonusAttack = 2;
      break;
    case 'tailwind':
      th!.doubleMove = true;
      break;
    case 'fogcloak':
      th!.passMonsters = true;
      break;
    case 'rockwalk':
      th!.passWalls = true;
      break;
    case 'stonehide':
      th!.stoneHide = true;
      break;
    case 'coolspring':
    case 'mend':
      th!.body = Math.min(th!.maxBody, th!.body + 4);
      say(s, `${heroName(th!)} now has ${th!.body} Body.`);
      break;
  }
  return true;
}

// ---------- the later heroes' skills ----------

const spent = (h: Hero, id: string) => Boolean(h.used?.includes(id));
const spend = (h: Hero, id: string) => { h.used = [...(h.used ?? []), id]; };
const usedKey = (id: SkillId): string => skillDef(id).style ?? skillDef(id).shares ?? id;

/** The skills of the hero that have a button (free or action), in card order. */
export const skillButtons = (h: Hero) => SKILLS.filter((k) => k.hero === h.id && (k.use === 'free' || k.use === 'action'));
/** Every skill of a hero, for their card. */
export const heroSkills = (id: HeroId) => SKILLS.filter((k) => k.hero === id);
export const skillSpent = (h: Hero, id: SkillId) => spent(h, usedKey(id));

const DIRS8: Pos[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }, { x: 1, y: 1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: -1, y: -1 }];
const near8 = (a: Pos, b: Pos) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;
const adjacentFoes = (s: GameState, h: Hero, diag = false) =>
  s.monsters.filter((m) => isActiveMonster(s, m) && !m.harmless && !m.mist && (adjacent(h, m) || (diag && near8(h, m))) && canHurt(m, h));

/** The monsters a fire beam from the hero would pass, in one of the eight directions, up to a wall or closed door. */
function beamFrom(s: GameState, h: Pos, d: Pos): Monster[] {
  const hit: Monster[] = [];
  for (let x = h.x + d.x, y = h.y + d.y; inside(s, x, y); x += d.x, y += d.y) {
    const c = cellAt(s, x, y);
    if (c === '#' || c === '=' || c === '+' || c === 'x' || c === 'L') break;
    if (d.x && d.y && !standable(s, x - d.x, y) && !standable(s, x, y - d.y)) break; // no slipping through a corner
    const m = monsterAt(s, x, y);
    if (m && isActiveMonster(s, m) && !m.harmless && !m.mist) hit.push(m);
  }
  return hit;
}

/** Why the active hero can't use the skill now, or '' if they can. */
export function skillWhyNot(s: GameState, id: SkillId): string {
  const h = activeHero(s);
  const k = skillDef(id);
  if (s.result !== 'playing' || k.hero !== h.id || h.asleep || h.down) return 'Not now';
  if (k.use === 'action' && s.turn.acted) return 'Already acted';
  if (k.style && s.turn.technique) return 'One technique a turn';
  if (id === 'bear' && h.shape) return 'Already a bear';
  if (id === 'demon' && h.shape) return 'Already a demon';
  if (spent(h, usedKey(id))) return 'Used';
  if (k.style === 'fire' && !['air', 'earth', 'water'].every((x) => spent(h, x))) return 'Other styles first';
  if (id === 'mountain' && h.weapon !== 'fists') return 'Bare hands only';
  if (id === 'tide' && s.turn.moved) return 'Already moved';
  if (id === 'whirlsteel' && h.body > 5) return 'At 5 Body or less';
  if (id === 'bloodrage' && h.body <= 1) return 'Too hurt';
  if (id === 'whirlwind' && !adjacentFoes(s, h, true).length) return 'No monster next to them';
  if (id === 'whirlsteel' && !adjacentFoes(s, h, true).length) return 'No monster next to them';
  if (k.target && !skillTargets(s, id).length) return id === 'bloom' || id === 'wispheal' ? 'No one hurt' : 'No one in sight';
  return '';
}

/** Who a skill can be aimed at: monsters or heroes. */
export function skillTargets(s: GameState, id: SkillId): (Monster | Hero)[] {
  const h = activeHero(s);
  const k = skillDef(id);
  if (id === 'innerflame') return [...new Set(DIRS8.flatMap((d) => beamFrom(s, h, d)))];
  if (id === 'hellfire') return adjacentFoes(s, h, true).filter((m) => !m.onlyHurtBy);
  if (id === 'bloodrage') return s.turn.acted ? [] : attackTargets(s);
  if (k.target === 'monster') {
    return s.monsters.filter((m) => isActiveMonster(s, m) && !m.harmless && !m.mist && !m.dormant && (adjacent(h, m) || lineOfSight(s, h, m, true)));
  }
  if (k.target === 'hero') {
    return s.heroes.filter((x) => !x.down && (id !== 'rousingtale' || x !== h) && (x === h || lineOfSight(s, h, x))
      && ((id !== 'bloom' && id !== 'wispheal') || x.body < x.maxBody));
  }
  return [];
}

/** Wings of Shadow: after the blow, the warlock flies to the free square in sight farthest from the monsters. */
function shadowFlight(s: GameState, h: Hero): void {
  const foes = s.monsters.filter((m) => isActiveMonster(s, m) && !m.harmless);
  let best: Pos | null = null;
  let bestScore = -1;
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
    if (!standable(s, x, y) || !isRevealed(s, x, y) || heroAt(s, x, y) || monsterAt(s, x, y) || allyAt(s, x, y) || trapAt(s, x, y)) continue;
    if (!lineOfSight(s, h, { x, y })) continue;
    const score = Math.min(99, ...foes.map((m) => Math.abs(m.x - x) + Math.abs(m.y - y)));
    if (score > bestScore) { bestScore = score; best = { x, y }; }
  }
  if (best && (best.x !== h.x || best.y !== h.y)) {
    h.x = best.x;
    h.y = best.y;
    say(s, `${heroName(h)} flies off on wings of shadow.`);
  }
}

/** Uses one of the later heroes' skills. target: a monster's id or a hero's index. */
export function useSkill(s: GameState, id: SkillId, target?: number): boolean {
  if (skillWhyNot(s, id)) return false;
  const h = activeHero(s);
  const k = skillDef(id);
  const tm = k.target === 'monster' ? (skillTargets(s, id) as Monster[]).find((m) => m.id === target) : undefined;
  const th = k.target === 'hero' && target !== undefined ? s.heroes[target] : undefined;
  if (k.target === 'monster' && !tm) return false;
  if (k.target === 'hero' && (!th || !skillTargets(s, id).includes(th))) return false;
  if (k.use === 'action') {
    startAction(s);
    s.turn.acted = true;
  }
  if (k.style) s.turn.technique = true;
  spend(h, usedKey(id));
  say(s, `${heroName(h)} ${k.spell ? 'casts' : 'uses'} ${k.name}${tm ? ` on the ${tm.name}` : th ? ` on ${th === h ? 'themself' : heroName(th)}` : ''}.`);
  switch (id) {
    case 'mountain':
      h.bonusAttack += 2;
      break;
    case 'flyingdragon':
      h.sureJump = true;
      say(s, `${heroName(h)} is light as the wind: jumping a pit can't fail this turn.`);
      break;
    case 'tide':
      s.turn.tide = true;
      say(s, `${heroName(h)} can walk part of the way, act, then walk on.`);
      break;
    case 'stonesense':
    case 'wisp':
      findTraps(s, h);
      findSecretDoors(s, h);
      updateSight(s);
      break;
    case 'bloodrage': {
      const cost = Math.min(2, h.body - 1);
      h.body -= cost;
      h.bonusAttack += cost;
      if (h.shape) h.shape = undefined;
      say(s, `${heroName(h)} pays ${cost} Body for ${cost} extra attack dice.`);
      s.turn.acted = false; // the rage is the attack itself
      attack(s, tm!.id);
      s.turn.acted = true;
      break;
    }
    case 'demon':
      h.shape = 'demon';
      say(s, `${heroName(h)} takes a demon shape: +1 attack die, and pits can't catch them.`);
      break;
    case 'bear':
      h.shape = 'bear';
      say(s, `${heroName(h)} becomes a great bear: +1 defend die, and +1 attack die up close.`);
      break;
    case 'whirlwind':
      for (const m of adjacentFoes(s, h, true)) {
        if (s.result !== 'playing') break;
        const dice = WEAPONS.fists.dice + (h.shape ? 1 : 0);
        const r = combat(s, heroName(h), Math.max(1, dice + h.bonusAttack), m.name, m.asleep ? 0 : m.defend, false);
        say(s, `${heroName(h)} strikes the ${m.name}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.`);
        damageMonster(s, m, r.damage, '', h);
      }
      h.bonusAttack = 0;
      break;
    case 'whirlsteel': { // one sweeping blow: a single attack roll, each monster defends on its own
      const foes = adjacentFoes(s, h, true);
      const attackFaces = rollFaces(s, Math.max(1, attackDice(h, foes[0]) + h.bonusAttack));
      const hits = attackFaces.filter((f) => f === 'hit').length;
      h.bonusAttack = 0;
      say(s, `${heroName(h)} sweeps around: ${hits} hit${hits === 1 ? '' : 's'}.`);
      for (const m of foes) {
        if (s.result !== 'playing') break;
        const defendFaces = rollFaces(s, m.asleep ? 0 : m.defend);
        const blocks = defendFaces.filter((f) => f === 'monsterShield').length;
        const damage = Math.max(0, hits - blocks);
        s.lastRoll = { attacker: heroName(h), defender: m.name, attackFaces, defendFaces, defenderIsHero: false, hits, blocks, damage };
        say(s, `The ${m.name} blocks ${blocks}.`);
        damageMonster(s, m, damage, '', h);
      }
      break;
    }
    case 'innerflame': {
      const d = DIRS8.find((q) => beamFrom(s, h, q).includes(tm!))!;
      for (const m of beamFrom(s, h, d)) {
        if (s.result !== 'playing') break;
        damageMonster(s, m, 2, heroName(h), h, true);
      }
      break;
    }
    case 'hellfire':
      damageMonster(s, tm!, 1, heroName(h), h, true);
      if (s.monsters.includes(tm!)) tm!.burning = true;
      break;
    case 'dreadgaze':
      if (tm!.onlyHurtBy || tm!.immune === 'spells') say(s, `The ${tm!.name} feels no fear.`);
      else {
        tm!.feared = true;
        say(s, `The ${tm!.name} trembles: it attacks with only 1 die until it shakes off its fear.`);
      }
      break;
    case 'lullaby':
      if (isUndead(tm!) || tm!.onlyHurtBy) say(s, `The ${tm!.name} doesn't listen. Nothing happens.`);
      else {
        tm!.asleep = true;
        say(s, `The ${tm!.name} yawns and falls asleep.`);
      }
      break;
    case 'mendingsong':
      for (const x of s.heroes.filter((x) => !x.down && (x === h || lineOfSight(s, h, x)))) {
        x.body = Math.min(x.maxBody, x.body + 2);
        say(s, `${heroName(x)} now has ${x.body} Body.`);
      }
      break;
    case 'rousingtale':
      th!.bonusAttack += 1;
      say(s, `${heroName(th!)} feels brave: +1 attack die on the next attack.`);
      break;
    case 'bloom':
    case 'wispheal':
      th!.body = Math.min(th!.maxBody, th!.body + (id === 'bloom' ? 4 : 2));
      say(s, `${heroName(th!)} now has ${th!.body} Body.`);
      break;
  }
  checkWin(s);
  return true;
}

// ---------- turns ----------

/** Rolls one die per Mind point; a 6 wakes the sleeper. */
function wakes(s: GameState, mind: number): boolean {
  for (let i = 0; i < Math.max(1, mind); i++) if (d6(s) === 6) return true;
  return false;
}

export function endTurn(s: GameState): void {
  if (s.result !== 'playing') return;
  const ending = activeHero(s);
  ending.extraAttack = false;
  ending.sureJump = false;
  if (ending.id === 'druid' && spent(ending, 'bear') && !ending.shape && ending.body >= ending.maxBody) {
    ending.used = ending.used!.filter((k) => k !== 'bear');
    say(s, `${heroName(ending)} feels the bear's strength return.`);
  }
  const forge = (s.quest.hazards ?? []).find((z) => z.type === 'forge' && roomOf(s, z.x, z.y) > 0 && roomOf(s, z.x, z.y) === roomOf(s, ending.x, ending.y));
  if (forge && !ending.down && ending.id !== 'tilda') {
    say(s, `Burning embers blast out of the forge at ${heroName(ending)}!`);
    if (faceOf(d6(s)) === 'hit') hurtHero(s, ending, 1);
    else say(s, `${heroName(ending)} ducks them.`);
    if (s.result !== 'playing') return;
  }
  makeRoom(s);
  for (const a of [...(s.allies ?? [])]) {
    const mine = a.follows === s.turn.hero || (s.heroes[a.follows]?.down && s.turn.hero === s.heroes.findIndex((h) => !h.down));
    if (a.hire) {
      if (mine && s.result === 'playing') helperTurn(s, a);
    } else if (a.follows === s.turn.hero || s.heroes[a.follows]?.down) allyFollows(s, a);
  }
  checkWin(s);
  if (s.result !== 'playing') return;
  escape(s, ending);
  checkWin(s);
  if (s.result !== 'playing') return;
  let next = s.turn.hero;
  for (let guard = 0; guard < 12; guard++) {
    next++;
    if (next >= s.heroes.length) {
      monsterTurn(s);
      if (s.result !== 'playing') return;
      s.round++;
      next = 0;
    }
    const h = s.heroes[next];
    if (h.down) continue;
    h.teleported = false;
    if (h.stoneTurns) {
      h.stoneTurns--;
      say(s, h.stoneTurns ? `${heroName(h)} is still stone (${h.stoneTurns} more turn${h.stoneTurns === 1 ? '' : 's'}).` : `${heroName(h)} turns back to flesh!`);
      if (h.stoneTurns) continue;
    }
    if (h.skipTurn) {
      h.skipTurn = false;
      say(s, `${heroName(h)} is still dizzy and loses this turn.`);
      continue;
    }
    if (h.feared && wakes(s, h.mind)) {
      h.feared = false;
      say(s, `${heroName(h)} shakes off the fear!`);
    }
    if (h.commanded) {
      if (wakes(s, h.mind)) {
        h.commanded = false;
        say(s, `${heroName(h)} breaks free of the spell!`);
      } else {
        const friend = s.heroes.filter((x) => x !== h && !x.down && !x.stoneTurns && adjacent(x, h)).sort((a, b) => a.body - b.body)[0];
        if (friend) {
          const r = combat(s, heroName(h), attackDice(h), heroName(friend), defendDice(friend), true);
          say(s, `Under the spell, ${heroName(h)} attacks ${heroName(friend)}: ${r.hits} hit${r.hits === 1 ? '' : 's'}, ${r.blocks} blocked.`);
          hurtHero(s, friend, r.damage);
          if (s.result !== 'playing') return;
        } else say(s, `${heroName(h)} stands still, under the spell.`);
        continue;
      }
    }
    if (h.asleep) {
      if (wakes(s, h.mind)) {
        h.asleep = false;
        say(s, `${heroName(h)} wakes up!`);
      } else {
        say(s, `${heroName(h)} is fast asleep.`);
        continue;
      }
    }
    break;
  }
  s.turn = freshTurn(next);
  say(s, `${heroName(s.heroes[next])}'s turn.`);
  const nh = s.heroes[next];
  if (nh.id === 'monk' && nh.used?.length && !monstersInSight(s, nh).length) {
    nh.used = [];
    say(s, `${heroName(nh)} breathes deeply: all four styles are ready again.`);
  }
}

/** Shortest walking path for a monster to every square (closed doors and heroes block). */
function monsterPaths(s: GameState, from: Pos, throughDoors = false, pastHelpers = false): Map<number, Pos[]> {
  const seen = new Map<number, Pos[]>([[idx(s, from.x, from.y), []]]);
  const queue: Pos[] = [from];
  while (queue.length) {
    const p = queue.shift()!;
    for (const d of DIRS) {
      const nx = p.x + d.x, ny = p.y + d.y;
      const k = idx(s, nx, ny);
      if (!inside(s, nx, ny) || seen.has(k)) continue;
      const door = throughDoors && (cellAt(s, nx, ny) === '+' || cellAt(s, nx, ny) === '=') && !lockAt(s, nx, ny);
      if (!door && (!standable(s, nx, ny) || cellAt(s, nx, ny) === '+')) continue;
      if (heroAt(s, nx, ny) || (allyAt(s, nx, ny) && !(pastHelpers && allyAt(s, nx, ny)!.hire)) || inCloud(s, nx, ny)) continue;
      seen.set(k, [...seen.get(idx(s, p.x, p.y))!, { x: nx, y: ny }]);
      queue.push({ x: nx, y: ny });
    }
  }
  return seen;
}

function summonKind(s: GameState, m: Monster): MonsterKind {
  const list = m.summons === undefined ? [s.quest.wanderer ?? 'skeleton'] : Array.isArray(m.summons) ? m.summons : [m.summons];
  return list[Math.floor(random(s) * list.length)];
}

function castDark(s: GameState, m: Monster): boolean {
  const seen = s.heroes.filter((h) => !h.down && lineOfSight(s, m, h));
  if (!seen.length || !m.spells.length) return false;
  const next = adjacent(m, seen[0]) || seen.some((h) => adjacent(h, m));
  if (next && random(s) < 0.5) return false; // up close it often just fights
  const pick = (id: DarkSpellId) => m.spells.includes(id);
  const sameRoom = seen.filter((h) => roomOf(s, h.x, h.y) > 0 && roomOf(s, h.x, h.y) === roomOf(s, m.x, m.y));
  let id: DarkSpellId | undefined;
  if (pick('escape') && m.escapeTo && m.body < m.maxBody && seen.some((h) => adjacent(h, m)) && !heroAt(s, m.escapeTo.x, m.escapeTo.y) && !monsterAt(s, m.escapeTo.x, m.escapeTo.y)) id = 'escape';
  else if (pick('command') && s.heroes.filter((h) => !h.down).length >= 2 && seen.some((h) => !h.commanded) && random(s) < 0.5) id = 'command';
  else if (pick('fear') && seen.some((h) => !h.feared) && (next || random(s) < 0.4)) id = 'fear';
  else if (pick('firestorm') && sameRoom.length >= 2) id = 'firestorm';
  else if (pick('summon') && s.monsters.filter((x) => isActiveMonster(s, x)).length <= 2) id = 'summon';
  else if (pick('rust') && seen.some((h) => !h.rusted) && random(s) < 0.6) id = 'rust';
  else if (pick('darkbolt')) id = 'darkbolt';
  else id = m.spells.find((x) => x !== 'firestorm' && x !== 'summon' && x !== 'escape') ?? m.spells.find((x) => x !== 'escape');
  if (!id) return false;
  m.spells.splice(m.spells.indexOf(id), 1); // one use of it
  const weakest = [...seen].sort((a, b) => a.body - b.body)[0];
  const strongest = [...seen].sort((a, b) => b.body - a.body)[0];
  say(s, `The ${m.name} casts ${DARK_SPELLS[id].name}!`);
  switch (id) {
    case 'darkbolt': {
      const saved = [d6(s), d6(s)].filter((r) => r >= 5).length;
      if (saved) say(s, `${heroName(weakest)} saves ${saved}.`);
      hurtHero(s, weakest, 2 - saved);
      break;
    }
    case 'firestorm':
      for (const h of sameRoom) {
        const blocks = rollFaces(s, defendDice(h)).filter((f) => f === 'heroShield').length;
        hurtHero(s, h, Math.max(0, 3 - blocks));
      }
      break;
    case 'dreamdust':
      strongest.asleep = true;
      say(s, `${heroName(strongest)} falls asleep.`);
      break;
    case 'tempest':
      strongest.skipTurn = true;
      say(s, `${heroName(strongest)} is spun around and will lose their next turn.`);
      break;
    case 'fear': {
      const h = seen.find((x) => !x.feared) ?? strongest;
      h.feared = true;
      say(s, `${heroName(h)} shakes with fear: only 1 attack die until they roll a 6 on their Mind dice.`);
      break;
    }
    case 'command': {
      const h = [...seen].filter((x) => !x.commanded).sort((a, b) => attackDice(b) - attackDice(a))[0] ?? strongest;
      h.commanded = true;
      say(s, `${heroName(h)}'s eyes glaze over: they are under the ${m.name}'s control until they roll a 6 on their Mind dice.`);
      break;
    }
    case 'rust': {
      const h = [...seen].filter((x) => !x.rusted).sort((a, b) => attackDice(b) - attackDice(a))[0] ?? strongest;
      h.rusted = true;
      say(s, `${heroName(h)}'s ${WEAPONS[h.weapon].name} turns orange with rust: 1 attack die less for this quest.`);
      break;
    }
    case 'escape':
      m.x = m.escapeTo!.x;
      m.y = m.escapeTo!.y;
      say(s, `The ${m.name} vanishes in a puff of smoke!`);
      break;
    case 'summon': {
      let made = 0;
      const want = 1 + Math.floor(random(s) * 3);
      for (const d of [...DIRS, { x: 1, y: 1 }, { x: -1, y: -1 }, { x: 1, y: -1 }, { x: -1, y: 1 }]) {
        const p = { x: m.x + d.x, y: m.y + d.y };
        if (made >= want || !standable(s, p.x, p.y) || heroAt(s, p.x, p.y) || monsterAt(s, p.x, p.y)) continue;
        s.monsters.push(makeMonster(s.nextMonsterId++, { kind: summonKind(s, m), x: p.x, y: p.y }));
        made++;
      }
      say(s, made ? `${made} monster${made > 1 ? 's appear' : ' appears'}!` : 'But nothing comes.');
      break;
    }
  }
  return true;
}

/** Things that happen at the start of the monsters' turn: sneaking doors, the boulder, the war party. */
function boardEvents(s: GameState): void {
  for (const d of s.quest.sneakDoors ?? []) {
    if (cellAt(s, d.x, d.y) !== '=') continue;
    if (!s.heroes.some((h) => !h.down && Math.abs(h.x - d.x) + Math.abs(h.y - d.y) <= 5)) continue;
    openDoor(s, d.x, d.y, true);
    say(s, 'A hidden door grinds open, and monsters pour out!');
  }
  const b = s.boulder;
  if (b?.on && !b.done) {
    const end = s.quest.boulder!.end;
    const step = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } }[s.quest.boulder!.dir];
    const roll = d6(s) + d6(s);
    say(s, `The boulder rumbles ${roll} squares!`);
    for (let i = 0; i < roll && !(b.x === end.x && b.y === end.y); i++) {
      b.x += step.x;
      b.y += step.y;
      const h = heroAt(s, b.x, b.y);
      const hits = h || monsterAt(s, b.x, b.y) ? rollFaces(s, 5).filter((f) => f === 'hit').length : 0;
      if (h) {
        say(s, `The boulder rolls over ${heroName(h)}!`);
        hurtHero(s, h, hits);
        if (s.result !== 'playing') return;
      }
      const m = monsterAt(s, b.x, b.y);
      if (m) damageMonster(s, m, hits, 'the boulder', null);
    }
    if (b.x === end.x && b.y === end.y) {
      b.done = true;
      setCell(s, end.x, end.y, 'x');
      say(s, 'The boulder smashes into the wall and blocks the passage for good.');
    }
  }
  const r = s.quest.reinforce;
  if (r && (s.reinforceLeft ?? 0) > 0) {
    let n = Math.min(d6(s), s.reinforceLeft!);
    const spots: Pos[] = [r.at];
    for (let i = 0; i < spots.length && spots.length < 40; i++) for (const d of DIRS) {
      const p = { x: spots[i].x + d.x, y: spots[i].y + d.y };
      if (standable(s, p.x, p.y) && !spots.some((q) => q.x === p.x && q.y === p.y)) spots.push(p);
    }
    let came = 0;
    for (const p of spots) {
      if (n <= 0) break;
      if (heroAt(s, p.x, p.y) || monsterAt(s, p.x, p.y) || allyAt(s, p.x, p.y)) continue;
      const kind = r.kinds[Math.floor(random(s) * r.kinds.length)];
      s.monsters.push(makeMonster(s.nextMonsterId++, { kind, x: p.x, y: p.y }));
      s.revealed[idx(s, p.x, p.y)] = 1;
      n--;
      came++;
    }
    s.reinforceLeft! -= came;
    if (came) say(s, `${came} more monster${came > 1 ? 's' : ''} of the war party come${came > 1 ? '' : 's'} in!`);
  }
}

/** New monsters rising on the marked squares each monster turn. */
function spawnMonsters(s: GameState): void {
  const sp = s.quest.spawns;
  if (!sp || !s.spawnLeft) return;
  const free = shuffle(s, sp.at.filter((p) => !heroAt(s, p.x, p.y) && !monsterAt(s, p.x, p.y) && !allyAt(s, p.x, p.y)));
  let came = 0;
  for (const p of free.slice(0, Math.min(sp.each, s.spawnLeft))) {
    s.monsters.push(makeMonster(s.nextMonsterId++, { kind: sp.kinds[Math.floor(random(s) * sp.kinds.length)], x: p.x, y: p.y }));
    came++;
  }
  s.spawnLeft -= came;
  if (came && free.some((p) => isRevealed(s, p.x, p.y))) say(s, `The ground shakes: ${came} more of the walking dead claw their way up!`);
}

/** The death mist drifts up to 6 squares along its corridors, through any hero in the way (1 Body each). */
function mistMove(s: GameState, m: Monster): void {
  const ok = (x: number, y: number) => roomOf(s, x, y) === 0 && standable(s, x, y) && m.mist!.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const seen = new Map<number, Pos[]>([[idx(s, m.x, m.y), []]]);
  const queue: Pos[] = [{ x: m.x, y: m.y }];
  let target: Pos[] | null = null;
  while (queue.length && !target) {
    const p = queue.shift()!;
    for (const d of DIRS) {
      const nx = p.x + d.x, ny = p.y + d.y;
      if (!inside(s, nx, ny) || seen.has(idx(s, nx, ny)) || !ok(nx, ny)) continue;
      const path = [...seen.get(idx(s, p.x, p.y))!, { x: nx, y: ny }];
      seen.set(idx(s, nx, ny), path);
      if (heroAt(s, nx, ny)) {
        target = path;
        break;
      }
      queue.push({ x: nx, y: ny });
    }
  }
  if (!target) return;
  const last = target[target.length - 1];
  const beyond = DIRS.map((d) => ({ x: last.x + d.x, y: last.y + d.y })).find((q) => ok(q.x, q.y) && !target!.some((t) => t.x === q.x && t.y === q.y)
    && !(q.x === m.x && q.y === m.y) && !heroAt(s, q.x, q.y) && !monsterAt(s, q.x, q.y));
  const route = beyond && target.length < 6 ? [...target, beyond] : target;
  let stop = Math.min(6, route.length);
  while (stop > 0 && (heroAt(s, route[stop - 1].x, route[stop - 1].y) || monsterAt(s, route[stop - 1].x, route[stop - 1].y))) stop--;
  if (!stop) return;
  for (const p of route.slice(0, stop - 1)) {
    const h = heroAt(s, p.x, p.y);
    if (!h) continue;
    say(s, `The ${m.name} flows over ${heroName(h)}, cold as the grave!`);
    hurtHero(s, h, 1);
    if (s.result !== 'playing') return;
  }
  m.x = route[stop - 1].x;
  m.y = route[stop - 1].y;
  s.revealed[idx(s, m.x, m.y)] = 1;
}

/** A hurt boss runs for its way out, opening doors as it goes, and leaves the board there. */
function flee(s: GameState, m: Monster): boolean {
  if (!m.flees || m.body >= m.maxBody) return false;
  const path = monsterPaths(s, m, true).get(idx(s, m.flees.x, m.flees.y));
  if (!path) return false;
  const steps = path.slice(0, m.move);
  let stop = steps.length;
  while (stop > 0 && monsterAt(s, steps[stop - 1].x, steps[stop - 1].y)) stop--;
  for (const p of steps.slice(0, stop)) if (cellAt(s, p.x, p.y) === '+' || cellAt(s, p.x, p.y) === '=') openDoor(s, p.x, p.y, true);
  if (stop) Object.assign(m, { x: steps[stop - 1].x, y: steps[stop - 1].y });
  if (m.x === m.flees.x && m.y === m.flees.y) {
    s.monsters = s.monsters.filter((x) => x !== m);
    say(s, `The ${m.name} gets away, and is gone from the board!`);
  } else say(s, `The ${m.name} runs for it!`);
  return true;
}

/** Each hit costs a Mind point; at 0 Mind the hero is knocked out of the quest. */
function loseMind(s: GameState, h: Hero, hits: number): void {
  if (!hits) return;
  h.mind = Math.max(0, h.mind - hits);
  say(s, `${heroName(h)} has ${h.mind} Mind left.`);
  if (h.mind > 0) return;
  if (h.artifacts.includes('lifeflask')) {
    h.artifacts = h.artifacts.filter((a) => a !== 'lifeflask');
    h.mind = heroDef(h.id).mind;
    say(s, `The ${ARTIFACTS.lifeflask.name} clears ${heroName(h)}'s head!`);
    return;
  }
  const keep = h.potions;
  h.potions = []; // no potion mends a broken mind
  heroDown(s, h);
  h.potions = keep;
}

/** A mind attack: dice against a hero's Mind; at 0 Mind the hero is out of the quest. */
function mindAttack(s: GameState, m: Monster): boolean {
  const seen = s.heroes.filter((h) => !h.down && !h.stoneTurns && lineOfSight(s, m, h)
    && (roomOf(s, h.x, h.y) === roomOf(s, m.x, m.y) || roomOf(s, h.x, h.y) === 0));
  const h = seen.sort((a, b) => a.mind - b.mind)[0];
  if (!h) return false;
  const hits = rollFaces(s, m.attack).filter((f) => f === 'hit').length;
  say(s, `The ${m.name} stares into ${heroName(h)}'s mind: ${hits} hit${hits === 1 ? '' : 's'}.`);
  loseMind(s, h, hits);
  return true;
}

export function monsterTurn(s: GameState): void {
  boardEvents(s);
  spawnMonsters(s);
  const burning = s.monsters.filter((m) => m.burning);
  const spared = s.quest.spare && (s.foundItems ?? []).includes(s.quest.spare.after) ? s.quest.spare.kinds : [];
  for (const m of [...s.monsters]) {
    if (s.result !== 'playing') return;
    if (!s.monsters.includes(m) || !isActiveMonster(s, m)) continue;
    if (m.harmless) continue;
    if (m.waits && !(s.awake ?? []).includes(m.waits)) continue;
    if (m.asleep) {
      if (wakes(s, m.mind)) {
        m.asleep = false;
        say(s, `The ${m.name} wakes up.`);
      }
      continue;
    }
    if (m.skipTurn) {
      m.skipTurn = false;
      continue;
    }
    if (m.feared && wakes(s, m.mind)) {
      m.feared = false;
      say(s, `The ${m.name} shakes off its dread.`);
    }
    if (m.mist) {
      mistMove(s, m);
      continue;
    }
    if (spared.includes(m.kind)) continue;
    if (m.dormant && m.wakeAllIn) {
      const living = s.heroes.filter((h) => !h.down);
      if (!living.length || !living.every((h) => roomOf(s, h.x, h.y) === roomOf(s, m.x, m.y))) continue;
      m.dormant = false;
      say(s, `The ${m.name} stirs. Its stone eyes open!`);
    }
    if (m.dormant) {
      const trigger = m.wakeDoor || s.traps.some((t) => t.wakes && roomOf(s, t.x, t.y) === roomOf(s, m.x, m.y));
      if (trigger || !s.heroes.some((h) => !h.down && Math.abs(h.x - m.x) <= 1 && Math.abs(h.y - m.y) <= 1)) continue; // waits for its trigger
      m.dormant = false;
      say(s, `The ${m.name} was no statue: it comes to life!`);
    }
    if (m.mindAttack && !s.heroes.some((h) => !h.down && adjacent(h, m)) && mindAttack(s, m)) continue;
    if (flee(s, m)) continue;
    if (castDark(s, m)) continue;
    const living = s.heroes.filter((h) => !h.down && !h.stoneTurns);
    const ally = (s.allies ?? []).find((a) => adjacent(a, m));
    if (ally && !living.some((h) => adjacent(h, m)) ) {
      monsterAttacksAlly(s, m, ally);
      continue;
    }
    let target = living.filter((h) => adjacent(h, m)).sort((a, b) => a.body - b.body)[0];
    if (!target) {
      const paths = monsterPaths(s, m);
      let best: Pos[] | null = null;
      for (const h of [...living, ...helpersOf(s)]) {
        for (const d of DIRS) {
          const p = paths.get(idx(s, h.x + d.x, h.y + d.y));
          if (p && (best === null || p.length < best.length)) best = p;
        }
      }
      if (best) {
        let stop = Math.min(m.move, best.length);
        while (stop > 0 && monsterAt(s, best[stop - 1].x, best[stop - 1].y)) stop--;
        if (stop > 0) {
          m.x = best[stop - 1].x;
          m.y = best[stop - 1].y;
        }
      }
      target = living.filter((h) => adjacent(h, m)).sort((a, b) => a.body - b.body)[0];
    }
    if (target) {
      monsterAttacks(s, m, target);
      if (m.breath && s.result === 'playing') breathe(s, m);
    } else {
      const helper = helpersOf(s).find((a) => adjacent(a, m));
      if (helper) monsterAttacksAlly(s, m, helper);
    }
  }
  for (const m of burning) {
    if (s.result !== 'playing' || !s.monsters.includes(m)) continue;
    m.burning = false;
    say(s, `The fire inside the ${m.name} flares up!`);
    damageMonster(s, m, 2, '', undefined, true);
  }
}

/** A breath that clouds the mind: dice against one hero in the room, each hit costs 1 Mind. */
function breathe(s: GameState, m: Monster): void {
  const room = roomOf(s, m.x, m.y);
  const near = s.heroes.filter((h) => !h.down && !h.stoneTurns && (room > 0 ? roomOf(s, h.x, h.y) === room : adjacent(h, m)));
  const h = near.sort((a, b) => a.mind - b.mind)[0];
  if (!h) return;
  const hits = rollFaces(s, m.breath!).filter((f) => f === 'hit').length;
  say(s, `The ${m.name} breathes a grey, dreamy breath over ${heroName(h)}: ${hits} hit${hits === 1 ? '' : 's'} on their Mind.`);
  loseMind(s, h, hits);
}

// ---------- saving ----------

export const saveText = (s: GameState) => JSON.stringify(s);
export function loadText(text: string): GameState | null {
  try {
    const s = JSON.parse(text) as GameState;
    return s && s.version === 2 && Array.isArray(s.cells) && s.quest ? s : null;
  } catch {
    return null;
  }
}

/** What the party keeps from a finished quest. */
export function kitsAfter(s: GameState, before: Kit[]): Kit[] {
  return s.heroes.map((h) => {
    const old = before.find((k) => k.id === h.id)!;
    const g = h.stripped ?? h; // gear left in the cupboard comes home anyway
    return { ...old, gold: h.gold, potions: [...g.potions].filter((p) => p !== 'stone'), artifacts: [...g.artifacts], scrolls: [...(h.scrolls ?? [])],
      weapon: h.stripped ? old.weapon : h.weapon, armour: h.stripped ? old.armour : [...h.armour] };
  });
}

export { ARMOUR, WEAPONS };
