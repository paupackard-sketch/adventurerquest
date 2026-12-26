# Quest audit: our 24 quests against the originals

*2026-12-26. Read-only audit of `src/quests/*.json` at commit 8a4f336. Sources: the Phoenix quest book PDFs
(`Base.pdf`, `KK.pdf`), their map pages and text. Map geometry and wording are left out on purpose.
"Unsure" means the source doesn't settle it (several card texts are not available as text). No game was run;
engine findings come from reading `src/engine/game.ts`.*

## Summary

- **Monster counts per type match the original in all 24 quests.** For the base game they were recounted from the
  PDF's vector icons (dropping the off-map "wandering monster" icon), for Kellar's Keep likewise.
- **The notes "not built" list is out of date:** quest 10's magic doors, quest 5's throne, needle and gas chests,
  the purple potion and quest 12's falling block are all in the engine now.
- **The main gaps** are where monsters stand (several quests), a few wrong set-ups (q7, q10, q14, q2, q6), and the
  engine rules below.

## Bugs to fix first

1. **`blast` traps never fire (k10).** `searchTreasure` only springs `needle` and `gas`, and `disarmTargets` does
   not list `blast`. Fix: add `blast` to both lists.
2. **Quest 7's stone knights are not stone.** The four `darkknight` entries have no `defend` override, although
   `docs/classic-match.md` says they do. Fix: `"defend": 5` on all four.

## Engine rules missing or simplified, ranked by quests affected

