// Single-screen troll levels (Level Devil style). World is 960×540, y grows downward, ground top is y 470.
// Jump reach (v −430, g 900): ~100 px up, ~200 px across on the flat. Keep steps ≤ 80 up and gaps ≤ 150
// (≤ 110 when also rising 70+). Every trap is the same on every attempt, so each level can be learned.
// A palm crown flings Shiva the opposite way he faces as he lands on it: ~230 px up, ~270 across.

export interface Obj {
  id: string;
  kind: 'solid' | 'branch' | 'spike' | 'exit' | 'water' | 'reverse' | 'palm';
  x: number; // top-left
  y: number;
  w: number;
  h: number;
  hidden?: boolean; // starts invisible and intangible until a trap shows it
  down?: boolean; // spikes pointing down
}

export interface Trap {
  // fires once, the first time its condition holds
  when:
    | { x: number } // player centre moves right of x
    | { xl: number } // player centre moves left of x
    | { near: string; dist: number } // player within dist of an object's centre
    | { touch: string } // player stands on that object
    | { after: number } // ms after the level starts
    | { above: number }; // player's feet rise above y (i.e. they jumped)
  targets: string[];
  move?: [number, number]; // slide by (dx, dy)
  ms?: number; // how long the slide takes (default 300)
  delay?: number; // wait before acting (ms)
  show?: boolean;
  hide?: boolean;
  loop?: boolean; // slide back and forth forever
}

export interface Wind {
  forceX: number; // px/s² while gusting (must beat air drag 250)
  periodMs: number;
  gustMs: number;
}

export interface Level {
  id: number; // 1-based position in LEVELS
  name: string;
  chapter: 0 | 1 | 2;
  releaseDay: number; // days after launch when the level appears; later ones are still in the mist
  start: [number, number]; // player feet
  objects: Obj[];
  traps?: Trap[];
  wind?: Wind;
  water?: { delay: number; speed: number }; // rising flood from the bottom, px/s
}

export const CHAPTERS = ['The Rainforest', 'The Waterfall Face', 'Above the Canopy'] as const;
export const LAUNCH = '2026-12-22';
export const GROUND = 470;

let n = 0;
const solid = (x: number, y: number, w: number, h = 540 - y, id = `s${n++}`): Obj => ({ id, kind: 'solid', x, y, w, h });
const ground = (x0: number, x1: number, id?: string) => solid(x0, GROUND, x1 - x0, 70, id);
const ledge = (x: number, y: number, w: number, id?: string) => solid(x, y, w, 20, id);
const branch = (x: number, y: number, w: number, id: string): Obj => ({ id, kind: 'branch', x, y, w, h: 14 });
const spikes = (x: number, y: number, w: number, id = `k${n++}`, extra: Partial<Obj> = {}): Obj => ({ id, kind: 'spike', x, y, w, h: 18, ...extra });
// a coconut palm rooted at (x, floorY); only its crown (the top of the box) is standable
const palm = (x: number, floorY: number, h = 90, id = `p${n++}`): Obj => ({ id, kind: 'palm', x: x - 28, y: floorY - h, w: 56, h });
const exit = (x: number, floorY: number, id = 'exit'): Obj => ({ id, kind: 'exit', x, y: floorY - 72, w: 44, h: 72 });

type LevelDef = Omit<Level, 'id'>;

