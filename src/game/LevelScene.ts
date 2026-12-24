import * as Phaser from 'phaser';
import { CHAPTERS, LEVELS, ghostTells, type Level, type Obj, type Trap } from './levels';
import { allowedLevel, loadSave, recordClear, recordDeath, saveSave, startTry } from './save';
import { createTextures } from './textures';
import { play, startAmbience } from './sfx';

const PLAYER = { moveSpeed: 220, groundAcceleration: 1400, airAcceleration: 800, jumpVelocity: -430, maxFallSpeed: 700 };
const COYOTE_MS = 90;
const BUFFER_MS = 120; // a jump pressed this long before landing still fires
const SHORT_HOP_VY = -170; // releasing jump while rising caps the rise here
const W = 960;
const H = 540;
export const ZOOM = 2; // canvas is 1920×1080 showing the 960×540 level, so painted art stays sharp
const SHIVA_H = 64;
const AVANTIKA_H = 96;
const RETRY_MS = 450;
const FLING = { vx: 380, vy: -640, bend: 35, bendMs: 250 }; // palm catapult launch; normal air drag still applies
const PAD_H = 10; // standable crown on top of a palm

// Optional painted art: entries in public/assets/manifest.json load from public/assets; anything missing is code-drawn.
const GAME_ART = ['shiva-idle', 'shiva-run1', 'shiva-run2', 'shiva-jump', 'avantika', 'rock', 'branch', 'mrock', 'bg-mid', 'portrait'];
let painted: Set<string> | null = null;
let listed: Record<string, string> = {};
let portraitUrl = ''; // encoded once; retries happen constantly

const QUIPS = [
  'The mountain says hi.',
  'That ledge had trust issues.',
  'Avantika felt that.',
  'Gravity remains undefeated.',
  'Even the monkeys saw that coming.',
  'Bold. Wrong, but bold.',
  'Shiva has fallen. Shiva will rise. Shiva will fall again.',
  'That was the tutorial for the trap.',
  'Somewhere a waterfall is laughing.',
  'Strategy: same thing, but faster?',
  'Legends are made of retries.',
  'The stones remember your face now.',
];

// Avantika only appears at chapter ends, and never says what is at the top.
const CHAPTER_LINES: Record<number, string> = {
  6: 'Higher, Shiva. What waits above the clouds… you will have to see for yourself.',
  11: 'The mist is thicker up here. Even I do not remember what is at the top.',
  13: 'The wind rises above the canopy, Shiva. Up here, nothing stays still.',
  18: 'Beyond the mist, the palms. Up here even the trees throw things at you.',
  26: 'You came this far. The rest of the mountain is still being written.',
};

type State = 'idle' | 'play' | 'dead' | 'clear' | 'encounter';
type Thing = Phaser.GameObjects.TileSprite | Phaser.GameObjects.Image;
type Body = Phaser.Physics.Arcade.Body;
type Palm = { tree: Phaser.GameObjects.Container; pad: Thing; h: number };

interface InitData {
  level?: number;
  play?: boolean;
}

export class LevelScene extends Phaser.Scene {
  private level!: Level;
  private state: State = 'idle';
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private keys!: Record<'left' | 'right' | 'a' | 'd' | 'up' | 'w' | 'space' | 'enter', Phaser.Input.Keyboard.Key>;
  private things = new Map<string, Thing>();
  private defs = new Map<string, Obj>();
  private fired = new Set<Trap>();
  private standingOn: string | null = null;
  private lastGrounded = -1e9;
  private lastJumpPress = -1e9;
  private wasGrounded = true;
  private prevVy = 0;
  private lastDust = 0;
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private elapsed = 0; // play time only: the scene clock keeps running through pauses, this doesn't
  private counted = false; // the try has started for real (moved, or 1 s passed), so leaving it costs a death
  private lastTick = 0;
  private water?: Phaser.GameObjects.Rectangle;
  private waterSurface?: Phaser.GameObjects.TileSprite;
  private mirrors: Phaser.Geom.Rectangle[] = [];
  private leaves?: Phaser.GameObjects.Particles.ParticleEmitter;
  private gusting = false;
  private endEncounter?: () => void;
  private palms: Palm[] = [];
  private flung: 'held' | 'air' | null = null; // on a bending palm, then flying: input is ignored until landing

