// Classic numbers: see docs/classic-rules.md. Names are our own.

export type ClassicHeroId = 'bram' | 'tilda' | 'wren' | 'ossian';
export type NewHeroId = 'knight' | 'rogue' | 'monk' | 'warlock' | 'bard' | 'druid' | 'berserker' | 'explorer';
export type HeroId = ClassicHeroId | NewHeroId;
export type MonsterKind = 'scamp' | 'raider' | 'skeleton' | 'zombie' | 'mummy' | 'brute' | 'darkknight' | 'statue';

export interface HeroDef {
  id: HeroId;
  name: string;
  role: string;
  attack: number;
  defend: number;
  body: number;
  mind: number;
  weapon: string;
  sprite: string; // SPD sheet in assets/sprites
  classic?: boolean; // one of the four heroes of the first box
  from?: string; // the quest book or hero pack the hero comes from (our own names)
  text?: string; // what makes the hero special, for the hero choice screen
  weapons?: WeaponId[]; // the only weapons the hero may use (none listed: any)
  armour?: ArmourId[]; // the only armour the hero may wear (none listed: any)
}

export const HEROES: HeroDef[] = [
  { id: 'bram', name: 'Bram', role: 'Warrior', attack: 3, defend: 2, body: 8, mind: 2, weapon: 'broadsword', sprite: 'warrior', classic: true,
    text: 'The strongest fighter: 8 Body and a broadsword, but only 2 Mind.' },
  { id: 'tilda', name: 'Tilda', role: 'Stalwart', attack: 2, defend: 2, body: 7, mind: 3, weapon: 'short sword', sprite: 'duelist', classic: true,
    text: 'A tough dwarf who disarms traps without a tool kit and opens magic locks more easily.' },
  { id: 'wren', name: 'Wren', role: 'Ranger', attack: 2, defend: 2, body: 6, mind: 4, weapon: 'short sword', sprite: 'huntress', classic: true,
    text: 'Fights with a sword and knows one group of spells.' },
  { id: 'ossian', name: 'Ossian', role: 'Wizard', attack: 1, defend: 2, body: 4, mind: 6, weapon: 'dagger', sprite: 'mage', classic: true,
    weapons: ['dagger', 'staff'], armour: ['toolkit'],
    text: 'Knows three groups of spells, but is weak in a fight and wears no armour.' },
  // ---- the later heroes (Avalon Hill's quest books and hero packs); our own versions, names and numbers ----
  { id: 'knight', name: 'Corwin', role: 'Knight', attack: 2, defend: 3, body: 7, mind: 2, weapon: 'short sword', sprite: 'knight',
    from: 'the Guardian Knights', text: 'A well-trained fighter in armour that never slows them down. Starts with a shield, takes a blow for a friend, and won\'t fall easily.' },
  { id: 'rogue', name: 'Sable', role: 'Rogue', attack: 1, defend: 2, body: 5, mind: 4, weapon: 'dagger', sprite: 'rogue',
    weapons: ['dagger', 'shortsword', 'crossbow'], armour: ['toolkit'],
    from: 'the Heir of the Elven Wood', text: 'Strikes twice with small blades, hits harder next to a friend and slips past monsters. A tool kit works as her tool belt. No metal armour.' },
  { id: 'monk', name: 'Tamsin', role: 'Monk', attack: 2, defend: 3, body: 6, mind: 4, weapon: 'bare hands', sprite: 'monk',
    weapons: ['fists', 'staff'], armour: ['toolkit'],
    from: 'the Wandering Monk', text: 'Fights with bare hands and knows four styles, wind, stone, water and fire, each with two techniques. They come back when no monster is in sight.' },
  { id: 'warlock', name: 'Morrow', role: 'Warlock', attack: 2, defend: 2, body: 4, mind: 5, weapon: 'wand', sprite: 'warlock',
    weapons: ['wand', 'dagger', 'staff'], armour: ['toolkit'],
    from: 'the Prophecy book', text: 'A wand that strikes any monster in sight. Three dark spells: a demon shape, fear, and wings of shadow.' },
  { id: 'bard', name: 'Pip', role: 'Bard', attack: 2, defend: 2, body: 5, mind: 4, weapon: 'rapier', sprite: 'bard',
    from: 'the Spirit Queen book', text: 'Three songs: a lullaby, a healing song, and a tale that makes a friend hit harder. Light on their feet: +1 defend die without metal armour or a shield.' },
  { id: 'druid', name: 'Fern', role: 'Druid', attack: 1, defend: 2, body: 6, mind: 4, weapon: 'dagger', sprite: 'druid',
    weapons: ['dagger', 'staff'], armour: ['toolkit'],
    from: 'the Ogre book', text: 'A strong fighter in bear shape, but weak when her magic is spent. Three nature spells: bear shape, a pixie and life force. No metal armour.' },
  { id: 'berserker', name: 'Hrolf', role: 'Berserker', attack: 3, defend: 2, body: 7, mind: 2, weapon: 'broadsword', sprite: 'berserker',
    weapons: ['dagger', 'staff', 'shortsword', 'broadsword', 'longsword', 'battleaxe', 'rapier'],
    from: 'the Jungle book', text: 'Trades Body for a mighty blow, and grows wilder when hurt: strikes back, and swings at every monster around. No crossbow.' },
  { id: 'explorer', name: 'Marlo', role: 'Explorer', attack: 2, defend: 2, body: 5, mind: 5, weapon: 'hand axe', sprite: 'explorer',
    armour: ['toolkit', 'shield'],
    from: 'the Jungle book', text: 'Spots traps before stepping on them, disarms them like a dwarf, finds extra gold and dodges trouble in treasure hunts. No metal armour.' },
];

