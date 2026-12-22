// Daily Climb: same packs for everyone on a given local date, a streak, and one Avantika letter per day.
// Pure functions plus a small localStorage record, so it runs under node --test too.
import type { ChallengePackId } from '../lib/director';

export const LETTERS = [
  'Shiva, the river carried your name to me before you ever climbed.',
  'Every morning I watch the mist for a green tunic.',
  'The branches break because they are old, not because you are weak.',
  'I left a blue butterfly on the third ledge. Did you see it?',
  'The mountain tests everyone. Only a few come back the next day.',
  'Above the canopy the wind sings. Learn its song before you leap.',
  'Some stones pretend. The honest ones are always a little rougher.',
  'I fell once too, long ago. The water was cold, and I tried again.',
  'You are closer than the clouds make it look.',
  'When you fall, look up. I am still here.',
  'The summit is not the end. It is where I begin to listen.',
  'Bring the river with you; it remembers every step you took.',
  'Each day the mountain changes its mind. So should you.',
  'Tomorrow the sun will touch the falls first. Meet me there.',
] as const;

export interface DailyRecord {
  version: 1;
  lastPlayed?: string; // YYYY-MM-DD local
  streak: number;
  bestStreak: number;
  today?: { date: string; height: number; falls: number; seconds: number; reachedTop: boolean };
  letters: number[]; // indexes into LETTERS
}

const EPOCH = Date.UTC(2026, 11, 1); // Daily #1

export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function dayNumber(key: string) {
  const [y, mo, d] = key.split('-').map(Number);
  return Math.floor((Date.UTC(y, mo - 1, d) - EPOCH) / 86_400_000) + 1;
}

const prevKey = (key: string) => {
  const [y, mo, d] = key.split('-').map(Number);
  return dateKey(new Date(y, mo - 1, d - 1));
};

// mulberry32 seeded by the date string
function rng(key: string) {
  let a = [...key].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 1779033703);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailyPacks(key: string, slotA: ChallengePackId[], slotB: ChallengePackId[]) {
  const r = rng(key);
  return { a: slotA[Math.floor(r() * slotA.length)], b: slotB[Math.floor(r() * slotB.length)] };
}

export const letterFor = (key: string) => dayNumber(key) % LETTERS.length;

// Called when a daily attempt starts.
export function startDaily(rec: DailyRecord, key: string): DailyRecord {
  if (rec.lastPlayed === key) return rec;
  const streak = rec.lastPlayed === prevKey(key) ? rec.streak + 1 : 1;
  return { ...rec, lastPlayed: key, streak, bestStreak: Math.max(rec.bestStreak, streak), today: { date: key, height: 0, falls: 0, seconds: 0, reachedTop: false } };
}

// Called when a daily attempt ends; keeps the best height of the day and counts every fall.
export function finishDaily(rec: DailyRecord, key: string, run: { height: number; fell: boolean; seconds: number; reachedTop: boolean }): DailyRecord {
  const t = rec.today?.date === key ? rec.today : { date: key, height: 0, falls: 0, seconds: 0, reachedTop: false };
  const better = run.height > t.height;
  return {
    ...rec,
    today: {
      date: key,
      height: Math.max(t.height, run.height),
      falls: t.falls + (run.fell ? 1 : 0),
      seconds: better ? run.seconds : t.seconds,
      reachedTop: t.reachedTop || run.reachedTop,
    },
  };
}

export const unlockLetter = (rec: DailyRecord, key: string): DailyRecord =>
  rec.letters.includes(letterFor(key)) ? rec : { ...rec, letters: [...rec.letters, letterFor(key)] };

export function shareText(key: string, rec: DailyRecord, summitH: number) {
  const t = rec.today;
  const pct = t ? Math.min(1, t.height / summitH) : 0;
  const filled = Math.round(pct * 10);
  const bar = '🟦'.repeat(filled) + '⬜'.repeat(10 - filled);
  return [
    `BAAHUBALI: The Impossible Climb — Daily #${dayNumber(key)}`,
    `${bar} ${t?.height ?? 0}${t?.reachedTop ? ' 🏔️' : ''}`,
    `💧 ${t?.falls ?? 0} falls · 🔥 ${rec.streak}-day streak · 🦋 ${rec.letters.length}/${LETTERS.length} letters`,
  ].join('\n');
}

export const msUntilTomorrow = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();

const KEY = 'baahubali-imc:daily';
const EMPTY: DailyRecord = { version: 1, streak: 0, bestStreak: 0, letters: [] };

export function loadDaily(): DailyRecord {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (r?.version !== 1) return { ...EMPTY };
    return {
      version: 1,
      lastPlayed: typeof r.lastPlayed === 'string' ? r.lastPlayed : undefined,
      streak: Number.isInteger(r.streak) ? r.streak : 0,
      bestStreak: Number.isInteger(r.bestStreak) ? r.bestStreak : 0,
      today: r.today && typeof r.today.date === 'string' ? r.today : undefined,
      letters: Array.isArray(r.letters) ? r.letters.filter((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < LETTERS.length) : [],
    };
  } catch {
    return { ...EMPTY };
  }
}

export function saveDaily(r: DailyRecord) {
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    // private mode: the streak just won't persist
  }
}
