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
  scamp: { kind: 'scamp', name: 'Gnoll Scamp', move: 10, attack: 2, defend: 1, body: 1, mind: 1, sprite: 'gnoll', frameW: 12, frameH: 15 },
  raider: { kind: 'raider', name: 'Brute Raider', move: 8, attack: 3, defend: 2, body: 1, mind: 2, sprite: 'brute', frameW: 12, frameH: 16 },
  skeleton: { kind: 'skeleton', name: 'Skeleton', move: 6, attack: 2, defend: 2, body: 1, mind: 0, sprite: 'skeleton', frameW: 12, frameH: 15 },
  zombie: { kind: 'zombie', name: 'Ghoul', move: 5, attack: 2, defend: 3, body: 1, mind: 0, sprite: 'ghoul', frameW: 12, frameH: 14 },
  mummy: { kind: 'mummy', name: 'Wrapped Dead', move: 4, attack: 3, defend: 4, body: 2, mind: 0, sprite: 'undead', frameW: 12, frameH: 16 },
  brute: { kind: 'brute', name: 'Marsh Brute', move: 6, attack: 3, defend: 3, body: 2, mind: 3, sprite: 'gnoll_guard', frameW: 12, frameH: 16 },
  darkknight: { kind: 'darkknight', name: 'Dread Guard', move: 7, attack: 4, defend: 4, body: 3, mind: 3, sprite: 'guard', frameW: 12, frameH: 16 },
  statue: { kind: 'statue', name: 'Stone Sentinel', move: 6, attack: 4, defend: 5, body: 3, mind: 4, sprite: 'statue', frameW: 12, frameH: 15 },
};

export type PotionKind = 'healing' | 'strength' | 'shielding' | 'frenzy';

export const POTIONS: Record<PotionKind, { name: string; text: string }> = {
  healing: { name: 'Healing Draught', text: 'Heals 1 die of Body.' },
  strength: { name: 'Bull Tonic', text: '+2 attack dice on your next attack.' },
  shielding: { name: 'Ironbark Tea', text: '+2 defend dice the next time you defend.' },
  frenzy: { name: 'Frenzy Brew', text: 'Attack twice this turn.' },
};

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
