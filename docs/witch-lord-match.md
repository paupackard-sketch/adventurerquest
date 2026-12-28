# The third quest book: The Grey King Rises

*2026-12-28. A match sheet for ten quests after the classic expansion "Return of the Witch Lord": the same goals
and twists, the same monster counts and traps, on 26x19 boards. Maps, names, notes and story text are to be our
own.*

**Monster names** are as in [classic-match.md](classic-match.md): goblin = `scamp`, orc = `raider`,
the one-eyed swamp creature = `brute`, chaos warrior = `darkknight`, gargoyle = `statue`. Skeleton, zombie and
mummy keep their kinds. This book is almost all undead and `darkknight`.

**Rewards:** the original pays no gold for finishing any of these quests. All gold comes from the notes, and the
book says large chest treasures are divided among the surviving heroes (`shared: true`).

## Story mapping

| Original | Ours |
|---|---|
| Return of the Witch Lord (the book) | The Grey King Rises (`pack`) |
| The Witch Lord | the Grey King (already in quests 12 and 14) |
| Mentor / Zargon | Old Hesper / Morvane |
| The Spirit Blade | the Sunblade (already an artifact) |
| The Emperor, the Empire, the Grand Palace | Queen Isaveth, the queen's lands, the queen's hall |
| Loretome (the book of lore) | the Long Chronicle |
| Kalos, the fallen city | Oldmere |
| High Throne of Kalos | the Ashen Throne |
| Plains of Death | the Cinder Flats |
| The Black Banner | the Night Flag |
| Skulmar, Captain of the Forgotten Legion | Captain Rattlejaw of the Lost Company |
| Kessandria, the Witch Queen | Nettla, the Hex Queen |
| Spirit Riders | the Pale Riders |
| King Agrain, Keys of Agrain | King Oswin, Oswin's Keys |
| Bellthor, the gargoyle guardian | Grimtusk |
| Doomguard | the Gloom Watch |
| Borin's Armor, Orc's Bane, Ring of Return | Wardplate, Raiderbane, Homing Ring (already in the game) |
| Sacred Water | Dawn Water |
| Arm Band of Healing | Mending Bracer |
| Rabbit Boots | Hare Boots |
| Dust of Disappearance | Slipaway Dust |
| Anti-poison Quill | Curing Quill |
| Magical Throwing Dagger | Throwing Dagger (already in the game, but see below) |
| Potions of Restoration, Dexterity, Battle; Venom Antidote | Hearth Ale, Quickstep Tonic, Battle Brew, Venom Cure (already in the shop) |

## Rules and components the book adds

**General**
- The quests are played in order. Body and Mind are restored in full between quests.
- A quest starts either at an iron door on the board edge (heroes line up outside it and ask for it to be opened)
  or on the spiral stairway. It ends by a wooden exit door on the board edge or by reaching a spiral stairway.
  An exit door appears only once a hero looks down its corridor, and opens like a normal door unless a note says
  otherwise.
- Large chest treasures are divided among the surviving heroes.
- Heroes may give artifacts to each other.

**Alchemist's shop** (between quests only; all four are already in `SHOP_POTIONS`)

| Potion | Gold | Effect |
|---|---|---|
| Restoration | 500 | Restores 1 lost Body and 1 lost Mind. |
| Venom Antidote | 300 | Heals up to 2 Body lost to poison needles or poison darts only. |
| Dexterity | 100 | +5 squares on the next movement roll, or one sure pit jump. Only one such potion per turn. |
| Battle | 200 | Re-roll your attack dice once, after a weak roll. |

**New artifact cards**

| Card | Effect |
|---|---|
| Magical Throwing Dagger | Thrown at a monster the hero can see: always 1 Body, no defence roll. Used up. |
| Rabbit Boots | Jump over one discovered trap per turn: 1 combat die, anything but a black shield succeeds. On a black shield the trap springs with its normal damage. |
| Arm Band of Healing | Restores 2 lost Body, once per quest. Can be used at once on falling to 0 Body, if not yet used that quest. |
| Dust of Disappearance | Thrown on any hero: they may move past monsters on their next turn. Used up. |
| Anti-poison Quill | Used at once by its owner: restores the Body just lost to any poison. Used up. |

**Spell scrolls** (any hero may use one; used up)

| Scroll | Effect | Our spell |
|---|---|---|
| Heal Body | A hero, self included, regains up to 4 Body, never above the start value. | `mend` |
| Courage | A hero's next attack rolls 2 extra dice. Lost as soon as that hero sees no monster. | `braveheart` |
| Fire of Wrath | 1 Body to a monster, unless it rolls 5 or 6 on one die. | `spark` |
| Ball of Flame | 2 Body to a monster; it rolls 2 dice, each 5 or 6 saves 1. | `fireburst` |
| Pass Through Rock | A hero's next move may go through walls. Ending the move in solid rock (shaded areas) traps them for good. | `rockwalk` |