/** The first box's party, in its slot order (quests that name a hero mean the hero in that slot). */
export const CLASSIC_PARTY: HeroId[] = ['bram', 'tilda', 'wren', 'ossian'];
export const heroDef = (id: HeroId): HeroDef => HEROES.find((h) => h.id === id)!;

export interface MonsterDef {
  kind: MonsterKind;
  name: string;
  move: number;
  attack: number;
  defend: number;
  body: number;
  mind: number;
  sprite: string;
  frameW: number;
  frameH: number;
}

export const MONSTERS: Record<MonsterKind, MonsterDef> = {
  scamp: { kind: 'scamp', name: 'Scamp', move: 10, attack: 2, defend: 1, body: 1, mind: 1, sprite: 'scamp', frameW: 12, frameH: 15 },
  raider: { kind: 'raider', name: 'Raider', move: 8, attack: 3, defend: 2, body: 1, mind: 2, sprite: 'raider', frameW: 12, frameH: 16 },
  skeleton: { kind: 'skeleton', name: 'Skeleton', move: 6, attack: 2, defend: 2, body: 1, mind: 0, sprite: 'skeleton', frameW: 12, frameH: 15 },
  zombie: { kind: 'zombie', name: 'Ghoul', move: 5, attack: 2, defend: 3, body: 1, mind: 0, sprite: 'zombie', frameW: 12, frameH: 14 },
  mummy: { kind: 'mummy', name: 'Wrapped Dead', move: 4, attack: 3, defend: 4, body: 2, mind: 0, sprite: 'mummy', frameW: 12, frameH: 16 },
  brute: { kind: 'brute', name: 'Marsh Brute', move: 6, attack: 3, defend: 3, body: 2, mind: 3, sprite: 'brute', frameW: 12, frameH: 16 },
  darkknight: { kind: 'darkknight', name: 'Dread Guard', move: 7, attack: 4, defend: 4, body: 3, mind: 3, sprite: 'darkknight', frameW: 12, frameH: 16 },
  statue: { kind: 'statue', name: 'Stone Sentinel', move: 6, attack: 4, defend: 5, body: 3, mind: 4, sprite: 'statue', frameW: 12, frameH: 15 },
};

export type PotionKind = 'healing' | 'strength' | 'shielding' | 'frenzy' | 'stone' | 'restoration' | 'antidote' | 'dexterity' | 'battle' | 'heal4' | 'heal2';

