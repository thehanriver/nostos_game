import * as Phaser from 'phaser';
import { Units } from '../../constants/Units';
import { FirePattern } from '../FirePattern';
import { WeaponFireConfig } from '../WeaponFireConfig';
import { ProjectilePool } from '../ProjectilePool';

export class TripleShotPattern implements FirePattern {
  private readonly angleOffsetRad = Phaser.Math.DegToRad(15);

  fire(config: WeaponFireConfig, pool: ProjectilePool): void {
    const baseDirection = config.direction.clone();

    if (baseDirection.lengthSq() == 0) {
      return;
    }

    baseDirection.normalize();

    for (const angle of [-this.angleOffsetRad, 0, this.angleOffsetRad]) {
      const projectile = pool.acquire(config.origin.x, config.origin.y);

      if (!projectile) {
        continue;
      }

      projectile.configure(
        baseDirection.clone().rotate(angle),
        Units.PlayerProjectileSpeed,
        []
      );
    }
  }
}
