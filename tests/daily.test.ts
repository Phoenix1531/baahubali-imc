import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyPacks, dayNumber, finishDaily, shareText, startDaily, unlockLetter, LETTERS, type DailyRecord } from '../src/game/daily.ts';

const empty: DailyRecord = { version: 1, streak: 0, bestStreak: 0, letters: [] };

test('daily packs are the same for a date and vary across dates', () => {
  const A = ['ROOTS_AND_GAPS', 'FRAGILE_BRANCH_CHAIN', 'MOVING_ROCK_CROSSING', 'DEVIL_LEDGES'] as const;
  const B = ['WATERFALL_SIDE_PUSH', 'FALLING_ROCK_DODGE', 'MIXED_WATERFALL_TRICK'] as const;
  assert.deepEqual(dailyPacks('2026-12-22', [...A], [...B]), dailyPacks('2026-12-22', [...A], [...B]));
  const seen = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(dailyPacks(`2027-01-${String(i + 1).padStart(2, '0')}`, [...A], [...B]))));
  assert.ok(seen.size >= 5, `only ${seen.size} distinct combos in 30 days`);
});

test('streak grows on consecutive days, resets after a gap, ignores replays', () => {
  let r = startDaily(empty, '2026-12-30');
  r = startDaily(r, '2026-12-30');
  assert.equal(r.streak, 1);
  r = startDaily(r, '2026-12-31');
  r = startDaily(r, '2027-01-01'); // across the year boundary
  assert.equal(r.streak, 3);
  r = startDaily(r, '2027-01-03');
  assert.equal(r.streak, 1);
  assert.equal(r.bestStreak, 3);
});

test('daily result keeps the best height and counts falls', () => {
  let r = startDaily(empty, '2026-12-22');
  r = finishDaily(r, '2026-12-22', { height: 400, fell: true, seconds: 50, reachedTop: false });
  r = finishDaily(r, '2026-12-22', { height: 300, fell: true, seconds: 20, reachedTop: false });
  assert.deepEqual(r.today, { date: '2026-12-22', height: 400, falls: 2, seconds: 50, reachedTop: false });
});

test('letters unlock once per day and share text has the day number', () => {
  let r = unlockLetter(empty, '2026-12-22');
  r = unlockLetter(r, '2026-12-22');
  assert.equal(r.letters.length, 1);
  assert.equal(dayNumber('2026-12-01'), 1);
  const text = shareText('2026-12-22', { ...startDaily(r, '2026-12-22') }, 2960);
  assert.match(text, /Daily #22/);
  assert.match(text, new RegExp(`1/${LETTERS.length} letters`));
  const half = shareText('2026-12-22', { ...empty, today: { date: '2026-12-22', height: 1480, falls: 0, seconds: 1, reachedTop: false } }, 2960);
  assert.equal([...half.split('\n')[1].split(' ')[0]].length, 10, 'progress bar is 10 squares');
});
