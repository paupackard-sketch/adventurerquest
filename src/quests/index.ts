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
import k1 from './k01-the-stone-doorway.json';
import k2 from './k02-the-champions-walk.json';
import k3 from './k03-the-winding-way.json';
import k4 from './k04-the-sleeping-forge.json';
import k5 from './k05-where-the-old-kings-rest.json';
import k6 from './k06-skarns-citadel.json';
import k7 from './k07-the-dawnward-road.json';
import k8 from './k08-durmonds-diggings.json';
import k9 from './k09-the-sunrise-gate.json';
import k10 from './k10-nims-ledge.json';
import w1 from './w01-the-black-gate.json';
import w2 from './w02-the-frozen-halls.json';
import w3 from './w03-the-hushed-passages.json';
import w4 from './w04-the-looking-halls.json';
import w5 from './w05-grimtusks-door.json';
import w6 from './w06-the-prison-below.json';
import w7 from './w07-the-lost-company.json';
import w8 from './w08-the-crumbling-caves.json';
import w9 from './w09-the-last-door.json';
import w10 from './w10-the-grey-kings-court.json';

export const QUESTS: Quest[] = [q1 as Quest, q2 as Quest, q3 as Quest, q4 as Quest, q5 as Quest, q6 as Quest, q7 as Quest, 
  q8 as Quest, q9 as Quest, q10 as Quest, q11 as Quest, q12 as Quest, q13 as Quest, q14 as Quest,
  k1 as Quest, k2 as Quest, k3 as Quest, k4 as Quest, k5 as Quest,
  k6 as Quest, k7 as Quest, k8 as unknown as Quest, k9 as Quest, k10 as Quest,
  w1 as unknown as Quest, w2 as unknown as Quest, w3 as unknown as Quest, w4 as unknown as Quest, w5 as unknown as Quest, w6 as unknown as Quest, w7 as unknown as Quest, w8 as unknown as Quest, w9 as unknown as Quest, w10 as unknown as Quest];
