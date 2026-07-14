import * as Phaser from 'phaser';
import { Enemy } from '../Enemy';

export interface EnemyMovement {
  update(
    enemy: Enemy,
    target: Phaser.GameObjects.Sprite,
    timeMs: number,
    deltaMs: number
  ): void;
}
