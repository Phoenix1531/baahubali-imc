// Level progress in localStorage: what's cleared, with how many deaths, and deaths on the current try.
export interface Save {
  version: 2;
  cleared: Record<number, { deaths: number; bestMs: number }>;
  deathsNow: Record<number, number>; // deaths since you last cleared that level
  totalDeaths: number;
}

const KEY = 'level-baahubali:progress'; // new key: the level order changed, old saves would map to the wrong levels
const EMPTY: Save = { version: 2, cleared: {}, deathsNow: {}, totalDeaths: 0 };
const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

export function loadSave(): Save {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s?.version !== 2) return structuredClone(EMPTY);
    const cleared: Save['cleared'] = {};
    for (const [k, v] of Object.entries(s.cleared ?? {})) {
      const c = v as { deaths?: unknown; bestMs?: unknown };
      if (Number.isInteger(+k)) cleared[+k] = { deaths: n(c.deaths), bestMs: n(c.bestMs) };
    }
    const deathsNow: Save['deathsNow'] = {};
    for (const [k, v] of Object.entries(s.deathsNow ?? {})) if (Number.isInteger(+k)) deathsNow[+k] = n(v);
    return { version: 2, cleared, deathsNow, totalDeaths: n(s.totalDeaths) };
  } catch {
    return structuredClone(EMPTY);
  }
}

export function saveSave(s: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // private mode: progress just won't persist
  }
}

export const recordDeath = (s: Save, id: number): Save => ({
  ...s,
  deathsNow: { ...s.deathsNow, [id]: (s.deathsNow[id] ?? 0) + 1 },
  totalDeaths: s.totalDeaths + 1,
});

export function recordClear(s: Save, id: number, ms: number): Save {
  const deaths = s.deathsNow[id] ?? 0;
  const prev = s.cleared[id];
  return {
    ...s,
    cleared: { ...s.cleared, [id]: { deaths: prev ? Math.min(prev.deaths, deaths) : deaths, bestMs: prev ? Math.min(prev.bestMs, ms) : ms } },
    deathsNow: { ...s.deathsNow, [id]: 0 },
  };
}

// The next level to play: the first one not yet cleared (levels unlock in order).
export const nextLevel = (s: Save, ids: number[]) => ids.find((id) => !s.cleared[id]) ?? ids[ids.length - 1];
export const isUnlocked = (s: Save, ids: number[], id: number) => id === ids[0] || !!s.cleared[ids[ids.indexOf(id) - 1]];
