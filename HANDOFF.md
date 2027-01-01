# AdventurerQuest: start here

Written 2027-01-01 for a new session. This page has the state, the next work and the working rules. `PLAN.md` has the
history and the design notes of everything built so far; read a section there when you touch that part.

## Where things stand

- Game: 34 quests in three books, 12 heroes, animated quest scenes, a town to walk around, helpers for hire, the
  druid's wolf, a hand of 72 painted cards. Everything is committed and pushed.
- Last shipped version: game `48ad5e4` (the movement dice moved off the board), portal `f328d3b`. Later commits only
  change notes. Whether Pau has clicked Publish since then isn't known here.
- All 255 tests passed on that version. There is no sound or music in the game yet.
- **New quest packs stay paused.** The next work is Pau's playtest feedback, below.

## Next: Pau's playtest feedback of 2027-01-01

The original is `Playtest Feedback/AdventurerQuest 1JAN2027.odt`. A text copy and its pictures, easy to read for
Claude, are in `reference/playtest-2027-01-01/` (`feedback.txt`, and pictures `01` to `10` in the order of the
text). Both folders stay off GitHub, because they hold screenshots of other games. **Read `feedback.txt` first:** the
list below is a summary. Nothing on it has been started.

The order is a suggestion (small and clear first, big screens later); Pau hasn't approved it. Show Pau a plan first.

### A. Quick fixes to how a quest plays
1. **Menu must not leave the quest at once.** A big question first: "Are you sure you want to abandon the quest?
   Progress in the quest will not be saved", with "Yes, abandon quest". First check what really happens to
   `aqboard.save` today, so that the text is true.
2. **Whose turn it is** must be clear on the map itself: highlight the active hero.
3. **At the start of a turn, a click anywhere rolls the dice.** With nothing left to do, a click anywhere ends the turn.
4. **Searching gives a popup with the result** (and a sound); a click anywhere closes it.
5. **No endless treasure searching in one room.** Today each hero can search each room once (`searchedRooms` on the
   hero, `canSearchTreasure` in game.ts), so four heroes get four searches. Check the original rule, then tell Pau what
   it says before changing it.
6. **One search button** for traps, secret doors and treasure together; treasure only when no monster is in the room.
   This joins actions that are separate in the original, so check what it does to the balance.
7. **Chests open and then disappear**, as in Shattered Pixel Dungeon (SPD).
8. **The stairs:** redraw as one spiral staircase leading up, 2x2 squares, like the original game's.

### B. Dice and sound
9. **Dice on the map area, big and clear:** movement, attack and defend dice, next to the revealed part of the map, or
   over a part without heroes and monsters. They blink with the result and go away when the player moves. A hand that
   throws them, as in NES Monopoly, if it works out; otherwise without the hand.
   On 2026-12-30 the dice box left the board because it blocked squares. So: let clicks through
   (`pointer-events: none`) and make the dice disappear, so that no reachable square stays covered.
10. **Sound effects:** dice, hit, miss, damage, search, chest, doors, spells, buying at the armoury. SPD's own sounds are
    in `../Shattered Pixel Dungeon Apprentice/core/src/main/assets/sounds` (GPLv3, like this game; credit them).
11. **Dungeon music:** NES style, or open-licence fantasy music. SPD's music is next to those sounds; more is in
    `../Shared Library/music`. Check the licence of each track.
    Everything must check `MUTED` (`src/config.ts`) and needs volume settings. `CREDITS.md` now says the game has no
    music or sounds: update that line.

### C. Rules to review
12. **Names:** use the original names of monsters and classes unless HeroQuest invented and trademarked them. Scamp is the
    goblin, Raider the orc, Ghoul the zombie, Wrapped Dead the mummy; Warrior, Stalwart and Ranger are the barbarian,
    dwarf and elf. Marsh Brute (Fimir) and Dread Guard (Chaos / Dread Warrior) probably keep a name of their own: check.
    Change only the shown names, never the ids (`scamp`, `raider`...), because saved games use them. Also the card texts,
    quest texts, and the tests and bots that look for the words.
13. **New heroes' skills and companions:** compare them with the real rules and forum discussions. Pau doesn't understand
    the druid's pixie (`wisp`, `wispheal`), and thinks the player chooses where Wings of Shadow (`shadowwings`) flies to.
    Sources so far: `reference/heroquest/heroquester-es` and PLAN.md.