export const POTIONS: Record<PotionKind, { name: string; text: string }> = {
  healing: { name: 'Healing Draught', text: 'Heals 1 die of Body.' },
  heal4: { name: 'Healing Potion', text: 'Heals up to 4 Body.' },
  heal2: { name: 'Half a Healing Potion', text: 'Heals up to 2 Body.' },
  strength: { name: 'Bull Tonic', text: '+2 attack dice on your next attack.' },
  shielding: { name: 'Ironbark Tea', text: '+2 defend dice the next time you defend.' },
  frenzy: { name: 'Frenzy Brew', text: 'Attack twice this turn.' },
  stone: { name: 'Purple Potion', text: 'An unlabelled purple potion. Who knows what it does?' },
  // the dwarves' potions, sold between quests from the second quest book on
  restoration: { name: 'Hearth Ale', text: 'Gives back 1 Body and 1 Mind.' },
  antidote: { name: 'Venom Cure', text: 'Heals up to 2 Body lost to poison needles, darts and gas.' },
  dexterity: { name: 'Quickstep Tonic', text: '+5 squares on your next move roll, and a sure jump over pits this turn.' },
  battle: { name: 'Battle Brew', text: 'Your next attack rolls twice, and you keep the better roll.' },
};

/** Potions the heroes can buy between quests once they reach the second quest book (our own names, classic prices). */
export const SHOP_POTIONS: { id: PotionKind; cost: number }[] = [
  { id: 'dexterity', cost: 100 }, { id: 'battle', cost: 200 }, { id: 'antidote', cost: 300 }, { id: 'restoration', cost: 500 },
];

export type TreasureCard =
  | { type: 'wanderer' }
  | { type: 'hazard'; hazard: 'arrow' | 'fall' }
  | { type: 'gold'; amount: number; gem?: boolean }
  | { type: 'potion'; potion: PotionKind }
  | { type: 'nothing' };

/** 24 cards, the classic mix (2 cards of the 24 are unknown, so they are "nothing" here). */
export function treasureDeck(): TreasureCard[] {
  const deck: TreasureCard[] = [];
  for (let i = 0; i < 6; i++) deck.push({ type: 'wanderer' });
  deck.push({ type: 'hazard', hazard: 'arrow' }, { type: 'hazard', hazard: 'arrow' });
  deck.push({ type: 'hazard', hazard: 'fall' }, { type: 'hazard', hazard: 'fall' });
  deck.push({ type: 'gold', amount: 15 }, { type: 'gold', amount: 15 }, { type: 'gold', amount: 25 }, { type: 'gold', amount: 25 });
  deck.push({ type: 'gold', amount: 50, gem: true }, { type: 'gold', amount: 50, gem: true });
  deck.push({ type: 'potion', potion: 'healing' }, { type: 'potion', potion: 'healing' }, { type: 'potion', potion: 'healing' });
  deck.push({ type: 'potion', potion: 'strength' }, { type: 'potion', potion: 'shielding' }, { type: 'potion', potion: 'frenzy' });
  deck.push({ type: 'nothing' }, { type: 'nothing' });
  return deck;
}

/** Combat die faces: 1-3 hit (sword), 4-5 hero shield, 6 monster shield. */
export type Face = 'hit' | 'heroShield' | 'monsterShield';
export function faceOf(d6: number): Face {
  return d6 <= 3 ? 'hit' : d6 <= 5 ? 'heroShield' : 'monsterShield';
}

// ---------- helpers for hire (the classic mercenaries: same prices and numbers) ----------

export type HelperId = 'scout' | 'crossbowman' | 'halberdier' | 'swordsman' | 'wolf';
export interface HelperDef { id: HelperId; name: string; cost: number; move: number; attack: number; defend: number; body: number; mind: number; text: string }
export const HELPERS: HelperDef[] = [
  { id: 'scout', name: 'Scout', cost: 50, move: 9, attack: 2, defend: 3, body: 2, mind: 2, text: 'Quick on their feet. Looks for traps wherever the hero goes, and disarms them like a dwarf.' },
  { id: 'crossbowman', name: 'Crossbowman', cost: 75, move: 6, attack: 3, defend: 3, body: 2, mind: 2, text: 'Shoots at any monster in sight. Up close it is only 2 dice, with a short sword.' },
  { id: 'halberdier', name: 'Halberdier', cost: 75, move: 6, attack: 3, defend: 3, body: 2, mind: 2, text: 'A long halberd that also reaches monsters diagonally.' },
  { id: 'swordsman', name: 'Swordsman', cost: 100, move: 5, attack: 4, defend: 4, body: 2, mind: 2, text: 'The strongest fighter for hire, but a little slow.' },
];
/** The druid's animal friend: free, never for hire. The numbers of the later packs' animal ally. */
export const WOLF: HelperDef = { id: 'wolf', name: 'Wolf', cost: 0, move: 10, attack: 3, defend: 2, body: 5, mind: 1, text: 'Runs fast and also bites diagonally. Opens no doors and carries nothing, but a hero next to the wolf can give it a healing potion.' };
export const helperDef = (id: HelperId): HelperDef => (id === 'wolf' ? WOLF : HELPERS.find((h) => h.id === id)!);
export const KEEP_HELPER = 10; // gold to keep a helper for one more quest
export const MOST_HELPERS = 4; // our own limit: the start rooms have no space for more

