// Level progress in localStorage: what's cleared, with how many deaths, and deaths on the current try.
import { LAUNCH, LEVELS, isReleased, minClearMs } from './levels.ts'; // .ts so node --test can load it too

export interface Save {
  version: 3;
  cleared: Record<number, { deaths: number; bestMs: number }>;
  deathsNow: Record<number, number>; // deaths since you last cleared that level
  totalDeaths: number;
  serverDay: string; // latest day the server has told us (gates daily levels; the device clock never does)
  inTry?: number; // level of a try in progress; still set on the next visit means it was abandoned by reloading
}

const KEY = 'level-baahubali:progress'; // new key: the level order changed, old saves would map to the wrong levels
const IDS = LEVELS.map((l) => l.id);
export const emptySave = (): Save => ({ version: 3, cleared: {}, deathsNow: {}, totalDeaths: 0, serverDay: LAUNCH });
const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

// shortcut: the salt ships in the bundle, so this only catches casual DevTools edits; real trust needs a server.
const SALT = 'shiva-climbs-the-falls';
export function seal(data: string) {
  let h = 0x811c9dc5;
  for (const c of SALT + data) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h.toString(36);
}

// Keep only what a real run could have produced: clears in order from level 1, released levels, possible times.
function sanitize(s: Record<string, unknown>): Save {
  const out = emptySave();
  if (isDay(s.serverDay) && s.serverDay > LAUNCH) out.serverDay = s.serverDay;
  const cleared = (s.cleared ?? {}) as Record<string, { deaths?: unknown; bestMs?: unknown }>;
  for (const l of LEVELS) {
    const c = cleared[l.id];
    if (!c || !isReleased(l, out.serverDay) || n(c.bestMs) < minClearMs(l)) break;
    out.cleared[l.id] = { deaths: n(c.deaths), bestMs: n(c.bestMs) };
  }
  for (const [k, v] of Object.entries((s.deathsNow ?? {}) as Record<string, unknown>)) if (IDS.includes(+k)) out.deathsNow[+k] = n(v);
  const counted = Object.values(out.cleared).reduce((a, c) => a + c.deaths, 0) + Object.values(out.deathsNow).reduce((a, d) => a + d, 0);
  out.totalDeaths = Math.max(n(s.totalDeaths), counted);
  if (IDS.includes(s.inTry as number)) out.inTry = s.inTry as number;
  return out;
}

// Verifies and sanitizes a stored save string; the server uses it too, to check a summit claim.
export function readSave(raw: string | null): Save {
  try {
    const s = JSON.parse(raw ?? 'null');
    if (s?.version === 2) return sanitize(s); // saves from before sealing: accepted once, sealed on the next write
    if (s?.version !== 3) return emptySave();
    const { sig, ...data } = s;
    if (sig !== seal(JSON.stringify(data))) return emptySave(); // edited by hand
    return sanitize(data);
  } catch {
    return emptySave();
  }
}

export function loadSave(): Save {
  try {
    return readSave(localStorage.getItem(KEY));
  } catch {
    return emptySave(); // storage blocked
  }
}

export const rawSave = () => {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};

export function saveSave(s: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, sig: seal(JSON.stringify(s)) }));
  } catch {
    // private mode: progress just won't persist
  }
}

export const recordDeath = (s: Save, id: number): Save => ({
  ...s,
  deathsNow: { ...s.deathsNow, [id]: (s.deathsNow[id] ?? 0) + 1 },
  totalDeaths: s.totalDeaths + 1,
  inTry: undefined,
});

export function recordClear(s: Save, id: number, ms: number): Save {
  const deaths = s.deathsNow[id] ?? 0;
  const prev = s.cleared[id];
  return {
    ...s,
    cleared: { ...s.cleared, [id]: { deaths: prev ? Math.min(prev.deaths, deaths) : deaths, bestMs: prev ? Math.min(prev.bestMs, ms) : ms } },
    deathsNow: { ...s.deathsNow, [id]: 0 },
    inTry: undefined,
  };
}

export const startTry = (s: Save, id: number): Save => ({ ...s, inTry: id });

// Run once per page load, before the game starts: a try left open by a reload or closed tab counts as a death.
export const settleAbandonedTry = (s: Save): Save => (s.inTry ? recordDeath(s, s.inTry) : s);

// Only ever moves forward, so a stale or replayed response can't hide released levels again.
export const noteServerDay = (s: Save, day: string): Save => (isDay(day) && day > s.serverDay ? { ...s, serverDay: day } : s);

// The next level to play: the first one not yet cleared (levels unlock in order).
export const nextLevel = (s: Save, ids: number[]) => ids.find((id) => !s.cleared[id]) ?? ids[ids.length - 1];
export const isUnlocked = (s: Save, ids: number[], id: number) => id === ids[0] || !!s.cleared[ids[ids.indexOf(id) - 1]];

// The level a request may actually start: the one asked for if it is released and unlocked, else the furthest that is.
export function allowedLevel(s: Save, id: number) {
  const ok = LEVELS.filter((l) => isReleased(l, s.serverDay) && isUnlocked(s, IDS, l.id));
  return ok.find((l) => l.id === id) ?? ok.find((l) => l.id === nextLevel(s, IDS)) ?? ok[ok.length - 1];
}
