// The campaign: which quests are done, and what the party carries between quests.
import { ARMOUR, CLASSIC_PARTY, heroDef, SHOP_POTIONS, WEAPONS, type ArmourId, type HeroId, type PotionKind, type SpellGroup, type WeaponId } from './data';
import { defaultSpells, kitsAfter, startingKits, type GameState, type Kit } from './game';

export interface Campaign {
  version: 1;
  wrenGroup: SpellGroup;
  party?: HeroId[]; // the four heroes chosen at the start (older saves: the first box's four)
  kits: Kit[];
  completed: string[]; // quest ids
  current: number; // index of the next quest to play
}

export const CHAMPION_BONUS = 100; // gold each, after every third quest won (our own number)

export function newCampaign(wrenGroup: SpellGroup = 'earth', party: HeroId[] = CLASSIC_PARTY): Campaign {
  const sp = defaultSpells(wrenGroup);
  return { version: 1, wrenGroup, party: [...party], kits: startingKits(sp.wren, sp.ossian, party), completed: [], current: 0 };
}

/** Applies a finished quest. A lost quest changes nothing: the party tries again with what it had. */
export function finishQuest(c: Campaign, game: GameState, questIndex: number, questCount: number, reward = 0): string[] {
  const notes: string[] = [];
  if (game.result !== 'won') return notes;
  const firstTime = !c.completed.includes(game.quest.id);
  c.kits = kitsAfter(game, c.kits);
  if (firstTime) {
    c.completed.push(game.quest.id);
    if (reward) {
      c.kits.forEach((k) => (k.gold += reward));
      notes.push(`Reward: ${reward} gold for each hero.`);
    }
    if (c.completed.length % 3 === 0) {
      c.kits.forEach((k) => (k.gold += CHAMPION_BONUS));
      notes.push(`Champion bonus: ${CHAMPION_BONUS} gold for each hero!`);
    }
  }
  c.current = Math.min(questCount - 1, Math.max(c.current, questIndex + 1));
  return notes;
}

export type ShopItem = { kind: 'weapon'; id: WeaponId } | { kind: 'armour'; id: ArmourId } | { kind: 'potion'; id: PotionKind };
const potionCost = (id: PotionKind) => SHOP_POTIONS.find((p) => p.id === id)?.cost ?? 0;

/** Why a hero can't buy an item, or null if they can. */
export function whyNot(kit: Kit, item: ShopItem): string | null {
  const wizard = kit.id === 'ossian';
  const def = heroDef(kit.id);
  if (item.kind === 'potion') return kit.gold < potionCost(item.id) ? 'Not enough gold' : null;
  if (item.kind === 'weapon') {
    const w = WEAPONS[item.id];
    if (kit.weapon === item.id) return 'Already has it';
    if (wizard && !w.casterOk) return 'Too heavy for a wizard';
    if ((def.weapons && !def.weapons.includes(item.id)) || (w.only && !w.only.includes(kit.id))) return `Not for the ${def.role.toLowerCase()}`;
    if (w.twoHanded && kit.armour.includes('shield')) return 'Needs both hands (has a shield)';
    if (kit.gold < w.cost) return 'Not enough gold';
    return null;
  }
  const a = ARMOUR[item.id];
  if (kit.armour.includes(item.id)) return 'Already has it';
  if (wizard && item.id !== 'toolkit') return 'Wizards wear no armour';
  if (def.armour && !def.armour.includes(item.id)) return `Not for the ${def.role.toLowerCase()}`;
  if (item.id === 'shield' && WEAPONS[kit.weapon].twoHanded) return 'Weapon needs both hands';
  if (item.id === 'plate' && kit.armour.includes('chainmail')) return 'Already wears chain mail';
  if (item.id === 'chainmail' && kit.armour.includes('plate')) return 'Already wears plate';
  if (kit.gold < a.cost) return 'Not enough gold';
  return null;
}

export function buy(kit: Kit, item: ShopItem): boolean {
  if (whyNot(kit, item)) return false;
  if (item.kind === 'potion') {
    kit.gold -= potionCost(item.id);
    kit.potions.push(item.id);
  } else if (item.kind === 'weapon') {
    kit.gold -= WEAPONS[item.id].cost;
    kit.weapon = item.id;
  } else {
    kit.gold -= ARMOUR[item.id].cost;
    kit.armour.push(item.id);
  }
  return true;
}