// ---------- sprites (frame sizes from SPD's sprite classes) ----------

export const SPRITE_FRAMES: Record<string, [number, number]> = {
  gnoll: [12, 15], brute: [12, 16], skeleton: [12, 15], ghoul: [12, 14], undead: [12, 16], gnoll_guard: [12, 16],
  guard: [12, 16], statue: [12, 15], warlock: [12, 15], king: [16, 16], necromancer: [16, 16], golem: [17, 19],
  monk: [15, 14], elemental: [12, 14], succubus: [12, 15], shaman: [12, 15], rat: [16, 15], thief: [12, 13],
  wraith: [14, 15], bat: [15, 15], spinner: [16, 16], scorpio: [18, 17],
};

// ---------- gear ----------

export type WeaponId = 'dagger' | 'staff' | 'shortsword' | 'broadsword' | 'longsword' | 'crossbow' | 'battleaxe' | 'rapier' | 'wand' | 'fists' | 'handaxe';
export interface WeaponDef {
  id: WeaponId; name: string; dice: number; cost: number; diagonal?: boolean; ranged?: boolean; twoHanded?: boolean; casterOk?: boolean;
  shoots?: boolean; // also shoots at monsters in sight, without losing dice up close
  thrown?: boolean; // can be thrown at a monster in sight, and is then lost
  only?: HeroId[]; // only these heroes can use it
  notSold?: boolean;
}
export const WEAPONS: Record<WeaponId, WeaponDef> = {
  dagger: { id: 'dagger', name: 'Dagger', dice: 1, cost: 25, casterOk: true },
  staff: { id: 'staff', name: 'Staff', dice: 1, cost: 100, diagonal: true, twoHanded: true, casterOk: true },
  shortsword: { id: 'shortsword', name: 'Short Sword', dice: 2, cost: 150 },
  broadsword: { id: 'broadsword', name: 'Broadsword', dice: 3, cost: 250 },
  longsword: { id: 'longsword', name: 'Longsword', dice: 3, cost: 350, diagonal: true },
  crossbow: { id: 'crossbow', name: 'Crossbow', dice: 3, cost: 350, ranged: true },
  battleaxe: { id: 'battleaxe', name: 'Battle Axe', dice: 4, cost: 400, twoHanded: true },
  rapier: { id: 'rapier', name: 'Rapier', dice: 2, cost: 200, diagonal: true },
  wand: { id: 'wand', name: 'Shadow Wand', dice: 2, cost: 125, shoots: true, only: ['warlock'] },
  fists: { id: 'fists', name: 'Bare Hands', dice: 2, cost: 0, only: ['monk'], notSold: true },
  handaxe: { id: 'handaxe', name: 'Hand Axe', dice: 2, cost: 200, thrown: true },
};

export type ArmourId = 'helmet' | 'shield' | 'chainmail' | 'plate' | 'toolkit';
export interface ArmourDef { id: ArmourId; name: string; defend: number; cost: number; text: string }
export const ARMOUR: Record<ArmourId, ArmourDef> = {
  helmet: { id: 'helmet', name: 'Helmet', defend: 1, cost: 125, text: '+1 defend die.' },
  shield: { id: 'shield', name: 'Shield', defend: 1, cost: 150, text: '+1 defend die. Not with two-handed weapons.' },
  chainmail: { id: 'chainmail', name: 'Chain Mail', defend: 1, cost: 500, text: '+1 defend die.' },
  plate: { id: 'plate', name: 'Plate Armour', defend: 2, cost: 850, text: '+2 defend dice, but you move with 1 die.' },
  toolkit: { id: 'toolkit', name: 'Tool Kit', defend: 0, cost: 250, text: 'Lets you disarm traps.' },
};