14. **Line of sight:** compare with the HeroQuest rules. Where those don't say otherwise, Pau is fine with SPD's way.
15. **Monsters:** stay put until they see a hero; when they lose sight of all heroes, they wander and search, as in SPD.
    Original HeroQuest monsters don't do this, so rerun the balance bots afterwards.

### D. Screens
16. **Choose your heroes:** far less text. Like a video game team screen: empty places that say "pick a hero", heroes as
    character cards like the board game's, details only after a click.
17. **Quest list:** clearer and more modern.
18. **Armoury:** all equipment as cards with a picture and a description; SPD's blacksmith sound.
    This needs new paintings: `art-src/cards/prompts.txt` has the style, `PICTURES` in `src/ui/cards.ts` the list.
19. **Town:** what people say appears in speech bubbles or a dialogue box on the map, not in the bar below.
20. **Quest screen in the style of SPD:** Examine as a magnifying glass at the bottom right of the map; actions and things
    in a grid at the bottom left that can be hidden and explains itself on hover or click.
    Pau suggests asking Perplexity for ideas for 16 and 17 (only in the project named in Pau's global rules, questions
    only, no pictures).

### E. Story scenes, the biggest piece
21. **NES-style cutscenes:** animated ones for big moments (prologue, bosses, twists, ending), still pictures with
    typewriter text (about 30 characters a second) for small ones. Scenes are a data list with versions, rating, chosen
    version and an `"upgrade": true` flag, and a scene can go from still to animated without changing story or code.
    One or two short sentences per screen, a button to go on or skip, a chiptune jingle for victories.
    **In a workbench,** Pau compares, rates and picks versions of each scene. This game has no workbench yet; look at
    `../Shared Library/tools/art-picker` first. What exists: `src/scenes.ts` (data), `src/ui/stage.ts`, `src/ui/sceneView.ts`.

### Questions for Pau (when you get there)
- Treasure: one search per room for the whole party, or one per hero as now?
- Wandering monsters and the single search button: always on, or a switch next to the classic rules? (Pau asked for
  faithful classic rules first, with other rules as options; this newer feedback asks for both changes directly.)

## Open bot findings

Read `../Shared Library/tools/bot-panel/notes/adventurerquest/NOTES.md` again; this was the state on 2027-01-01:

- **The quest never ends (250 rounds):** quest 29 Grimtusk's Door (seed 38415714) and quest 23 The Sunrise Gate (seed
  890528980), both with the child-like player. Seen in 17 and 16 runs. Start here; not looked into yet.
- **Quest 12 Barrow of the Grey King** still going after 250 rounds: seen once (seed 813112384).
- Quest 4 The Miller's Strongboxes had the same once (seed 1950402775); I couldn't make it happen again.
- Hard for the child-like player: quests 1, 4, 11 and 25 (about 30% won). No balance problem is reported.

After a fix, tell Pau the finding's name, so Pau can press "Fixed". Don't edit the bots' notes or stop the panel.

## How to work here

- Repo: public, GPLv3, branch `main`. Vite + TypeScript + canvas. Rules engine in `src/engine` (`game.ts`, `data.ts`,
  `campaign.ts`, `bot.ts`), quests in `src/quests`, screens in `src/main.ts`, `index.html` and `src/ui`.
- Test: `npx tsc --noEmit -p .`, `npm test` (5 to 9 minutes; run it in the background) and `npm run build`.
- Try it: launch config `aq-board` serves `dist` on port 8094, so build first. **Always open it with `?mute`.** Copy
  `localStorage` before testing and put it back afterwards. Check computer and phone sizes, and that no box blocks a
  square of the board.
- The bots find buttons by their text and by ids such as `#actions`. Before renaming buttons or moving screens, read
  `../Shared Library/tools/bot-panel/bots/adventurerquest.mjs`, and tell the bot panel's session what changes.
- Never rename the save keys (`aqboard.*`) or ids stored in saves.
- Ship each finished, tested piece: commit by file name and push. Then in `../Packard Play Portal`: `mkdir .git/publish.lock`
  with your name in a file inside, `npm run update-portal -- adventurerquest`, remove the lock. Pau clicks Publish in Lovable.
  The game's text on the portal is in `src/lib/games.ts` there; change it only in your own worktree.
- Quests and heroes follow the originals closely, with our own maps and wording. Books and cards in `reference/` are only
  for looking things up: never copied, never pushed.
- Outside art, music and sounds: open licences only, checked on the real page, with a line in `CREDITS.md`.
