import { FirePattern } from '../FirePattern';
import { ProjectilePool } from '../ProjectilePool';
import { WeaponFireConfig } from '../WeaponFireConfig';
import { Units } from '../../constants/Units';

export class SingleShotPattern implements FirePattern {
  fire(config: WeaponFireConfig, pool: ProjectilePool): void {
    const projectile = pool.acquire(config.origin.x, config.origin.y);

    if (!projectile) {
      return;
    }

    projectile.configure(config.direction, Units.PlayerProjectileSpeed, []);
  }
}
