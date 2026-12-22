import * as Phaser from 'phaser';
import { ClimbScene } from './ClimbScene';

export function createGame(parent: HTMLElement) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 1920, // 2× the 960×540 world view (camera zoom), for sharp art on 1080p+
    height: 1080,
    backgroundColor: '#0d1b16',
    antialias: true,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [ClimbScene],
  });
}
