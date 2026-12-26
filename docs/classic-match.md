# Quests matched to the classic campaign

*2026-12-25. Pau asked for the 14 quests to match the original base-game quests more closely: same goal and
twist, the same monster counts and traps, on a full 26x19 board. Maps, names, notes and story text stay our own:
never copy an original map layout or its wording.*

**Monster names:** goblin = `scamp`, orc = `raider`, the one-eyed swamp creature = `brute` (Marsh Brute),
chaos warrior = `darkknight` (Dread Guard), gargoyle = `statue` (Stone Sentinel). Skeleton, zombie and mummy
keep their kinds.

**Rewards** (`reward.gold`) are paid to *each* hero, so an original reward split among the party is divided by 4.

**Story mapping:** Mentor = Old Hesper; the sorcerer behind it all = Morvane (never met in person, like the
original's villain); the undead lord of quests 12-14 = the Grey King; the orc warlord = Chief Grubb; his son =
Grubbin; the fire mage = Sildra the Ember Witch; the lost wizard = Scholar Aldous; the ancient blade = the
Sunblade; the ancient star = the Dawn Lantern.

Every map is 26 wide and 19 high, with the heroes starting on or beside the stairs (`>`) unless the quest says
otherwise. Counts below are the original's (read by eye from the printed maps, so near enough). Monsters marked
"boss" get a `tag`, a `name` and the stats given.

| # | Our title | Goal (`win`) | Monsters | Traps and doors | Notes and twists | Wanderer | Reward each |
|---|---|---|---|---|---|---|---|
| 1 | Hesper's Trial | defeat `gravelmaw` (Gravelmaw, a Stone Sentinel boss); `reach: false` | 6 raider, 5 scamp, 4 skeleton, 2 zombie, 2 mummy (one guarding a tomb: attack 4), 1 brute, 3 darkknight, 1 statue boss | none: no traps, no secret doors | A weapon rack: nothing useful. B empty chest. D chest 84 gold. E chest 120 gold. Meant to be hard and teach teamwork. | raider | 0 |
| 2 | The Lamplighter | `escort: true`, `reach: true`: find Pell, lead him to the stairs | 10 raider, 10 scamp, 1 brute | 1 secret door | Pell's cell holds note with `rescue: {name: "Pell", sprite: "prisoner", body: 2, defend: 2}` and `alarm: true` (doors open, monsters come). A a chest with an empty note (a needle pricked you: text only). B chest 60 gold and a healing potion. | raider | 60 |
| 3 | Chief Grubb's Den | defeat `grubb`; `reach: true` | Grubb boss (raider, sprite `grubb`, move 10, attack 4, defend 5, body 2, mind 3), 6 raider, 8 scamp, 3 brute, 1 darkknight | 1 pit | A weapons rack note: an old staff (text). B cupboard 24 gold and a healing potion. | raider | 45 |
| 4 | The Miller's Strongboxes | find the three strongboxes, `find: ["the first strongbox","the second strongbox","the third strongbox"]`, `reach: true` | 12 raider, 6 scamp, 1 brute, 1 darkknight captain (boss tag `brack`, name "Captain Brack") | 3 pit, 4 spear, 1 secret door | Three chests in one room, each note `item` + `heavy: true`: the carrier moves with 1 die. | brute | 60 |
| 5 | The Maze of Whispers | find "the Whisper Stone" (note with `item` and `artifact: "mindstone"`), `reach: true` | 3 raider, 6 skeleton, 4 zombie, 3 mummy, 1 statue with `dormant: true` | 4 pit, 2 spear, 1 block, 2 secret doors (one beside a throne) | A alchemist's bench: healing potion. C chest 144 gold. Mostly corridors (a maze). | zombie | 0 |
| 6 | Breakout | `reach: true` | Grubbin boss (raider, sprite `grubb`, move 8, attack 4, defend 4, body 3, mind 3, spells dreamdust, tempest, fear), 11 raider, 11 scamp, 3 brute | 3 pit | `noGear: true`. Heroes start in a locked cell room (S squares there; the cell's way out is a normal door). A cupboard note with `gear: true` (each hero takes their gear back when they stand in that room). The boss and four guards stand in the stairway room. | brute | 0 |
| 7 | The Scholar's Journal | defeat `aldous` (Scholar Aldous, a zombie in robes: attack 3, body 2); `reach: true` | Aldous boss, 10 skeleton, 1 mummy, 4 darkknight (stone-hard: defend 5), 1 statue | 2 pit | A note: the knights are stone. B rack note with `artifact: "wardplate"`. D chest, in Aldous's own room: 144 gold and papers (text: chaos magic ruined him). | mummy | 100 |
| 8 | The Ember Witch | defeat `sildra`; `reach: true` | Sildra boss (darkknight kind, sprite `sildra`, move 8, attack 2, defend 5, body 3, mind 7, `immune: "fire"`, spells darkbolt, firestorm, tempest, summon, fear, escape, `escapeTo` a square in a middle room), 6 raider, 11 skeleton, 5 zombie, 2 mummy | 4 pit, 6 spear, 2 secret doors | A chest 150 gold and `artifact: "twinwand"`, in another room with two raiders; Sildra waits with four skeletons and summons raiders. | brute | 100 |
| 9 | Race the Flood | `reach: true` | 10 raider, 10 scamp, 2 brute, 2 darkknight | 2 secret doors | Start room with three doors, far from the stairs. B two chests of 100 gold each. C chest with `artifact: "lifeflask"`. | brute | 0 |
| 10 | The Shifting Keep | find "the mine's gold" (note `item`, `heavy: true`, text says it is fool's gold, worthless), `reach: true` | 5 raider, 4 scamp, 4 skeleton, 2 zombie, 2 mummy, 3 darkknight | no corridors or secret doors: sealed rooms joined only by `magicDoors` | A chest in the room of two darkknights: `artifact: "homingring"`. The mine is its own empty room; its gold is `noFight`. | none (`wandererText`) | 0 |
| 11 | Bounty in the Bastion | `defeatAll: true`, `reach: false`; `bounty: {scamp: 10, raider: 20, brute: 30, darkknight: 50}` | 7 raider, 9 scamp, 2 brute, 4 darkknight, 1 statue with `dormant: true` | 4 pit, 1 secret door | A armoury note: an old shield (text). B the dormant statue stands by a chest. One darkknight in the large room with raiders and scamps drops the Raiderbane (`dropsArtifact`). | brute | 0 |
| 12 | Barrow of the Grey King | find "the Dawn Lantern", carried by a zombie (`carries: "the Dawn Lantern"`), `reach: true` | 5 skeleton, 5 zombie, 2 mummy, 1 statue, plus the Grey King (mummy kind, sprite `greyking`, tag `greyking`, move 1, attack 2, `onlyHurtBy: "sunblade"`, spells summon, fear, command, darkbolt, `immune: "spells"`) waiting in a tomb room with two zombies: a warning is read on entering, and the heroes must flee him | 3 spear, 2 pit, 1 block, 4 secret doors | Three false doors that never open. E a bookcase note with `artifact: "sparkstaff"`. | skeleton | 50 |
| 13 | The Sunblade | find "the Sunblade" (note with `item` and `artifact: "sunblade"`), `reach: true` | 7 raider, 3 scamp, 4 skeleton, 1 mummy, 3 brute, 2 darkknight | 6 `stones` squares (loose rocks), 2 spear | B chest 200 gold. A temple ruin. | darkknight | 0 |
| 14 | Return to the Barrow | defeat `greyking`; `reach: false` | The Grey King (mummy kind, sprite `greyking`, move 10, attack 5, defend 6, body 4, mind 6, `onlyHurtBy: "sunblade"`, spells summon, fear twice, command, darkbolt, tempest, `immune: "spells"`), in a room with two mummies and a zombie, the rest in a guard room beside it; 13 skeleton, 5 zombie, 4 mummy | 2 pit, 1 secret door | A the empty tomb. On defeat: the King drops the Echo Ring (`dropsArtifact`) and `reward.text` makes the heroes Champions of Millbrook. | mummy | 0 |

**Built later the same day** (all special rules of the 14 quests are now in the engine):

- One treasure search finds every note in the room. Heavy items: the searcher takes one, and the others wait
  for a hero with free hands (quest 4's three strongboxes share one strongroom, as in the original).
- Magic doors (`magicDoors`, quest 10): walking into a numbered door sends the hero to the door with the number
  rolled on 2 dice; 2 or 12 means the start room. Quest 10 ends when every monster is defeated. (The test bot does not yet use magic doors to move between sealed rooms.)
- A secret door only a note can reveal (`opens`, quest 5's sliding throne).
- Trapped chests (`needle` and `gas` traps on a chest square; `wakes` also wakes the room's statues, quest 11).
- The purple potion that turns a hero to stone for 5 turns (quest 7).
- A block that falls by itself once every hero has passed (`closing`, quest 12).
- Monsters that hand over an artifact when defeated (`dropsArtifact`: Grubbin's cloak, the Raiderbane).
- Weapons and armour found in notes (quest 3's staff, quest 11's shield), kept after the quest.
