import * as Phaser from 'phaser';
import {
  PACK_IDS,
  FALLBACK_LINES,
  fallbackDecision,
  parseDecision,
  type ChallengePackId,
  type DeathReason,
  type MountainDirectorDecision,
  type MountainDirectorRequest,
} from '@/lib/director';
import {
  BASE_SECTION,
  BASE_Y,
  CHALLENGE_PACKS,
  CLIFF_SECTION,
  KILL_Y,
  LANDMARK_H,
  REGIONS,
  SUMMIT_H,
  WATERFALL_SECTION,
  WORLD_H,
  WORLD_W,
  packsInSlot,
  placePack,
  yOf,
  type HazardDef,
  type PlatformDef,
} from './level';
import { createTextures } from './textures';
import { loadProgress, saveProgress, type LifetimeProgress } from './progress';
import { LETTERS, dailyPacks, dateKey, dayNumber, finishDaily, letterFor, loadDaily, saveDaily, shareText, startDaily, unlockLetter } from './daily';
import { play, startAmbience } from './sfx';

const PLAYER = { moveSpeed: 220, groundAcceleration: 1400, airAcceleration: 800, jumpVelocity: -430, maxFallSpeed: 700 };
const COYOTE_MS = 90;
const ENCOUNTER_EVERY = 3; // story attempts between Avantika appearances
const BIG_FALL = 250; // height lost in one fall that earns a comment
const HAZARD_MEMORY_MS = 2500; // a death this soon after a hazard hit is blamed on the hazard
export const ZOOM = 2; // canvas is 1920×1080 showing 960×540 world units, so painted art stays sharp
const MARGIN = { x: (WORLD_W * (ZOOM - 1)) / 2, y: (540 * (ZOOM - 1)) / 2 };
const SHIVA_H = 64; // on-screen height in world units, whatever the source art size
const AVANTIKA_H = 96; // about 1.5× Shiva, so she reads as a presence without covering the route

// Optional painted art: entries in public/assets/manifest.json ("key" for key.png, or "key.jpg"/"key.webp")
// load from public/assets (see its README); anything not listed is code-drawn.
const GAME_ART = ['shiva-idle', 'shiva-run1', 'shiva-run2', 'shiva-jump', 'avantika', 'rock', 'branch', 'mrock', 'bg-far', 'bg-mid', 'portrait'];
let painted: Set<string> | null = null;
let listed: Record<string, string> = {}; // key -> file; includes UI art (start-bg, fall-bg, win-bg) that React shows

const QUIPS: Record<DeathReason, string[]> = {
  fragileBranch: ['That branch had other plans.', 'Snap. Splash. Silence.'],
  movingPlatform: ['The rock moved. Shiva did not.', 'Timing is a cruel teacher.'],
  fallingRock: ['The mountain threw a rock. It did not miss.', 'Dust first, then the boulder. Noted.'],
  waterCurrent: ['The waterfall had opinions about that jump.', 'Swept away, mid-hero-pose.'],
  wind: ['The wind sends its regards.', 'Blown off a cliff by a breeze. Legendary.'],
  trap: ['That ledge was a liar.', 'Never trust a stone that looks too comfortable.'],
  pit: ['The waterfall remains undefeated.', 'Gravity: 1. Shiva: 0.', 'Shiva has met the river. Again.'],
};
// Getting-Over-It style commentary after a long fall that you survive
const FALL_LINES = [
  'Every step down is a step you already know.',
  'The mountain does not hate you. It simply does not care.',
  'Avantika did not see that. Probably.',
  'Gravity is the only honest guide up here.',
  'Again, then. But wiser.',
  'Somewhere, a monkey is laughing.',
  'Falling is just climbing, played backwards.',
];

type Mode = 'story' | 'daily';

// Survives scene restarts (one browser session).
const session = {
  attempt: 0,
  deaths: Object.fromEntries(['fragileBranch', 'movingPlatform', 'fallingRock', 'waterCurrent', 'wind', 'trap', 'pit'].map((k) => [k, 0])) as Record<DeathReason, number>,
  recentPacks: [] as ChallengePackId[],
  lastEncounterAttempt: -ENCOUNTER_EVERY,
  lastRequest: null as MountainDirectorRequest | null,
  nextDecision: null as MountainDirectorDecision | null,
  requestToken: 0,
  fallLine: 0,
};

type State = 'intro' | 'play' | 'dead' | 'encounter' | 'won';
type Plat = Phaser.GameObjects.TileSprite & { body: Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody };
interface Rock { def: HazardDef; nextAt: number; warned: boolean; landY: number }
interface Zone { def: HazardDef; rect: Phaser.Geom.Rectangle; leaves?: Phaser.GameObjects.Particles.ParticleEmitter; gusting?: boolean }

interface InitData {
  packA?: ChallengePackId;
  packB?: ChallengePackId;
  mode?: Mode;
  play?: boolean;
  line?: string;
}

const today = () => dateKey();
const daily = () => dailyPacks(today(), packsInSlot('A'), packsInSlot('B'));

