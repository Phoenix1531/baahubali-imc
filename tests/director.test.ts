import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fallbackDecision, parseDecision, validateRequest, PACK_IDS, type MountainDirectorRequest } from '../src/lib/director.ts';

const allowed = [...PACK_IDS];

const req = (over: Partial<MountainDirectorRequest['player']> = {}): MountainDirectorRequest => ({
  event: 'attempt_ended',
  avantikaEncounterDue: true,
  allowedChallengePackIds: allowed,
  player: {
    attemptNumber: 1,
    currentHeight: 300,
    bestHeight: 300,
    totalFalls: 1,
    deathsByObstacle: { fragileBranch: 0, movingPlatform: 0, fallingRock: 0, waterCurrent: 0, wind: 0, trap: 0, pit: 1 },
    completedSegmentIds: [],
    recentChallengePackIds: ['ROOTS_AND_GAPS'],
    timeInCurrentRunSeconds: 20,
    ...over,
  },
});

test('parseDecision rejects ids outside the allowlist', () => {
  assert.equal(parseDecision('{"challengePackId":"LAVA_PIT","difficulty":2}', allowed), null);
  assert.equal(parseDecision('{"challengePackId":"MOVING_ROCK_CROSSING"}', ['ROOTS_AND_GAPS']), null);
  assert.equal(parseDecision('not json', allowed), null);
});

test('parseDecision clamps difficulty and cleans the line', () => {
  const d = parseDecision(
    JSON.stringify({ challengePackId: 'ROOTS_AND_GAPS', difficulty: 9, avantikaLine: '<b>Climb</b>\n' + 'x'.repeat(300) }),
    allowed,
  );
  assert.equal(d?.difficulty, 3);
  assert.ok(d?.avantikaLine?.startsWith('Climb x'));
  assert.equal(d?.avantikaLine?.length, 140);
  assert.equal(parseDecision('{"challengePackId":"ROOTS_AND_GAPS","difficulty":"hard"}', allowed)?.difficulty, 1);
});

test('fallback avoids the last pack and the most-failed obstacle pack', () => {
  for (let attempt = 0; attempt < 6; attempt++) {
    const d = fallbackDecision(
      req({
        attemptNumber: attempt,
        deathsByObstacle: { fragileBranch: 5, movingPlatform: 1, fallingRock: 0, waterCurrent: 0, wind: 0, trap: 0, pit: 2 },
        recentChallengePackIds: ['ROOTS_AND_GAPS'],
      }),
    );
    assert.notEqual(d.challengePackId, 'ROOTS_AND_GAPS');
    assert.notEqual(d.challengePackId, 'FRAGILE_BRANCH_CHAIN');
  }
  assert.ok(fallbackDecision(req()).avantikaLine);
});

test('fallback still answers when only the last pack is allowed', () => {
  const r = { ...req(), allowedChallengePackIds: ['ROOTS_AND_GAPS' as const] };
  assert.equal(fallbackDecision(r).challengePackId, 'ROOTS_AND_GAPS');
});

test('validateRequest drops unknown ids and rejects bad bodies', () => {
  const body = JSON.parse(JSON.stringify(req()));
  body.allowedChallengePackIds.push('HACK');
  assert.deepEqual(validateRequest(body)?.allowedChallengePackIds, allowed);
  assert.equal(validateRequest({ event: 'attempt_ended' }), null);
  assert.equal(validateRequest({ ...body, allowedChallengePackIds: ['HACK'] }), null);
});
