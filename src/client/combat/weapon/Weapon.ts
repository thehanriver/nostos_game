import { ProjectileConfig } from '../../entities/Projectile';
import { ProjectilePool } from '../projectiles/ProjectilePool';
import { FireContext } from './FireContext';
import { FirePattern } from './FirePattern';

type WeaponOptions = {
  pattern: FirePattern;
  projectilePool: ProjectilePool;
  projectile: ProjectileConfig;
  cooldownMs: number;
  initialDelayMs?: number;
  onFire?: () => void;
  maxFires?: number;
  name?: string;
};

export class Weapon {
  private nextFireTimeMs = 0;

  readonly name?: string | undefined;

  private readonly pattern: FirePattern;
  private readonly projectilePool: ProjectilePool;
  private readonly projectile: ProjectileConfig;
  private readonly cooldownMs: number;
  private readonly initialDelayMs: number;
  private hasInitialized = false;
  private readonly onFire: (() => void) | undefined;
  private readonly maxFires: number;
  private firesCompleted = 0;

  constructor(options: WeaponOptions) {
    this.name = options.name;
    this.pattern = options.pattern;
    this.projectilePool = options.projectilePool;
    this.projectile = options.projectile;
    this.cooldownMs = options.cooldownMs;
    this.initialDelayMs = options.initialDelayMs ?? 0;
    this.onFire = options.onFire;
    this.maxFires = options.maxFires ?? Number.POSITIVE_INFINITY;
  }

  tryFire(timeMs: number, context: FireContext): void {
    if (this.firesCompleted >= this.maxFires) {
      return;
    }

    if (!this.hasInitialized) {
      this.hasInitialized = true;
      this.nextFireTimeMs = timeMs + this.initialDelayMs;
    }

    if (timeMs < this.nextFireTimeMs) {
      return;
    }

    let fired = false;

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
        shot.behaviors ?? this.projectile.behaviors,
        {
          damage: this.projectile.damage,
          ownerId: context.ownerId,
          team: context.team,
          canDamageOwner: this.projectile.canDamageOwner ?? false,
        },
        this.projectile.texture,
        this.projectile.tint,
        this.projectile.tintFill,
        this.projectile.lifetimeMs
      );
      fired = true;
    }

    if (fired) {
      this.firesCompleted += 1;
      this.onFire?.();
    }

    this.nextFireTimeMs = timeMs + this.cooldownMs;
  }

  getName(): string | undefined {
    return this.name;
  }
}
