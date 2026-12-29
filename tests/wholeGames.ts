// Whole games played by the bot, 30 for every quest. They are slow, so eight test files (whole-games-1 to 8) each take
// every eighth quest and run side by side.
import { describe, expect, it } from 'vitest';
import { playWholeGame } from '../src/engine/bot';
import { defaultSpells, newGame, startingKits } from '../src/engine/game';
import { QUESTS } from '../src/quests';

export const SHARES = 8;

/** Starting kits plus the artifacts the earlier quests hand out, as a real campaign would have them. */
const kitsBefore = (i: number) => {
  const kits = startingKits(defaultSpells().wren, defaultSpells().ossian);
  for (const earlier of QUESTS.slice(0, i)) {
    const found = [...Object.values(earlier.notes).map((n) => n.artifact), ...earlier.monsters.map((m) => m.dropsArtifact)];
    for (const a of found) {
      if (!a) continue;
      const wizardThing = a === 'starcloak' || a === 'sparkstaff';
      kits[wizardThing ? 3 : 0].artifacts.push(a);
    }
  }
  if (QUESTS[i]?.pack) { // by the second quest book a party has bought armour and better weapons with its gold
    kits[0].weapon = 'broadsword';
    kits[0].armour = ['helmet', 'shield', 'chainmail'];
    kits[1].weapon = 'broadsword';
    kits[1].armour = ['helmet', 'shield', 'toolkit'];
    kits[2].weapon = 'longsword';
    kits[2].armour = ['helmet', 'chainmail'];
    kits[3].weapon = 'staff';
  }
  return kits;
};

export function wholeGames(share: number): void {
  describe(`whole games, share ${share + 1} of ${SHARES}`, () => {
    QUESTS.forEach((q, qi) => {
      if (qi % SHARES !== share) return;
      it(`${q.id} ${q.title}: the bot can win it, and every game ends`, () => {
        let won = 0;
        const games = 30;
        for (let seed = 1; seed <= games; seed++) {
          const s = playWholeGame(newGame(q, seed, kitsBefore(qi)));
          expect(s.result, `seed ${seed} still going after 250 rounds`).not.toBe('playing');
          if (s.result === 'won') won++;
        }
        console.log(`bot won ${won} of ${games}: ${q.id} ${q.title}`);
        expect(won).toBeGreaterThan(0);
      });
    });
  });
}
