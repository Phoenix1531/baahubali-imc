// Mountain Director contract, validation and fallback. Pure (no imports) so it runs
// on the server route, in the browser fallback path and under `node --test`.

export const PACK_IDS = [
  'ROOTS_AND_GAPS',
  'FRAGILE_BRANCH_CHAIN',
  'MOVING_ROCK_CROSSING',
  'DEVIL_LEDGES',
  'WATERFALL_SIDE_PUSH',
  'FALLING_ROCK_DODGE',
  'MIXED_WATERFALL_TRICK',
] as const;
export type ChallengePackId = (typeof PACK_IDS)[number];

export const DEATH_REASONS = ['fragileBranch', 'movingPlatform', 'fallingRock', 'waterCurrent', 'wind', 'trap', 'pit'] as const;
export type DeathReason = (typeof DEATH_REASONS)[number];

export interface PlayerRunSummary {
  attemptNumber: number;
  currentHeight: number;
  bestHeight: number;
  totalFalls: number;
  deathsByObstacle: Record<DeathReason, number>;
  completedSegmentIds: string[];
  recentChallengePackIds: ChallengePackId[];
  timeInCurrentRunSeconds: number;
}

export interface MountainDirectorRequest {
  event: 'attempt_ended' | 'segment_completed';
  player: PlayerRunSummary;
  allowedChallengePackIds: ChallengePackId[];
  avantikaEncounterDue: boolean;
}

export interface MountainDirectorDecision {
  challengePackId: ChallengePackId;
  difficulty: 1 | 2 | 3;
  avantikaLine?: string;
  source: 'ai' | 'fallback';
}

type Choice = Omit<MountainDirectorDecision, 'source'>;

// The pack that trains (and punishes) each obstacle; the fallback steers away from it.
const PACK_FOR_WEAKNESS: Record<DeathReason, ChallengePackId | null> = {
  fragileBranch: 'FRAGILE_BRANCH_CHAIN',
  movingPlatform: 'MOVING_ROCK_CROSSING',
  fallingRock: 'FALLING_ROCK_DODGE',
  waterCurrent: 'WATERFALL_SIDE_PUSH',
  wind: null,
  trap: 'DEVIL_LEDGES',
  pit: null,
};

export const FALLBACK_LINES: Record<DeathReason | 'default', string> = {
  fragileBranch: 'The branches keep breaking. Trust the stone instead.',
  movingPlatform: 'Wait for the rock to come to you, Shiva.',
  fallingRock: 'Watch the dust. The mountain warns before it throws.',
  waterCurrent: 'Lean into the water, not away from it.',
  wind: 'Listen for the leaves. The wind always speaks first.',
  trap: 'Not every stone wants to hold you. Look closer.',
  pit: 'Look before you leap. The river is patient.',
  default: 'I am still above the clouds. Keep climbing.',
};

const isId = (v: unknown): v is ChallengePackId => (PACK_IDS as readonly unknown[]).includes(v);
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e7;

export function validateRequest(body: unknown): MountainDirectorRequest | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const p = b.player as Record<string, unknown> | undefined;
  if (b.event !== 'attempt_ended' && b.event !== 'segment_completed') return null;
  if (!p || typeof p !== 'object') return null;
  if (!['attemptNumber', 'currentHeight', 'bestHeight', 'totalFalls', 'timeInCurrentRunSeconds'].every((k) => num(p[k]))) return null;
  const deaths = p.deathsByObstacle as Record<string, unknown> | undefined;
  if (!deaths || !DEATH_REASONS.every((k) => num(deaths[k]))) return null;
  if (!Array.isArray(b.allowedChallengePackIds) || !Array.isArray(p.recentChallengePackIds)) return null;
  const allowed = b.allowedChallengePackIds.filter(isId);
  if (allowed.length === 0) return null;
  return {
    event: b.event,
    player: {
      attemptNumber: p.attemptNumber as number,
      currentHeight: p.currentHeight as number,
      bestHeight: p.bestHeight as number,
      totalFalls: p.totalFalls as number,
      timeInCurrentRunSeconds: p.timeInCurrentRunSeconds as number,
      deathsByObstacle: Object.fromEntries(DEATH_REASONS.map((k) => [k, deaths[k]])) as Record<DeathReason, number>,
      completedSegmentIds: Array.isArray(p.completedSegmentIds) ? p.completedSegmentIds.filter((s) => typeof s === 'string').slice(0, 10) : [],
      recentChallengePackIds: p.recentChallengePackIds.filter(isId).slice(-5),
    },
    allowedChallengePackIds: [...new Set(allowed)],
    avantikaEncounterDue: b.avantikaEncounterDue === true,
  };
}

