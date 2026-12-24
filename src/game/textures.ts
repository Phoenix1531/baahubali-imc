import * as Phaser from 'phaser';

// All art is drawn here at boot, guided by references/ (no movie assets).
const SKIN = 0xb07850;
const HAIR = 0x1a120c;
const TUNIC = 0x3b5a2a;
const TUNIC_DARK = 0x2a4220;
const DHOTI = 0x9b7a50;
const GOLD = 0xd4a640;

type Pose = 'idle' | 'run1' | 'run2' | 'jump';

function drawShiva(g: Phaser.GameObjects.Graphics, pose: Pose) {
  // long hair behind the head and shoulders
  g.fillStyle(HAIR).fillRect(9, 5, 9, 16);
  // back arm
  g.fillStyle(0x93613f);
  if (pose === 'jump') g.fillRect(9, 12, 3, 9);
  else g.fillRect(10, 19, 3, 11);
  // legs
  g.fillStyle(SKIN);
  if (pose === 'idle') g.fillRect(12, 37, 4, 10).fillRect(18, 37, 4, 10);
  if (pose === 'run1') g.fillRect(8, 37, 4, 9).fillRect(21, 37, 4, 9);
  if (pose === 'run2') g.fillRect(14, 37, 4, 10).fillRect(19, 37, 5, 5);
  if (pose === 'jump') g.fillRect(11, 37, 5, 6).fillRect(19, 36, 5, 6);
  // dhoti, tunic, belt
  g.fillStyle(DHOTI).fillRect(11, 31, 12, 7);
  g.fillStyle(TUNIC).fillRect(11, 18, 12, 14);
  g.fillStyle(TUNIC_DARK).fillRect(13, 21, 1, 9).fillRect(17, 22, 1, 8).fillRect(20, 20, 1, 10);
  g.fillStyle(0x5a3b1e).fillRect(11, 30, 12, 2);
  // neck, head, beard, eye, hair top
  g.fillStyle(SKIN).fillRect(15, 15, 5, 3).fillCircle(17, 9, 6);
  g.fillStyle(0x2a1a10).fillRect(15, 12, 8, 4);
  g.fillStyle(0x111111).fillRect(20, 8, 2, 1);
  g.fillStyle(HAIR).fillEllipse(16, 5, 15, 7).fillRect(9, 3, 5, 8);
  // necklace + pendant
  g.fillStyle(GOLD).fillRect(14, 18, 6, 1).fillRect(17, 19, 1, 2);
  // front arm with armband
  g.fillStyle(SKIN);
  if (pose === 'idle') g.fillRect(21, 19, 3, 11);
  if (pose === 'run1') g.fillRect(21, 19, 3, 5).fillRect(22, 23, 5, 3);
  if (pose === 'run2') g.fillRect(19, 19, 3, 11);
  if (pose === 'jump') g.fillRect(22, 10, 3, 10);
  g.fillStyle(GOLD).fillRect(pose === 'jump' ? 22 : pose === 'run2' ? 19 : 21, pose === 'jump' ? 16 : 21, 3, 1);
}

function drawAvantika(g: Phaser.GameObjects.Graphics) {
  g.fillStyle(HAIR).fillRect(24, 6, 16, 52); // long hair
  g.lineStyle(3, 0xd9a77f).lineBetween(26, 27, 8, 14).lineBetween(38, 27, 56, 14); // raised arms
  g.fillStyle(0xf5f0e6).fillPoints(
    [
      { x: 24, y: 34 },
      { x: 40, y: 34 },
      { x: 54, y: 118 },
      { x: 10, y: 118 },
    ],
    true,
  );
  g.lineStyle(1, 0xd8d2c4, 0.8).lineBetween(28, 40, 20, 116).lineBetween(32, 40, 32, 116).lineBetween(36, 40, 44, 116);
  g.fillStyle(GOLD).fillRect(24, 24, 16, 11);
  g.fillStyle(0xb8862c).fillRect(24, 32, 16, 2);
  g.fillStyle(0xd9a77f).fillRect(29, 19, 6, 5).fillCircle(32, 13, 7);
  g.fillStyle(HAIR).fillEllipse(32, 7, 17, 8);
  g.fillStyle(0x111111).fillRect(29, 13, 2, 1).fillRect(34, 13, 2, 1);
}

