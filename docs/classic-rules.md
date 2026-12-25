# AdventurerQuest: classic rules spec (what the code must do)

*2026-12-25. Numbers match the 1989 family dungeon board game (US edition) so the game plays like the classic.
The source of every number is in the research notes: Lucky Pixel Dungeon repo,
`docs/research/heroquest-research.md`, sections 1 and 4 (shared copy in
`Shared Library\reference\heroquest\notes\rules-research.md`). The names and wording here are our own;
never copy card text.*

## Turn order

1. Each hero in seat order: **move, then one action**, or **one action, then move**.
2. Then the dungeon side: every monster that has been seen moves and acts.
3. Free at any time in your own turn: open a door you stand next to, pick up an item, drink a potion.

## Movement

- Heroes roll **2d6** squares (plate armour: 1d6). Monsters move their fixed Move value, and may stop short.
- No diagonal moves and no entering the same square twice in a move. Heroes may pass through other heroes, but
  nobody ends on an occupied square.
- Monsters can't open doors, pass through heroes, search, or spring hidden traps.

## Seeing

- A room is shown when a door to it is opened or a hero stands in it; a corridor stretch is shown when a hero
  has line of sight along it.
- Line of sight: a straight unblocked line. Walls, closed doors and figures block it.

## Combat dice (classic odds)

One combat die has 6 faces: **3 hit** faces, **2 hero-shield** faces and **1 monster-shield** face. Our own art
draws them as a sword, a round shield and a dark shield.

- The attacker rolls their Attack dice; each hit face is a hit.
- The defender rolls their Defend dice. A hero blocks one hit per hero-shield face; a monster blocks one hit per
  monster-shield face.
- Each hit left costs 1 Body. At 0 Body a monster dies.
- A hero at 0 Body is down. They can be saved only by a healing potion or spell used before their next turn;
  otherwise they are out of the quest, and their items can be picked up by a hero in the same room.
