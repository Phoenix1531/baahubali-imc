// The Summit Hall: who reached the top of the mountain, as far as it has emerged from the mist so far.
import { LEVELS, isReleased } from './levels.ts'; // .ts so node --test can load it too

// The top is the last level released on that day; tomorrow's levels are still in the mist.
export const topLevel = (day: string) => LEVELS.filter((l) => isReleased(l, day)).at(-1)!;

export const DEVICE_RE = /^[a-z0-9]{16,32}$/;

// 2–18 letters (any script), digits, spaces and . ' -
export function cleanName(raw: unknown) {
  if (typeof raw !== 'string') return null;
  const s = raw.normalize('NFC').trim().replace(/\s+/g, ' ');
  return s.length >= 2 && s.length <= 18 && /^[\p{L}\p{M}\p{N} .'-]+$/u.test(s) ? s : null;
}
