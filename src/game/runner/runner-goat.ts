import { RankingEntry, RankingState } from './runner-ranking';

export const GOAT_DURATION = 3600;
export const GOAT_TEXTURE = `${import.meta.env.BASE_URL}assets/runner/goat-concrete.webp`;

export const readDevGoat = (search: string, dev: boolean) => dev && new URLSearchParams(search).get('runnerGoat') === '1';

export const isNewLeader = (score: number, state: RankingState, top: RankingEntry[]) =>
  state === 'ready' && score > 0 && (top.length === 0 || score > top[0].score);
