## Decisions (2026-12-25)

- Built as a new web game: TypeScript + Vite + canvas.
- Name: **AdventurerQuest**.
- Players: one person playing all four heroes, or 2-4 people taking turns on one screen.

---

# Plan: a HeroQuest-style board game with Pixel Dungeon art

*Draft 1, 2026-12-24. Moved here on 2026-12-25; this is the live copy.*


## The idea

Make a family dungeon board game in the style of the 1989 classic, played on a screen:

- four heroes, played by up to four people, or one person playing all four;
- a board of rooms and corridors that shows each room only when a hero looks in;
- moving by dice, then one action;
- fights decided with battle dice and shield dice;
- a campaign of quests, with gold and better gear between them.

It uses the Shattered Pixel Dungeon art we already have: hero sprites, monsters, items and dungeon tiles.

## Standing rule for quests (Pau, 2026-12-26)
Every quest pack, the ones already built and every one added later, matches its original as closely as possible:
the same goals, monster counts and types, traps, treasure, special rules, wanderers and rewards, checked against the
quest book before it ships (`docs/quest-audit.md`). Maps and story text stay our own.

## Direction (Pau, 2026-12-24)

**Start as faithful to HeroQuest's rules as possible, using Shattered Pixel Dungeon's UI and art wherever we can.
Add more SPD, Advanced HeroQuest and homebrew elements later**, as switchable rules (Phase 8).

"Faithful" means the game *plays* like the classic: the same turn order, the same dice odds and the same stat
lines. Rules and numbers are game mechanics, so we can match them.

### Classic rules to match (from our research notes, section 1)

- **Turns:** each hero, clockwise, then the dungeon side. A hero may move and take one action, in either order.
- **Movement:** heroes roll 2 six-sided dice; monsters move a fixed number of squares. No diagonal moves, and no
  passing through others.
- **Actions:** attack, cast a spell, search for treasure, search for traps and secret doors, disarm a trap
  (the dwarf-type hero only, or with the tool kit).
- **Combat dice:** each die has 3 of 6 faces that hit, 2 that block for a hero and 1 that blocks for a monster.
  The attacker rolls its attack dice; each unblocked hit takes 1 Body point.
- **Heroes:** four roles with the classic attack, defend, body and mind numbers: a strong fighter, a tough
  trap-expert, a fighter-caster and a spellcaster. The spell split is three element groups for the wizard and
  one for the fighter-caster.
- **Monsters:** the classic stat line (move, attack, defend, body, mind) for each type, mapped onto Pixel Dungeon
  monsters of the same weight (small, medium, big, undead, boss).
- **Rooms:** fog of war; a room is shown when a hero looks in. Searching shows the room's traps and secret doors.
- **Treasure deck:** gold, potions, hazards and wandering monsters, with the classic proportions.
- **Gear:** an armoury between quests, with the classic kind of price list and weapon and armour effects.
- **Campaign:** a quest book of linked quests, with gold and gear carried over.
  A fallen hero loses their items to the party.

### What still has to be our own

HeroQuest is a commercial game (Hasbro). The rules may match, but what makes it *HeroQuest* may not:

- the name;
- the heroes' and villains' names;
- the quest maps and story text;
- the card and spell wording;
- the dice art and the board.

So:

- **Working title:** *AdventurerQuest*.
- **Heroes:** Bram (fighter), Tilda (trap-expert), Wren (fighter-caster) and Ossian (wizard). Their numbers match
  the classic roles.
- **Spells:** our own names and wording; the effects can do the same jobs (heal, a bolt, pass through rock, and
  so on).
- **Quests:** our own maps and stories. The 14 base quests in our research show how a quest is built (goal,
  twist, boss, about 20 monsters, two or three notes), and we build ours the same way. We don't copy their maps.
- **The look:** Pixel Dungeon's look throughout.

### Using SPD's UI

Shattered Pixel Dungeon's UI is the window frames, buttons, toolbar, pixel fonts, item icons and status bars.

