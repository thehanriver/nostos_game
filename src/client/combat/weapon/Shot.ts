import * as Phaser from 'phaser';
import { ProjectileBehavior } from '../projectiles/ProjectileBehavior';

export type Shot = {
  origin: Phaser.Math.Vector2;
  direction: Phaser.Math.Vector2;
  behaviors?: ProjectileBehavior[];
};
