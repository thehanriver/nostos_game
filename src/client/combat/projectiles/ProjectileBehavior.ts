import { Projectile } from '../../entities/Projectile';

export interface ProjectileBehavior {
  update(projectile: Projectile, time: number, delta: number): void;
}