export class ClimbScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private keys!: Record<'left' | 'right' | 'a' | 'd' | 'up' | 'w' | 'space' | 'enter', Phaser.Input.Keyboard.Key>;
  private movers: Plat[] = [];
  private shies: Plat[] = [];
  private fakes: Plat[] = [];
  private rocks: Rock[] = [];
  private boulders!: Phaser.Physics.Arcade.Group;
  private zones: Zone[] = [];
  private platDefs: PlatformDef[] = [];
  private state: State = 'intro';
  private mode: Mode = 'story';
  private packA: ChallengePackId = 'ROOTS_AND_GAPS';
  private packB: ChallengePackId = 'WATERFALL_SIDE_PUSH';
  private line?: string;
  private lastGrounded = -1e9;
  private wasGrounded = true;
  private airPeak = 0;
  private stunUntil = 0;
  private lastSurface: DeathReason = 'pit';
  private lastHazard: { reason: DeathReason; at: number } = { reason: 'pit', at: -1e9 };
  private runBest = 0;
  private biggestFall = 0;
  private region = 0;
  private lastHeightEmit = -1;
  private runStart = 0;
  private progress!: LifetimeProgress;
  private streaks: Phaser.GameObjects.TileSprite[] = [];
  private flows: { t: Phaser.GameObjects.TileSprite; dir: number }[] = [];
  private endEncounter?: () => void;

  constructor() {
    super('climb');
  }

  init(data: InitData) {
    this.mode = data.mode ?? 'story';
    const d = this.mode === 'daily' ? daily() : null;
    this.packA = d?.a ?? data.packA ?? 'ROOTS_AND_GAPS';
    this.packB = d?.b ?? data.packB ?? 'WATERFALL_SIDE_PUSH';
    this.line = data.line;
    this.state = data.play ? 'play' : 'intro';
    this.movers = [];
    this.shies = [];
    this.fakes = [];
    this.rocks = [];
    this.zones = [];
    this.platDefs = [];
    this.streaks = [];
    this.flows = [];
    this.lastGrounded = -1e9;
    this.wasGrounded = true;
    this.airPeak = 0;
    this.stunUntil = 0;
    this.lastSurface = 'pit';
    this.lastHazard = { reason: 'pit', at: -1e9 };
    this.runBest = 0;
    this.biggestFall = 0;
    this.region = 0;
    this.lastHeightEmit = -1;
    this.endEncounter = undefined;
  }

  preload() {
    if (painted) return;
    this.load.json('art-manifest', '/assets/manifest.json');
    this.load.once('filecomplete-json-art-manifest', (_k: string, _t: string, data: unknown) => {
      const entries = Array.isArray(data) ? data.filter((k): k is string => typeof k === 'string') : [];
      listed = Object.fromEntries(entries.map((e) => [e.replace(/\.(png|jpe?g|webp)$/, ''), /\.\w+$/.test(e) ? e : `${e}.png`]));
      for (const [k, file] of Object.entries(listed)) if (GAME_ART.includes(k)) this.load.image(k, `/assets/${file}`);
    });
  }

  create() {
    if (!painted) {
      painted = new Set(GAME_ART.filter((k) => this.textures.exists(k)));
      createTextures(this);
    }
    this.cameras.main.setZoom(ZOOM);
    this.progress = loadProgress();

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H + 400);
    this.physics.world.setBoundsCollision(true, true, false, false);
    this.drawBackground();

    const sections = [BASE_SECTION, placePack(this.packA), WATERFALL_SECTION, placePack(this.packB), CLIFF_SECTION];
    this.platDefs = sections.flatMap((s) => s.platforms);
    const plats = this.platDefs.map((p) => this.addPlatform(p));

    this.player = this.physics.add.sprite(150, yOf(0) - SHIVA_H / 2, 'shiva-idle');
    const frame = this.textures.getFrame('shiva-idle');
    const sc = SHIVA_H / frame.height;
    // body in source pixels: 22×50 world units, centred, feet on the frame's bottom edge
    this.player.setScale(sc).body.setSize(22 / sc, 50 / sc).setOffset((frame.width - 22 / sc) / 2, frame.height - 50 / sc);
    this.player.setCollideWorldBounds(true).setMaxVelocity(PLAYER.moveSpeed, PLAYER.maxFallSpeed).setDepth(5);
    this.physics.add.collider(this.player, plats, (_p, plat) => this.onLand(plat as Plat));

    this.boulders = this.physics.add.group({ allowGravity: true });
    this.physics.add.overlap(this.player, this.boulders, (_p, b) => this.hitByRock(b as Phaser.Physics.Arcade.Image));
    for (const h of sections.flatMap((s) => s.hazards ?? [])) this.addHazard(h);

    this.drawForeground();

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    cam.startFollow(this.player, true, 1, 0.12);
    cam.setDeadzone(WORLD_W, 120);

    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({
      left: K.LEFT, right: K.RIGHT, a: K.A, d: K.D, up: K.UP, w: K.W, space: K.SPACE, enter: K.ENTER,
    }) as typeof this.keys;

    // landmark + summit triggers
    const landmark = this.add.zone(400, yOf(LANDMARK_H) - 30, 240, 60);
    const summit = this.add.zone(500, yOf(SUMMIT_H) - 30, 300, 60);
    this.physics.add.existing(landmark, true);
    this.physics.add.existing(summit, true);
    this.physics.add.overlap(this.player, landmark, () => this.state === 'play' && this.atLandmark());
    this.physics.add.overlap(this.player, summit, () => {
      if (this.state === 'play') this.encounter('You climbed the impossible. Now follow me higher.', () => this.win());
    });

    const ev = this.game.events;
    const onStart = (d?: { mode?: Mode }) => {
      if (this.state !== 'intro') return;
      if ((d?.mode ?? 'story') !== this.mode) return void this.scene.restart({ mode: d?.mode, play: true } satisfies InitData);
      this.beginAttempt();
    };
    const onRetry = () => this.retry();
    const onSkip = () => this.endEncounter?.();
    const onMenu = () => this.scene.restart({ mode: 'story', play: false } satisfies InitData); // from any state, incl. pause
    ev.on('start', onStart);
    ev.on('retry', onRetry);
    ev.on('skip', onSkip);
    ev.on('menu', onMenu);
    this.events.once('shutdown', () => {
      ev.off('start', onStart);
      ev.off('retry', onRetry);
      ev.off('skip', onSkip);
      ev.off('menu', onMenu);
    });

    ev.emit('climb-ready', {
      best: this.progress.bestHeight,
      portrait: this.textures.getBase64(painted.has('portrait') ? 'portrait' : 'shiva-idle'),
      portraitPainted: painted.has('portrait'),
      art: listed,
      daily: this.dailyInfo(),
    });
    if (this.state === 'play') this.beginAttempt();
  }

  private dailyInfo() {
    const rec = loadDaily();
    const key = today();
    const played = rec.today?.date === key;
    return {
      day: dayNumber(key),
      streak: rec.lastPlayed === key || rec.lastPlayed === dateKey(new Date(Date.now() - 86_400_000)) ? rec.streak : 0,
      bestStreak: rec.bestStreak,
      best: played ? rec.today!.height : 0,
      letters: rec.letters.length,
      totalLetters: LETTERS.length,
      unlocked: rec.letters.map((i) => LETTERS[i]),
      share: played ? shareText(key, rec, SUMMIT_H) : '',
    };
  }

  private beginAttempt() {
    this.state = 'play';
    session.attempt++;
    session.recentPacks = [...session.recentPacks, this.packA, this.packB].slice(-5);
    this.progress.totalAttempts++;
    saveProgress(this.progress);
    if (this.mode === 'daily') saveDaily(startDaily(loadDaily(), today()));
    this.runStart = this.time.now;
    startAmbience();
    this.game.events.emit('started', {
      attempt: session.attempt,
      mode: this.mode,
      packLabel: `${CHALLENGE_PACKS[this.packA].label} · ${CHALLENGE_PACKS[this.packB].label}`,
    });
    this.game.events.emit('region', REGIONS[0].name);
  }

  private addPlatform(p: PlatformDef): Plat {
    const tex = p.kind === 'fragile' ? 'branch' : p.kind === 'moving' ? 'mrock' : 'rock';
    const th = p.kind === 'fragile' ? 14 : 22;
    const plat = this.add.tileSprite(p.x, yOf(p.h) + th / 2, p.w, th, tex) as Plat;
    const ts = th / this.textures.getFrame(tex).height; // painted tiles may be any resolution
    plat.setTileScale(ts, ts);
    this.physics.add.existing(plat, p.kind === 'stable' || p.kind === 'fragile' || p.kind === 'fake');
    const body = plat.body;
    // one-way platforms: land from above, jump through from below
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    plat.setData({ kind: p.kind, state: 'stable', breakDelayMs: p.breakDelayMs ?? 1000, range: p.moveBetweenX, speed: p.moveSpeed ?? 80, homeX: p.x });
    if (p.kind === 'moving' || p.kind === 'shy') {
      const b = body as Phaser.Physics.Arcade.Body;
      b.setAllowGravity(false).setImmovable(true);
      b.friction.x = 1;
      if (p.kind === 'moving') (b.setVelocityX(p.moveSpeed ?? 80), this.movers.push(plat));
      else this.shies.push(plat);
    }
    if (p.kind === 'fake') {
      // the tell: slightly paler stone that sheds a little dust now and then
      plat.setTint(0xe9dcc6);
      this.fakes.push(plat);
      this.add.particles(0, 0, 'chip', {
        x: { min: p.x - p.w / 2 + 6, max: p.x + p.w / 2 - 6 }, y: yOf(p.h) + th, speedY: { min: 20, max: 50 }, lifespan: 900,
        frequency: 700, scale: { start: 0.6, end: 0.2 }, alpha: { start: 0.8, end: 0 }, tint: 0xcbb89a,
      });
    }
    return plat;
  }

  private addHazard(h: HazardDef) {
    if (h.kind === 'rock') {
      // where the rock will cross the first ledge under its column: the shadow warning goes there
      const below = this.platDefs.filter((p) => p.h < h.h && Math.abs(p.x - h.x) < p.w / 2 + 10).sort((a, b) => b.h - a.h)[0];
      this.rocks.push({ def: h, nextAt: this.time.now + (h.offsetMs ?? 0) + 1500, warned: false, landY: yOf(below?.h ?? h.h - 300) });
      return;
    }
    const rect = new Phaser.Geom.Rectangle(h.x - (h.w ?? 100) / 2, yOf(h.h + (h.height ?? 100)), h.w ?? 100, h.height ?? 100);
    const zone: Zone = { def: h, rect };
    if (h.kind === 'current') {
      this.add.rectangle(rect.centerX, rect.centerY, rect.width, rect.height, 0x8fd3ff, 0.16).setDepth(1);
      const t = this.add.tileSprite(rect.centerX, rect.centerY, rect.width, rect.height, 'flow').setAlpha(0.55).setDepth(1);
      this.flows.push({ t, dir: Math.sign(h.forceX ?? 0) });
    } else {
      zone.leaves = this.add.particles(0, 0, 'leaf', {
        x: { min: rect.left, max: rect.right }, y: { min: rect.top, max: rect.bottom }, lifespan: 1400, frequency: 18,
        scale: { start: 2.2, end: 1.4 }, tint: [0x7fb24a, 0xa8cf5a, 0xd9c36a],
        speedX: { min: 150 * Math.sign(h.forceX ?? 1), max: 320 * Math.sign(h.forceX ?? 1) }, speedY: { min: -30, max: 30 },
        rotate: { min: 0, max: 360 }, emitting: false,
      }).setDepth(9);
    }
    this.zones.push(zone);
  }

  private onLand(plat: Plat) {
    if (!this.player.body.touching.down) return;
    const kind = plat.getData('kind');
    this.lastSurface = kind === 'fragile' ? 'fragileBranch' : kind === 'moving' ? 'movingPlatform' : 'pit';
    if (kind === 'fake' && plat.getData('state') === 'stable') {
      plat.setData('state', 'broken');
      this.time.delayedCall(180, () => {
        plat.body.enable = false;
        play('trap');
        this.lastHazard = { reason: 'trap', at: this.time.now };
        this.tweens.add({ targets: plat, y: plat.y + 260, alpha: 0, angle: 12, duration: 700, ease: 'Quad.in' });
      });
      return;
    }
    if (kind !== 'fragile' || plat.getData('state') !== 'stable') return;

    plat.setData('state', 'cracking');
    play('crack');
    const delay = plat.getData('breakDelayMs') as number;
    this.tweens.add({ targets: plat, x: plat.x + 2, duration: 50, yoyo: true, repeat: Math.floor(delay / 100) - 1 });
    this.time.delayedCall(delay / 2, () => plat.setTint(0xffaa66));
    this.time.delayedCall(delay, () => {
      plat.setData('state', 'broken');
      plat.body.enable = false;
      play('break');
      this.add
        .particles(plat.x, plat.y, 'chip', { speed: { min: 40, max: 140 }, angle: { min: 200, max: 340 }, gravityY: 500, lifespan: 700, emitting: false })
        .explode(14);
      this.tweens.add({ targets: plat, alpha: 0, y: plat.y + 30, duration: 300 });
    });
  }

  private hitByRock(b: Phaser.Physics.Arcade.Image) {
    if (this.state !== 'play' || b.getData('spent')) return;
    b.setData('spent', true);
    play('rock');
    this.cameras.main.shake(140, 0.005);
    const away = this.player.x < b.x ? -1 : 1;
    this.player.body.setVelocity(260 * away, -120);
    this.stunUntil = this.time.now + 380;
    this.lastHazard = { reason: 'fallingRock', at: this.time.now };
  }

  private updateHazards(time: number, delta: number) {
    for (const r of this.rocks) {
      if (!r.warned && time >= r.nextAt - 750) {
        r.warned = true;
        // the tell: a dust puff where the rock will fall, and a growing shadow on the ledge below
        this.add.particles(r.def.x, r.landY - 6, 'chip', { speed: { min: 20, max: 60 }, angle: { min: 240, max: 300 }, lifespan: 600, tint: 0xbba98a, emitting: false }).explode(10);
        const shadow = this.add.ellipse(r.def.x, r.landY - 2, 44, 10, 0x000000, 0).setDepth(4);
        this.tweens.add({ targets: shadow, fillAlpha: 0.45, scaleX: 1.2, duration: 700, onComplete: () => shadow.destroy() });
      }
      if (time >= r.nextAt) {
        r.nextAt += r.def.periodMs ?? 2500;
        r.warned = false;
        const b = this.boulders.create(r.def.x, yOf(r.def.h), 'boulder') as Phaser.Physics.Arcade.Image;
        b.setDepth(6).setCircle(18, 2, 2).setVelocityY(120).setAngularVelocity(200);
        this.time.delayedCall(2200, () => b.destroy());
      }
    }

    const body = this.player.body;
    const p = new Phaser.Geom.Point(body.center.x, body.center.y);
    const dt = delta / 1000;
    for (const z of this.zones) {
      const inside = Phaser.Geom.Rectangle.ContainsPoint(z.rect, p);
      if (z.def.kind === 'current') {
        if (inside) {
          body.velocity.x += (z.def.forceX ?? 0) * dt;
          this.lastHazard = { reason: 'waterCurrent', at: time };
        }
        continue;
      }
      const phase = (time + (z.def.offsetMs ?? 0)) % (z.def.periodMs ?? 4000);
      const period = z.def.periodMs ?? 4000;
      const warning = phase > period - 700; // leaves blow before the gust hits
      const gust = phase < 1000;
      z.leaves!.emitting = warning || gust;
      if (gust && !z.gusting && inside) play('gust');
      z.gusting = gust;
      if (gust && inside) {
        body.velocity.x += (z.def.forceX ?? 0) * dt;
        this.lastHazard = { reason: 'wind', at: time };
      }
    }

    for (const s of this.shies) {
      const [home, to] = s.getData('range') as [number, number];
      const dx = Math.abs(this.player.x - home);
      const dy = Math.abs(this.player.y - s.y);
      if (s.getData('state') !== 'stable') continue;
      if (dx < 260 && dy < 160) {
        s.x = home + Math.sin(time / 30) * 1.5; // the tell: it trembles as you approach
        (s.body as Phaser.Physics.Arcade.Body).updateFromGameObject();
      }
      if (dx < 150 && dy < 120) {
        s.setData('state', 'fled');
        play('trap');
        this.tweens.add({
          targets: s, x: to, duration: 380, ease: 'Quad.out',
          onUpdate: () => (s.body as Phaser.Physics.Arcade.Body).updateFromGameObject(),
          onComplete: () => this.tweens.add({ targets: s, x: home, delay: 1600, duration: 900, onUpdate: () => (s.body as Phaser.Physics.Arcade.Body).updateFromGameObject(), onComplete: () => s.setData('state', 'settled') }),
        });
      }
    }
  }

  update(time: number, delta: number) {
    for (const s of this.streaks) s.tilePositionY -= 4;
    for (const f of this.flows) f.t.tilePositionX -= 3 * f.dir;
    for (const m of this.movers) {
      const [a, b] = m.getData('range') as [number, number];
      const body = m.body as Phaser.Physics.Arcade.Body;
      if (m.x <= a) body.setVelocityX(m.getData('speed'));
      else if (m.x >= b) body.setVelocityX(-m.getData('speed'));
    }

    const k = this.keys;
    if (this.state === 'encounter' && (Phaser.Input.Keyboard.JustDown(k.space) || Phaser.Input.Keyboard.JustDown(k.enter))) this.endEncounter?.();
    if (this.state !== 'play') {
      if (this.state === 'intro') this.player.setTexture('shiva-idle');
      return;
    }
    this.updateHazards(time, delta);

    const body = this.player.body;
    const onGround = body.blocked.down || body.touching.down;
    if (onGround) this.lastGrounded = time;
    const h = Math.max(0, Math.floor(BASE_Y - body.bottom));

    // long falls you survive get a comment, Getting-Over-It style
    if (!onGround) this.airPeak = Math.max(this.airPeak, h);
    if (onGround && !this.wasGrounded) {
      const lost = this.airPeak - h;
      if (lost > 60) play('land');
      if (lost >= BIG_FALL) {
        this.biggestFall = Math.max(this.biggestFall, lost);
        play('bigfall');
        this.game.events.emit('bigfall', { lost, line: FALL_LINES[session.fallLine++ % FALL_LINES.length] });
      }
    }
    if (onGround) this.airPeak = h;
    this.wasGrounded = onGround;

    const stunned = time < this.stunUntil;
    const left = !stunned && (k.left.isDown || k.a.isDown);
    const right = !stunned && (k.right.isDown || k.d.isDown);
    const accel = onGround ? PLAYER.groundAcceleration : PLAYER.airAcceleration;
    body.setAccelerationX(left === right ? 0 : left ? -accel : accel);
    body.setDragX(onGround ? 1600 : 250);
    if (left !== right) this.player.setFlipX(left);

    const jump = !stunned && (Phaser.Input.Keyboard.JustDown(k.space) || Phaser.Input.Keyboard.JustDown(k.w) || Phaser.Input.Keyboard.JustDown(k.up));
    if (jump && time - this.lastGrounded < COYOTE_MS) {
      body.setVelocityY(PLAYER.jumpVelocity);
      this.lastGrounded = -1e9;
      play('jump');
    }

    this.player.setTexture(
      !onGround ? 'shiva-jump' : Math.abs(body.velocity.x) > 20 ? (Math.floor(time / 120) % 2 ? 'shiva-run1' : 'shiva-run2') : 'shiva-idle',
    );

    this.runBest = Math.max(this.runBest, h);
    if (Math.floor(h / 5) !== this.lastHeightEmit) {
      this.lastHeightEmit = Math.floor(h / 5);
      this.game.events.emit('height', h);
    }
    const reg = REGIONS.findLastIndex((r) => this.runBest >= r.h);
    if (reg > this.region) {
      this.region = reg;
      this.game.events.emit('region', REGIONS[reg].name);
    }

    if (this.player.y > KILL_Y) {
      const recent = time - this.lastHazard.at < HAZARD_MEMORY_MS;
      this.handleDeath(recent ? this.lastHazard.reason : this.lastSurface);
    }
  }

  private atLandmark() {
    if (this.mode === 'daily') {
      const key = today();
      const rec = loadDaily();
      if (rec.letters.includes(letterFor(key))) return;
      saveDaily(unlockLetter(rec, key));
      this.encounter(LETTERS[letterFor(key)], undefined, true);
      return;
    }
    if (session.attempt - session.lastEncounterAttempt >= ENCOUNTER_EVERY) {
      session.lastEncounterAttempt = session.attempt;
      this.encounter(this.line ?? FALLBACK_LINES.default);
    }
  }

  private endRun(fell: boolean) {
    this.runBest = Math.max(this.runBest, Math.floor(BASE_Y - this.player.body.bottom));
    this.progress.bestHeight = Math.max(this.progress.bestHeight, this.runBest);
    this.progress.biggestFall = Math.max(this.progress.biggestFall ?? 0, this.biggestFall);
    saveProgress(this.progress);
    const seconds = Math.round((this.time.now - this.runStart) / 1000);
    if (this.mode === 'daily') saveDaily(finishDaily(loadDaily(), today(), { height: this.runBest, fell, seconds, reachedTop: !fell }));
    else this.requestDecision();
    return {
      mode: this.mode,
      height: this.runBest,
      best: this.progress.bestHeight,
      falls: this.progress.totalFalls,
      attempt: session.attempt,
      seconds,
      biggestFall: this.biggestFall,
      daily: this.dailyInfo(),
    };
  }

  handleDeath(reason: DeathReason) {
    if (this.state !== 'play') return;
    this.state = 'dead';
    this.player.body.setVelocity(0, 0).setAcceleration(0, 0).setAllowGravity(false);
    this.player.setTint(0x8899ff);
    this.cameras.main.shake(180, 0.006);
    play('splash');
    this.add
      .particles(this.player.x, KILL_Y - 70, 'mist', { speed: { min: 60, max: 220 }, angle: { min: 220, max: 320 }, gravityY: 400, lifespan: 900, scale: { start: 1.5, end: 0.3 }, emitting: false })
      .explode(30);

    session.deaths[reason]++;
    this.progress.totalFalls++;
    const quips = QUIPS[reason];
    this.game.events.emit('death', { ...this.endRun(true), line: quips[this.progress.totalFalls % quips.length] });
  }

  private win() {
    this.state = 'won';
    this.player.body.setVelocity(0, 0).setAcceleration(0, 0);
    play('chime');
    this.game.events.emit('won', this.endRun(false));
  }

  private requestDecision() {
    const req: MountainDirectorRequest = {
      event: 'attempt_ended',
      player: {
        attemptNumber: session.attempt,
        currentHeight: this.runBest,
        bestHeight: this.progress.bestHeight,
        totalFalls: this.progress.totalFalls,
        deathsByObstacle: { ...session.deaths },
        completedSegmentIds: [this.runBest >= LANDMARK_H && this.packA, this.runBest >= 2360 && this.packB].filter((x): x is ChallengePackId => !!x),
        recentChallengePackIds: session.recentPacks,
        timeInCurrentRunSeconds: Math.round((this.time.now - this.runStart) / 1000),
      },
      allowedChallengePackIds: [...PACK_IDS],
      avantikaEncounterDue: session.attempt + 1 - session.lastEncounterAttempt >= ENCOUNTER_EVERY,
    };
    session.lastRequest = req;
    session.nextDecision = null;
    const token = ++session.requestToken;
    const ev = this.game.events;
    const settle = (d: MountainDirectorDecision) => {
      if (token !== session.requestToken) return; // a newer attempt already moved on
      session.nextDecision = d;
      ev.emit('decision', { ...d, label: CHALLENGE_PACKS[d.challengePackId].label });
    };
    const fallback = () => settle({ ...fallbackDecision(req), source: 'fallback' });

    fetch('/api/mountain-director', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: AbortSignal.timeout(3000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const choice = d && parseDecision(d, req.allowedChallengePackIds);
        if (choice) settle({ ...choice, source: d.source === 'ai' ? 'ai' : 'fallback' });
        else fallback();
      })
      .catch(fallback);
  }

  private retry(play = true) {
    if (this.state !== 'dead' && this.state !== 'won') return;
    if (this.mode === 'daily' || !play) return void this.scene.restart({ mode: play ? this.mode : 'story', play } satisfies InitData);
    // never wait on the network: use the AI pick if it arrived, else the local fallback
    const d = session.nextDecision ?? (session.lastRequest ? { ...fallbackDecision(session.lastRequest), source: 'fallback' as const } : null);
    session.nextDecision = null;
    session.requestToken++;
    // the director's pick goes into its own slot; the other slot rotates so every attempt looks different
    const pick = d?.challengePackId;
    const rotate = (slot: 'A' | 'B', current: ChallengePackId) => {
      const pool = packsInSlot(slot);
      return pool[(pool.indexOf(current) + 1) % pool.length];
    };
    const packA = pick && CHALLENGE_PACKS[pick].slot === 'A' ? pick : rotate('A', this.packA);
    const packB = pick && CHALLENGE_PACKS[pick].slot === 'B' ? pick : rotate('B', this.packB);
    this.scene.restart({ packA, packB, mode: 'story', play, line: d?.avantikaLine } satisfies InitData);
  }

  private encounter(line: string, after?: () => void, letter = false) {
    this.state = 'encounter';
    this.physics.pause();
    this.player.setTexture('shiva-idle');
    play('chime');
    const cx = 330;
    const cy = this.player.y - 120; // stays in view anywhere inside the camera deadzone

    const arrive = this.add.particles(cx, cy, 'butterfly', {
      emitting: false,
      lifespan: 1100,
      emitZone: { type: 'edge', source: new Phaser.Geom.Circle(0, 0, 220), quantity: 48 },
      moveToX: 0, // particle coords are local to the emitter
      moveToY: 0,
      rotate: { min: -40, max: 40 },
      tint: [0x2f6bff, 0x5aa0ff, 0x9fd0ff],
      scale: { start: 1.4, end: 0.8 },
    }).setDepth(8);
    arrive.explode(48);

    const body = this.add.image(0, 0, 'avantika');
    const parts: Phaser.GameObjects.Image[] = [body];
    if (!painted?.has('avantika')) {
      // code-drawn Avantika gets separate swaying cloth trails; painted art carries its own
      const clothL = this.add.image(-24, -46, 'cloth').setOrigin(0.5, 0).setAngle(-70);
      const clothR = this.add.image(24, -46, 'cloth').setOrigin(0.5, 0).setAngle(-55);
      parts.unshift(clothL);
      parts.push(clothR);
      this.tweens.add({ targets: [clothL, clothR], angle: '+=14', duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    const her = this.add.container(cx, cy, parts).setScale(AVANTIKA_H / body.height).setAlpha(0).setDepth(7);
    this.tweens.add({ targets: her, alpha: 1, duration: 700, delay: 600 });
    this.tweens.add({ targets: her, y: cy - 8, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const showLine = this.time.delayedCall(1200, () => this.game.events.emit('encounter', { line, letter }));
    let done = false;
    const finish = () => {
      if (done || !showLine.hasDispatched) return; // skippable only once the line is up
      done = true;
      auto.remove();
      this.endEncounter = undefined;
      this.game.events.emit('encounterEnd');
      this.add
        .particles(cx, cy, 'butterfly', {
          emitting: false,
          lifespan: 1400,
          speed: { min: 60, max: 200 },
          angle: { min: 200, max: 340 },
          tint: [0x2f6bff, 0x5aa0ff, 0x9fd0ff],
          alpha: { start: 1, end: 0 },
          rotate: { min: -40, max: 40 },
        })
        .setDepth(8)
        .explode(60);
      this.tweens.add({
        targets: her,
        alpha: 0,
        duration: 400,
        onComplete: () => {
          her.destroy();
          arrive.destroy();
          this.physics.resume();
          if (after) after();
          else this.state = 'play';
        },
      });
    };
    const auto = this.time.delayedCall(letter ? 7000 : 5000, finish);
    this.endEncounter = finish;
  }

  private drawBackground() {
    const view = 540;
    const maxScroll = WORLD_H - view;
    // the waterfall layer keeps the painting's aspect (960 wide), so its parallax factor follows from the world height
    const src = painted?.has('bg-mid') ? this.textures.get('bg-mid').getSourceImage() : { width: 1920, height: 2540 };
    const wh = (WORLD_W * src.height) / src.width;
    const wf = (wh - view) / maxScroll;
    const farF = wf / 2;
    const fh = farF * maxScroll + view;

    if (painted?.has('bg-far')) {
      this.layer(this.add.image(0, 0, 'bg-far').setOrigin(0).setDisplaySize(WORLD_W, fh), farF);
    } else this.drawFar(view, farF, fh);

    if (painted?.has('bg-mid')) {
      this.layer(this.add.image(0, 0, 'bg-mid').setOrigin(0).setDisplaySize(WORLD_W, wh), wf);
    } else this.drawWaterfall(wf, wh);

    this.layer(
      this.add.particles(0, 0, 'mist', { x: { min: 470, max: 790 }, y: wh - 40, lifespan: 2400, speedY: { min: -70, max: -20 }, speedX: { min: -30, max: 30 }, scale: { start: 2, end: 5 }, alpha: { start: 0.5, end: 0 }, frequency: 60 }),
      wf,
    );

    if (painted?.has('bg-mid')) return; // painted backgrounds carry their own jungle
    // jungle silhouettes at the base (world layer)
    const jungle = this.add.graphics();
    jungle.fillStyle(0x1f3a24);
    for (let x = -20; x < WORLD_W + 40; x += 70) jungle.fillEllipse(x, BASE_Y - 40 - ((x * 7) % 50), 110, 160);
    jungle.fillStyle(0x2a4a2c);
    for (let x = 10; x < WORLD_W; x += 90) jungle.fillEllipse(x, BASE_Y + 10, 120, 90);
  }

  // With camera zoom, a parallax layer's visible region shifts by (1 − f) × the zoom margin.
  private layer<T extends Phaser.GameObjects.GameObject & { x: number; y: number; setScrollFactor(f: number): T }>(obj: T, f: number): T {
    obj.setScrollFactor(f);
    obj.x += MARGIN.x * (1 - f);
    obj.y += MARGIN.y * (1 - f);
    return obj;
  }

  // sky, far cliffs with the distant summit and a tiny Avantika on it
  private drawFar(view: number, farF: number, fh: number) {
    this.layer(this.add.graphics(), 0).fillGradientStyle(0x86b4d6, 0x86b4d6, 0xd6e8ea, 0xd6e8ea, 1).fillRect(0, 0, WORLD_W, view);
    const far = this.layer(this.add.graphics(), farF);
    far.fillStyle(0xffffff, 0.7).fillEllipse(250, 330, 420, 60).fillEllipse(760, 300, 380, 50);
    far.fillStyle(0x6d8479).fillPoints(
      [{ x: 200, y: fh }, { x: 330, y: 470 }, { x: 380, y: 400 }, { x: 420, y: 400 }, { x: 520, y: 480 }, { x: 640, y: fh }],
      true,
    );
    far.fillStyle(0x5c7268)
      .fillPoints([{ x: 0, y: 420 }, { x: 120, y: 520 }, { x: 260, y: 600 }, { x: 330, y: fh }, { x: 0, y: fh }], true)
      .fillPoints([{ x: 960, y: 380 }, { x: 860, y: 520 }, { x: 760, y: 640 }, { x: 720, y: fh }, { x: 960, y: fh }], true);
    const tiny = this.add.image(400, 388, 'avantika');
    this.layer(tiny.setScale(20 / tiny.height), farF); // ~20 units tall, whatever the source art size
    this.layer(
      this.add.particles(400, 388, 'butterfly', { lifespan: 1800, frequency: 300, speed: 8, scale: 0.4, alpha: { start: 1, end: 0 }, emitZone: { type: 'random', source: new Phaser.Geom.Circle(0, 0, 14) } as Phaser.Types.GameObjects.Particles.EmitZoneData }),
      farF,
    );
  }

  private drawWaterfall(wf: number, wh: number) {
    const walls = this.layer(this.add.graphics(), wf);
    walls.fillStyle(0x46584f)
      .fillPoints([{ x: 0, y: 60 }, { x: 260, y: 40 }, { x: 330, y: 300 }, { x: 290, y: 700 }, { x: 380, y: wh }, { x: 0, y: wh }], true)
      .fillPoints([{ x: 960, y: 50 }, { x: 880, y: 40 }, { x: 840, y: 400 }, { x: 870, y: 800 }, { x: 820, y: wh }, { x: 960, y: wh }], true)
      .fillPoints([{ x: 455, y: 30 }, { x: 485, y: 30 }, { x: 495, y: wh }, { x: 440, y: wh }], true)
      .fillPoints([{ x: 775, y: 30 }, { x: 805, y: 30 }, { x: 820, y: wh }, { x: 765, y: wh }], true);
    walls.fillStyle(0x3a4a42).fillRect(60, 200, 120, 40).fillRect(150, 520, 120, 50).fillRect(880, 330, 60, 40).fillRect(880, 800, 60, 60);
    walls.fillStyle(0xb8dcef).fillRect(480, 40, 300, wh - 40);
    this.streaks.push(this.layer(this.add.tileSprite(630, wh / 2 + 20, 300, wh - 40, 'streak'), wf));
  }

  private drawForeground() {
    // river below the start ledge: the kill zone
    const river = this.add.graphics().setDepth(6);
    river.fillStyle(0x2d6f8a, 0.95).fillRect(0, BASE_Y + 20, WORLD_W, WORLD_H - BASE_Y + 200);
    this.streaks.push(this.add.tileSprite(WORLD_W / 2, BASE_Y + 60, WORLD_W, 80, 'streak').setDepth(6).setAlpha(0.4));

    if (painted?.has('bg-mid')) return;
    // foreground leaves for depth
    const leaves = this.layer(this.add.graphics(), 1.15).setDepth(9);
    leaves.fillStyle(0x163020, 0.92);
    for (let i = 0; i < 20; i++) {
      const y = 200 + i * 160;
      leaves.fillEllipse(i % 2 ? -10 : 970, y, 90, 140).fillEllipse(i % 2 ? 20 : 940, y + 50, 60, 90);
    }
  }
}
