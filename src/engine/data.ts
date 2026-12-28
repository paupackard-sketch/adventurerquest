// Classic numbers: see docs/classic-rules.md. Names are our own.

export type HeroId = 'bram' | 'tilda' | 'wren' | 'ossian';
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
}

export const HEROES: HeroDef[] = [
  { id: 'bram', name: 'Bram', role: 'Warrior', attack: 3, defend: 2, body: 8, mind: 2, weapon: 'broadsword', sprite: 'warrior' },
  { id: 'tilda', name: 'Tilda', role: 'Stalwart', attack: 2, defend: 2, body: 7, mind: 3, weapon: 'short sword', sprite: 'duelist' },
  { id: 'wren', name: 'Wren', role: 'Ranger', attack: 2, defend: 2, body: 6, mind: 4, weapon: 'short sword', sprite: 'huntress' },
  { id: 'ossian', name: 'Ossian', role: 'Wizard', attack: 1, defend: 2, body: 4, mind: 6, weapon: 'dagger', sprite: 'mage' },
];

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

// ---------- sprites (frame sizes from SPD's sprite classes) ----------

export const SPRITE_FRAMES: Record<string, [number, number]> = {
  gnoll: [12, 15], brute: [12, 16], skeleton: [12, 15], ghoul: [12, 14], undead: [12, 16], gnoll_guard: [12, 16],
  guard: [12, 16], statue: [12, 15], warlock: [12, 15], king: [16, 16], necromancer: [16, 16], golem: [17, 19],
  monk: [15, 14], elemental: [12, 14], succubus: [12, 15], shaman: [12, 15], rat: [16, 15], thief: [12, 13],
  wraith: [14, 15], bat: [15, 15], spinner: [16, 16], scorpio: [18, 17],
};

// ---------- gear ----------

export type WeaponId = 'dagger' | 'staff' | 'shortsword' | 'broadsword' | 'longsword' | 'crossbow' | 'battleaxe';
export interface WeaponDef { id: WeaponId; name: string; dice: number; cost: number; diagonal?: boolean; ranged?: boolean; twoHanded?: boolean; casterOk?: boolean }
export const WEAPONS: Record<WeaponId, WeaponDef> = {
  dagger: { id: 'dagger', name: 'Dagger', dice: 1, cost: 25, casterOk: true },
  staff: { id: 'staff', name: 'Staff', dice: 1, cost: 100, diagonal: true, twoHanded: true, casterOk: true },
  shortsword: { id: 'shortsword', name: 'Short Sword', dice: 2, cost: 150 },
  broadsword: { id: 'broadsword', name: 'Broadsword', dice: 3, cost: 250 },
  longsword: { id: 'longsword', name: 'Longsword', dice: 3, cost: 350, diagonal: true },
  crossbow: { id: 'crossbow', name: 'Crossbow', dice: 3, cost: 350, ranged: true },
  battleaxe: { id: 'battleaxe', name: 'Battle Axe', dice: 4, cost: 400, twoHanded: true },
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
export interface Look { skin: number; hair: number; cloth: number; extra: boolean }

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
