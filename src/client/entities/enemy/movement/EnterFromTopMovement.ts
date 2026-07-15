import { Enemy } from '../Enemy';
import { EnemyMovement } from './EnemyMovement';

export class EnterFromTopMovement implements EnemyMovement {
  constructor(
    private readonly targetY: number,
    private readonly speedPxPerSec: number
  ) {}

  update(enemy: Enemy): void {
    if (enemy.y >= this.targetY) {
      enemy.setVelocity(0, 0);
      return;
    }

    enemy.setVelocity(0, this.speedPxPerSec);
  }
}