**New tiles**
- **Iron entrance door** and **wooden exit door**.
- **Throne room**: a large tile, 5 squares by 6 on the map, with a throne and a skull floor.
- **Coffins** (4): used as tombs; may hold an undead, treasure or a trap.
- **Blocked squares** (6).
- **Revolving room** (quest 2): a tile covering two rooms and part of a third.
- **Death mist** (quest 3): a single moving square.

**Monsters:** the book has no monster chart and no new monster types. It adds figures only (8 skeletons,
4 mummies, 4 zombies). Ordinary monsters use the base chart; stat lines for the special ones are in the quest
details. Some maps show more of a kind than the figures allow (quest 1: 21 skeletons, quest 6: 24), so place
everything the map shows.

## The quests

Counts were read from enlarged crops of the printed maps. Blocked squares are not counted as traps.
"Stairs" = spiral stairway.

| # | Our title | Goal (`win`) | Monsters | Traps and doors | Notes and twists | Start / exit | Wanderer | Reward each |
|---|---|---|---|---|---|---|---|---|
| w1 | The Black Gate | leave by the exit | 21 skeleton, 6 zombie, 6 mummy, 4 darkknight (37) | 3 pit, 6 spear, 2 secret doors, 2 false doors | A false doors. B chest 200 gold. C four ambush rooms wake together. D 2 Slipaway Dust. | iron door / exit door | darkknight | 0 |
| w2 | The Frozen Halls | reach the stairs | 4 skeleton (Pale Riders), 6 zombie, 6 mummy, 3 darkknight (19) | 1 spear, 1 needle chest, 7 secret doors | A revolving room. B Dawn Water. C chest 300 gold, needle 3 Body. D tomb mist destroys Wardplate and Raiderbane. E Pale Riders. | iron door / stairs | zombie | 0 |
| w3 | The Hushed Passages | leave by the exit | 12 skeleton, 6 zombie, 6 mummy (24) | 2 pit, 5 spear, 1 dart chest, 2 secret doors | A death mist. B chest: dart 1 Body, 2 Throwing Daggers. C chest 100 gold and a healing potion (up to 4). D the Sunblade, if lost. | iron door / exit door | skeleton | 0 |
| w4 | The Looking Halls | take Oswin's Keys, then leave by the exit | 7 skeleton, 4 zombie, 7 mummy, 4 of them room guards (18) | 1 spear, 3 secret doors, 4 vanishing doors | A killing a guard removes a door. B 2 scrolls and 4 keys (200 gold each). | iron door / exit door | mummy | 0 |
| w5 | Grimtusk's Door | face Grimtusk together; ends in capture | 12 skeleton, 6 zombie, 5 mummy, 3 darkknight, 1 statue (Grimtusk) (27) | 1 pit, 13 spear, 1 secret door, 1 door that vanishes | A two chests of 500 gold. B Grimtusk. No way to win: all heroes are captured. | iron door / none | skeleton | 0 |
| w6 | The Prison Below | free both captives, then reach the stairs | 24 skeleton, 6 zombie, 6 mummy, 4 darkknight (40), plus the Grey King (vanishes) | 2 pit, 4 spear, 4 secret doors | Two heroes start in a cell, two chained. All gear and gold taken. C chest with the captives' gear. D hidden stairs. | cell / stairs | skeleton | 0 |
| w7 | The Lost Company | leave by the exit | 12 skeleton, 6 zombie, 4 mummy, 3 darkknight, Rattlejaw (26) | 4 pit, 7 spear, 3 secret doors | A frozen legion in the middle room. B the ice breaks. C Rattlejaw; drops Hare Boots and a Pass Through Rock scroll. | stairs / exit door | darkknight | 0 |
| w8 | The Crumbling Caves | leave by the exit | 9 skeleton, 5 zombie, 3 mummy, 2 darkknight (19), plus 2 undead per Morvane turn | 11 falling block, 3 pit, 1 spear, 1 needle chest, no secret doors | X new undead. A 360 gold and 2 Curing Quills. B empty chest. C 2 scrolls. D chest: needle 3 Body, 2 shortswords, 2 longswords. | stairs / exit door | darkknight | 0 |
| w9 | The Last Door | reach the stairs | 14 skeleton, 5 zombie, 4 mummy, 4 darkknight (27, of them 4 Gloom Watch), plus Nettla | 2 pit, 9 spear, 2 secret doors | A 240 gold and Mending Bracer. B 2 Throwing Daggers. C Nettla, who flees. | iron door / stairs | darkknight | 0 |
| w10 | The Grey King's Court | defeat `greyking`; `reach: false` | the Grey King, 12 skeleton, 4 zombie, 5 mummy, 4 darkknight (2 Gloom Watch), 4 raider statues (25 foes, the King and 4 statues) | 7 pit, 6 spear, 3 secret doors | A statues that break weapons. B 2 healing potions (up to 4). C the throne room; 500 gold under the throne. | stairs / none | mummy | 0 |

