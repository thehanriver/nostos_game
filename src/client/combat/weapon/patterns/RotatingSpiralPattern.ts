import * as Phaser from 'phaser';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class RotatingSpiralPattern implements FirePattern {
  private rotationDegrees = 0;

  constructor(
    private readonly arms = 5,
    private readonly rotationStepDegrees = 12
  ) {}

  createShots(context: FireContext): Shot[] {
    const shots = Array.from({ length: this.arms }, (_, index) => {
      const angleDegrees = this.rotationDegrees + (360 / this.arms) * index;
      const angle = Phaser.Math.DegToRad(angleDegrees);

      return {
        origin: context.origin.clone(),
        direction: new Phaser.Math.Vector2(Math.cos(angle), Math.sin(angle)),
      };
    });

    this.rotationDegrees =
      (this.rotationDegrees + this.rotationStepDegrees) % 360;

    return shots;
  }
}
