// The campaign: which quests are done, and what the party carries between quests.
import { ARMOUR, CLASSIC_PARTY, heroDef, helperDef, KEEP_HELPER, MOST_HELPERS, type HelperId, SHOP_POTIONS, WEAPONS, type ArmourId, type HeroId, type PotionKind, type SpellGroup, type WeaponId } from './data';
import { artifactOk, defaultSpells, helpersMayCome, kitsAfter, startingKits, type GameState, type Kit, type Quest } from './game';

/** A helper from the tavern. `paid`: comes along on the next quest; otherwise waiting to hear if they are kept. */
export interface Hired { id: HelperId; with: HeroId; paid: boolean }

export interface Campaign {
  version: 1;
  wrenGroup: SpellGroup;
  party?: HeroId[]; // the four heroes chosen at the start (older saves: the first box's four)
  kits: Kit[];
  bench?: Kit[]; // heroes who stay at home, with their gold and gear
  helpers?: Hired[];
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
  if (helpersMayCome(game.quest)) { // hired for one quest: whoever is left may be kept
    const wolf = (c.helpers ?? []).filter((h) => h.id === 'wolf'); // stays with the druid, and is well again even after a fall
    c.helpers = [...(game.allies ?? []).flatMap((a) => (a.hire && a.hire !== 'wolf' ? [{ id: a.hire, with: c.kits[a.follows].id, paid: false }] : [])), ...wolf];
  }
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

// ---------- the tavern ----------

export const payingHelpers = (c: Campaign) => (c.helpers ?? []).filter((h) => h.paid);

/** Who goes along on this quest (none when the heroes start as prisoners: then the helpers wait in town). */
export const helpersFor = (c: Campaign, q: Quest): { id: HelperId; follows: number }[] =>
  helpersMayCome(q) ? payingHelpers(c).map((h) => ({ id: h.id, follows: Math.max(0, c.kits.findIndex((k) => k.id === h.with)) })) : [];

export function whyNotHire(c: Campaign, kit: Kit, id: HelperId): string | null {
  if (payingHelpers(c).length >= MOST_HELPERS) return 'The party is full';
  return kit.gold < helperDef(id).cost ? 'Not enough gold' : null;
}

/** The gold is gone for good, whatever happens. */
export function hire(c: Campaign, kit: Kit, id: HelperId): boolean {
  if (whyNotHire(c, kit, id)) return false;
  kit.gold -= helperDef(id).cost;
  c.helpers = [...(c.helpers ?? []), { id, with: kit.id, paid: true }];
  return true;
}

export const keeperOf = (c: Campaign, h: Hired): Kit => c.kits.find((k) => k.id === h.with) ?? c.kits[0];

export function keepHelper(c: Campaign, h: Hired): boolean {
  const kit = keeperOf(c, h);
  if (h.paid || kit.gold < KEEP_HELPER || payingHelpers(c).length >= MOST_HELPERS) return false;
  kit.gold -= KEEP_HELPER;
  h.with = kit.id;
  h.paid = true;
  return true;
}

// ---------- the druid's wolf ----------

export const wolfComes = (c: Campaign) => (c.helpers ?? []).some((h) => h.id === 'wolf');
export function whyNoWolf(c: Campaign): string | null {
  if (!c.kits.some((k) => k.id === 'druid')) return 'Only with the druid';
  return payingHelpers(c).length >= MOST_HELPERS ? 'The party is full' : null;
}
/** The wolf costs nothing and comes along on every quest until it is left at home. It takes one of the helpers' places. */
export function callWolf(c: Campaign, along: boolean): boolean {
  if (along === wolfComes(c) || (along && whyNoWolf(c))) return false;
  c.helpers = along ? [...(c.helpers ?? []), { id: 'wolf', with: 'druid', paid: true }] : c.helpers!.filter((h) => h.id !== 'wolf');
  return true;
}

// ---------- the home base ----------

/** Puts another hero in a place of the party. Whoever leaves stays at home with their gold and gear. */
export function swapHero(c: Campaign, slot: number, id: HeroId): string[] {
  const out = c.kits[slot];
  if (out.id === id) return [];
  const other = c.kits.findIndex((k) => k.id === id);
  if (other >= 0) { // both are in the party: they change places
    [c.kits[slot], c.kits[other]] = [c.kits[other], out];
  } else {
    const sp = defaultSpells(c.wrenGroup);
    const kit = c.bench?.find((k) => k.id === id) ?? startingKits(sp.wren, sp.ossian, [id])[0];
    c.bench = [...(c.bench ?? []).filter((k) => k.id !== id), out];
    c.kits[slot] = kit;
    if (out.id === 'druid') c.helpers = c.helpers?.filter((h) => h.id !== 'wolf'); // the wolf stays home with the druid
    for (const h of c.helpers ?? []) if (h.with === out.id) h.with = id; // their helpers follow the new hero
  }
  c.party = c.kits.map((k) => k.id);
  return bringSunblade(c);
}

/** Some quests can't be won without the Sunblade, so it never stays at home while someone in the party can use it. */
function bringSunblade(c: Campaign): string[] {
  const has = (k: Kit) => k.artifacts.includes('sunblade');
  if (c.kits.some((k) => has(k) && artifactOk(k.id, 'sunblade'))) return [];
  const holder = [...c.kits, ...(c.bench ?? [])].find(has);
  if (!holder) return [];
  const taker = c.kits.find((k) => artifactOk(k.id, 'sunblade'));
  if (!taker) return ['Nobody in this party can use the Sunblade. Some quests need it!'];
  holder.artifacts = holder.artifacts.filter((a) => a !== 'sunblade');
  taker.artifacts.push('sunblade');
  return [`${taker.name || heroDef(taker.id).name} now carries the Sunblade.`];
}