## Per-quest details

### w1 The Black Gate
Story: the outer gate of the King's stronghold stands open and many creatures have just gone in; the heroes must
work through the tunnels to the inner gate.
- **A:** the two doors marked A are false and never open (one in the top corridor, one in the bottom corridor,
  both by the left corner).
- **B:** first treasure search in the room: a chest with 200 gold.
- **C:** four rooms (all on the left side) hold an ambush. When a hero first enters any one of them, every monster
  in all four acts and every door of the four opens at once.
- **D:** first search: 2 pouches of Slipaway Dust above the fireplace; they can go to 2 heroes.

### w2 The Frozen Halls
Story: icy passages where the King's skeleton cavalry leaders sleep, waiting to be called again.
- **A, revolving room:** placed as soon as any of the doors numbered 1 to 4 opens. It makes one large room.
  A hero trying to leave rolls 1 red die first: 1-2 door 1, 3 door 2, 4-5 door 3, 6 door 4.
- **B:** first search: a vial of Dawn Water behind a book in the cupboard. It destroys one ordinary skeleton,
  zombie or mummy.
- **C:** chest with 300 gold and a poison needle. Searching for treasure there before disarming costs 3 Body.
- **D:** a searcher is asked whether to open a great warrior's tomb. If yes, a glittering mist fills the room:
  no Body lost, but Wardplate and Raiderbane carried by any hero there, now or later, crumble to dust. The tomb
  holds no treasure. Do not warn the players.
- **E, Pale Riders:** the skeletons in the four coffin rooms (one each, behind secret doors): move 8, attack 4,
  defend 4, body 3, mind 3.

### w3 The Hushed Passages
Story: halls silent for a thousand years since King Oswin's people rushed to defend their city; old magic waits.
- **A, death mist:** on the board from the start, next to square A. On each of Morvane's turns it moves up to
  6 squares, only in the shaded corridors (the left side and the top), never onto the same square twice in a turn,
  and may not end on a hero's square (it stops just before). Each hero it passes over loses 1 Body. It does not
  hurt monsters. Weapons do not affect it; only the Tempest spell (`gust`) or the Sunblade destroys it. Do not
  tell the players.
- **B:** trapped chest: searching before disarming, a wall dart costs 1 Body. Holds 2 Throwing Daggers.
- **C:** first search: 100 gold and a healing potion (up to 4 Body).
- **D:** if the Sunblade was lost in an earlier quest, it is in the tomb; if a hero still has it, the tomb is empty.

### w4 The Looking Halls
Story: King Oswin, a fair warrior king who dabbled in magic, built a maze of magic rooms; its secret lies in his
keys. Find them and reach the exit door.
- **A:** four magic rooms guard the secret workshop, each with a mummy. When one of these mummies dies, the door
  marked with an arrow in its room is removed at once. (In the last room that is the workshop door.)
- **B, the workshop:** first search: Fire of Wrath and Ball of Flame scrolls, and 4 gold keys on the bench. When
  the keys are found, every removed door returns. Each key is worth 200 gold, divided among the heroes. In this
  quest mummies do not attack a hero who holds a key; skeletons and zombies still do.

### w5 Grimtusk's Door
Story: here the King's own underground fortress begins. A terrible guardian watches the gate, and the heroes must
face it all together.
- **A:** first search: 500 gold in **each** of the two chests.
- **B:** once all heroes are in the room, its door vanishes. Grimtusk (a `statue`) neither moves nor attacks until
  every hero is inside, and cannot be harmed until after it has attacked. Move 6, attack 4, defend 6, body 3,
  mind 3. Once per turn, after attacking, it breathes on one hero in the room: 6 combat dice, each skull takes
  1 Mind. A hero at 0 Mind is knocked out (not killed) and leaves the board until the next quest.
- If Grimtusk dies it bursts into gas that knocks out everyone in the room. Either way the heroes are captured:
  the quest cannot be won, the Homing Ring does not work, and play goes on to the next quest.

