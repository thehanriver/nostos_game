import { FirePattern } from './FirePattern';
import { ProjectilePool } from './ProjectilePool';
import { WeaponFireConfig } from './WeaponFireConfig';

export class Weapon {
  private nextFireTimeMs = 0;

  constructor(
    private readonly name: string,
    private readonly pattern: FirePattern,
    private readonly projectilePool: ProjectilePool,
    private readonly cooldownMs: number
  ) {}

  tryFire(timeMs: number, config: WeaponFireConfig): void {
    if (timeMs < this.nextFireTimeMs) {
      return;
    }

    this.pattern.fire(config, this.projectilePool);
    this.nextFireTimeMs = timeMs + this.cooldownMs;
  }

  getName(): string {
    return this.name;
  }
}
