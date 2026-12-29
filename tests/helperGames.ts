// Whole games by the bot with all four helpers along: slow, so two test files share the quests.
import { describe, expect, it } from 'vitest';
import { QUESTS } from '../src/quests';
import { playWholeGame } from '../src/engine/bot';
import { callWolf, helpersFor, newCampaign } from '../src/engine/campaign';
import { newGame } from '../src/engine/game';
import type { HelperId } from '../src/engine/data';

export const helperGames = (share: number, shares: number) => describe('whole games with four helpers', () => {
  const ids: HelperId[] = ['scout', 'crossbowman', 'halberdier', 'swordsman'];
  QUESTS.filter((_, i) => i % shares === share).forEach((q) => it(`${q.id}: every game ends`, () => {
    let won = 0;
    for (let seed = 1; seed <= 2; seed++) {
      const c = newCampaign();
      c.helpers = ids.map((id, i) => ({ id, with: c.kits[i].id, paid: true }));
      if (['q14', 'w3', 'w10'].includes(q.id)) c.kits[0].artifacts.push('sunblade');
      const s = playWholeGame(newGame(q, seed, c.kits, helpersFor(c, q)));
      expect(s.result, `seed ${seed}`).not.toBe('playing');
      if (s.result === 'won') won++;
    }
    console.log(`with helpers ${won} of 2: ${q.id}`);
  }));
  QUESTS.filter((_, i) => i % shares === share).forEach((q) => it(`${q.id}: ends with the druid's wolf along`, () => {
    const c = newCampaign('earth', ['bram', 'tilda', 'druid', 'ossian']);
    callWolf(c, true);
    if (['q14', 'w3', 'w10'].includes(q.id)) c.kits[0].artifacts.push('sunblade');
    expect(playWholeGame(newGame(q, 3, c.kits, helpersFor(c, q))).result).not.toBe('playing');
  }));
});