  constructor() {
    super('level');
  }

  init(data: InitData) {
    this.level = allowedLevel(loadSave(), data.level ?? 1); // the scene enforces unlocks, not just the map UI
    this.state = data.play ? 'play' : 'idle';
    this.things = new Map();
    this.defs = new Map();
    this.fired = new Set();
    this.standingOn = null;
    this.lastGrounded = -1e9;
    this.lastJumpPress = -1e9;
    this.wasGrounded = true;
    this.prevVy = 0;
    this.lastDust = 0;
    this.water = undefined;
    this.waterSurface = undefined;
    this.mirrors = [];
    this.leaves = undefined;
    this.gusting = false;
    this.endEncounter = undefined;
    this.palms = [];
    this.flung = null;
    this.counted = false;
    this.lastTick = 0;
    this.elapsed = 0;
  }

  preload() {
    if (painted) return;
    this.load.json('art-manifest', `/assets/manifest.json?t=${Date.now()}`); // never a stale list of art versions
    this.load.once('filecomplete-json-art-manifest', (_k: string, _t: string, data: unknown) => {
      const entries = Array.isArray(data) ? data.filter((k): k is string => typeof k === 'string') : [];
      listed = Object.fromEntries(entries.map((e) => [e.split(/[.?]/)[0], e.includes('.') ? e : `${e}.png`]));
      for (const [k, file] of Object.entries(listed)) if (GAME_ART.includes(k)) this.load.image(k, `/assets/${file}`);
    });
  }

