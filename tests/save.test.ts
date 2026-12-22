import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { LAUNCH, LEVELS, minClearMs } from '../src/game/levels.ts';
import { allowedLevel, emptySave, loadSave, noteServerDay, recordClear, recordDeath, saveSave, seal, settleAbandonedTry, startTry } from '../src/game/save.ts';

const KEY = 'level-baahubali:progress';
const store = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) } });
beforeEach(() => store.clear());

const fast = (id: number) => minClearMs(LEVELS[id - 1]) + 1000;
const raw = () => JSON.parse(store.get(KEY)!);

test('a sealed save round-trips; a hand edit resets it', () => {
  saveSave(recordClear(emptySave(), 1, fast(1)));
  assert.ok(loadSave().cleared[1]);
  const edited = raw();
  edited.cleared[2] = { deaths: 0, bestMs: fast(2) };
  store.set(KEY, JSON.stringify(edited));
  assert.deepEqual(loadSave(), emptySave());
});

test('an unsealed v2 save is kept once, then sealed on write', () => {
  store.set(KEY, JSON.stringify({ version: 2, cleared: { 1: { deaths: 3, bestMs: fast(1) } }, deathsNow: { 2: 1 }, totalDeaths: 4 }));
  const s = loadSave();
  assert.deepEqual(s.cleared[1], { deaths: 3, bestMs: fast(1) });
  saveSave(s);
  assert.equal(raw().version, 3);
  assert.equal(raw().sig, seal(JSON.stringify(s)));
});

test('impossible clears are dropped: gaps, unreleased levels, too-fast times', () => {
  const put = (cleared: Record<number, { deaths: number; bestMs: number }>, serverDay = LAUNCH) => {
    const data = { ...emptySave(), cleared, serverDay };
    store.set(KEY, JSON.stringify({ ...data, sig: seal(JSON.stringify(data)) }));
    return Object.keys(loadSave().cleared).map(Number);
  };
  assert.deepEqual(put({ 1: { deaths: 0, bestMs: fast(1) }, 3: { deaths: 0, bestMs: fast(3) } }), [1]);
  assert.deepEqual(put({ 1: { deaths: 0, bestMs: 10 } }), []);
  const all = Object.fromEntries(LEVELS.map((l) => [l.id, { deaths: 0, bestMs: fast(l.id) }]));
  const openToday = LEVELS.filter((l) => l.releaseDay === 0).length;
  assert.equal(put(all).length, openToday);
});

test('a try left open by a reload counts as a death', () => {
  let s = startTry(recordDeath(emptySave(), 4), 4);
  s = settleAbandonedTry(s);
  assert.equal(s.deathsNow[4], 2);
  assert.equal(s.inTry, undefined);
  assert.equal(settleAbandonedTry(s), s);
});

test('the server day only moves forward and gates levels; locked ids fall back', () => {
  let s = noteServerDay(emptySave(), '2026-12-25');
  assert.equal(noteServerDay(s, '2026-12-23').serverDay, '2026-12-25');
  assert.equal(noteServerDay(s, 'tomorrow').serverDay, '2026-12-25');
  assert.equal(allowedLevel(emptySave(), 15).id, 1);
  for (const l of LEVELS.slice(0, 13)) s = recordClear(s, l.id, fast(l.id));
  assert.equal(allowedLevel(s, 14).id, 14);
  assert.equal(allowedLevel({ ...s, serverDay: LAUNCH }, 14).id, 13);
});
