// Achievements. Each one unlocks an illustration of Shayan (art lives in src/assets/art/<art>.webp).
export type RewardId =
  | 'first-power' | 'lvl2' | 'lvl3' | 'lvl5' | 'score300' | 'score1000'
  | 'boss1' | 'boss2' | 'collector' | 'goat';

export type RewardDef = { id: RewardId; art: string; title: string; how: string; caption: string };

export const REWARDS: RewardDef[] = [
  { id: 'first-power', art: 'r-desk', title: 'First Power-Up', how: 'Grab your first power-up orb.', caption: 'Late-night build session. The orb is basically coffee.' },
  { id: 'lvl2', art: 'r-stand', title: 'Level 2', how: 'Reach level 2.', caption: 'Calm, collected, one hand on a chai.' },
  { id: 'lvl3', art: 'r-suit', title: 'Suit Up', how: 'Reach level 3.', caption: 'Client-call mode. Camera on.' },
  { id: 'score300', art: 'r-orange', title: 'Warm-Up Done', how: 'Score 300.', caption: 'Standing tall in front of the sunrise.' },
  { id: 'score1000', art: 'r-jersey', title: 'Match Day', how: 'Score 1000.', caption: 'Football on the screen, model training on the other.' },
  { id: 'lvl5', art: 'r-ninja', title: 'Max Level', how: 'Reach level 5.', caption: 'Shadow mode: ships while you sleep.' },
  { id: 'boss1', art: 'r-mars', title: 'OVERFIT-9000 Down', how: 'Defeat the first boss.', caption: 'Four extra arms, zero extra hours in the day.' },
  { id: 'boss2', art: 'r-poster', title: 'Poster Boy', how: 'Defeat the second boss.', caption: 'Me and the corgi, after the second boss.' },
  { id: 'collector', art: 'r-goatblack', title: 'Power Collector', how: 'Collect 15 power-ups in total.', caption: 'Riding the goat, in black this time.' },
  { id: 'goat', art: 'r-goat', title: 'G.O.A.T.', how: 'Take the number-one spot on the leaderboard.', caption: 'The real G.O.A.T. ride.' },
];

const KEY = 'shayan-runner-rewards';
export type RewardStore = { ids: RewardId[]; pickups: number };

export function loadRewards(): RewardStore {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.ids)) return { ids: raw.ids, pickups: Number(raw.pickups) || 0 };
  } catch {}
  return { ids: [], pickups: 0 };
}

export function saveRewards(store: RewardStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {}
}
