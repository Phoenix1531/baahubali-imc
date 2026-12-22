import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, minClearMs, type Level, type Obj } from '../src/game/levels.ts';
import { emptySave, isUnlocked, nextLevel, recordClear, recordDeath, type Save } from '../src/game/save.ts';

test('level data is consistent', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), LEVELS.map((_, i) => i + 1));
  for (let i = 1; i < LEVELS.length; i++) assert.ok(LEVELS[i].releaseDay >= LEVELS[i - 1].releaseDay, 'release days only grow');
  for (const l of LEVELS) {
    const ids = l.objects.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, `level ${l.id}: duplicate ids`);
    for (const t of l.traps ?? []) for (const id of t.targets) assert.ok(ids.includes(id), `level ${l.id}: trap targets unknown ${id}`);
    assert.ok(l.objects.some((o) => o.kind === 'exit'), `level ${l.id}: no exit`);
    const [sx, sy] = l.start;
    assert.ok(l.objects.some((o) => o.kind === 'solid' && !o.hidden && o.y === sy && sx >= o.x && sx <= o.x + o.w), `level ${l.id}: start not on ground`);
    assert.ok(finalLayout(l).every((o) => o.y >= 0) && l.objects.every((o) => o.y >= 0), `level ${l.id}: something sits above the screen's ceiling`);
    assert.ok(minClearMs(l) > 0, `level ${l.id}: no minimum clear time`);
  }
});

// Where everything ends up once every trap has fired, then a jump-envelope search from the start to the gate.
// Floors that drop on touch after ≥ 200 ms still count: you can hop across them before they go.
function finalLayout(l: Level) {
  const objs = new Map<string, Obj & { gone?: boolean; range?: number }>(l.objects.map((o) => [o.id, { ...o }]));
  for (const t of l.traps ?? []) {
    for (const id of t.targets) {
      const o = objs.get(id)!;
      if (t.show) o.hidden = false;
      if (t.hide) o.gone = true;
      if (!t.move) continue;
      const [dx, dy] = t.move;
      // you can hop across floors that drop ≥ 200 ms after you touch them, and outrun timed collapses
      const hoppable = ('touch' in t.when && (t.delay ?? 0) >= 200) || ('after' in t.when && t.when.after >= 1000);
      if (t.loop) (o.range = Math.abs(dx), (o.x = Math.min(o.x, o.x + dx)));
      else if (dy >= 150 && o.kind !== 'exit' && !hoppable) o.gone = true; // falls away
      else if (!hoppable) (o.x += dx), (o.y += dy);
    }
  }
  return [...objs.values()].filter((o) => !o.gone && !o.hidden);
}

function solvable(l: Level) {
  const objs = finalLayout(l);
  const spikes = objs.filter((o) => o.kind === 'spike' && !o.down);
  // standable surfaces, cut where spikes sit on them
  let surfaces: { x0: number; x1: number; y: number; palm?: boolean }[] = objs
    .filter((o) => o.kind === 'solid' || o.kind === 'branch' || o.kind === 'palm')
    .map((o) => ({ x0: o.x, x1: o.x + o.w + (o.range ?? 0), y: o.y, palm: o.kind === 'palm' }));
  for (const s of spikes) {
    surfaces = surfaces.flatMap((f) =>
      f.y !== s.y + s.h || s.x >= f.x1 || s.x + s.w <= f.x0 ? [f] : [{ ...f, x1: s.x }, { ...f, x0: s.x + s.w }].filter((g) => g.x1 - g.x0 > 10),
    );
  }
  // surfaces covered by a solid sitting on them aren't reachable floor (e.g. a crusher that landed)
  const exit = objs.find((o) => o.kind === 'exit')!;
  const goal = (f: (typeof surfaces)[number]) => f.y === exit.y + exit.h && f.x0 < exit.x + exit.w && f.x1 > exit.x;
  const reach = (a: (typeof surfaces)[number], b: (typeof surfaces)[number]) => {
    const up = a.y - b.y;
    const gap = Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
    if (a.palm) return up <= 240 && gap <= 380; // a palm crown flings you either way
    if (up > 80) return false;
    return gap <= (up < 0 ? 200 : up > 40 ? 120 : 150);
  };
  const [sx, sy] = l.start;
  const start = surfaces.filter((f) => f.y === sy && sx >= f.x0 && sx <= f.x1);
  const seen = new Set(start);
  const q = [...start];
  while (q.length) {
    const a = q.shift()!;
    if (goal(a)) return true;
    for (const b of surfaces) if (!seen.has(b) && reach(a, b)) (seen.add(b), q.push(b));
  }
  return false;
}

test('every level can be cleared once you know its traps', () => {
  for (const l of LEVELS) assert.ok(solvable(l), `level ${l.id} "${l.name}" has no route to the gate`);
});

test('save: deaths count until a clear, then levels unlock in order', () => {
  let s: Save = emptySave();
  const ids = [1, 2, 3];
  s = recordDeath(recordDeath(s, 1), 1);
  s = recordClear(s, 1, 5000);
  assert.deepEqual(s.cleared[1], { deaths: 2, bestMs: 5000 });
  assert.equal(s.deathsNow[1], 0);
  assert.equal(nextLevel(s, ids), 2);
  assert.ok(isUnlocked(s, ids, 2) && !isUnlocked(s, ids, 3));
  s = recordClear(s, 1, 9000);
  assert.deepEqual(s.cleared[1], { deaths: 0, bestMs: 5000 });
});
