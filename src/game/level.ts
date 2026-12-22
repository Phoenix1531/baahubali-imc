import type { ChallengePackId } from '@/lib/director';

// Authoring units: x = platform centre, h = height of the top surface above the river bank.
// Jump reach with PLAYER (v −430, g 900): ~100 px up, ~150 px across when rising 80 px.
// Keep steps ≤ 80 px up and edge-to-edge gaps ≤ 120 px (≤ 160 on near-level hops); tests/level.test.ts checks it.
export interface PlatformDef {
  x: number;
  h: number;
  w: number;
  // fake: looks like rock, drops a moment after you land (tell: dust trickles from it)
  // shy: slides to moveBetweenX[1] the first time you come close, then returns and stays (tell: it trembles)
  kind: 'stable' | 'fragile' | 'moving' | 'fake' | 'shy';
  breakDelayMs?: number;
  moveBetweenX?: [number, number];
  moveSpeed?: number;
}

export interface HazardDef {
  // rock: drops from h every periodMs (dust warning first); current: constant sideways push inside the box;
  // wind: gusts of forceX for 1 s every periodMs (leaves blow first). Forces are px/s² and must beat air drag (250).
  kind: 'rock' | 'current' | 'wind';
  x: number; // box centre (rock: drop column)
  h: number; // box bottom (rock: spawn height)
  w?: number;
  height?: number;
  forceX?: number;
  periodMs?: number;
  offsetMs?: number;
}

export interface Section {
  platforms: PlatformDef[];
  hazards?: HazardDef[];
}

export interface ChallengePack extends Section {
  id: ChallengePackId;
  label: string;
  difficulty: 1 | 2 | 3;
  slot: 'A' | 'B'; // A sits above the rainforest, B above the waterfall face; h is relative to the slot base
}

export const WORLD_W = 960;
export const WORLD_H = 3400;
export const BASE_Y = 3300; // world y of h = 0
export const KILL_Y = BASE_Y + 80;
export const SLOT_BASE_H = { A: 560, B: 1760 } as const;
export const LANDMARK_H = 1160; // top of slot A, where Avantika appears
export const SUMMIT_H = 2960;
export const REGIONS = [
  { h: 0, name: 'The Rainforest' },
  { h: 1160, name: 'The Waterfall Face' },
  { h: 2360, name: 'Above the Canopy' },
] as const;

const s = (x: number, h: number, w: number): PlatformDef => ({ x, h, w, kind: 'stable' });
const f = (x: number, h: number, w: number, breakDelayMs = 1000): PlatformDef => ({ x, h, w, kind: 'fragile', breakDelayMs });
const m = (h: number, w: number, from: number, to: number, moveSpeed: number): PlatformDef => ({
  x: from, h, w, kind: 'moving', moveBetweenX: [from, to], moveSpeed,
});
const fake = (x: number, h: number, w: number): PlatformDef => ({ x, h, w, kind: 'fake' });
const shy = (x: number, h: number, w: number, to: number): PlatformDef => ({ x, h, w, kind: 'shy', moveBetweenX: [x, to] });
const rock = (x: number, h: number, periodMs: number, offsetMs = 0): HazardDef => ({ kind: 'rock', x, h, periodMs, offsetMs });
const current = (x0: number, x1: number, h0: number, h1: number, forceX: number): HazardDef => ({
  kind: 'current', x: (x0 + x1) / 2, w: x1 - x0, h: h0, height: h1 - h0, forceX,
});

// Region 1: teaches jumping and one fragile branch.
export const BASE_SECTION: Section = {
  platforms: [
    s(150, 0, 260),
    s(330, 70, 140),
    s(520, 140, 140),
    s(700, 210, 140),
    s(520, 280, 120),
    f(330, 350, 140, 1300),
    s(150, 420, 140),
    s(330, 490, 160),
    s(560, SLOT_BASE_H.A, 200), // slot A entry ledge
  ],
};

// Region 2: Avantika's landmark, then a sideways current and the first falling rock.
export const WATERFALL_SECTION: Section = {
  platforms: [
    s(400, LANDMARK_H, 240),
    s(620, 1235, 110),
    s(820, 1310, 110),
    s(640, 1385, 90),
    s(820, 1460, 100),
    s(620, 1535, 140),
    s(420, 1610, 110),
    f(240, 1685, 110, 1100),
    s(420, SLOT_BASE_H.B, 200), // slot B entry ledge
  ],
  hazards: [current(560, 960, 1240, 1500, -900), rock(620, 1835, 2600)],
};