// Order matters: the first five each show a different trick within seconds, to hook new players.
const DEFS: LevelDef[] = [
  // ---------------- Chapter 1: The Rainforest ----------------
  {
    name: 'Hello, Shiva', chapter: 0, releaseDay: 0, start: [60, GROUND],
    objects: [ground(0, 400), ground(520, 700), ground(700, 800, 'trapdoor'), ground(800, 960), exit(880, GROUND)],
    traps: [{ when: { x: 660 }, targets: ['trapdoor'], move: [0, 300], ms: 500 }],
  },
  {
    name: 'Polite Spikes', chapter: 0, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 960),
      spikes(470, GROUND - 18, 60, 'pop1', { hidden: true }),
      spikes(750, GROUND - 18, 50, 'pop2', { hidden: true }),
      exit(890, GROUND),
    ],
    traps: [
      { when: { x: 400 }, targets: ['pop1'], show: true },
      { when: { x: 690 }, targets: ['pop2'], show: true },
    ],
  },
  {
    // the gap begs you to jump; jumping wakes the thorns above. Walk on: the butterflies hold you up.
    name: 'Trust Issues', chapter: 0, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 300), { ...solid(300, GROUND, 80, 70, 'trust'), hidden: true }, ground(380, 960),
      spikes(140, 330, 700, 'sky', { hidden: true, down: true }),
      exit(880, GROUND),
    ],
    traps: [
      { when: { x: 292 }, targets: ['trust'], show: true },
      { when: { above: GROUND - 12 }, targets: ['sky'], show: true },
    ],
  },
  {
    // Baahubali 2's coconut catapult: land on the palm facing the wall, it flings you back into the thorns.
    // Walk past it and land facing left instead: it flings you up onto the wall.
    name: 'Coconut Catapult', chapter: 0, releaseDay: 0, start: [60, GROUND],
    objects: [ground(0, 640), spikes(160, GROUND - 18, 150), palm(470, GROUND, 70), solid(640, 245, 320), exit(880, 245)],
  },
  {
    name: 'The Shy Gate', chapter: 0, releaseDay: 0, start: [60, GROUND],
    objects: [ground(0, 960), ledge(700, 390, 100), ledge(520, 310, 100), ledge(320, 230, 100), ledge(20, 212, 170), exit(880, GROUND)],
    traps: [{ when: { near: 'exit', dist: 140 }, targets: ['exit'], move: [80 - 880, 212 - GROUND], ms: 450 }],
  },
  {
    // the floor collapses behind you, a little slower than you run. Don't stop. Mind the spikes.
    name: "Don't Look Down", chapter: 0, releaseDay: 0, start: [60, GROUND],
    objects: [
      ...Array.from({ length: 8 }, (_, k) => ground(k * 120, k * 120 + 120, `f${k}`)),
      spikes(520, GROUND - 18, 50, 'pop', { hidden: true }),
      exit(890, GROUND),
    ],
    traps: [
      ...Array.from({ length: 8 }, (_, k): Trap => ({ when: { after: 2600 + k * 560 }, targets: [`f${k}`], move: [0, 400], ms: 600 })),
      { when: { x: 430 }, targets: ['pop'], show: true },
    ],
  },

  // ---------------- Chapter 2: The Waterfall Face ----------------
  {
    name: 'Branch Manager', chapter: 1, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 200), ground(760, 960),
      branch(240, 440, 80, 'b1'), branch(380, 440, 80, 'b2'), branch(540, 440, 80, 'bait'), branch(560, 360, 100, 'b4'),
      exit(880, GROUND),
    ],
    traps: [
      { when: { touch: 'b1' }, targets: ['b1'], move: [0, 300], ms: 500, delay: 700 },
      { when: { touch: 'b2' }, targets: ['b2'], move: [0, 300], ms: 500, delay: 700 },
      { when: { x: 490 }, targets: ['bait'], move: [0, 300], ms: 400 },
    ],
  },
  {
    name: 'Three Lies', chapter: 1, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 520), ground(520, 640, 'sinkhole'), ground(640, 960),
      spikes(360, GROUND - 18, 60, 'pop', { hidden: true }),
      ledge(640, 390, 70), ledge(760, 320, 140),
      exit(880, GROUND),
    ],
    traps: [
      { when: { x: 290 }, targets: ['pop'], show: true },
      { when: { touch: 'sinkhole' }, targets: ['sinkhole'], move: [0, 300], ms: 400, delay: 120 },
      { when: { near: 'exit', dist: 120 }, targets: ['exit'], move: [-50, 320 - GROUND], ms: 350 },
    ],
  },
  {
    name: 'High Tide', chapter: 1, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 200),
      ledge(260, 400, 100), ledge(420, 330, 100), ledge(240, 260, 100), ledge(420, 190, 100),
      ledge(620, 140, 80, 'crumble'), ledge(700, 140, 240),
      exit(880, 140),
    ],
    water: { delay: 1000, speed: 30 },
    traps: [{ when: { touch: 'crumble' }, targets: ['crumble'], move: [0, 500], ms: 700, delay: 450 }],
  },
  {
    name: 'Leap of Faith', chapter: 1, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 260), ground(700, 960),
      { ...ledge(330, 440, 80, 'ghost1'), hidden: true },
      { ...ledge(480, 440, 80, 'ghost2'), hidden: true },
      exit(880, GROUND),
    ],
    traps: [
      { when: { x: 270 }, targets: ['ghost1'], show: true },
      { when: { x: 420 }, targets: ['ghost2'], show: true },
    ],
  },
  {
    name: 'Heads Up', chapter: 1, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 960),
      solid(420, 72, 100, 60, 'c1'), spikes(420, 132, 100, 'c1s', { down: true }),
      solid(680, 72, 100, 60, 'c2'), spikes(680, 132, 100, 'c2s', { down: true }),
      exit(890, GROUND),
    ],
    traps: [
      { when: { x: 345 }, targets: ['c1', 'c1s'], move: [0, 320], ms: 280 },
      { when: { x: 605 }, targets: ['c2', 'c2s'], move: [0, 320], ms: 280 },
    ],
  },

  // ---------------- Chapter 3: Above the Canopy ----------------
  {
    name: 'Backwards Day', chapter: 2, releaseDay: 0, start: [60, GROUND],
    objects: [
      ground(0, 300), ground(380, 560), ground(640, 960),
      { id: 'mirror', kind: 'reverse', x: 250, y: 0, w: 450, h: 540 },
      exit(880, GROUND),
    ],
  },
  {
    name: 'Double Bluff', chapter: 2, releaseDay: 0, start: [480, GROUND],
    objects: [
      ground(0, 960),
      exit(880, GROUND, 'liar'), spikes(880, GROUND - 18, 44, 'teeth', { hidden: true }),
      ledge(640, 400, 90), ledge(460, 330, 90), ledge(260, 260, 90), ledge(40, 200, 160),
      exit(80, 200),
    ],
    traps: [{ when: { near: 'liar', dist: 90 }, targets: ['liar'], hide: true }, { when: { near: 'liar', dist: 90 }, targets: ['teeth'], show: true }],
  },
  {
    name: 'Gusty', chapter: 2, releaseDay: 1, start: [60, GROUND],
    objects: [ground(0, 200), ground(330, 520), ground(650, 960), exit(880, GROUND)],
    wind: { forceX: -1500, periodMs: 2600, gustMs: 900 },
  },
  {
    // the gate flees to the top-left as the flood starts; the stairs begin right where you are
    name: 'Gatekeeper', chapter: 2, releaseDay: 2, start: [60, GROUND],
    objects: [ground(0, 960), ledge(680, 390, 120), ledge(480, 320, 120), ledge(280, 250, 120), ledge(20, 180, 180), exit(880, GROUND)],
    water: { delay: 4500, speed: 22 },
    traps: [{ when: { near: 'exit', dist: 130 }, targets: ['exit'], move: [60 - 880, 180 - GROUND], ms: 600 }],
  },
  {
    name: 'Rug Pull', chapter: 2, releaseDay: 3, start: [60, GROUND],
    objects: [ground(0, 240), ledge(300, 430, 100, 'a1'), ledge(470, 430, 100, 'a2'), ledge(640, 430, 100, 'a3'), ground(800, 960), exit(880, GROUND)],
    traps: [
      { when: { touch: 'a1' }, targets: ['a1'], move: [0, 200], ms: 1200, delay: 250 },
      { when: { touch: 'a2' }, targets: ['a2'], move: [150, 0], ms: 400, delay: 200 },
      { when: { touch: 'a3' }, targets: ['a3'], move: [0, 300], ms: 400, delay: 300 },
    ],
  },
  {
    name: 'Everything Moves', chapter: 2, releaseDay: 4, start: [60, GROUND],
    objects: [ground(0, 180), ledge(240, 430, 90, 'm1'), ledge(470, 370, 90, 'm2'), ledge(700, 310, 90, 'm3'), ground(860, 960), exit(890, GROUND)],
    traps: [
      { when: { after: 0 }, targets: ['m1'], move: [90, 0], ms: 1400, loop: true },
      { when: { after: 0 }, targets: ['m2'], move: [0, 80], ms: 1200, loop: true },
      { when: { after: 0 }, targets: ['m3'], move: [-90, 0], ms: 1600, loop: true },
    ],
  },
  {
    name: 'The Mist', chapter: 2, releaseDay: 5, start: [60, GROUND],
    objects: [
      ground(0, 260), ground(260, 400, 'fold'), ground(400, 960),
      spikes(600, GROUND - 18, 60, 'p1', { hidden: true }),
      ledge(720, 390, 100), ledge(560, 310, 100), exit(880, GROUND),
    ],
    wind: { forceX: 1200, periodMs: 3400, gustMs: 800 },
    traps: [
      { when: { touch: 'fold' }, targets: ['fold'], move: [0, 300], ms: 450, delay: 200 },
      { when: { x: 540 }, targets: ['p1'], show: true },
      { when: { near: 'exit', dist: 120 }, targets: ['exit'], move: [-270, 310 - GROUND], ms: 400 },
    ],
  },
];

