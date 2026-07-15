import { Projectile } from '../../entities/Projectile';
import { ProjectileBehavior } from './ProjectileBehavior';

export class SinusoidalMovement implements ProjectileBehavior {
  private elapsedMs = 0;

  constructor(
    private readonly amplitudePx: number,
    private readonly periodMs: number,
    private readonly phaseRadians: number
  ) {}

  update(projectile: Projectile, _time: number, delta: number): void {
    this.elapsedMs += delta;
    const angularFrequency = (Math.PI * 2) / this.periodMs;
    const velocityX =
      this.amplitudePx *
      angularFrequency *
      1000 *
      Math.cos(angularFrequency * this.elapsedMs + this.phaseRadians);

    projectile.setVelocityX(velocityX);
  }
}
