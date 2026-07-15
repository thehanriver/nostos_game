import * as Phaser from 'phaser';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class MultiShotPattern implements FirePattern {
  constructor(
    private readonly projectileCount: number,
    private readonly spacingDegrees = 10
  ) {}

  createShots(context: FireContext): Shot[] {
    const centerIndex = (this.projectileCount - 1) / 2;

    return Array.from({ length: this.projectileCount }, (_, index) => ({
      origin: context.origin.clone(),
      direction: context.direction
        .clone()
        .rotate(
          Phaser.Math.DegToRad((index - centerIndex) * this.spacingDegrees)
        ),
    }));
  }
}
