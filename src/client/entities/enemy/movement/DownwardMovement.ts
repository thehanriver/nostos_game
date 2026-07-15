import { Enemy } from '../Enemy';
import { EnemyMovement } from './EnemyMovement';

export class DownwardMovement implements EnemyMovement {
  constructor(private readonly speedPxPerSec: number) {}

  update(enemy: Enemy): void {
    enemy.setVelocity(0, this.speedPxPerSec);
  }
}