- **Option A** (web game) redraws that look with SPD's own interface graphics, so it looks like SPD.
- **Option C** (a Java copy of SPD) uses the real UI code as it is.

## Licence

Shattered Pixel Dungeon's art (and code) is GPLv3, so the new game is GPLv3 too:

- keep the licence text in the repo;
- credit Watabou, Evan Debenham and the other artists in `CREDITS.md`;
- before the game's first time on the portal, ask Pau whether to make the repo public (copyleft rule).

Still to check: the exact licence of each folder we copy (art, music, sound). Pixel Dungeon's music has its own
credit.

## How to build it: three ways

| | A. New web game (recommended) | B. A mode inside Lucky Pixel Dungeon | C. A new copy of the Java game |
|---|---|---|---|
| What | TypeScript + Vite, drawn on a canvas, like Pathfinder Arena | A "board turns" mode in this repo | Fork this repo and cut it down |
| Turn style | Built for board-game turns from the start | Fights the roguelike's time system | Same problem as B |
| Four heroes | Real control of all four | Hard (~1,850 uses of "the one hero") | Hard |
| Portal | Easy (Vite build with `--base=/games/<id>/`) | Already planned | Heavy Java web build |
| Reuse | Art, sounds and dice rules (ported from Java) | Everything | Everything |
| Online play later | Shared Library `online-rooms` / `party` | Hard | Hard |

**Recommendation: A.**

- A board game needs its own turn rules, and a small new game is quicker than bending the roguelike.
- Lucky Pixel Dungeon keeps its AdventurerQuest *rules mode* for players who like the roguelike.

## Who plays the dungeon side

- **First version:** the computer plays the monsters with a simple plan: chase the nearest hero, gang up, use the
  doorways. It also places the wandering monsters.
- **Later:** a person can be the Dungeon Keeper on the same screen, and maybe online after that.

## Phases

**Phase 0: set up** (small; a helper agent can do most of it)

- New folder and GitHub repo, with: Vite + TypeScript, GPLv3 licence, `CREDITS.md`, a `?mute` test mode, the
  save prefix (`aqboard.`, never renamed later) and a `Play` .bat.
- Copy the sprites and tiles we need. Also put a "Pixel Dungeon art" pack in the Shared Library (`art/`, with
  `CREDITS.md`) so other games can use it.

**Phase 1: the board**

- A tile grid drawn with Pixel Dungeon tiles; rooms, corridors and doors.
- Rooms stay hidden until seen. Furniture uses item and terrain sprites.
- A quest is a data file (JSON): the map, monsters, furniture, notes and the goal.

**Phase 2: turns and movement**

- Hero turn: roll to move (2 dice), then one action, in either order. Monster turn after all heroes.
- Tap a square to move; the path shows before you confirm.

**Phase 3: fights**

- Classic combat dice odds (3 hit faces, 2 hero-shield faces, 1 monster-shield face), with our own die faces
  drawn in Pixel Dungeon style. Lucky Pixel Dungeon's battle/shield dice become a later switchable rule.
- Big animated dice, the result read aloud if wanted.
- Body points (life) and Mind points (for magic and fear).

**Phase 4: heroes**

- Bram, Tilda, Wren and Ossian, each wearing a Pixel Dungeon hero sprite (Warrior, Duelist, Huntress, Mage), with
  the classic role numbers.
- Their own starting gear, and spells in four element groups (classic split, our own names and wording).

**Phase 5: searching and treasure**

- Search for traps, search for secret doors, search for treasure.
- A treasure deck of our own: gold, potions, wandering monsters, traps.

**Phase 6: monsters**

- Pixel Dungeon monsters in weak / medium / strong / boss roles: rat, gnoll, skeleton, ghoul, golem, wraith,
  warlock, and others.
- Each has a stat card: move, attack dice, defend dice, body, mind.

**Phase 7: campaign**

- 10–14 quests of our own; gold carries over; an armoury between quests; a save after each quest.
- The finale against our own villain.

**Phase 8: beyond classic (after the faithful version works)**

