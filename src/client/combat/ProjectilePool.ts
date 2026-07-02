import { Projectile } from '../entities/Projectile';
import { Units } from '../constants/Units';
import * as Phaser from 'phaser';

export type ProjectileSpawnConfig = {
  x: number;
  y: number;
  direction: Phaser.Math.Vector2;
};

export class ProjectilePool {
  private static readonly textureKey = 'player-projectile';

  private readonly scene: Phaser.Scene;
  private readonly group: Phaser.Physics.Arcade.Group;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.createProjectileTexture();

    this.group = scene.physics.add.group({
      classType: Projectile,
      maxSize: 128,
      runChildUpdate: true,
    });
  }

  spawn(config: ProjectileSpawnConfig): Projectile | null {
    const direction = config.direction.clone();

    if (direction.lengthSq() === 0) {
      return null;
    }

    direction.normalize();

    const projectile = this.group.get(
      config.x,
      config.y,
      ProjectilePool.textureKey
    ) as Projectile | null;

    if (!projectile) {
      return null;
    }

    projectile.fire(config.x, config.y, direction.x, direction.y);

    return projectile;
  }

  getGroup(): Phaser.Physics.Arcade.Group {
    return this.group;
  }

  private createProjectileTexture() {
    if (this.scene.textures.exists(ProjectilePool.textureKey)) {
      return;
    }

    const graphics = this.scene.add.graphics();

    graphics.fillStyle(0xffffff);
    graphics.fillCircle(
      Units.PlayerProjectileSize / 2,
      Units.PlayerProjectileSize / 2,
      Units.PlayerProjectileSize / 2
    );

    graphics.generateTexture(
      ProjectilePool.textureKey,
      Units.PlayerProjectileSize,
      Units.PlayerProjectileSize
    );

    graphics.destroy();
  }
}
