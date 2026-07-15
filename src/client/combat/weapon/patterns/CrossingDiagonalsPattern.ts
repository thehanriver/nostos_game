import * as Phaser from 'phaser';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class CrossingDiagonalsPattern implements FirePattern {
  createShots(context: FireContext): Shot[] {
    return [
      {
        origin: context.origin.clone().add(new Phaser.Math.Vector2(-24, 0)),
        direction: new Phaser.Math.Vector2(0.65, 1).normalize(),
      },
      {
        origin: context.origin.clone().add(new Phaser.Math.Vector2(24, 0)),
        direction: new Phaser.Math.Vector2(-0.65, 1).normalize(),
      },
    ];
  }
}