- Rule switches: Classic (default) / Advanced / Homebrew presets plus single rules, as in Lucky Pixel Dungeon's
  Quest rules window.
- More SPD things: its monsters' special powers, potions and scrolls, its items and the shop.
- Advanced HeroQuest ideas (research section 2): random dungeons, hit-on-a-number combat, experience.
- Homebrew from the fan files (research sections 5b and 5c): random dungeon tables, furniture tables.

**Phase 9: for kids, bots, portal**

- Big text and read aloud (from Lucky Pixel Dungeon's reading helps).
- A playtest bot for the bot panel.
- Ask Pau before the first time on the portal.

**Later**

- A quest editor (workbench), a Dungeon Keeper player, and online play.

## First playable goal

Phase 0–3 with one small quest:

- two rooms and a corridor, four heroes, five monsters and one chest;
- win by reaching the stairs.

That is enough to test whether the turns and dice feel fun before building the rest.

## Who does what

- **Main session:** design, the turn engine, the dice rules, checking everything.
- **Cheaper helper agents:**
  - the project skeleton;
  - copying art and writing credits;
  - sprite lists (which sprite sheet frame is which monster);
  - turning quest ideas into JSON;
  - tests.
- **Bots:** playtests once a quest can be played to the end.

## Art

- **Rules spec:** `docs/classic-rules.md` (the numbers the code must match).
- **First choice:** Shattered Pixel Dungeon's own sprites, tiles and interface graphics (`public/assets/`).
- **New pieces** that SPD lacks (furniture such as a weapon rack, tomb, throne, bookcase, alchemy bench and
  rubble; the combat dice; some monster roles): drawn new in SPD's style (16x16 tiles, 12-16 px figures, dark
  outline). SPD sprites are the style references for AI art services; see `Shared Library\tools\ai-art-services.md`.
- **Pau, 2026-12-25:** the HeroQuest tiles and minis may be used as references. We use them only as a list of what
  pieces are needed and what each one does, and describe pieces in words. We never upload the scans to AI services,
  trace them or copy their look, because they are Hasbro's art and the scans are for private use.

## Progress

**2026-12-25: first playable quest, "The Old Cellars" (phases 1-3).**
- Engine (`src/engine/`): board from a text map (rooms found automatically), fog of war, doors that open as you
  walk through, 2d6 movement (no diagonals, pass heroes, never monsters), classic combat dice, monsters that walk up
  and attack, treasure search with the 24-card deck and quest notes, potions, falling, winning and losing, saves
  (`aqboard.save`).
- Screen (`src/main.ts`): SPD tiles and sprites; tap a yellow square to move, tap a red-boxed monster to attack;
  side panel with turn, actions, dice faces, hero cards and log; intro and end screens.
- Tests: 13 pass; a simple bot (`src/engine/bot.ts`) wins all 60 test games of quest 1 (it's the easy teaching
  quest).
- Checked in the browser (muted): move, door, corridor sight, attack, monster turn, win screen, phone layout.

**Next:**
- On phones the board is small: add zoom and pan.
- Step-by-step monster moves (they jump now).
- Spells (phase 4).
- Search for traps and secret doors, and traps (phase 5).
- Our own dice art.
- More monsters, the armoury, and quest 2.

### 2026-12-25 (later): the 14-quest campaign
- Quests 2-14 written (story in `docs/quest-outlines.md`); campaign screen, armoury, gold rewards, champion bonus.
- Traps, secret doors, disarming, furniture, boss tags, the 12 spells and dark spells.
- Our own hero sprites (barbarian, dwarf, elf, wizard) built from layers: the weapon, helmet, shield and armour they own show on them. "Heroes" window: skin, hair, clothes, one extra, name.
- Big movement dice on the board that roll when tapped; moves can be split (walk, look, walk on); yellow squares only on seen squares.
- Spell cards with a picture and a plain-words explanation (hover or click).
- Bot wins out of 30: q1-4 ~30, q5-9 14-27, q10-14 5-16.
- Next: walking monster animation, phone zoom/pan, bot searches secret doors away from where it stands, our own furniture art.

