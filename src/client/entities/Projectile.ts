import * as Phaser from 'phaser';
import { Units } from '../constants/Units';
import { ProjectileBehavior } from '../combat/ProjectileBehavior';

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  private behaviors: ProjectileBehavior[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
  }

  reset(x: number, y: number): void {
    this.behaviors = [];

    this.enableBody(true, x, y, true, true);

    this.setDisplaySize(Units.PlayerProjectileSize, Units.PlayerProjectileSize);
  }

  configure(
    direction: Phaser.Math.Vector2,
    speedPxPerSec: number,
    behaviors: ProjectileBehavior[]
  ): void {
    const normalized = direction.clone().normalize();

    this.behaviors = behaviors;

    this.setVelocity(
      normalized.x * speedPxPerSec,
      normalized.y * speedPxPerSec
    );
  }

  release(): void {
    this.setVelocity(0, 0);
    this.behaviors = [];
    this.disableBody(true, true);
  }

  override preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);

    for (const behavior of this.behaviors) {
      behavior.update(this, time, delta);
    }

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

  // private createProjectileTexture() {
  //   if (this.scene.textures.exists(ProjectilePool.textureKey)) {
  //     return;
  //   }
  //
  //   const graphics = this.scene.add.graphics();
  //
  //   graphics.fillStyle(0xffffff);
  //   graphics.fillCircle(
  //     Units.PlayerProjectileSize / 2,
  //     Units.PlayerProjectileSize / 2,
  //     Units.PlayerProjectileSize / 2
  //   );
  //
  //   graphics.generateTexture(
  //     ProjectilePool.textureKey,
  //     Units.PlayerProjectileSize,
  //     Units.PlayerProjectileSize
  //   );
  //
  //   graphics.destroy();
  // }
}
