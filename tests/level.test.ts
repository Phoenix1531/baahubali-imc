import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_SECTION,
  CHALLENGE_PACKS,
  CLIFF_SECTION,
  SUMMIT_H,
  WATERFALL_SECTION,
  placePack,
  type PlatformDef,
} from '../src/game/level.ts';

// Conservative jump envelope (see level.ts): up ≤ 80, gap ≤ 120 (≤ 160 when rising ≤ 40); dropping is always fine
// within 160 px sideways. Moving platforms count over their whole travel; fake ledges never hold you.
const span = (p: PlatformDef): [number, number] => {
  const xs = p.kind === 'moving' && p.moveBetweenX ? p.moveBetweenX : [p.x, p.x];
  return [Math.min(...xs) - p.w / 2, Math.max(...xs) + p.w / 2];
};
const canReach = (a: PlatformDef, b: PlatformDef) => {
  const dy = b.h - a.h;
  if (dy > 80) return false;
  const [a0, a1] = span(a);
  const [b0, b1] = span(b);
  const gap = Math.max(0, b0 - a1, a0 - b1);
  return gap <= (dy > 40 ? 120 : 160);
};

function climbable(platforms: PlatformDef[], fromH: number, toH: number) {
  const usable = platforms.filter((p) => p.kind !== 'fake');
  const start = usable.filter((p) => p.h === fromH);
  const seen = new Set(start);
  const queue = [...start];
  while (queue.length) {
    const a = queue.shift()!;
    if (a.h === toH) return true;
    for (const b of usable) if (!seen.has(b) && canReach(a, b)) (seen.add(b), queue.push(b));
  }
  return false;
}

test('every pack combination can be climbed from the river bank to the summit', () => {
  const ids = Object.keys(CHALLENGE_PACKS) as (keyof typeof CHALLENGE_PACKS)[];
  const a = ids.filter((id) => CHALLENGE_PACKS[id].slot === 'A');
  const b = ids.filter((id) => CHALLENGE_PACKS[id].slot === 'B');
  assert.ok(a.length >= 3 && b.length >= 3);
  for (const pa of a) {
    for (const pb of b) {
      const all = [...BASE_SECTION.platforms, ...placePack(pa).platforms, ...WATERFALL_SECTION.platforms, ...placePack(pb).platforms, ...CLIFF_SECTION.platforms];
      assert.ok(climbable(all, 0, SUMMIT_H), `${pa} + ${pb} is not climbable`);
    }
  }
});

test('trick ledges always have a real alternative', () => {
  // with every fake removed (climbable already ignores them) the route must still exist; also no fake is the only exit
  const ids = Object.keys(CHALLENGE_PACKS) as (keyof typeof CHALLENGE_PACKS)[];
  for (const id of ids) {
    const fakes = CHALLENGE_PACKS[id].platforms.filter((p) => p.kind === 'fake');
    for (const fk of fakes) assert.ok(CHALLENGE_PACKS[id].platforms.some((p) => p !== fk && p.kind !== 'fake' && p.h === fk.h), `${id}: fake at h${fk.h} has no twin`);
  }
});