// Region 3: wind gusts and two trick ledges on the way to the summit.
export const CLIFF_SECTION: Section = {
  platforms: [
    s(480, 2360, 220),
    s(700, 2435, 100),
    s(880, 2510, 90),
    s(700, 2585, 80),
    shy(520, 2660, 100, 300),
    s(320, 2735, 90),
    fake(140, 2810, 100),
    s(480, 2810, 90),
    f(300, 2885, 100, 1100),
    s(500, SUMMIT_H, 300),
  ],
  hazards: [{ kind: 'wind', x: WORLD_W / 2, w: WORLD_W, h: 2420, height: 520, forceX: 1100, periodMs: 4200, offsetMs: 1500 }],
};

export const CHALLENGE_PACKS: Record<ChallengePackId, ChallengePack> = {
  ROOTS_AND_GAPS: {
    id: 'ROOTS_AND_GAPS', label: 'Roots and gaps', difficulty: 1, slot: 'A',
    platforms: [s(800, 75, 120), s(620, 150, 110), s(430, 225, 110), s(220, 300, 120), s(100, 375, 100), s(300, 450, 110), s(500, 525, 110)],
  },
  FRAGILE_BRANCH_CHAIN: {
    id: 'FRAGILE_BRANCH_CHAIN', label: 'Fragile branch chain', difficulty: 2, slot: 'A',
    platforms: [f(760, 70, 100, 900), s(880, 140, 90), f(700, 210, 90, 900), f(520, 280, 90, 900), s(330, 350, 100), f(150, 420, 90, 900), f(320, 490, 90, 900), s(480, 560, 100)],
  },
  MOVING_ROCK_CROSSING: {
    id: 'MOVING_ROCK_CROSSING', label: 'Moving rock crossing', difficulty: 2, slot: 'A',
    platforms: [m(75, 110, 240, 720, 80), s(120, 150, 110), m(225, 110, 260, 700, 100), s(840, 300, 120), m(375, 110, 300, 720, 110), s(160, 450, 120), s(330, 525, 100)],
  },
  DEVIL_LEDGES: {
    id: 'DEVIL_LEDGES', label: 'Devil ledges', difficulty: 2, slot: 'A',
    platforms: [
      s(800, 75, 120),
      fake(620, 150, 110), // the obvious next step; the real one is to the right
      s(900, 150, 80),
      s(760, 225, 100),
      shy(560, 300, 110, 380),
      s(380, 375, 100),
      fake(200, 450, 100),
      s(540, 450, 100),
      s(380, 525, 110),
    ],
  },
  WATERFALL_SIDE_PUSH: {
    id: 'WATERFALL_SIDE_PUSH', label: 'Waterfall side push', difficulty: 2, slot: 'B',
    platforms: [s(620, 75, 110), s(800, 150, 100), s(620, 225, 100), s(800, 300, 100), s(620, 375, 100), s(440, 450, 110), s(560, 525, 110)],
    hazards: [current(540, 900, 60, 420, -950)],
  },
  FALLING_ROCK_DODGE: {
    id: 'FALLING_ROCK_DODGE', label: 'Falling rock dodge', difficulty: 2, slot: 'B',
    platforms: [s(700, 75, 200), s(420, 150, 200), s(160, 225, 160), s(400, 300, 200), s(680, 375, 200), s(440, 450, 180), s(560, 525, 140)],
    hazards: [rock(700, 335, 2200), rock(420, 410, 2000, 700), rock(400, 560, 1800, 300), rock(680, 635, 2000, 1100), rock(440, 710, 1700, 500)],
  },
  MIXED_WATERFALL_TRICK: {
    id: 'MIXED_WATERFALL_TRICK', label: 'Mixed waterfall trick', difficulty: 3, slot: 'B',
    platforms: [m(75, 110, 420, 760, 90), f(860, 150, 90, 900), s(700, 225, 90), m(300, 100, 380, 720, 110), s(220, 375, 110), f(400, 450, 90, 900), s(560, 525, 110)],
    hazards: [current(600, 960, 120, 260, -800)],
  },
};

export const packsInSlot = (slot: 'A' | 'B') => Object.values(CHALLENGE_PACKS).filter((p) => p.slot === slot).map((p) => p.id);

// Shift a pack from slot-relative to absolute heights.
export function placePack(id: ChallengePackId): Section {
  const p = CHALLENGE_PACKS[id];
  const base = SLOT_BASE_H[p.slot];
  return {
    platforms: p.platforms.map((d) => ({ ...d, h: d.h + base })),
    hazards: p.hazards?.map((d) => ({ ...d, h: d.h + base })),
  };
}

export const yOf = (h: number) => BASE_Y - h;
