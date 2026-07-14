import * as Phaser from 'phaser';
import { Enemy } from '../Enemy';
import { EnemyMovement } from './EnemyMovement';

export class ChaseTargetMovement implements EnemyMovement {
  constructor(private readonly speedPxPerSec: number) {}

  update(enemy: Enemy, target: Phaser.GameObjects.Sprite): void {
    const body = enemy.body as Phaser.Physics.Arcade.Body;

    const direction = new Phaser.Math.Vector2(
      target.x - enemy.x,
      target.y - enemy.y
    );

    if (direction.lengthSq() <= 0.0001) {
      enemy.setVelocity(0, 0);
      return;
    }

    direction.normalize();

    body.setVelocity(
      direction.x * this.speedPxPerSec,
      direction.y * this.speedPxPerSec
    );
  }
}
