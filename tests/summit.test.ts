import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAUNCH, LEVELS } from '../src/game/levels.ts';
import { emptySave, readSave, recordClear, seal } from '../src/game/save.ts';
import { cleanName, topLevel } from '../src/game/summit.ts';

test('summit: names are trimmed, any script, 2–18 chars, no markup', () => {
  assert.equal(cleanName('  Arjun   K  '), 'Arjun K');
  assert.equal(cleanName('अर्जुन'), 'अर्जुन');
  assert.equal(cleanName("D'Souza-Jr."), "D'Souza-Jr.");
  for (const bad of ['', 'A', 'x'.repeat(19), '<script>', 'a@b', 42, null]) assert.equal(cleanName(bad), null, String(bad));
});

test('summit: the top is the last released level of the day', () => {
  const launchTop = topLevel(LAUNCH);
  assert.equal(launchTop.releaseDay, 0);
  assert.ok(LEVELS.every((l) => l.id <= launchTop.id || l.releaseDay > 0));
  assert.equal(topLevel('2099-01-01').id, LEVELS.at(-1)!.id);
});

test('summit: the server reads a sealed save and rejects an edited one', () => {
  let s = emptySave();
  for (const l of LEVELS.filter((l) => l.releaseDay === 0)) s = recordClear(s, l.id, 60_000);
  const raw = JSON.stringify({ ...s, sig: seal(JSON.stringify(s)) });
  assert.ok(readSave(raw).cleared[topLevel(LAUNCH).id]);
  assert.deepEqual(readSave(raw.replace('"totalDeaths":0', '"totalDeaths":1')).cleared, {});
  assert.deepEqual(readSave('not json').cleared, {});
});