export type ArtifactId = 'sunblade' | 'wardplate' | 'sparkstaff' | 'starcloak' | 'mindstone' | 'lifeflask'
  | 'twinwand' | 'homingring' | 'raiderbane' | 'echoring' | 'throwingdagger' | 'firering'
  | 'hareboots' | 'mendingbracer' | 'slipawaydust' | 'curingquill' | 'dawnwater';
export interface ArtifactDef { id: ArtifactId; name: string; text: string }
export const ARTIFACTS: Record<ArtifactId, ArtifactDef> = {
  sunblade: { id: 'sunblade', name: 'Sunblade', text: '3 attack dice, 4 against the undead. Not for the wizard.' },
  wardplate: { id: 'wardplate', name: 'Wardplate', text: 'Light enchanted armour: 4 defend dice in all, and you still move with 2 dice. Not for the wizard.' },
  sparkstaff: { id: 'sparkstaff', name: 'Spark Staff', text: '2 attack dice, attacks diagonally. The wizard can use it.' },
  starcloak: { id: 'starcloak', name: 'Star Cloak', text: '+1 defend die. Made for the wizard.' },
  mindstone: { id: 'mindstone', name: 'Mindstone', text: '+1 Mind.' },
  lifeflask: { id: 'lifeflask', name: 'Life Flask', text: 'Brings a fallen hero back with full Body, once.' },
  twinwand: { id: 'twinwand', name: 'Twin Wand', text: 'Cast two spells in the same turn.' },
  homingring: { id: 'homingring', name: 'Homing Ring', text: 'Once per quest: every hero still standing is carried back to the start.' },
  raiderbane: { id: 'raiderbane', name: 'Raiderbane', text: 'A short blade (2 attack dice) that strikes twice each turn at scamps and raiders. Not for the wizard.' },
  echoring: { id: 'echoring', name: 'Echo Ring', text: 'Once per quest, a spell you cast comes back to be cast again.' },
  // used up when used (classic rule); their effects are our own reading of the cards
  throwingdagger: { id: 'throwingdagger', name: 'Throwing Dagger', text: 'Throw it at a monster you can see: it always takes 1 Body, and can\'t defend. Used up after one throw.' },
  firering: { id: 'firering', name: 'Ember Ring', text: 'Shoots fire at a monster you can see: 2 Body, it rolls 2 dice and each 5 or 6 saves 1. Used up after one blast.' },
  // ---- third quest book ----
  hareboots: { id: 'hareboots', name: 'Hare Boots', text: 'Jump over a pit you know about: you only fall in on a black shield.' },
  mendingbracer: { id: 'mendingbracer', name: 'Mending Bracer', text: 'Once per quest, when you fall, it gives you back 2 Body at once.' },
  slipawaydust: { id: 'slipawaydust', name: 'Slipaway Dust', text: 'Throw it over yourself: this turn you can walk past monsters. Used up after one use.' },
  curingquill: { id: 'curingquill', name: 'Curing Quill', text: 'The next time poison hurts you, the quill draws it out and you lose no Body. Used up after one use.' },
  dawnwater: { id: 'dawnwater', name: 'Dawn Water', text: 'Throw it at a plain skeleton, ghoul or wrapped dead you can see: it crumbles away. Used up after one throw.' },
};

/** Artifacts that are used up (crossed off) after one use. A hero may carry several. */
export const SINGLE_USE: ArtifactId[] = ['throwingdagger', 'firering', 'slipawaydust', 'curingquill', 'dawnwater'];

// ---------- spells ----------

export type SpellGroup = 'fire' | 'air' | 'water' | 'earth';
export type SpellId = 'spark' | 'braveheart' | 'fireburst' | 'tailwind' | 'gust' | 'skyfriend'
  | 'coolspring' | 'slumber' | 'fogcloak' | 'mend' | 'stonehide' | 'rockwalk';