### w6 The Prison Below
Story: the wizard and the dwarf wake in a cell after the gas; the elf and the barbarian have been carried off to
feed the King's pets. Rescue them and reach the stairs.
- Only the wizard and the dwarf take turns until the other two are found.
- **A:** wizard and dwarf start here behind a closed door, which Old Hesper's spell bursts open at once. Their
  weapons, artifacts, spells and potions lie just outside the door. All their gold and gems are gone for good.
  Both start with full Body.
- **B, the King's hall:** the Grey King stands on B; barbarian and elf are chained on the X squares. Neither they
  nor anything in the room is placed until the wizard or dwarf opens the door. When one of them enters, the King
  curses them and vanishes in a howling storm (no fight, no stats), and the captives are free. They have full Body
  and the elf has spells, but no weapons, artifacts, potions, gold or gems.
- **C:** first search: the captives' weapons, artifacts and potions in the chest. Their gold and gems are lost.
- **D:** the stairs appear only when a hero looks into that room.

### w7 The Lost Company
Story: the heroes have escaped, but the King will follow. These halls are held by his veteran company under
Captain Rattlejaw. Safety lies at the exit door.
- **A:** opening this door (the west door of the middle room) places the monsters there, frozen in magic ice that
  no weapon can break: 12 skeleton, 4 zombie, 4 mummy, 3 darkknight and Rattlejaw. The other 2 zombies on the map
  are outside it.
- **B:** opening the east door of the same room shatters the ice; the company attacks on Morvane's next turn. Do
  not tell the players beforehand.
- **C, Rattlejaw:** move 8, attack 5, defend 6, body 3, mind 4; no spells listed. If many of his troops are being
  destroyed he tries to reach the stairs and leaves the board. If killed, the heroes get the Hare Boots and a
  Pass Through Rock scroll.

### w8 The Crumbling Caves
Story: caves no one has entered, full of walking dead and ready to collapse.
- At the start of each of Morvane's turns he may place 2 available skeletons, zombies or mummies on any two of the
  X squares (four of them: top left, bottom left, bottom right and the right side).
- **A:** first search: 360 gold in the chest and 2 Curing Quills (for 2 heroes).
- **B:** an empty chest.
- **C:** first search: Heal Body and Courage scrolls on the sorcerer's table (for 2 heroes).
- **D:** chest with a poison needle: searching before disarming costs 3 Body. Holds 2 shortswords and
  2 longswords, ordinary armoury weapons, to divide among the heroes.

### w9 The Last Door
Story: the last gate before the King's court, held by his chosen guard and by Nettla. Find the stairs that lead
straight to him.
- **A:** 3 Gloom Watch (`darkknight`): move 8, attack 4, defend 6, body 3, mind 3. First search: 240 gold in the
  chest and the Mending Bracer.
- **B:** 1 more Gloom Watch, same stats. First search: 2 Throwing Daggers on the weapon rack.
- **C, Nettla:** move 6, attack 4, defend 6, body 3, mind 4. Immune to every spell except fire spells. Spells:
  Lightning Bolt, Tempest, Fear, Sleep, Cloud of Chaos. She has a speed potion (12 squares on the turn she drinks
  it). When badly hurt she flees through the secret door (which she can open) towards the stairs, opening doors as
  she needs. If she gets there she leaves the board.

### w10 The Grey King's Court
Story: the King has fled to his throne room. This time he must not get away.
- Heroes start on the stairs (top left).
- **A:** 4 raider statues, one in each corner of the board. They never move or attack, cannot be harmed, and block
  the corridor completely (no passing). A hero who attacks one breaks the weapon used and loses it, even a
  Throwing Dagger or crossbow. The Sunblade does not break, but does no harm either.
- **B:** first search: 2 healing potions in the chest (each up to 4 Body). The two darkknights here are ordinary.
- **C, throne room:** the tile is placed when a hero opens the door. The Grey King stands on C: move 10,
  attack 5, defend 6, body 4, mind 5. Only the Sunblade, Fire of Wrath, Ball of Flame and the Magical Throwing
  Dagger can harm him. Spells: Summon Undead, Firestorm, Tempest, Lightning Bolt, Fear, Command. The 2
  darkknights in this room are Gloom Watch (8/4/6/3/3). First search: 500 gold in a secret space under the throne.
  The map also shows a pit on the square just west of C.
- Note: quest 14 gives our Grey King mind 6; this book says 5.

**Ending:** the King is beaten and the undead sleep again. Old Hesper warns that Captain Rattlejaw escaped with the
King's strongest spell books, and the queen honours the heroes in her hall.