### 2026-12-25 (evening): quests matched to the originals
- The 14 quests rebuilt from `docs/classic-match.md`: the originals' goals, twists, monster counts and traps on full
  26x19 boards, with our own maps and text. Quests 12-14 now follow the Grey King arc.
- New rules: escorting a rescued prisoner, alarms, heavy chests, bounties and "defeat all", bosses only one artifact
  can hurt, fire immunity, statues that wake, starting without gear, monsters carrying quest items, loose rocks,
  Dread and Vanish dark spells, and four artifacts (Twin Wand, Homing Ring, Raiderbane, Echo Ring).
- Own monster sprites for all kinds and bosses; Examine button (free, any time).
- Not built yet: quest 10's random doors, quest 5's sliding throne, trapped chests, quest 7's stone potion,
  quest 12's self-dropping block.
- Next: the expansion packs, in release order (check what the offline wiki copy and the fan PDFs cover first).

### 2026-12-26: the second quest book, The Siege of Hammerdeep
- Ten quests (k1-k10) matched to the classic first expansion, from `docs/kellars-keep-match.md`: our own maps,
  names and story (Queen Isaveth trapped in Hammerdeep, Nim's stone map and Nim's Ledge), the originals' goals,
  twists and monster counts. They follow quest 14 in the same campaign, under their own heading.
- New rules (tests in `tests/keep.test.ts`): entry and exit doors on the board edge, fake exits, locked doors
  (forced with Body or Mind, or opened by a guard's defeat), doors that open together, secret doors the monsters
  open, a rolling boulder, a war party that keeps coming, linked trap doors, the burning forge, the Cloud of Chaos,
  skeleton kings that wait, a shape-changer, a mind attack, a harmless statue, a guardian that appears and resists
  all spells, the Rust spell, Throwing Daggers and the Ember Ring (used up), spell scrolls any hero can read, and
  four dwarf potions in the Armoury once the second book starts.
- Our own readings where the cards aren't in our references: dagger 2 attack dice; Ember Ring like Fire Burst;
  Rust costs 1 attack die for the quest; the Sunrise Gate's magic lock opens for everyone once one hero passes.
- Art to do: Skarn uses the Ember Witch picture and Nazzik the Warden's; Captain Murg a raider's.
- Next: Return of the Witch Lord, then the other packs in release order.

### 2026-12-26 (later): all 24 quests checked against the originals
- `docs/quest-audit.md` compares every quest with its original (all but map shape and wording). Monster counts
  already matched; the fixes moved monsters and treasure to where the originals have them and rebuilt quest 10 as
  sealed rooms joined only by magic doors.
- New rules (tests in `tests/faithful.test.ts`): every hero has to get out on their own (end a turn on the stairs or
  exit door); Dread lasts until a 6 on the Mind dice; the Puppet (Command) spell; note potions that heal up to 4 or
  2; shared chest gold; gas that fills a room; room-entry notes; carriers who can't fight; statues woken only by their
  trigger; per-hero magic gates; hidden traps found one at a time; the Life Flask can save a friend; caster artifacts
  go to a caster; quests with no wandering monster; quest 10 also ends when the heroes leave by the start room.
- Fixed: the exploding chest lock never fired; quest 7's stone knights lacked their 5 defend dice.
- The bot now uses magic doors. Quest 10 is the hardest to play well; worth a human playtest.

### 2026-12-28: the third quest book, The Grey King Rises
- Ten quests (w1-w10) matched to the classic "Return of the Witch Lord", from `docs/witch-lord-match.md` (checked
  against the quest book: monster counts, traps, secret doors, wanderers and notes match; no end-of-quest gold, as in
  the book). The Grey King returns: a frozen company, a death mist, a guardian who captures the heroes, a prison
  break, a hex queen who flees, and the King's own court.
- New rules (tests in `tests/greyking.test.ts`): Throwing Daggers now always take 1 Body (the card's rule; this also
  changes the second book); new artifacts Hare Boots, Mending Bracer, Slipaway Dust, Curing Quill and Dawn Water;
  named spell scrolls; a revolving room; the moving death mist (only a Gust or the Sunblade stops it); a cursed tomb;
  monsters that spare key holders; a room that seals behind the heroes; a guardian that waits for everyone and
  breathes on their Mind; a capture quest that always moves the story on; captured heroes freed later; lost gold;
  undead rising every turn; bosses that flee and leave the board; statues that break weapons; "only hurt by" lists
  and fire-only immunity.
- The bot leaves a frozen army's room alone and no longer heads for stairs in exit-door quests.
- Simplifications are listed in `docs/witch-lord-match.md` ("Built"). No Cloud of Chaos spell yet.
- **Pause (Pau, 2026-12-28):** no more quest packs until the game is polished more.

### 2026-12-28 (later): the later heroes, chosen at the start
- "New campaign" now opens "Choose your heroes": any four of twelve heroes, in any order. The four first-box heroes
  are still the default ("First box four"). Quests that capture or hold a first-box hero use the hero in that place.
- Eight new heroes, our own versions of the heroes in Avalon Hill's later quest books and hero packs. Six follow their
  real cards (Spanish fan translations found later on heroquester.eu; numbers and rules match, the wording is ours);
  the Berserker and the Explorer follow the card text players typed out on the Ye Olde Inn forum (Delthrak thread,
  2024-06-20; `reference/heroquest/text/new-heroes-research.md`). Blood Rage is the attack itself; Whirl of Steel is
  one attack roll against every monster around, diagonals too. The Explorer starts with a Hand Axe (2 dice; can be
  thrown once at a monster in sight and is then lost, as on the old Armoury card; the bot never throws it), and
  Trap Sense shows the trap (the card only says the hero is warned):
  Corwin the Knight, Sable the Rogue, Tamsin the Monk, Morrow the Warlock, Pip the Bard, Fern the Druid, Hrolf the
  Berserker and Marlo the Explorer. Their skills are in `SKILLS` (`src/engine/data.ts`): passive ones, ones that
  happen by themselves, free buttons and action buttons. The warlock's, bard's and druid's powers are spell cards, so
  casting one is the turn's action. The monk has four styles with two techniques each (one technique a turn; fire only
  after the other three; all come back when no monster is in sight). The demon shape comes back after a kill, the
  bear shape at full Body, the bard's tale when a friend in sight blocks 2 hits.