  create() {
    if (!painted) {
      painted = new Set(GAME_ART.filter((k) => this.textures.exists(k)));
      createTextures(this);
    }
    const cam = this.cameras.main;
    cam.setZoom(ZOOM).setBounds(0, 0, W, H).centerOn(W / 2, H / 2);
    this.physics.world.setBounds(0, 0, W, H + 400); // a ceiling at the screen top: no walking over traps off-camera
    this.physics.world.setBoundsCollision(true, true, true, false);

    this.drawBackground();
    const solids = this.physics.add.group({ allowGravity: false, immovable: true });
    const spikes = this.physics.add.group({ allowGravity: false, immovable: true });
    const exits = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const o of this.level.objects) this.addObject(o, solids, spikes, exits);
    for (const g of ghostTells(this.level)) {
      // the only tell a leap of faith gets: butterflies resting where the hidden ledge is
      this.add.particles(g.x + g.w / 2, g.y - 6, 'butterfly', { lifespan: 1600, frequency: 500, speedY: { min: -12, max: -4 }, scale: 0.6, alpha: { start: 0.9, end: 0 }, emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-g.w / 2, -4, g.w, 8) } as Phaser.Types.GameObjects.Particles.EmitZoneData });
    }
    if (this.level.water) {
      this.water = this.add.rectangle(W / 2, H + 300, W, 600, 0x2d6f8a, 0.88).setDepth(8);
      this.waterSurface = this.add.tileSprite(W / 2, H, W, 24, 'streak').setAlpha(0.6).setDepth(8);
    }
    if (this.level.wind) {
      const dir = Math.sign(this.level.wind.forceX);
      this.leaves = this.add.particles(0, 0, 'leaf', {
        x: dir > 0 ? { min: -20, max: 200 } : { min: W - 200, max: W + 20 }, y: { min: 40, max: H - 60 }, lifespan: 1600, frequency: 22,
        speedX: { min: 260 * dir, max: 480 * dir }, speedY: { min: -30, max: 30 }, rotate: { min: 0, max: 360 },
        scale: { start: 2.2, end: 1.4 }, tint: [0x7fb24a, 0xa8cf5a, 0xd9c36a], emitting: false,
      }).setDepth(9);
    }

    this.dust = this.add.particles(0, 0, 'mist', {
      emitting: false, lifespan: 420, speedX: { min: -70, max: 70 }, speedY: { min: -55, max: -10 },
      scale: { start: 0.9, end: 0.2 }, alpha: { start: 0.6, end: 0 }, tint: 0xd9c9a6,
    }).setDepth(7);

    const [sx, sy] = this.level.start;
    this.player = this.physics.add.sprite(sx, sy - SHIVA_H / 2, 'shiva-idle');
    const frame = this.textures.getFrame('shiva-idle');
    const sc = SHIVA_H / frame.height;
    this.player.setScale(sc).body.setSize(22 / sc, 50 / sc).setOffset((frame.width - 22 / sc) / 2, frame.height - 50 / sc);
    this.player.setCollideWorldBounds(true).setMaxVelocity(PLAYER.moveSpeed, PLAYER.maxFallSpeed).setDepth(6);
    this.physics.add.collider(this.player, solids, (_p, o) => {
      const body = this.player.body;
      if (!(body.touching.down || body.blocked.down)) return;
      this.standingOn = (o as Thing).name;
      const palm = this.palms.find((p) => p.pad === o);
      if (palm && this.flung !== 'held' && this.state === 'play') this.catapult(palm);
    });
    this.physics.add.overlap(this.player, spikes, (_p, s) => (s as Thing).visible && this.die('spike'));
    this.physics.add.overlap(this.player, exits, (_p, e) => (e as Thing).visible && !(e as Thing).getData('moving') && this.clear(e as Thing));

    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({ left: K.LEFT, right: K.RIGHT, a: K.A, d: K.D, up: K.UP, w: K.W, space: K.SPACE, enter: K.ENTER }) as typeof this.keys;

    const ev = this.game.events;
    const onGoto = (d: { level: number }) => (this.abandon(), this.scene.restart({ level: d.level, play: true } satisfies InitData));
    const onMenu = () => (this.abandon(), this.scene.restart({ level: this.level.id, play: false } satisfies InitData));
    const onSkip = () => this.endEncounter?.();
    ev.on('goto', onGoto);
    ev.on('menu', onMenu);
    ev.on('skip', onSkip);
    this.events.once('shutdown', () => (ev.off('goto', onGoto), ev.off('menu', onMenu), ev.off('skip', onSkip)));

    ev.emit('level-ready', {
      portrait: (portraitUrl ||= this.textures.getBase64(painted.has('portrait') ? 'portrait' : 'shiva-idle')),
      portraitPainted: painted.has('portrait'),
    });
    if (this.state === 'play') {
      cam.fadeIn(220, 8, 16, 24);
      startAmbience();
      const save = loadSave();
      ev.emit('level-start', { id: this.level.id, name: this.level.name, chapter: CHAPTERS[this.level.chapter], deaths: save.deathsNow[this.level.id] ?? 0 });
    }
  }

  private addObject(o: Obj, solids: Phaser.Physics.Arcade.Group, spikes: Phaser.Physics.Arcade.Group, exits: Phaser.Physics.Arcade.Group) {
    let t: Thing;
    if (o.kind === 'solid' || o.kind === 'branch') {
      const tex = o.kind === 'branch' ? 'branch' : 'rock';
      t = this.add.tileSprite(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h, tex);
      const ts = Math.min(o.h, 90) / this.textures.getFrame(tex).height; // painted tiles may be any resolution
      (t as Phaser.GameObjects.TileSprite).setTileScale(ts, ts);
      solids.add(t);
    } else if (o.kind === 'spike') {
      t = this.add.tileSprite(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h, 'spike').setFlipY(!!o.down);
      spikes.add(t);
      (t.body as Body).setSize(o.w - 6, o.h - 6); // a little forgiving at the tips
    } else if (o.kind === 'coconut') {
      t = this.add.image(o.x + o.w / 2, o.y + o.h / 2, 'coconut');
      spikes.add(t);
      (t.body as Body).setSize(14, 14); // a little forgiving, like the thorns
    } else if (o.kind === 'exit') {
      t = this.add.image(o.x + o.w / 2, o.y + o.h / 2, 'gate').setDisplaySize(o.w, o.h);
      exits.add(t);
      this.tweens.add({ targets: t, alpha: 0.72, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); // the gate breathes
      (t.body as Body).setSize(16, 40);
      this.add.particles(0, 0, 'butterfly', { follow: t, lifespan: 1400, frequency: 380, speed: { min: 6, max: 18 }, scale: 0.5, alpha: { start: 1, end: 0 }, emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-16, -30, 32, 50) } as Phaser.Types.GameObjects.Particles.EmitZoneData }).setDepth(5);
    } else if (o.kind === 'palm') {
      // the tree is scenery that follows its crown pad, so traps can move, hide and show palms like anything else
      const tree = this.add.container(o.x + o.w / 2, o.y + o.h, [this.add.image(0, 0, 'palm').setOrigin(0.5, 1).setDisplaySize(56, o.h + 6)]);
      tree.setDepth(2).setVisible(!o.hidden);
      t = this.add.image(o.x + o.w / 2, o.y + PAD_H / 2, '__DEFAULT').setDisplaySize(o.w, PAD_H); // transparent
      solids.add(t);
      this.palms.push({ tree, pad: t, h: o.h });
    } else if (o.kind === 'reverse') {
      this.mirrors.push(new Phaser.Geom.Rectangle(o.x, o.y, o.w, o.h));
      this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h, 0x8a4dff, 0.14).setDepth(1);
      this.add.text(o.x + o.w / 2, 40, '⇄  everything is backwards here  ⇄', { fontFamily: 'Georgia, serif', fontSize: '18px', color: '#e8d8ff' }).setOrigin(0.5).setDepth(9);
      return;
    } else return;
    t.setName(o.id).setDepth(o.kind === 'exit' ? 4 : 3);
    (t.body as Body).setAllowGravity(false).setImmovable(true);
    (t.body as Body).friction.x = 1; // riders move with sliding blocks
    if (o.hidden) (t.setVisible(false), ((t.body as Body).enable = false));
    this.things.set(o.id, t);
    this.defs.set(o.id, o);
  }

  private drawBackground() {
    // climb the painting as the levels go up: level 1 shows its foot, the last one its top
    const t = (this.level.id - 1) / Math.max(1, LEVELS.length - 1);
    if (painted?.has('bg-mid')) {
      const src = this.textures.get('bg-mid').getSourceImage();
      const ph = (W * src.height) / src.width;
      this.add.image(0, -(ph - H) * (1 - t), 'bg-mid').setOrigin(0).setDisplaySize(W, ph);
    } else {
      this.add.graphics().fillGradientStyle(0x86b4d6, 0x86b4d6, 0x2f4a3a, 0x2f4a3a, 1).fillRect(0, 0, W, H);
    }
    this.add.rectangle(W / 2, H / 2, W, H, 0x0b1a14, 0.22); // keeps the level readable on the painting
  }

  // Bend the palm the way Shiva faces, holding him on the crown, then snap back and fling him the other way.
  private catapult(p: Palm) {
    this.flung = 'held';
    const dir = this.player.flipX ? -1 : 1;
    const body = this.player.body;
    const pad = p.pad.body as Body;
    body.setVelocity(0, 0).setAcceleration(0, 0).setAllowGravity(false);
    pad.enable = false; // he sinks with the bending crown; the pad would shove him back up
    play('crack');
    const hold = () => body.reset(p.tree.x + Math.sin(p.tree.rotation) * p.h, p.tree.y - Math.cos(p.tree.rotation) * p.h - SHIVA_H / 2);
    this.tweens.add({
      targets: p.tree, angle: FLING.bend * dir, duration: FLING.bendMs, ease: 'Sine.out', onUpdate: hold,
      onComplete: () => {
        this.tweens.add({ targets: p.tree, angle: 0, duration: 160, ease: 'Back.out' });
        this.time.delayedCall(200, () => (pad.enable = p.pad.visible));
        if (this.state !== 'play') return;
        hold();
        this.flung = 'air';
        this.lastGrounded = -1e9; // no coyote jump off the crown mid-fling
        this.player.setMaxVelocity(FLING.vx, PLAYER.maxFallSpeed);
        body.setAllowGravity(true).setVelocity(-dir * FLING.vx, FLING.vy);
        this.dust.explode(8, this.player.x, body.bottom);
        play('jump');
      },
    });
  }

  private holds(t: Trap) {
    const w = t.when;
    const p = this.player;
    if ('x' in w) return p.x > w.x;
    if ('xl' in w) return p.x < w.xl;
    if ('touch' in w) return this.standingOn === w.touch;
    if ('after' in w) return this.elapsed >= w.after;
    if ('above' in w) return p.body.bottom < w.above;
    const o = this.things.get(w.near);
    return !!o && Phaser.Math.Distance.Between(p.x, p.y, o.x, o.y) < w.dist;
  }

  private fire(t: Trap) {
    this.fired.add(t);
    const act = () => {
      if (this.state !== 'play') return;
      if (!('after' in t.when)) play('trap');
      for (const id of t.targets) {
        const o = this.things.get(id);
        if (!o) continue;
        const body = o.body as Body;
        if (t.show) {
          o.setVisible(true);
          body.enable = true;
          if (this.defs.get(id)?.kind === 'spike') this.cameras.main.shake(70, 0.003);
        }
        if (t.hide) (o.setVisible(false), (body.enable = false));
        if (!t.move) continue;
        const ms = t.ms ?? 300;
        const v = { x: (t.move[0] / ms) * 1000, y: (t.move[1] / ms) * 1000 };
        const end = { x: o.x + t.move[0], y: o.y + t.move[1] };
        body.setVelocity(v.x, v.y);
        if (t.move[1] > 100 && !t.loop) {
          // floors giving way: a kick of the camera and a puff of dust
          this.cameras.main.shake(90, 0.004);
          this.dust.explode(10, o.x, o.y - (this.defs.get(id)?.h ?? 0) / 2);
        }
        // a fleeing gate must not count as reached while it slides past Shiva
        const gate = this.defs.get(id)?.kind === 'exit' && !t.loop;
        if (gate) (o as Phaser.GameObjects.Image).setData('moving', true);
        if (t.loop) {
          // slide back and forth forever: flip direction every ms
          this.time.addEvent({ delay: ms, loop: true, callback: () => body.setVelocity(-body.velocity.x, -body.velocity.y) });
        } else {
          this.time.delayedCall(ms, () => {
            body.setVelocity(0, 0);
            o.setPosition(end.x, end.y);
            body.updateFromGameObject();
            if (gate) o.setData('moving', false);
          });
        }
      }
    };
    if (t.delay) this.time.delayedCall(t.delay, act);
    else act();
  }

  update(time: number, delta: number) {
    const k = this.keys;
    if (this.state === 'encounter' && (Phaser.Input.Keyboard.JustDown(k.space) || Phaser.Input.Keyboard.JustDown(k.enter))) this.endEncounter?.();
    if (this.state !== 'play') {
      if (this.state === 'idle') this.player.setTexture('shiva-idle');
      return;
    }
    const dt = delta / 1000;
    const body = this.player.body;
    for (const p of this.palms) p.tree.setPosition(p.pad.x, p.pad.y - PAD_H / 2 + p.h).setVisible(p.pad.visible);
    const elapsed = (this.elapsed += delta);
    if (!this.counted && (elapsed > 1000 || body.velocity.x !== 0 || body.velocity.y < 0)) {
      this.counted = true;
      saveSave(startTry(loadSave(), this.level.id)); // a reload from here on still counts the death
    }
    if (time - this.lastTick >= 250) {
      this.lastTick = time;
      this.game.events.emit('tick', { ms: Math.round(elapsed) }); // the HUD shows the same clock that gets saved
    }

    for (const t of this.level.traps ?? []) if (!this.fired.has(t) && this.holds(t)) this.fire(t);

    if (this.water && this.level.water && elapsed > this.level.water.delay) {
      this.water.y -= this.level.water.speed * dt;
      this.waterSurface!.setY(this.water.y - 300).tilePositionX += 1;
      if (body.bottom > this.water.y - 300 + 10) return this.die('water');
    }
    if (this.flung === 'held') return;

    const wind = this.level.wind;
    if (wind) {
      const phase = elapsed % wind.periodMs;
      const warning = phase > wind.periodMs - 700; // leaves fly before the gust hits
      const gust = phase < wind.gustMs;
      this.leaves!.emitting = warning || gust;
      if (gust && !this.gusting) play('gust');
      this.gusting = gust;
      if (gust) body.velocity.x += wind.forceX * dt;
    }

    const onGround = body.blocked.down || body.touching.down;
    if (this.flung === 'air' && onGround && body.velocity.y >= 0) {
      this.flung = null;
      this.player.setMaxVelocity(PLAYER.moveSpeed, PLAYER.maxFallSpeed);
    }
    if (onGround) this.lastGrounded = time;
    else this.standingOn = null;
    if (onGround && !this.wasGrounded && this.prevVy > 260) {
      this.dust.explode(Math.min(14, Math.round(this.prevVy / 50)), this.player.x, body.bottom);
      play('land');
    }
    if (onGround && Math.abs(body.velocity.x) > 160 && time - this.lastDust > 170) {
      this.lastDust = time;
      this.dust.explode(2, this.player.x - Math.sign(body.velocity.x) * 8, body.bottom);
    }
    if (onGround && body.touching.up) return this.die('crush');

    const mirrored = this.mirrors.some((r) => r.contains(this.player.x, this.player.y));
    let left = !this.flung && (k.left.isDown || k.a.isDown);
    let right = !this.flung && (k.right.isDown || k.d.isDown);
    if (mirrored) [left, right] = [right, left];
    const accel = onGround ? PLAYER.groundAcceleration : PLAYER.airAcceleration;
    body.setAccelerationX(left === right ? 0 : left ? -accel : accel);
    body.setDragX(onGround ? 1600 : 250);
    if (left !== right) this.player.setFlipX(left);

    if (Phaser.Input.Keyboard.JustDown(k.space) || Phaser.Input.Keyboard.JustDown(k.w) || Phaser.Input.Keyboard.JustDown(k.up)) this.lastJumpPress = time;
    if (time - this.lastJumpPress < BUFFER_MS && time - this.lastGrounded < COYOTE_MS) {
      body.setVelocityY(PLAYER.jumpVelocity);
      this.lastGrounded = this.lastJumpPress = -1e9;
      this.dust.explode(5, this.player.x, body.bottom);
      play('jump');
    }
    const held = k.space.isDown || k.w.isDown || k.up.isDown;
    if (!held && !this.flung && body.velocity.y < SHORT_HOP_VY) body.setVelocityY(SHORT_HOP_VY); // tap = short hop, hold = full jump
    this.wasGrounded = onGround;
    this.prevVy = body.velocity.y;
    this.player.setTexture(!onGround ? 'shiva-jump' : Math.abs(body.velocity.x) > 20 ? (Math.floor(time / 120) % 2 ? 'shiva-run1' : 'shiva-run2') : 'shiva-idle');

    if (this.player.y > H + 60) this.die('fall');
  }

  // Restarting or leaving mid-try is a death, so R can't erase a doomed fall.
  private abandon() {
    if (this.state !== 'play' || !this.counted) return;
    const save = recordDeath(loadSave(), this.level.id);
    saveSave(save);
    this.game.events.emit('death', { id: this.level.id, deaths: save.deathsNow[this.level.id], total: save.totalDeaths, quip: null });
  }

  die(cause: 'spike' | 'water' | 'fall' | 'crush') {
    if (this.state !== 'play') return;
    this.state = 'dead';
    this.player.body.setVelocity(0, 0).setAcceleration(0, 0).setAllowGravity(false);
    this.player.setTint(0xff6a6a);
    // hit-stop, then the burst: a frozen beat makes every death land
    this.physics.pause();
    const cam = this.cameras.main;
    cam.shake(160, 0.008);
    cam.flash(160, 150, 30, 30);
    play(cause === 'water' || cause === 'fall' ? 'splash' : 'rock');
    const wet = cause === 'water' || cause === 'fall';
    this.time.delayedCall(70, () => {
      const at = { x: this.player.x, y: Math.min(this.player.y, H - 20) };
      this.add.particles(at.x, at.y, wet ? 'mist' : 'chip', {
        emitting: false, lifespan: 600, speed: { min: 80, max: 260 }, gravityY: 500, scale: { start: wet ? 1.4 : 1.2, end: 0.2 },
        tint: wet ? 0xbfe4ff : [0xff8a6a, 0xd9c9a6, 0x7a4e2a], alpha: { start: 1, end: 0 },
      }).setDepth(9).explode(wet ? 26 : 22);
      this.add.particles(at.x, at.y, 'butterfly', { emitting: false, lifespan: 900, speed: { min: 40, max: 140 }, angle: { min: 200, max: 340 }, scale: 0.7, alpha: { start: 1, end: 0 } }).setDepth(9).explode(6);
      this.player.setVisible(false);
    });
    const save = recordDeath(loadSave(), this.level.id);
    saveSave(save);
    const deaths = save.deathsNow[this.level.id];
    this.game.events.emit('death', { id: this.level.id, deaths, total: save.totalDeaths, quip: QUIPS[(deaths - 1) % QUIPS.length] });
    this.time.delayedCall(RETRY_MS, () => this.scene.restart({ level: this.level.id, play: true } satisfies InitData));
  }

  private clear(gate: Thing) {
    if (this.state !== 'play') return;
    this.state = 'clear';
    const ms = Math.round(this.elapsed);
    this.player.body.setVelocity(0, 0).setAcceleration(0, 0).setAllowGravity(false);
    (gate.body as Body).setVelocity(0, 0);
    play('chime');
    this.add.particles(gate.x, gate.y, 'butterfly', { emitting: false, lifespan: 1200, speed: { min: 60, max: 200 }, tint: [0x2f6bff, 0x5aa0ff, 0x9fd0ff], alpha: { start: 1, end: 0 }, rotate: { min: -40, max: 40 } }).setDepth(8).explode(40);
    this.tweens.add({ targets: this.player, alpha: 0, x: gate.x, duration: 400 });
    const before = loadSave();
    const deaths = before.deathsNow[this.level.id] ?? 0;
    saveSave(recordClear(before, this.level.id, ms));
    const done = () => this.game.events.emit('cleared', { id: this.level.id, name: this.level.name, deaths, ms });
    const line = CHAPTER_LINES[this.level.id];
    if (line) this.time.delayedCall(500, () => this.encounter(line, done, gate));
    else this.time.delayedCall(450, done);
  }

  private encounter(line: string, after: () => void, gate: Thing) {
    this.state = 'encounter';
    play('chime');
    const cx = Phaser.Math.Clamp(gate.x - 140, 80, W - 80);
    const cy = Phaser.Math.Clamp(gate.y - 120, 90, H - 120);
    const arrive = this.add.particles(cx, cy, 'butterfly', {
      emitting: false, lifespan: 1100, emitZone: { type: 'edge', source: new Phaser.Geom.Circle(0, 0, 200), quantity: 48 },
      moveToX: 0, moveToY: 0, rotate: { min: -40, max: 40 }, tint: [0x2f6bff, 0x5aa0ff, 0x9fd0ff], scale: { start: 1.4, end: 0.8 },
    }).setDepth(8);
    arrive.explode(48);
    const body = this.add.image(0, 0, 'avantika');
    const her = this.add.container(cx, cy, [body]).setScale(AVANTIKA_H / body.height).setAlpha(0).setDepth(7);
    this.tweens.add({ targets: her, alpha: 1, duration: 700, delay: 600 });
    this.tweens.add({ targets: her, y: cy - 8, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const showLine = this.time.delayedCall(1200, () => this.game.events.emit('encounter', { line }));
    let done = false;
    const finish = () => {
      if (done || !showLine.hasDispatched) return;
      done = true;
      auto.remove();
      this.endEncounter = undefined;
      this.game.events.emit('encounterEnd');
      this.add.particles(cx, cy, 'butterfly', { emitting: false, lifespan: 1400, speed: { min: 60, max: 200 }, angle: { min: 200, max: 340 }, tint: [0x2f6bff, 0x5aa0ff, 0x9fd0ff], alpha: { start: 1, end: 0 } }).setDepth(8).explode(60);
      this.tweens.add({ targets: her, alpha: 0, duration: 400, onComplete: () => (her.destroy(), arrive.destroy(), after()) });
    };
    const auto = this.time.delayedCall(6000, finish);
    this.endEncounter = finish;
  }
}