## Needs in the engine

Looked at only briefly in `src/engine`, so "exists" still needs checking.

**Probably there already**
- Iron door `I`, exit door `E`, stairs, false doors (`F` or a `never` lock), secret doors, blocked squares.
- Pit, spear, falling block, needle and dart traps with their own damage.
- Shop potions; shared gold; artifacts and scroll drops from notes; monsters handing over an artifact.
- Statue that cannot be hurt until it wakes (`dormant` with `wakeDoor`): a base for the frozen company.
- Doors that open together (`doorGroups`) and `alarm`: a base for the four ambush rooms.
- Gear taken away (`noGear`): a base for the prison quest.

**New or different**
1. Throwing Dagger: the card is 1 automatic Body with no defence; ours rolls 2 attack dice.
2. Scroll notes that name the scroll (`scrolls` now draws at random).
3. New artifacts: Hare Boots, Mending Bracer, Slipaway Dust, Curing Quill, Dawn Water (a one-use quest item).
4. Pass Through Rock: a hero ending in solid rock is lost (check what `rockwalk` does).
5. Battle potion: check that "re-roll after seeing the roll" versus our "roll twice, keep the better" is acceptable.
6. Revolving room with a die roll for the exit door (`cloud` is close).
7. Death mist: a moving hazard limited to certain corridors, destroyed only by `gust` or the Sunblade.
8. An optional tomb that destroys named artifacts for heroes in the room.
9. Doors that disappear when a given monster dies and return when an item is found.
10. Monsters that ignore the holder of an item.
11. A door that vanishes once all heroes are in; a boss that waits for them and is invulnerable until it attacks.
12. Mind damage from a breath attack, and knock-out until the next quest.
13. A quest that always ends in capture, carrying on to the next one.
14. Split party: two heroes start later, chained; gold permanently lost; gear found in two places.
15. A boss who vanishes on sight (no fight).
16. Stairs that appear only when seen (check).
17. Bosses that flee to the stairs and leave the board (Rattlejaw, Nettla).
18. Two rewards from one monster (artifact and scroll).
19. New monsters every Morvane turn on marked squares (`reinforce` only triggers once).
20. Immunity to all spells except fire; harm only by a list of things (`onlyHurtBy` takes one artifact).
21. Dark spells Cloud of Chaos (no equivalent); check that Lightning Bolt as `darkbolt` is acceptable.
22. Unharmable blocking statues that destroy the attacking weapon.
23. Losing the Sunblade and finding it again (w3).
24. Heroes passing artifacts to each other (check).

## Uncertain

- Monster counts are read from icons; they are clear on these scans, but a re-check against the drawn maps is
  worthwhile.
- w4: the arrow doors in two places are drawn as double doors; which pair counts as "the door" was not settled.
- The book does not say what Cloud of Chaos, Summon Undead or the other Chaos spells do; those come from the base
  game's cards.

## Built

*2026-12-28: `src/quests/w01-*.json` to `w10-*.json`, pack "The Grey King Rises". Monster and trap counts follow
the table above. Simplifications:*

- **All:** maps are our own; no blocked squares or coffin tiles (tombs stand in for coffins). Iron and exit
  doors as in the second book.
- **w1:** the false doors are locked `never`. The four ambush rooms' doors open together.
- **w2:** the revolving room is one room with four exits (not placed when a door opens). The tomb opens on the first
  search, with no yes or no question.
- **w3:** the death mist's "may not end on a hero" and speed follow the engine's mist. D is a tomb note.
- **w4:** the four magic rooms are a chain, one arrow door each. Removed doors do not return when the keys are
  found. Once the keys are found, all mummies (not only the guards) leave every hero alone, whoever holds them.
- **w5:** an honour guard (some of the 27) waits inside Grimtusk's hall; this also draws all heroes in.
- **w6:** Ossian and Tilda keep their own gear (nothing is laid outside the door); the cell door is an ordinary
  door. Four `S` squares in the cell (two used). The Grey King is only a note on the throne.
- **w7:** the frozen company includes 4 of the 6 zombies. The start stairs are a boxed-in square that cannot be
  stepped on; Rattlejaw flees to the square beside it, and runs once hurt (not when many troops fall).
- **w8:** the start stairs are boxed in the same way. New undead rise 2 a turn on the four X squares, 12 in all
  (the book gives no total).
- **w9:** Nettla has Dark Bolt, Tempest, Dread and Dream Dust (no Cloud of Chaos, no speed potion).
- **w10:** the healing potions are two chests. The throne room is a plain room, there from the start. The statues
  stand in the four corners of the outer corridor.
