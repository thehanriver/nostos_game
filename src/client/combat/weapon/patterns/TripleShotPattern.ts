import * as Phaser from 'phaser';
import { FirePattern } from '../FirePattern';
import { FireContext } from '../FireContext';
import { Shot } from '../Shot';

export class TripleShotPattern implements FirePattern {
  constructor(private readonly spreadDegrees: number) {}

  createShots(context: FireContext): Shot[] {
    return [-this.spreadDegrees, 0, this.spreadDegrees].map((angleDegrees) => ({
      origin: context.origin.clone(),
      direction: context.direction
        .clone()
        .rotate(Phaser.Math.DegToRad(angleDegrees)),
    }));
  }
}