export interface SpellDef { id: SpellId; group: SpellGroup; name: string; target: 'monster' | 'hero'; text: string }
export const SPELLS: SpellDef[] = [
  { id: 'spark', group: 'fire', name: 'Spark', target: 'monster', text: '1 Body to a monster, unless it rolls a 5 or 6.' },
  { id: 'braveheart', group: 'fire', name: 'Brave Heart', target: 'hero', text: '+2 attack dice on the next attack.' },
  { id: 'fireburst', group: 'fire', name: 'Fire Burst', target: 'monster', text: '2 Body to a monster; it rolls 2 dice, each 5 or 6 saves 1.' },
  { id: 'tailwind', group: 'air', name: 'Tailwind', target: 'hero', text: 'Double movement dice on the next move.' },
  { id: 'gust', group: 'air', name: 'Gust', target: 'monster', text: 'A monster loses its next turn.' },
  { id: 'skyfriend', group: 'air', name: 'Sky Friend', target: 'monster', text: 'A spirit attacks one monster with 5 dice.' },
  { id: 'coolspring', group: 'water', name: 'Cool Spring', target: 'hero', text: 'Heals up to 4 Body.' },
  { id: 'slumber', group: 'water', name: 'Slumber', target: 'monster', text: 'A monster sleeps until it rolls a 6. Not the undead.' },
  { id: 'fogcloak', group: 'water', name: 'Fog Cloak', target: 'hero', text: 'The next move can pass through monsters.' },
  { id: 'mend', group: 'earth', name: 'Mend', target: 'hero', text: 'Heals up to 4 Body.' },
  { id: 'stonehide', group: 'earth', name: 'Stone Hide', target: 'hero', text: '+1 defend die until that hero next loses Body.' },
  { id: 'rockwalk', group: 'earth', name: 'Rock Walk', target: 'hero', text: 'The next move can go through walls.' },
];
export const SPELL_GROUPS: SpellGroup[] = ['fire', 'air', 'water', 'earth'];
export const GROUP_NAMES: Record<SpellGroup, string> = { fire: 'Fire', air: 'Air', water: 'Water', earth: 'Earth' };

/** Spells that bosses can cast, once each per quest. */
export type DarkSpellId = 'darkbolt' | 'summon' | 'dreamdust' | 'firestorm' | 'tempest' | 'fear' | 'escape' | 'rust' | 'command';
export const DARK_SPELLS: Record<DarkSpellId, { name: string; text: string }> = {
  darkbolt: { name: 'Dark Bolt', text: '2 Body to a hero, who rolls 2 dice: each 5 or 6 saves 1.' },
  summon: { name: 'Summon', text: 'Calls helpers next to the caster.' },
  dreamdust: { name: 'Dream Dust', text: 'A hero falls asleep until they roll a 6 (one die per Mind point).' },
  firestorm: { name: 'Firestorm', text: '3 Body to everyone else in the room; each defends.' },
  tempest: { name: 'Tempest', text: 'A hero loses their next turn.' },
  fear: { name: 'Dread', text: 'A hero is so scared that they attack with only 1 die, until they roll a 6 (one die per Mind point).' },
  command: { name: 'Puppet', text: 'A hero falls under the caster\'s control and attacks a friend beside them, until they roll a 6 (one die per Mind point).' },
  escape: { name: 'Vanish', text: 'The caster disappears and turns up somewhere else.' },
  rust: { name: 'Rust', text: "A hero's weapon rusts: it rolls 1 attack die less for the rest of the quest." },
};

/** How a hero looks: indexes into the colour lists in src/ui/heroArt.ts, and their extra (beard, helmet, hood, hat). */
export interface Look { skin: number; hair: number; cloth: number; extra: boolean; alt?: boolean } // alt: the hero's other figure (see ALTS)

/** Plain-words explanations for the spell cards. */
export const SPELL_HELP: Record<SpellId, string> = {
  spark: 'A little flame flies at one monster. It loses 1 Body, unless it is lucky and rolls a 5 or 6 on one die.',
  braveheart: 'Fills a hero with courage. Their next attack rolls 2 extra attack dice.',
  fireburst: 'A big ball of fire hits one monster for 2 Body. The monster rolls 2 dice: every 5 or 6 means it takes 1 less.',
  tailwind: 'A strong wind pushes a hero along. The next time they roll to move, they roll twice as many dice.',
  gust: 'A whirling wind spins one monster around, so it does nothing on its next turn.',
  skyfriend: 'A friendly spirit swoops down and attacks one monster with 5 attack dice. The monster defends as usual.',
  coolspring: 'Fresh, magic water heals a hurt hero by up to 4 Body. Nobody can go above their starting Body.',
  slumber: 'One monster falls asleep. It can\'t move, attack or defend until it wakes up by rolling a 6. Skeletons and other undead never sleep.',
  fogcloak: 'A cloud of mist hides a hero. On their next move they can walk right through monsters.',
  mend: 'The power of the earth heals a hurt hero by up to 4 Body. Nobody can go above their starting Body.',
  stonehide: 'A hero\'s skin turns hard as stone: +1 defend die, until the next time they lose Body.',
  rockwalk: 'A hero can walk through walls on their next move, but must end the move on an open square.',
};