- No new spell cards for the heroes beyond those three heroes' own; the later packs add Dread spells for monsters
  (Frozen Horror, Ogre Horde, Delthrak), to build with those quest packs.
- New weapons: Hand Axe (2 dice, or thrown once), Rapier (2 dice, diagonal), Shadow Wand (warlock only; also shoots), Bare Hands (monk). Heroes can have
  weapon and armour lists (`weapons`, `armour` on the hero), and the shop and artifacts follow them.
- Other figures: a woman Barbarian, a man Elf, and both for the Rogue, Monk, Druid, Berserker and Explorer
  (Heroes window).
- The bot uses all the skills. Balance (14 base quests x 12 seeds, the new hero in the Barbarian's or the Wizard's
  place; the first-box party wins 64% either way), with the card numbers (2026-12-29):
  knight 70/77, rogue 54/63, monk 64/80, warlock 55/66, bard 58/67, druid 53/68, berserker 63/68, explorer 54/64.
  The knight (4 defend with the shield) and the monk are the strongest, as on the cards; no house tuning.
  The bot doesn't value gold or the explorer's and rogue's utility, so those two look a little weaker than they play.
- The druid's wolf companion: built 2026-12-29 (see the roadmap). Danger Sense was already complete: the treasure deck
  is only drawn from in a treasure search.

