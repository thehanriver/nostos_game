import * as Phaser from 'phaser';
import { SinusoidalMovement } from '../../projectiles/SinusoidalMovement';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class TwinWavePattern implements FirePattern {
  constructor(
    private readonly amplitudePx = 80,
    private readonly periodMs = 700,
    private readonly separationPx = 40
  ) {}

  createShots(context: FireContext): Shot[] {
    return [
      {
        origin: context.origin
          .clone()
          .add(new Phaser.Math.Vector2(-this.separationPx / 2, 0)),
        direction: new Phaser.Math.Vector2(0, 1),
        behaviors: [new SinusoidalMovement(this.amplitudePx, this.periodMs, 0)],
      },
      {
        origin: context.origin
          .clone()
          .add(new Phaser.Math.Vector2(this.separationPx / 2, 0)),
        direction: new Phaser.Math.Vector2(0, 1),
        behaviors: [
          new SinusoidalMovement(this.amplitudePx, this.periodMs, Math.PI),
        ],
      },
    ];
  }
}