function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
  if (scene.textures.exists(key)) return; // painted art from public/assets wins
  const g = scene.make.graphics({}, false);
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

export function createTextures(scene: Phaser.Scene) {
  for (const pose of ['idle', 'run1', 'run2', 'jump'] as Pose[]) make(scene, `shiva-${pose}`, 32, 48, (g) => drawShiva(g, pose));
  make(scene, 'avantika', 64, 120, drawAvantika);

  // sheer cloth trail, tapering and fading towards the tip
  make(scene, 'cloth', 14, 110, (g) => {
    for (let i = 0; i < 11; i++) {
      g.fillStyle(0xffffff, 0.85 - i * 0.07).fillRect(i * 0.5, i * 10, 14 - i, 10);
    }
  });

  make(scene, 'butterfly', 12, 10, (g) => {
    g.fillStyle(0x2f6bff).fillTriangle(6, 5, 0, 0, 1, 7).fillTriangle(6, 5, 12, 0, 11, 7);
    g.fillStyle(0x8fc3ff).fillTriangle(6, 5, 2, 1, 2, 5).fillTriangle(6, 5, 10, 1, 10, 5);
    g.fillStyle(0x10182a).fillRect(5, 2, 2, 7);
  });

  make(scene, 'mist', 16, 16, (g) => {
    for (let r = 8; r > 0; r -= 2) g.fillStyle(0xffffff, 0.12).fillCircle(8, 8, r);
  });
  make(scene, 'chip', 4, 4, (g) => g.fillStyle(0x7a4e2a).fillRect(0, 0, 4, 4));

  // platforms (tiled horizontally with TileSprite)
  make(scene, 'rock', 64, 22, (g) => {
    g.fillStyle(0x3d4a45).fillRect(0, 0, 64, 22);
    g.fillStyle(0x2c3632).fillRect(6, 10, 10, 6).fillRect(30, 13, 14, 5).fillRect(52, 8, 8, 8);
    g.fillStyle(0x4f7a3a).fillRect(0, 0, 64, 4);
    g.fillStyle(0x6a9a48).fillRect(4, 0, 8, 2).fillRect(26, 0, 12, 2).fillRect(48, 0, 6, 2);
  });
  make(scene, 'branch', 64, 14, (g) => {
    g.fillStyle(0x6b4423).fillRect(0, 2, 64, 10);
    g.fillStyle(0x4e3018).fillRect(0, 9, 64, 3).fillRect(10, 4, 8, 1).fillRect(36, 6, 10, 1);
    g.fillStyle(0x8a5a30).fillRect(0, 2, 64, 2);
    g.fillStyle(0x5f8f3a).fillEllipse(22, 2, 8, 4).fillEllipse(54, 2, 7, 4);
  });
  make(scene, 'mrock', 64, 22, (g) => {
    g.fillStyle(0x5d6a7a).fillRect(0, 0, 64, 22);
    g.fillStyle(0x4a5563).fillRect(8, 12, 12, 6).fillRect(40, 10, 14, 7);
    g.fillStyle(0x9fc4dd).fillRect(0, 0, 64, 3);
  });

  // tileable waterfall streaks
  make(scene, 'streak', 64, 128, (g) => {
    for (let i = 0; i < 18; i++) {
      const x = (i * 37) % 64;
      const y = (i * 53) % 128;
      g.fillStyle(0xffffff, 0.18 + (i % 3) * 0.08).fillRect(x, y, 2, 30 + (i % 4) * 10);
      if (y + 40 > 128) g.fillRect(x, y - 128, 2, 40); // wrap so the tile has no seam
    }
  });

  // coconut palm (56×96), drawn from the crown down; LevelScene stretches it to the palm's height
  make(scene, 'palm', 56, 96, (g) => {
    for (let y = 8; y < 96; y += 8) {
      const x = 28 + Math.round(Math.sin(y / 30) * 2); // a lazy curve in the trunk
      g.fillStyle(0x7a5a36).fillRect(x - 3, y, 6, 8);
      g.fillStyle(0x5a3f22).fillRect(x - 3, y + 7, 6, 1);
    }
    g.fillStyle(0x3f7a2e)
      .fillTriangle(28, 6, 0, 20, 12, 12).fillTriangle(28, 8, 4, 26, 14, 12)
      .fillTriangle(28, 6, 56, 20, 44, 12).fillTriangle(28, 8, 52, 26, 42, 12)
      .fillTriangle(28, 6, 14, 0, 22, 8).fillTriangle(28, 6, 42, 0, 34, 8);
    g.fillStyle(0x6aa84a).fillTriangle(28, 6, 2, 19, 14, 11).fillTriangle(28, 6, 54, 19, 42, 11);
    g.fillStyle(0x5a3a1c).fillCircle(25, 11, 3).fillCircle(31, 11, 3).fillCircle(28, 14, 3);
  });

  // hazards
  make(scene, 'coconut', 20, 20, (g) => {
    g.fillStyle(0x6b4423).fillCircle(10, 10, 9);
    g.fillStyle(0x8a5a30).fillCircle(8, 7, 4);
    g.fillStyle(0x2a1a10).fillCircle(7, 12, 1.5).fillCircle(11, 13, 1.5).fillCircle(9, 15, 1.5);
  });
  make(scene, 'boulder', 40, 40, (g) => {
    g.fillStyle(0x4a443c).fillCircle(20, 20, 19);
    g.fillStyle(0x6b6357).fillCircle(15, 14, 11);
    g.fillStyle(0x2e2a25).fillCircle(27, 27, 6).fillCircle(11, 28, 3);
    g.fillStyle(0x5f8f3a).fillEllipse(20, 4, 14, 5);
  });
  make(scene, 'leaf', 10, 6, (g) => g.fillStyle(0x7fb24a).fillEllipse(5, 3, 10, 5));
  // sharpened bamboo stakes, tiled along a row (18 tall)
  make(scene, 'spike', 20, 18, (g) => {
    g.fillStyle(0x8a6a3a).fillTriangle(0, 18, 10, 0, 20, 18);
    g.fillStyle(0xc9a46a).fillTriangle(4, 18, 10, 3, 11, 18);
    g.fillStyle(0xe8e1d2).fillTriangle(8, 5, 10, 0, 12, 5);
  });
  // stone archway with a blue butterfly glow: the level exit (44×72)
  make(scene, 'gate', 44, 72, (g) => {
    g.fillStyle(0x5aa8ff, 0.35).fillEllipse(22, 44, 30, 50);
    g.fillStyle(0x9fd0ff, 0.5).fillEllipse(22, 46, 16, 34);
    g.fillStyle(0x6e675c).fillRect(0, 12, 8, 60).fillRect(36, 12, 8, 60);
    g.fillStyle(0x8b8273).fillRect(0, 4, 44, 10).fillRect(4, 0, 36, 6);
    g.fillStyle(0x4f4a42).fillRect(2, 20, 4, 2).fillRect(38, 34, 4, 2).fillRect(2, 50, 4, 2);
    g.fillStyle(0x2f6bff).fillTriangle(22, 30, 14, 24, 15, 34).fillTriangle(22, 30, 30, 24, 29, 34);
  });
  // tileable sideways water flow for current zones
  make(scene, 'flow', 128, 64, (g) => {
    for (let i = 0; i < 14; i++) {
      const y = (i * 29) % 64;
      const x = (i * 47) % 128;
      g.fillStyle(0xffffff, 0.25 + (i % 3) * 0.1).fillRect(x, y, 34, 2);
      if (x + 34 > 128) g.fillRect(x - 128, y, 34, 2);
    }
  });
}