### 2026-12-29: every hero as a man and a woman, drawn from the official art
- All 12 heroes now have two figures, a man and a woman (`src/ui/heroFigures.ts`: `BODIES`, `ALTS`, `EXTRAS`,
  `FRAME`), redrawn as our own 16x16 pixel art after the official card art and miniatures (references:
  `reference/heroquest/heroquester-es` card scans, the Delthrak box photos). The Knight has dark skin, mail and a red
  cloak; the Rogue is an elf with a fur collar and long coat; the Monk has a topknot or bun and a sash; the Warlock a
  golden robe and green magic; the Bard is a green orc with a feathered hat; the Druid wears leaves; the Berserker is
  bare-chested with a big beard; the Explorers are hooded dwarves with a pack (as their minis are).
- Each figure has its own switchable extra (beard, hood, horns, leaf crown...). New palette colours: an orc's green
  skin (the last `SKINS` entry) and leaf greens (`v`, `V`). Saved looks keep working (`look.alt` picks the other figure).

## Roadmap (next, in this order; asked for by Pau on 2026-12-29)
1. **SNES-style scenes before and after each quest.** A short animated scene (heroes walking in, the quest's place,
   a few moving sprites) with the quest's own intro text before it, and the text that explains the ending after it
   (the quest's win/lose text). Skippable. Muted in tests (`?mute`).
2. **A small town between quests, walked around like a SNES RPG.** The party leader walks with the arrow keys or by
   tapping. Places:
   - the **Armoury**: the existing shop, entered by walking up to the counter;
   - a **tavern** where you can hire helpers (the four classic mercenaries of the later packs, no healer: they follow
     a hero, fight, and can be lost);
   - the **home base**, where you switch heroes (the "Choose your heroes" screen, now also between quests).
   Use the SPD tiles and our hero sprites. Nothing here changes save keys (`aqboard.save`, `aqboard.campaign`).
3. **A hand of cards at the bottom of the screen.** The cards a hero can use (spells, skills, artifacts, potions) shown
   as a hand that can be shown or hidden. Card art in the style of the original HeroQuest cards and illustrations of
   that era. First look for free card templates with a clear open licence (CC0/CC-BY/CC-BY-SA, checked on the real
   licence page; many fan templates copy Hasbro's frames and can't be used). Put usable ones in the Shared Library
   with `CREDITS.md`. If none qualify, draw our own frame in that old-school style.
4. The druid's wolf companion (built, below). Danger Sense for hazard cards outside treasure searches: nothing to do,
   because the treasure deck is only drawn from in a treasure search.

All four are built. New quest packs stay paused until the game is more polished.

### Item 1, the quest scenes: built 2026-12-29
- The scene is part of the quest's intro and end windows: a pixel stage (15x7 tiles, `src/ui/stage.ts`) above the
  text, which types itself out. "Begin" / "Back to the campaign" work at once (that is the skip); a tap on the picture
  shows all the text. Same buttons and headings as before, so the bots keep working. No sound at all.
- Before: one or two shots with the player's own party (looks and gear), such as Hesper in Millbrook, then the
  quest's place with its monsters. After: a shot of how it ended, with the quest's new `outro` text. A lost quest has
  its own scene.
- The shots are data (`src/scenes.ts`), checked by `tests/scenes.test.ts`. The stage is shared with the town (item 2).

### Item 2, the town: built 2026-12-29
- After a quest the campaign window opens over Millbrook; "Walk around town" closes it. Tap or arrow keys; the party and
  hired helpers follow in a line. Maps, doors and people: `src/town.ts`; walking and drawing: `src/ui/townView.ts`.
  Every place is also a button in the campaign window (the bots use those). The road north opens the quest list.
- Tavern: the four classic mercenaries with the original prices and numbers (Barbarian Quest Pack and Wizards of Morcar
  charts): Scout 50, Crossbowman 75, Halberdier 75, Swordsman 100; one quest, 10 gold to keep a survivor. They take
  their turn by themselves after their hero's (`helperTurn` in game.ts); in the original the player moves them.
  Our own limits: at most 4, never through closed doors, and they step around traps. They wait in town for quests that
  start with captured heroes. A lost quest gives them back, like everything else.
- Home base: `swapHero` in campaign.ts. Heroes at home keep gold and gear (`campaign.bench`); the Sunblade always goes to
  somebody in the party who can use it.

### Item 3, the hand of cards: built 2026-12-29
- The cards of the hero whose turn it is lie at the bottom of the screen: spells, skills (also the ones that work by
  themselves), artifacts, scrolls and potions. Tap to play; a dark card says why not, and tapping it shows the whole
  card. Hover (mouse) or Examine and then a card (finger) reads it without playing it. The "Cards" button hides the
  hand, and then the same things are plain buttons in the panel (`aqboard.hand` keeps the choice; hidden at first on
  very low screens).
- Frame: "Card Template" by Searle (CC0, licence checked on its OpenGameArt page), coloured and stretched in
  `src/ui/cards.ts`; the original is in the Shared Library (`art/card-template-searle`). Other CC0 templates seen: Pixel
  Card Assets, 40x56 Card Frames (its maker wasn't sure where a border came from, so not used), Card Template by Cethiel.
- Pictures (2026-12-29): every one of the 72 cards has its own painting in the style of 1980s board game cards, made with
  Google Gemini. `art-src/cards/` has the sheets, the prompts and `make.sh`, which cuts them into
  `public/assets/cards/pictures.webp`. A new card needs a painting and its id in `PICTURES` (`src/ui/cards.ts`); a test
  checks that none is missing. The old small pixel drawings of the spells are gone.
- The cards sit inside `#actions` so the playtest bots still find them by their text ("Drink ...", "Use ...").

### Item 4, the druid's wolf: built 2026-12-29
- Rules of the later packs' animal allies: free, chosen before the quest, acts right after its hero, moves, attacks and
  defends only, no doors, no items; a hero next to it can give it a healing potion as their action, with no monster next
  to either. The original allows one with fewer than four hero *players*, which this one-screen game nearly always is.
- Numbers (Move 10, Attack 3 also diagonally, Defend 2, Body 5, Mind 1) are from the wolf card of Into the Northlands
  (playtest rules, read on rulespal.com); the Ogre Horde wolf's own card wasn't found.
- Our own choices: the wolf moves by itself like the hired helpers, takes one of their 4 places, only heals with healing
  potions, comes along until left at home, and is well again for the next quest after a fall.
- Code: `WOLF` in data.ts, `callWolf` in campaign.ts, `thirstyWolf` / `givePotion` in game.ts; chosen at the home base.
- Bot check, all 34 quests x 2 seeds (Warrior, Stalwart, Druid, Wizard): 30 of 68 won without the wolf, 42 with it.
- Found on the way and fixed: in The Prison Below (w6) the game crashed when a newer hero in a captive's place was freed.

### Movement dice off the board (2026-12-30)
- The dice box covered the top left squares of the board (bot finding: "moveDice" lies over a square). It now sits in the
  side panel beside the help text, on every screen size. Don't put boxes over the board: every square must be clickable.

### Handoff for a new session
- Repo `C:\Users\Games\Documents\game projects\AdventurerQuest` (public, GPLv3), branch `main`. Vite + TypeScript +
  canvas; engine in `src/engine` (game.ts, data.ts, bot.ts, campaign.ts), UI in `src/main.ts` and `src/ui`.
- Test: `npx tsc --noEmit -p .`, `npm test` (about 9 minutes: the whole-game bot runs are split over
  eight files that run side by side; run them in the background), `npm run build`. Play muted at `?mute` (launch config "aq-board" serves `dist` on port 8094).
- Ship: commit by file name, push, then in `Packard Play Portal` take `.git/publish.lock`, run
  `npm run update-portal -- adventurerquest`, remove the lock; Pau clicks Publish in Lovable.
- Rules: quests and heroes follow the originals closely, with our own names, maps and wording; reference books and
  cards in `reference/heroquest` (gitignored, never pushed) are for reference only, never copied or re-hosted.
