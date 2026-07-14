import * as Phaser from 'phaser';
import { Projectile } from '../../entities/Projectile';

export class ProjectilePool {
  private readonly group: Phaser.Physics.Arcade.Group;

  constructor(
    scene: Phaser.Scene,
    private readonly textureKey: string,
    maxSize = 128
  ) {
    this.group = scene.physics.add.group({
      classType: Projectile,
      maxSize,
      runChildUpdate: true,
    });
  }

  acquire(x: number, y: number): Projectile | null {
    const projectile = this.group.get(
      x,
      y,
      this.textureKey
    ) as Projectile | null;

    if (!projectile) {
      return null;
    }

    projectile.reset(x, y);
    return projectile;
  }

  release(projectile: Projectile): void {
    projectile.release();
  }

  getGroup(): Phaser.Physics.Arcade.Group {
    return this.group;
  }
}
