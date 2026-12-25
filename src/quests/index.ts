// The campaign, in order. Each quest is a JSON file in this folder (format: Quest in src/engine/game.ts).
import type { Quest } from '../engine/game';
import q1 from './q1-the-old-cellars.json';
import q2 from './q2-the-lamplighter.json';
import q3 from './q3-chief-grubbs-den.json';
import q4 from './q4-the-millers-strongbox.json';
import q5 from './q5-the-maze-of-whispers.json';
import q6 from './q6-breakout.json';
import q7 from './q7-the-scholars-journal.json';
import q8 from './q8-the-ember-witch.json';
import q9 from './q9-race-the-flood.json';
import q10 from './q10-the-shifting-keep.json';
import q11 from './q11-bounty-in-the-bastion.json';
import q12 from './q12-barrow-of-the-grey-king.json';
import q13 from './q13-the-sunblade.json';
import q14 from './q14-morvanes-tower.json';

export const QUESTS: Quest[] = [q1 as Quest, q2 as Quest, q3 as Quest, q4 as Quest, q5 as Quest, q6 as Quest, q7 as Quest, 
  q8 as Quest, q9 as Quest, q10 as Quest, q11 as Quest, q12 as Quest, q13 as Quest, q14 as Quest];