- Melee needs an orthogonally adjacent target; the staff (and the caster's artifact staff) also reach
  diagonally. Ranged weapons can't hit an adjacent target. Fighting from a pit: 1 fewer attack die.

## Heroes

| Hero | Role | Attack | Defend | Body | Mind | Start gear | Special |
|---|---|---|---|---|---|---|---|
| Bram | strong warrior | 3 | 2 | 8 | 2 | broadsword | |
| Tilda | stout fighter | 2 | 2 | 7 | 3 | short sword | disarms traps without a tool kit; only the monster-shield face fails |
| Wren | nimble half-caster | 2 | 2 | 6 | 4 | short sword | 1 spell group |
| Ossian | spellcaster | 1 | 2 | 4 | 6 | dagger | 3 spell groups; no armour except caster items; no big weapons |

Sprites: Bram = Warrior, Tilda = Duelist, Wren = Huntress, Ossian = Mage (SPD sheets).

## Spells

Four groups of three, each spell once per quest. Ossian picks a group, then Wren picks one, then Ossian takes
the other two. Healing never goes above starting Body. A spell needs a visible target, or the caster.

| Group | Spell (our name) | Effect |
|---|---|---|
| Fire | Spark | 1 Body to a monster, unless it rolls a 5 or 6 on one die |
| Fire | Brave Heart | a hero gets +2 attack dice on their next attack |
| Fire | Fire Burst | 2 Body to a monster; it rolls 2 dice and each 5 or 6 cancels 1 |
| Air | Tailwind | a hero rolls double movement dice on their next move |
| Air | Gust | one monster loses its next turn |
| Air | Sky Friend | opens any door, or attacks one visible monster with 5 dice |
| Water | Cool Spring | heal up to 4 Body |
| Water | Slumber | a monster can't move, attack or defend until it rolls a 6 (one die per Mind point, each turn; no effect on undead) |
| Water | Fog Cloak | a hero's next move may pass through monsters |
| Earth | Mend | heal up to 4 Body |
| Earth | Stone Hide | +1 defend die until that hero next loses Body |
| Earth | Rock Walk | walk through walls on the next move (ending inside rock = lost) |

Enemy spells (bosses carry a fixed few per quest): summon raiders, summon undead, vanish, gust, command, fear
(attacks drop to 1 die), slumber, room fire (3 Body to everyone else in the room, defend allowed, not in
corridors), fire burst. Command, fear and slumber are broken by a 6 on one die per Mind point.

## Monsters (classic stat lines, Pixel Dungeon sprites to pick)

| Role | Move | Attack | Defend | Body | Mind | SPD sprite (first pick) |
|---|---|---|---|---|---|---|
| Small fast raider | 10 | 2 | 1 | 1 | 1 | gnoll (or rat) |
| Common raider | 8 | 3 | 2 | 1 | 2 | gnoll_guard / brute |
| Skeleton | 6 | 2 | 2 | 1 | 0 | skeleton |
| Zombie | 5 | 2 | 3 | 1 | 0 | ghoul |
| Mummy | 4 | 3 | 4 | 2 | 0 | wraith or undead |
| Swamp brute | 6 | 3 | 3 | 2 | 3 | brute / shaman |
| Armoured dark warrior | 7 | 4 | 4 | 3 | 3 | guard / monk |
| Living statue | 6 | 4 | 5 | 3 | 4 | statue / golem |
| Boss caster | 8 | 2 | 4 | 3-4 | 6 | warlock / necromancer |

Undead (Mind 0) ignore mind effects. A monster acts once a turn: attack or cast.

## Searching (one action each)

- **Treasure:** once per hero per room. Draw from the treasure deck, unless the quest notes say what is there.
- **Traps:** shows every trap the hero can see.
- **Secret doors:** shows every secret door in the hero's room or corridor stretch.
- **Disarm:** a found trap next to you. With a tool kit, roll 1 die: only a hit face fails (Tilda: only the
  monster-shield face fails). A failed disarm springs the trap.

## Traps

- **Pit:** 1 Body, ends the move. Once found it can be jumped (needs 2 squares of movement; roll 1 die, a hit face
  means you fall in).
- **Falling block:** 3 combat dice of damage, no defence; then the square is blocked for good.
- **Spear:** roll 1 die, a hit face costs 1 Body; then it's gone.
- **Chest traps** (poison needle, gas, dart, explosive latch): spring if you search for treasure before searching
  for traps.

## Treasure deck (24 cards; a drawn card goes back under the deck)

- 6 wandering monster (the quest names which kind; it appears next to the hero and attacks at once);
- 4 hazard (2 arrow: 1 Body unless blocked; 2 fall: 1 Body);
- 6 gold and gems (2 x 15, 2 x 25, 2 gems worth 50);
- 6 potions (3 healing: 1d6 Body; 1 strength: +2 attack dice on the next attack; 1 shielding: +2 defend dice on
  the next defence; 1 frenzy: two attacks this turn);
- 2 more, our own choice (the classic count is 24, but only 22 are known).

## Armoury (between quests; always in stock)

| Item | Gold | Effect |
|---|---|---|
| Dagger | 25 | 1 attack die; can be thrown once at a visible monster |
| Staff | 100 | 1 attack die; reaches diagonally; no shield; caster may use |
| Short sword | 150 | 2 attack dice |
| Broadsword | 250 | 3 attack dice |
| Longsword | 350 | 3 attack dice; reaches diagonally (editions differ; our choice) |
| Crossbow | 350 | 3 attack dice, ranged, not at an adjacent target |
| Battle axe | 400 | 4 attack dice; no shield |
| Shield | 150 | +1 defend die; not with battle axe or staff |
| Helmet | 125 | +1 defend die |
| Chain mail | 500 | +1 defend die |
| Plate armour | 850 | +2 defend dice; move with 1d6 only |
| Tool kit | 250 | lets a hero disarm traps |

## Between quests

- Body, Mind and spells refill after a successful quest.
- Gold and artifacts carry over; ordinary potions found in the quest are kept until used.
- After every third quest won: a gold bonus.
- Artifacts: our own set of ten, doing jobs like the classic's (a heavy enchanted armour, a revive elixir, a
  holy sword strong against undead, a recall ring, and so on); named and worded by us.

## Quests

Our own maps and stories, built the way the classic's quests are:

- one goal (kill a boss, rescue someone, find an item, escape);
- about 15-25 monsters;
- two to five lettered notes (special monsters, set treasure, a twist);
- one wandering monster kind;
- a reward.

The first quest has no traps or secret doors and teaches teamwork. Quests are JSON files in `src/quests/`.