| # | Rule | Original | Ours | Quests |
|---|---|---|---|---|
| 1 | Leaving the dungeon | Each hero has to get out (stairs or exit door); those left behind don't escape. How strict the win is when some fail: unsure | Won as soon as one hero stands on `>` or `E`, even if the others, or the one carrying the item, are far away | q2-q9, q12, q13, k1-k10 (20) |
| 2 | Dread (fear) spell | Lasts until the hero breaks it with a 6 on Mind dice (as `classic-rules.md` also says) | Only the next attack | q6, q8, q12, q14, k6 (5) |
| 3 | Fixed-size healing potions from notes | "Up to 4" Body (q5: up to 2) | Every Healing Draught heals 1 die | q2, q3, q5, k6 (4) |
| 4 | Summon spells | Card decides kinds and number (Summon Undead mixes skeletons, zombies, mummies). Exact table: unsure | 1-3 of one kind (the wanderer or `summons`) | q8, q12, q14, k6 (4) |
| 5 | Big chest gold shared (Kellar's Keep rule) | Divided among surviving heroes | All to the searcher | k1, k4, k8, k10 (4) |
| 6 | Caster artifacts | Can end up with the hero who can use them | Wand, ring and staff stay with the finder even if they can't cast; no trading | q8, q12, q14 (3) |
| 7 | Statues that wake | Only by their trigger (trapped chest, door opened) or when the evil player chooses | Also wake as soon as a hero is next to or diagonal to them | q5, q11, k1 (3) |
| 8 | Command spell | Listed for the Witch Lord | Not in `DarkSpellId` | q12, q14 (2) |
| 9 | Elixir of Life | Can revive a fallen hero (on others too: unsure) | Only saves its holder, automatically | q9, k7 (2) |
| 10 | Rust spell | Destroys the weapon or helmet (unsure, card text not available) | 1 attack die less for the quest | k4, k6 (2) |

Suggested fixes: (1) `escaped` flag per hero: stepping on `>`/`E` removes the hero from the board; the quest is
won when the goals are met and no living hero is left inside (require the item carrier to be among those out).
(2) `hero.feared` state with a Mind roll each turn. (3) `potionHeals?: number` on `QuestNote`, or a `healing4`
potion kind. (4) `summonTable` per spell. (5) `shared: true` on a note. (6) route `twinwand`, `echoring`,
`sparkstaff` to a caster in `giveArtifact`, or add a free "give item" action. (7) `wakeOn: 'trap' | 'door'` on a
dormant monster. (8) add `command`. (9) offer the flask when any hero falls. (10) confirm the card first.

## The Gathering Storm (base game)

### Quest 1: Hesper's Trial
Matches: goal, monster counts, guardian mummy's 4 attack dice, three chests (empty, 84, 120), useless rack, no
traps or secret doors, wanderer, no reward.
- **Groups.** Original: two dread guards (chaos warriors) together in the empty-chest room; the boss shares its room
  with one dread guard and two raiders or scamps. Ours: Gravelmaw with a single dread guard, the guards spread out.
  Fix: move `monsters` so the pattern matches.
- **Guardian mummy.** Original: in the room with two zombies, next to the tomb room (two skeletons and a mummy).
  Ours: the attack-4 mummy is in the tomb room. Fix: move it (low priority).

### Quest 2: The Lamplighter
Matches: counts, needle chest (empty, 1 Body), 60 gold chest, alarm, prisoner's 2 Body and 2 Defend, 60 gold each,
failure if the prisoner dies.
- **Finding the prisoner.** Original: found by opening the cell; no treasure searching in the cell. Ours: needs a
  treasure search of the room (note `P` on a bench), so also no monsters in sight. Fix: a note trigger
  `onEnter: true` (or `onDoor`) instead of furniture search.
- **Moving the prisoner.** Original: the rescuing hero steers them, 1 die. Ours: follows automatically, 1 die. Minor.
- **Potion** heals 1 die instead of up to 4 (rule 3).

### Quest 3: Chief Grubb's Den
Matches: counts (including the boss), boss stats 10/4/5/2/3, staff in the armory, cupboard 24 gold and potion,
1 pit, 45 gold each.
- **Pit and chest.** Original: the pit is inside a small empty room beside a plain chest with no note. Ours: pit in a
  corridor, `chests: []`. Fix: add a chest with no `note` and move the pit next to it.
- **Potion** heals 1 die instead of up to 4.

### Quest 4: The Miller's Strongboxes
Matches: counts, three heavy chests in one room, 1 die movement, gold not kept, 3 pits, 4 spears, 1 secret door,
60 gold each, wanderer brute.
- **Captain's place.** Original: the captain guards the strongroom itself, with the brute and four raiders/scamps.
  Ours: Brack is in another room; the strongroom has one raider and one brute, so the boxes are easy to take. Fix:
  move `brack` and guards beside the chests.
- **One spear** is inside a room originally; ours are all in corridors. Minor.
- **Returning.** Original: the chests must be brought back. Ours: one hero on the stairs wins even if carriers are
  elsewhere (rule 1).

### Quest 5: The Maze of Whispers
Matches: counts, Mindstone, healing on the bench, 144 gold gas chest (2), throne secret door found only by treasure
search, 4 pits, 2 spears, 1 block, 2 secret doors, wanderer zombie, no reward.
- **Statue.** Original: wakes when a hero opens the door to the next room. Ours: wakes by adjacency. Fix:
  `wakeOn: {door}` (rule 7).
- **Talisman room.** Original: five undead (2 skeletons, 2 zombies, 1 mummy). Ours: nine monsters around the Whisper
  Stone. Original has three raiders together in the alchemist's bench room (ours: scattered, one zombie there) and
  three skeletons in the gas-chest room (ours: one). Fix: rearrange `monsters`.
- **Traps in rooms.** Original: several pits and a spear are in rooms or doorways, including a pit and spear by the
  gas chest. Ours: all but the chest trap are in corridors. Fix: move `traps`.
- **Bench potion** should heal up to 2; ours 1 die.

### Quest 6: Breakout
Matches: counts, boss stats 8/4/4/3/3 and three spells, cloak to the wizard, stripped gear and no spells, each hero
collects their own, 3 pits, wanderer brute, no reward.
- **The stairs are guarded.** Original: the boss and about four others stand in the stairway room itself. Ours:
  Grubbin sits in a different room and can be walked past. Fix: move `grubbin` and guards into the `>` room.
- **Escape** is hero by hero originally (rule 1).
- **Small engine point:** stripped heroes still attack diagonally if their stored weapon does
  (`reachesDiagonally` ignores `stripped`). The original also forbids treasure search in the cell.

### Quest 7: The Scholar's Journal
Matches: counts, Ward Plate on the rack, needle chest (2) with the stone potion for 5 turns, 144 gold and papers,
2 pits, wanderer mummy, 100 gold each.
- **Stone knights:** missing `"defend": 5` (see bugs).
- **Knights' posts.** Original: the four stand in a corridor ring, as sentries. Ours: in rooms. Fix: move to corridors.
- **The wizard's room.** Original: chest and bench are in the scholar's own room, and the gold is found after he is
  destroyed. Ours: chest `D` is in another room. Fix: move `D` into Aldous's room.
- **Aldous** has attack 3, Body 2; the original gives no stats (an ordinary zombie: attack 2, Body 1). Keep or drop.

### Quest 8: The Ember Witch
Matches: counts, boss 8/2/5/3/7, fire immunity, six spells, 150 gold and wand, 4 pits, 6 spears, 2 secret doors,
100 gold each.
- **Boss guard.** Original: the fire mage waits with four skeletons; the chest is in a different room with two
  raiders. Ours: Sildra stands by her own chest with two raiders. Fix: move `sildra` among four skeletons.
- **Escape room.** Original: two mummies and two zombies. Ours: raider, skeleton, zombie, mummy.
- **Size.** The original spreads over clearly more rooms (about 13 against our 8).
- **Wanderer.** Original: brute (fimir). Ours: `raider`. Fix: `"wanderer": "brute"`. Sildra's Summon should still
  call raiders: add `"summons": "raider"` to her.

### Quest 9: Race the Flood
Matches: counts, two 100 gold chests, gas chest (3) with the Life Flask, 2 secret doors, no other traps, wanderer
brute, no reward, start far from the stairs.
- No quest-specific difference found beyond rules 1 and 9.

### Quest 10: The Shifting Keep
Matches: counts, door numbers 3-11 plus 2/12 for the start, landing on someone, one door per turn, ring from the
pair of dread guards, worthless mine gold.
- **Layout idea.** Original: rooms only, joined solely by the magic doors (one per room); no corridors, no secret
  doors. Ours: corridors, 8 ordinary doors and 4 secret doors, so much of it can be walked. Fix: new map with sealed
  rooms and only `magicDoors`.
- **The mine.** Original: its own empty room. Ours: chest `G` sits in the room with eleven monsters. Fix: empty room.
- **The gold.** Original: the carrier can neither attack nor defend; putting it down returns it. Ours: only slow
  movement, never dropped. Fix: `noFight: true` on the note and a drop action.
- **Wanderer.** Original: none (a ghost laughs and vanishes). Ours: skeleton. Fix: allow `"wanderer": null` with a
  line of text.
- **Ending.** Original: also ends if all heroes leave through the start room. Ours: only by killing everything.

### Quest 11: Bounty in the Bastion
Matches: counts, bounty 10/20/30/50, shield in the armory, statue with trapped chest, sword from one dread guard,
4 pits, 1 secret door, wanderer brute.
- **Sword bearer.** Original: in the large throne room with raiders and scamps. Ours: alone with a chest holding
  20 gold. The original has no such chest. Fix: remove chest `C`, move the bearer to the big room.
- **Statue** should wake only from the chest (rule 7). If the chest is disarmed, also say what would have happened.

### Quest 12: Barrow of the Grey King
Matches: counts, lantern in a zombie's hand, King's move 1 and attack 2, only the Sunblade harms him, staff behind
the bookcase, falling block behind, 3 spears, 2 pits, 4 secret doors, 50 gold each, wanderer skeleton.
- **Spells.** Original: Summon Undead, Fear, Command, Ball of Flame. Ours: no Command (rule 8).
- **Spells on the King.** Original: no spell affects him. Ours: Gust still works. Fix: `"immune": "spells"`.
- **Tomb room.** Original: two zombies with him, and a warning to flee is read when the first hero enters. Ours: he
  is alone, no warning. Fix: add two zombies; a `onEnter` text note.
- **False doors.** Original has three doors that never open. Ours none. Fix: `locks: [{lock: "never"}]` (flavour).

### Quest 13: The Sunblade
Matches: counts, six loose-rock squares with the helmet rule, 2 spears, 200 gold chest, wanderer dread guard, no
reward.
- **Blade room.** Original: one dread guard and four skeletons, the other monsters in small groups elsewhere.
  Ours: eleven monsters in the altar room. Fix: spread them; keep 1 dread guard + 4 skeletons with the blade.

### Quest 14: Return to the Barrow
Matches: counts, King 10/5/6/4/6, only the Sunblade, 2 pits (in rooms), 1 secret door, empty tomb, champion title,
wanderer mummy.
- **King's room.** Original: the King with two mummies and a zombie, with a small guard room beside it. Ours: one
  huge room with the King and 13 others. Fix: split the room.
- **Spells.** Original: Summon Undead, Fear twice, Ball of Flame, Command, Tempest. Ours: one Fear, no Command. Fix:
  add `"fear"` again and `command`.
- **Ring.** Original: the King drops the spell ring. Ours: in a chest the original doesn't have. Fix:
  `"dropsArtifact": "echoring"`, remove chest `C`, and hand it to a caster (rule 6).
- **Spells on the King:** add `"immune": "spells"`.

## The Siege of Hammerdeep (Kellar's Keep)

All ten match on monster counts, set trap numbers and wandering monster. Rule 1 (one hero leaving wins) applies to
all ten.

### k1: The Stone Doorway
- Matches: exit goal, empty chest, 200 gold trapped chest that wakes the statue, 3 sneak doors + 1 secret door,
  3 pits, 1 spear.
- **Statue** also wakes by adjacency (rule 7).
- **200 gold** not shared (rule 5).

### k2: The Champions' Walk
- Matches: four enchanted armours, 2 throwing daggers in the hidden armory (shared out), 4 blocks, 5 pits, 7 spears.
- No quest-specific difference found beyond rule 1. Whether the dagger's card effect matches ours: unsure.

### k3: The Winding Way
- Matches: stairs goal, boulder (trigger, 2 dice, 5 combat dice), fake exit, 3 pits, 8 spears, 1 secret door.
- **Hidden corridor traps.** Original: a search finds only the nearest one. Ours: finds all. Fix:
  `oneAtATime: true` on those `traps`.

### k4: The Sleeping Forge
- Matches: door guard, fimir with Rust three times, fire opal 100, fire ring, forge embers (dwarf immune), dart
  chest (2) with the map piece, 300 gold hoard, 1 pit, 2 secret doors.
- **Forge trigger.** Original: ending a move in the room. Ours: ending the turn there. Minor.
- **300 gold** not shared (rule 5). **Rust** effect: rule 10.

### k5: Where the Old Kings Rest
- Matches: four Skeleton Kings (6/3/4/2/0) that wait until attacked, hall doors opening together, war party after
  the last hero passes, map piece.
- **War party.** Original: any monster not excluded (not the gargoyle, warlock, 1 zombie, 4 skeletons, 3 goblins),
  so a large supply. Ours: at most 10, of four kinds. Fix: raise `reinforce.pool` (about 25-30; exact number
  unsure) and add `mummy`, `zombie`.
- **Door trigger.** Original: only a door with a skeleton behind it opens the rest, and every other door in the hall
  joins in. Ours: the zombie's door triggers it too, and the group has 5 doors against the original's 6. Fix: add
  `doorGroupTriggers`, check the sixth door.

### k6: Skarn's Citadel
- Matches: Body-locked door, 2 potions, map piece + scroll + dagger, crossbow in the tomb, 2 scrolls on the table,
  captain with dread-guard stats and five spells.
- **Lightning Bolt** is a second `darkbolt` (original hits along a line: unsure).
- **Potions** heal 1 die, not up to 4. **Scrolls:** ours draw from the 12 hero spells; which 8 the original draws
  from: unsure.
- Rules 2, 4 and 10 apply.

### k7: The Dawnward Road
- Matches: captain with dread-guard stats who slips through a secret door, harmless statue, Life Flask in the table,
  map piece, the door that never opens, real exit, 4 pits, 14 spears, 1 block.
- No quest-specific difference found beyond rules 1 and 9.

### k8: Durmond's Diggings
- Matches: live statue, three 200 gold gas chests, linked trap doors with the tunnel die, 8 blocks, 3 pits, the
  group searching the bottom passage.
- **Gas.** Original: if anyone searches before all three are disarmed, every hero in the room loses 2. Ours: only
  the searcher, once per trap. Fix: `hitsRoom: true` on the `gas` traps, sprung once.
- **Trap doors** are usable by monsters originally; ours heroes only. Fix: handle `trapDoors` in monster movement.
- **600 gold** not shared (rule 5).

### k9: The Sunrise Gate
- Matches: shape-changer (starts as a brute), mind attacker, empty chest, Mind-locked gate (dwarf 1 die), 2 spears,
  1 pit.
- **The gate.** Original: each hero rolls to pass it. Ours: one success opens it for good. Fix:
  `lock: "mind", eachHero: true`.
- **Mind attack.** Original: every turn against a hero in the same room or passage in sight. Ours: replaced by a
  normal attack when a hero is adjacent, and can reach corridor heroes from inside a room. Whether the original
  also allows a normal attack that turn: unsure.

### k10: Nim's Ledge
- Matches: cloud room rules, 250 gold chest (3 damage), Guardian appears on the ledge (Body 4, immune to all
  spells, so the "fire only" line in `kellars-keep-match.md` is out of date), locked exit, 500 gold each.
- **Exploding lock does nothing** (see bugs).
- **Ending.** Original: after the last hero goes through. Ours: the first (rule 1).
- **250 gold** not shared (rule 5).
