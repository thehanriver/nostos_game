import * as Phaser from 'phaser';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class FocusedStreamPattern implements FirePattern {
  constructor(private readonly laneSpacing = 10) {}

  createShots(context: FireContext): Shot[] {
    const direction = context.direction.clone().normalize();
    const perpendicular = new Phaser.Math.Vector2(-direction.y, direction.x);

    return [-1, 0, 1].map((lane) => ({
      origin: context.origin
        .clone()
        .add(perpendicular.clone().scale(lane * this.laneSpacing)),
      direction: direction.clone(),
    }));
  }
}
