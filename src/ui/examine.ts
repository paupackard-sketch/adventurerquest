// Texts for the Examine cards: what each monster, piece of furniture, trap and square is.
import type { MonsterKind } from '../engine/data';
import type { FurnitureKind, TrapType } from '../engine/game';

export const MONSTER_INFO: Record<MonsterKind, string> = {
  scamp: 'A small, quick goblin-kin with big ears and a rusty knife. Weak on its own, but it runs fast and comes in packs.',
  raider: 'A big tusked raider with a heavy cleaver. Stronger and tougher than a scamp, and it hits hard.',
  skeleton: 'Old bones that walk again. Slow-witted and slow on its feet. Undead never fall asleep.',
  zombie: 'A shambling ghoul with grasping hands. Slow, but hard to hurt. Undead never fall asleep.',
  mummy: 'A dead warrior wrapped in old cloth. Very slow, very tough, and it takes two hits to bring down.',
  brute: 'A hulking, scaly brute from the marshes, with horns and a heavy club. Strong and clever enough to be dangerous.',
  darkknight: 'A warrior in black horned armour, loyal to Morvane. One of the strongest foes you will meet.',
  statue: 'A winged stone guardian that wakes when intruders come near. Very hard to hurt.',
};

export const BOSS_INFO: Record<string, string> = {
  grubb: 'The loud chief of the raiders, in a gold helmet. Tougher than any raider.',
  sildra: 'A witch who plays with fire. She casts burning spells from afar.',
  warden: 'The masked lord of the barrow, guarding its treasure. Very hard to bring down.',
  greyking: 'The pale ghost of an ancient king, bound to his barrow.',
  morvane: 'The grey sorcerer himself, Hesper\'s old rival. He casts dark spells and calls up help.',
  mist: 'A cold, grey death mist that drifts along the passages. It hurts every hero it flows over. Weapons pass straight through it: only the Sunblade or a Gust spell can stop it.',
  palerider: 'A skeleton captain of the Grey King\'s riders. Faster and much tougher than a plain skeleton.',
  grimtusk: 'A great stone guardian. It waits until everyone is in its hall, and its grey breath clouds the mind.',
  rattlejaw: 'The bony captain of the Lost Company. If his troops start to fall, he runs for the stairs.',
  gloomwatch: 'One of the Grey King\'s own guards: fast, strong and hard to hurt.',
  nettla: 'Nettla, the Hex Queen. Only fire magic can touch her, and she flees when badly hurt.',
  warstatue: 'A stone statue of a raider, blocking the passage. Strike it and your weapon shatters!',
};

export const FURNITURE_INFO: Record<FurnitureKind, [string, string]> = {
  table: ['Table', 'A heavy wooden table. You can\'t walk over it.'],
  rack: ['Weapon rack', 'A rack of old weapons, rusty and blunt.'],
  tomb: ['Tomb', 'A stone tomb. Better not wake whoever lies inside.'],
  bookcase: ['Bookcase', 'Dusty shelves full of old books.'],
  throne: ['Throne', 'A grand seat for whoever rules this place.'],
  altar: ['Altar', 'A dark stone altar. It feels cold to stand near.'],
  bench: ['Workbench', 'A bench with tools, jars and bottles on it.'],
  cupboard: ['Cupboard', 'A tall wooden cupboard with creaky doors.'],
  fireplace: ['Fireplace', 'A fireplace with a crackling fire.'],
  statue: ['Statue', 'A carved stone figure. This one does not move.'],
  well: ['Well', 'An old well. You hear water far below.'],
  forge: ['Dwarven forge', 'A great forge where dwarves made the finest weapons. Burning embers fly out: a hero who ends a turn in this room may get burnt (not Tilda, who knows forges well).'],
};

export const TRAP_INFO: Record<TrapType, [string, string]> = {
  pit: ['Pit trap', 'A hole in the floor. Falling in costs 1 Body and ends the move. A hero in a pit rolls 1 less die. You can jump over a pit you know about.'],
  spear: ['Spear trap', 'Spears shoot out of the wall. A hero who steps here rolls one combat die and loses 1 Body unless it shows a shield.'],
  stones: ['Loose rocks', 'Rocks fall here whenever someone walks by: roll a die, and 4, 5 or 6 costs 1 Body (only a 6 with a helmet). Nothing gets blocked.'],
  needle: ['Trapped chest', 'A poisoned needle hides in the lock. Searching this room for treasure before the trap is disarmed hurts the searcher.'],
  gas: ['Trapped chest', 'A puff of poison gas waits inside. Searching this room for treasure before the trap is disarmed hurts the searcher.'],
  closing: ['Loose ceiling block', 'A huge block hangs above. Once every hero has gone past, it falls and closes the way for good.'],
  block: ['Falling stones', 'Stones fall from the ceiling: the hero is pushed back and the square is blocked by rubble for good.'],
  blast: ['Trapped chest', 'The lock is rigged to explode. Searching this room for treasure before the trap is disarmed hurts the searcher.'],
};

export const CELL_INFO: Record<string, [string, string]> = {
  '#': ['Wall', 'Solid rock and brick.'],
  '.': ['Room floor', 'The floor of a room.'],
  ',': ['Corridor', 'A narrow passage between rooms.'],
  'S': ['Room floor', 'Where the heroes came in.'],
  '+': ['Door', 'A closed door. Walk into it to open it.'],
  '/': ['Open door', 'An open doorway.'],
  '>': ['Stairs', 'The way out of the dungeon.'],
  'x': ['Rubble', 'Fallen stones block the way.'],
  '=': ['Wall', 'Solid rock and brick.'], // secret doors look like wall until found
  'I': ['Iron door', 'The great iron door you came in by. It has shut behind you.'],
  'E': ['Exit door', 'A wooden door in the outer wall: the way out of this part of the dungeon.'],
  'F': ['Exit door', 'A wooden door in the outer wall. Is it really the way out?'],
};
