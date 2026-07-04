import { ProjectilePool } from './ProjectilePool';
import { WeaponFireConfig } from './WeaponFireConfig';

export interface FirePattern {
  fire(config: WeaponFireConfig, pool: ProjectilePool): void;
}