export function cleanLine(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
  return s || undefined;
}

// Parse model output; null means "use the fallback".
export function parseDecision(raw: unknown, allowed: ChallengePackId[]): Choice | null {
  let o: Record<string, unknown>;
  try {
    o = typeof raw === 'string' ? JSON.parse(raw) : (raw as Record<string, unknown>);
  } catch {
    return null;
  }
  if (!o || typeof o !== 'object' || !isId(o.challengePackId) || !allowed.includes(o.challengePackId)) return null;
  const d = Math.round(Number(o.difficulty));
  return {
    challengePackId: o.challengePackId,
    difficulty: (Number.isFinite(d) ? Math.min(3, Math.max(1, d)) : 1) as 1 | 2 | 3,
    avantikaLine: cleanLine(o.avantikaLine),
  };
}

export function weakestObstacle(deaths: Record<DeathReason, number>): DeathReason | null {
  let worst: DeathReason | null = null;
  for (const k of DEATH_REASONS) if (deaths[k] > 0 && (worst === null || deaths[k] > deaths[worst])) worst = k;
  return worst;
}

// Deterministic: avoid the last pack and the pack for the player's most frequent death.
export function fallbackDecision(req: MountainDirectorRequest): Choice {
  const { player, allowedChallengePackIds: allowed } = req;
  const last = player.recentChallengePackIds.at(-1);
  const weak = weakestObstacle(player.deathsByObstacle);
  const avoid = weak ? PACK_FOR_WEAKNESS[weak] : null;
  let pool = allowed.filter((id) => id !== last && id !== avoid);
  if (pool.length === 0) pool = allowed.filter((id) => id !== last);
  if (pool.length === 0) pool = allowed;
  return {
    challengePackId: pool[player.attemptNumber % pool.length],
    difficulty: player.totalFalls > 6 ? 1 : 2,
    avantikaLine: req.avantikaEncounterDue ? FALLBACK_LINES[weak ?? 'default'] : undefined,
  };
}

export const PACK_DESCRIPTIONS: Record<ChallengePackId, string> = {
  ROOTS_AND_GAPS: 'wide stable roots with plain gaps; easiest',
  FRAGILE_BRANCH_CHAIN: 'branches that snap about a second after landing; punishes hesitation',
  MOVING_ROCK_CROSSING: 'rocks sliding over the river; punishes bad timing',
  DEVIL_LEDGES: 'trick ledges that drop or slide away, with subtle tells; punishes trusting the obvious path',
  WATERFALL_SIDE_PUSH: 'narrow ledges inside a sideways water current; punishes drifting',
  FALLING_ROCK_DODGE: 'wide ledges under falling rocks with dust warnings; punishes impatience',
  MIXED_WATERFALL_TRICK: 'moving rocks, snapping branches and a current together; hardest',
};

export function buildPrompt(req: MountainDirectorRequest) {
  const system =
    'You are the Mountain Director of a waterfall-climbing platformer. Pick the next obstacle pack for Shiva. ' +
    'Do not endlessly punish the same weakness: if he keeps dying to one obstacle, prefer a different pack; if he progresses easily, raise difficulty. ' +
    'Avoid repeating the most recent pack. ' +
    (req.avantikaEncounterDue
      ? 'Also write avantikaLine: one sincere, mysterious line (5-14 words) from Avantika, who watches from above the waterfall, reacting to how he struggles. '
      : '') +
    'Reply with JSON only: {"challengePackId": string, "difficulty": 1|2|3' +
    (req.avantikaEncounterDue ? ', "avantikaLine": string' : '') +
    '}.';
  const user = JSON.stringify({
    player: req.player,
    allowedChallengePackIds: req.allowedChallengePackIds,
    packs: Object.fromEntries(req.allowedChallengePackIds.map((id) => [id, PACK_DESCRIPTIONS[id]])),
  });
  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
}
