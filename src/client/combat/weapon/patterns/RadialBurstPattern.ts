import * as Phaser from 'phaser';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class RadialBurstPattern implements FirePattern {
  constructor(private readonly projectileCount = 12) {}

  createShots(context: FireContext): Shot[] {
    return Array.from({ length: this.projectileCount }, (_, index) => {
      const angle = (Math.PI * 2 * index) / this.projectileCount;

      return {
        origin: context.origin.clone(),
        direction: new Phaser.Math.Vector2(Math.cos(angle), Math.sin(angle)),
      };
    });
  }
}