// ---------- the later heroes' skills (our own) ----------

export type SkillId = 'heavyarmour' | 'challenge' | 'guard' | 'laststand' | 'secondblade' | 'flank' | 'slip'
  | 'whirlwind' | 'flyingdragon' | 'stonesense' | 'mountain' | 'river' | 'tide' | 'innerflame' | 'hellfire'
  | 'demon' | 'dreadgaze' | 'shadowwings' | 'lightfoot' | 'rousingtale' | 'lullaby' | 'mendingsong'
  | 'bear' | 'wisp' | 'wispheal' | 'bloom' | 'bloodrage' | 'strikeback' | 'whirlsteel' | 'trapsense' | 'treasurehunter' | 'dangersense';
/** passive: always on. auto: happens by itself when it can. free: a button, no action. action: a button that is the
 *  hero's action (casting a spell is an action). style: the monk's elemental style the technique belongs to. */
export interface SkillDef {
  id: SkillId; hero: HeroId; name: string; use: 'passive' | 'auto' | 'free' | 'action'; target?: 'monster' | 'hero'; text: string;
  spell?: boolean; style?: 'air' | 'earth' | 'water' | 'fire'; shares?: SkillId;
}
export const SKILLS: SkillDef[] = [
  { id: 'heavyarmour', hero: 'knight', name: 'Trained in Armour', use: 'passive', text: 'No armour slows the knight: they always move with 2 dice.' },
  { id: 'challenge', hero: 'knight', name: 'Knight\'s Challenge', use: 'auto', text: 'Once per quest, when a wandering monster appears in the knight\'s room, the knight calls it out: it appears next to the knight and attacks them instead.' },
  { id: 'guard', hero: 'knight', name: 'Shield Block', use: 'auto', text: 'Needs the shield. Once per quest, when a monster hurts a hero next to the knight, the knight blocks it: no harm done.' },
  { id: 'laststand', hero: 'knight', name: 'Tenacity', use: 'auto', text: 'Needs the shield. Once per quest, when the knight would drop to 0 Body, they stay up with 1 Body.' },
  { id: 'secondblade', hero: 'rogue', name: 'Two Blades', use: 'passive', text: 'Once a turn, after attacking with a dagger or short sword, the rogue may attack once more with a dagger (1 die).' },
  { id: 'flank', hero: 'rogue', name: 'Opportunist', use: 'passive', text: 'Once a turn, +1 attack die against a monster that stands next to another hero.' },
  { id: 'slip', hero: 'rogue', name: 'Slip Past', use: 'passive', text: 'The rogue can walk through squares with monsters in them (but not stop there).' },
  { id: 'whirlwind', hero: 'monk', style: 'air', name: 'Eye of the Storm', use: 'action', text: 'Wind: a barehanded attack on every monster next to the monk, diagonals too.' },
  { id: 'flyingdragon', hero: 'monk', style: 'air', name: 'Flying Dragon', use: 'free', text: 'Wind: this turn, jumping over a pit always works.' },
  { id: 'stonesense', hero: 'monk', style: 'earth', name: 'Speak with Stone', use: 'action', text: 'Stone: search for traps and secret doors with one action, even with monsters in sight.' },
  { id: 'mountain', hero: 'monk', style: 'earth', name: 'Mountain Strength', use: 'free', text: 'Stone: +2 attack dice on the next barehanded attack.' },
  { id: 'river', hero: 'monk', style: 'water', name: 'Spinning Torrent', use: 'auto', text: 'Water: when the monk is hurt, even on a monster\'s turn, the damage is cancelled (if the water style is ready).' },
  { id: 'tide', hero: 'monk', style: 'water', name: 'Swell', use: 'free', text: 'Water: this turn the monk can walk part of the move, take the action, then walk the rest.' },
  { id: 'innerflame', hero: 'monk', style: 'fire', name: 'Burning Spirit', use: 'action', target: 'monster', text: 'Fire: a beam straight or diagonally until a wall or closed door; every monster it passes takes 2 Body.' },
  { id: 'hellfire', hero: 'monk', style: 'fire', name: 'Endless Fire Touch', use: 'action', target: 'monster', text: 'Fire: 1 Body to a monster next to the monk, and 2 more at the end of its next turn.' },
  { id: 'demon', hero: 'warlock', spell: true, name: 'Demon Shape', use: 'action', text: 'Spell: pit traps can\'t catch the warlock, and every attack gets +1 die, until the warlock loses Body. Comes back when the warlock defeats a monster.' },
  { id: 'dreadgaze', hero: 'warlock', spell: true, name: 'Fear', use: 'action', target: 'monster', text: 'Spell: a monster attacks with only 1 die, until it rolls a 6 (one die per Mind point).' },
  { id: 'shadowwings', hero: 'warlock', spell: true, name: 'Wings of Shadow', use: 'auto', text: 'Spell, once per quest: when a monster hurts the warlock, the damage is cancelled and the warlock flies to a free square in sight.' },
  { id: 'lightfoot', hero: 'bard', name: 'Light on Their Feet', use: 'passive', text: '+1 defend die while wearing no metal armour (chain mail, plate or helmet) and no shield.' },
  { id: 'rousingtale', hero: 'bard', spell: true, name: 'Rousing Tale', use: 'action', target: 'hero', text: 'Song: another hero in sight gets +1 attack die on their next attack. Comes back when any other hero the bard can see blocks 2 hits at once.' },
  { id: 'lullaby', hero: 'bard', spell: true, name: 'Lullaby', use: 'action', target: 'monster', text: 'Song: a monster in sight falls asleep until it rolls a 6 (one die per Mind point). Mummies, zombies and skeletons don\'t listen.' },
  { id: 'mendingsong', hero: 'bard', spell: true, name: 'Mending Song', use: 'action', text: 'Song: the bard and every hero they can see get back up to 2 Body.' },
  { id: 'bear', hero: 'druid', spell: true, name: 'Bear Shape', use: 'action', text: 'Spell: +1 defend die, and +1 attack die against a monster next to the druid, until the druid loses Body. Comes back when the druid is at full Body again.' },
  { id: 'wisp', hero: 'druid', spell: true, name: 'Pixie: Seek', use: 'action', text: 'Spell, shared with Pixie: Mend: the pixie shows every trap and secret door where the druid is, even with monsters in sight.' },
  { id: 'wispheal', hero: 'druid', spell: true, shares: 'wisp', name: 'Pixie: Mend', use: 'action', target: 'hero', text: 'Spell, shared with Pixie: Seek: a hero in sight (the druid too) gets back up to 2 Body.' },
  { id: 'bloom', hero: 'druid', spell: true, name: 'Life Force', use: 'action', target: 'hero', text: 'Spell: a hero in sight (the druid too) gets back up to 4 Body.' },
  { id: 'bloodrage', hero: 'berserker', name: 'Blood Rage', use: 'action', target: 'monster', text: 'Once per quest, as the action: lose up to 2 Body and attack at once, with that many extra attack dice.' },
  { id: 'strikeback', hero: 'berserker', name: 'Strike Back', use: 'auto', text: 'Once per quest, at 5 Body or less: when a monster next to the berserker hurts them, they hit back at once.' },
  { id: 'whirlsteel', hero: 'berserker', name: 'Whirl of Steel', use: 'action', text: 'Once per quest, at 5 Body or less, as the action: one sweeping blow at every monster around the berserker, diagonals too. One attack roll; each monster defends on its own.' },
  { id: 'trapsense', hero: 'explorer', name: 'Trap Sense', use: 'passive', text: 'Once a turn, when walking up to a hidden trap, they spot it and stop. They disarm traps like a dwarf, with no tool kit.' },
  { id: 'treasurehunter', hero: 'explorer', name: 'Treasure Hunter', use: 'passive', text: 'Gold found in a treasure search is worth 25 more.' },
  { id: 'dangersense', hero: 'explorer', name: 'Danger Sense', use: 'passive', text: 'Once a turn, a falling floor or an arrow found in a treasure search is put back, and they look again.' },
];
export const skillDef = (id: SkillId) => SKILLS.find((k) => k.id === id)!;
