import * as Phaser from 'phaser';
import { Units } from '../constants/Units';

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
  }

  fire(x: number, y: number, dx: number, dy: number) {
    this.enableBody(true, x, y, true, true);

    this.setDisplaySize(Units.PlayerProjectileSize, Units.PlayerProjectileSize);

    this.setVelocity(
      dx * Units.PlayerProjectileSpeed,
      dy * Units.PlayerProjectileSpeed
    );
  }

  override preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);

    const bounds = this.scene.physics.world.bounds;

    if (
      this.x < bounds.x - 64 ||
      this.x > bounds.right + 64 ||
      this.y < bounds.y - 64 ||
      this.y > bounds.bottom + 64
    ) {
      this.disableBody(true, true);
    }
  }
}
