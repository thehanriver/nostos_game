import { FirePattern } from './FirePattern';
import { ProjectilePool } from './ProjectilePool';
import { WeaponFireConfig } from './WeaponFireConfig';

type WeaponOptions = {
  pattern: FirePattern;
  projectilePool: ProjectilePool;
  cooldownMs: number;
  name?: string;
};

export class Weapon {
  private nextFireTimeMs = 0;

  readonly name?: string | undefined;

  private readonly pattern: FirePattern;
  private readonly projectilePool: ProjectilePool;
  private readonly cooldownMs: number;

  constructor(options: WeaponOptions) {
    this.name = options.name;
    this.pattern = options.pattern;
    this.projectilePool = options.projectilePool;
    this.cooldownMs = options.cooldownMs;
  }

  tryFire(timeMs: number, config: WeaponFireConfig): void {
    if (timeMs < this.nextFireTimeMs) {
      return;
    }

    this.pattern.fire(config, this.projectilePool);
    this.nextFireTimeMs = timeMs + this.cooldownMs;
  }

  getName(): string | undefined {
    return this.name;
  }
}
