export interface LifetimeProgress {
  version: 1;
  bestHeight: number;
  totalAttempts: number;
  totalFalls: number;
  soundEnabled: boolean;
  biggestFall?: number;
}

const KEY = 'baahubali-imc:progress';
const DEFAULTS: LifetimeProgress = { version: 1, bestHeight: 0, totalAttempts: 0, totalFalls: 0, soundEnabled: true };

export function loadProgress(): LifetimeProgress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (p?.version !== 1) return { ...DEFAULTS };
    const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
    return { version: 1, bestHeight: n(p.bestHeight), totalAttempts: n(p.totalAttempts), totalFalls: n(p.totalFalls), soundEnabled: p.soundEnabled !== false, biggestFall: n(p.biggestFall) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveProgress(p: LifetimeProgress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // private mode / quota: records just don't persist
  }
}
