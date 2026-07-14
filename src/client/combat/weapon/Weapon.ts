import { ProjectileConfig } from '../../entities/Projectile';
import { ProjectilePool } from '../projectiles/ProjectilePool';
import { FireContext } from './FireContext';
import { FirePattern } from './FirePattern';

type WeaponOptions = {
  pattern: FirePattern;
  projectilePool: ProjectilePool;
  projectile: ProjectileConfig;
  cooldownMs: number;
  name?: string;
};

export class Weapon {
  private nextFireTimeMs = 0;

  readonly name?: string | undefined;

  private readonly pattern: FirePattern;
  private readonly projectilePool: ProjectilePool;
  private readonly projectile: ProjectileConfig;
  private readonly cooldownMs: number;

  constructor(options: WeaponOptions) {
    this.name = options.name;
    this.pattern = options.pattern;
    this.projectilePool = options.projectilePool;
    this.projectile = options.projectile;
    this.cooldownMs = options.cooldownMs;
  }

  tryFire(timeMs: number, context: FireContext): void {
    if (timeMs < this.nextFireTimeMs) {
      return;
    }

    for (const shot of this.pattern.createShots(context)) {
      const projectile = this.projectilePool.acquire(
        shot.origin.x,
        shot.origin.y
      );

      if (!projectile) {
        continue;
      }

      projectile.configure(
        shot.direction,
        this.projectile.speedPxPerSec,
        this.projectile.behaviors,
        {
          damage: this.projectile.damage,
          ownerId: context.ownerId,
          team: context.team,
          canDamageOwner: this.projectile.canDamageOwner ?? false,
        }
      );
    }

    this.nextFireTimeMs = timeMs + this.cooldownMs;
  }

  getName(): string | undefined {
    return this.name;
  }
}
