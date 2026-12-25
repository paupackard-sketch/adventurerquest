# AdventurerQuest campaign: quest outlines

> **Replaced on 2026-12-25 by [classic-match.md](classic-match.md)**, which matches each quest to its original.
> This first outline is kept for the history.

*2026-12-25. Our own story, villain, places and maps. Each quest is built the way the classic's quests are:
one goal, a twist, about 12-25 monsters, two to five lettered notes, one wandering monster and a reward.
None copies a HeroQuest quest's map, story or wording.*

**The story.** Old Hesper, a retired adventurer, trains four young heroes (Bram, Tilda, Wren, Ossian) in the
river town of Millbrook. The grey sorcerer **Morvane**, Hesper's old rival, is gathering an army of scamps, raiders,
brutes and the restless dead in the hills. Fourteen quests take the heroes from the mill cellars to Morvane's
tower.

**Monster roles available** (kind: classic role, default sprite):

- scamp: small fast raider (gnoll);
- raider: common raider (brute);
- skeleton;
- zombie: Ghoul;
- mummy: Wrapped Dead;
- brute: Marsh Brute (gnoll_guard);
- darkknight: Dread Guard (guard);
- statue: Stone Sentinel.

Bosses use overrides: name, tag, sprite and stats, plus dark spells drawn from darkbolt, summon, dreamdust,
firestorm and tempest.

**Boss sprites:** warlock, necromancer, king, golem, monk, elemental, succubus, shaman.

| # | Title | Goal (win) | Twist and notes | Monsters (about) | Wanderer | Reward |
|---|---|---|---|---|---|---|
| 1 | The Old Cellars | reach stairs | no traps or secret doors; teamwork lesson | 5 | scamp | 50 |
| 2 | The Lamplighter | find "Pell the lamplighter" (a note on a cell, cupboard or table in a far room), then stairs | first traps (2 spear, 1 pit) and 1 secret door; a chest with 30 gold | 10: scamps, raiders | scamp | 60 |
| 3 | Chief Grubb's Den | defeat tag "grubb" (Chief Grubb: kind raider, sprite shaman, attack 4, defend 3, body 3), then stairs | a weapons rack room (note: nothing useful), a throne room for Grubb; 1 pit, 1 block trap | 12: scamps, raiders, 2 brutes | raider | 80 |
| 4 | The Miller's Strongbox | find "the miller's strongbox" (note in a chest), then stairs | the raider captain (tag "captain", attack 3, body 2) guards it; a note with a lifeflask artifact in a tomb-like stash; 2 secret doors | 14 | raider | 100 |
| 5 | The Maze of Whispers | find "the Whisper Stone" (item) | most of the map is a twisting corridor maze; 3 secret doors; few rooms; many spear traps; win.reach true (stairs at the far side) | 12: skeletons, scamps | skeleton | 80 |
| 6 | Breakout | reach stairs | heroes start in a locked cell block (start room has a secret door out); long run past patrols; a chest with 3 potions' worth of notes (a healing potion note) | 18: raiders, brutes, scamps | raider | 100 |
| 7 | The Scholar's Journal | find "the scholar's journal" (note on a bookcase), then stairs | a library of bookcases; undead rise from tombs; a mindstone artifact note | 16: skeletons, ghouls, 1 Wrapped Dead | zombie | 100 |
| 8 | The Ember Witch | defeat tag "sildra" (Sildra the Ember Witch: kind darkknight, sprite warlock, attack 2, defend 4, body 4, mind 6, spells darkbolt, firestorm, tempest), then stairs | a fireplace room; brutes as guards; 2 traps | 15 | brute | 150 |
| 9 | Race the Flood | reach stairs | a long winding route with many traps (pits and spears) and fast scamps; a starcloak artifact note on an altar | 18: scamps, raiders | scamp | 100 |
| 10 | The Shifting Keep | find "the old mine key", then stairs | a keep where the way on is hidden: 4 secret doors; a sparkstaff artifact note; Stone Sentinels guard the key | 16: Dread Guards, Stone Sentinels, raiders | darkknight | 120 |
| 11 | Bounty in the Bastion | defeat tags "captain1", "captain2", "captain3" (three Dread Guard captains, body 3-4); win.reach false | a big fortress, many rooms; a wardplate artifact note in the armoury room | 22 | brute | 200 |
| 12 | Barrow of the Grey King | find "the Dawn Lantern", then stairs | undead barrow; tombs; Wrapped Dead; the Grey King's ghost (tag optional) | 20: skeletons, ghouls, Wrapped Dead | zombie | 150 |
| 13 | The Sunblade | defeat tag "warden" (the Barrow Warden: kind mummy, sprite undead, attack 4, defend 5, body 4) and find "the Sunblade" (note with artifact sunblade and item), then stairs | traps everywhere; the blade lies on an altar behind a secret door | 20 | mummy | 150 |
| 14 | Morvane's Tower | defeat tag "morvane" (Morvane the Grey Sorcerer: kind darkknight, sprite necromancer, attack 3, defend 5, body 6, mind 7, spells darkbolt, summon, dreamdust, firestorm, tempest); win.reach false | the final tower: Dread Guards, Stone Sentinels, a throne room | 24 | darkknight | 300 |

**Sizes.** Quests 2-4: about 22x14. Later quests up to 26x19.

**Difficulty.** The bot (starting kit only) should win:

- quests 2-4: at least 60% of games;
- quests 5-10: 30-90%;
- quests 11-14: 15-80%.

Real players carry better gear and artifacts by then.
