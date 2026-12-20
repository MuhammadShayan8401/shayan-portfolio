import { firebaseConfig, RankingConfig } from './ranking-config';

export type RankingEntry = { id: string; name: string; score: number };

export type RankingBackend = {
  watchTop(size: number, next: (rows: RankingEntry[]) => void, fail: () => void): () => void;
  countAbove(score: number): Promise<number>;
  save(id: string, name: string, score: number): Promise<void>;
};

export async function loadFirestoreBackend(
  config: RankingConfig | null = firebaseConfig,
): Promise<RankingBackend | null> {
  if (!config) return null;
  const [app, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore')]);
  const firebase = app.getApps().find((item) => item.name === 'shayan-run') ?? app.initializeApp(config, 'shayan-run');
  const db = fs.getFirestore(firebase);
  const scores = fs.collection(db, 'scores');
  return {
    watchTop: (size, next, fail) =>
      fs.onSnapshot(
        fs.query(scores, fs.orderBy('score', 'desc'), fs.limit(size)),
        (snapshot) =>
          next(
            snapshot.docs.map((item) => ({
              id: item.id,
              name: String(item.get('name') ?? ''),
              score: Number(item.get('score')) || 0,
            })),
          ),
        () => fail(),
      ),
    countAbove: async (score) =>
      (await fs.getCountFromServer(fs.query(scores, fs.where('score', '>', score)))).data().count,
    save: (id, name, score) =>
      fs.setDoc(fs.doc(scores, id), { name, score, updatedAt: fs.serverTimestamp() }),
  };
}

const LOCAL_KEY = 'shayan-runner-scores';

function readLocal(): RankingEntry[] {
  try {
    const rows = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]');
    return Array.isArray(rows)
      ? rows
          .filter((r) => r && typeof r.id === 'string' && typeof r.name === 'string' && Number.isFinite(r.score))
          .map((r) => ({ id: r.id, name: r.name, score: Number(r.score) }))
      : [];
  } catch {
    return [];
  }
}

// Leaderboard stored in this browser only.
export function loadLocalBackend(): RankingBackend {
  const listeners = new Set<() => void>();
  const sorted = () => readLocal().sort((a, b) => b.score - a.score);
  return {
    watchTop: (size, next) => {
      const push = () => next(sorted().slice(0, size));
      listeners.add(push);
      setTimeout(push, 0);
      return () => listeners.delete(push);
    },
    countAbove: async (score) => readLocal().filter((r) => r.score > score).length,
    save: async (id, name, score) => {
      const rows = readLocal();
      const mine = rows.find((r) => r.id === id);
      if (mine) {
        mine.name = name;
        mine.score = Math.max(mine.score, score);
      } else {
        rows.push({ id, name, score });
      }
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(rows.sort((a, b) => b.score - a.score).slice(0, 50)));
      } catch {}
      listeners.forEach((l) => l());
    },
  };
}

export const isGlobalRanking = () => firebaseConfig !== null;

export async function loadRankingBackend(): Promise<RankingBackend | null> {
  if (firebaseConfig) {
    try {
      const remote = await loadFirestoreBackend(firebaseConfig);
      if (remote) return remote;
    } catch {}
  }
  return loadLocalBackend();
}