export const LEVELS: Level[] = DEFS.map((l, i) => ({ ...l, id: i + 1 }));

// Butterflies hint at invisible ledges (the only tell a leap of faith gets).
export const ghostTells = (lvl: Level) => lvl.objects.filter((o) => o.hidden && o.kind === 'solid');

export const daysSince = (from: string, to: string) => {
  const [a, b] = [from, to].map((k) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  });
  return Math.floor((b - a) / 86_400_000);
};

export const isReleased = (lvl: Level, todayKey: string) => daysSince(LAUNCH, todayKey) >= lvl.releaseDay;

// Days roll over at IST midnight for everyone, so the server and every browser agree on what is released.
const IST_MS = 5.5 * 3_600_000;
export const dayKeyAt = (ms = Date.now()) => new Date(ms + IST_MS).toISOString().slice(0, 10);
export const msUntilNextDay = (ms = Date.now()) => 86_400_000 - ((ms + IST_MS) % 86_400_000);

// The fastest clear a save may claim: half the time to run straight to the nearest spot the gate can be in.
// Half, because moving floors can carry Shiva faster than he runs. It only rejects impossible times.
const RUN_SPEED = 220; // PLAYER.moveSpeed in LevelScene
export function minClearMs(l: Level) {
  const gate = l.objects.find((o) => o.kind === 'exit')!;
  let x = gate.x + gate.w / 2;
  const spots = [x];
  for (const t of l.traps ?? []) if (t.move && t.targets.includes(gate.id)) spots.push((x += t.move[0]));
  const dist = Math.min(...spots.map((s) => Math.abs(s - l.start[0])));
  return Math.floor(((dist / RUN_SPEED) * 1000) / 2);
}
