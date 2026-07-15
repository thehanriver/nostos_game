import * as Phaser from 'phaser';
import { FireContext } from '../FireContext';
import { FirePattern } from '../FirePattern';
import { Shot } from '../Shot';

export class DownwardWallPattern implements FirePattern {
  private gapStart: number;
  private gapDirection = 1;

  constructor(
    private readonly columns = 11,
    private readonly spacing = 38,
    private readonly gapWidth = 2
  ) {
    this.gapStart = Math.floor((this.columns - this.gapWidth) / 2);
  }

  createShots(context: FireContext): Shot[] {
    const centerIndex = (this.columns - 1) / 2;
    const shots: Shot[] = [];

    for (let index = 0; index < this.columns; index += 1) {
      if (
        index >= this.gapStart &&
        index < this.gapStart + this.gapWidth
      ) {
        continue;
      }

      shots.push({
        origin: context.origin
          .clone()
          .add(
            new Phaser.Math.Vector2((index - centerIndex) * this.spacing, 0)
          ),
        direction: new Phaser.Math.Vector2(0, 1),
      });
    }

    const minimumGapStart = 1;
    const maximumGapStart = Math.max(
      minimumGapStart,
      this.columns - this.gapWidth - 1
    );
    const nextGapStart = this.gapStart + this.gapDirection;

    if (
      nextGapStart <= minimumGapStart ||
      nextGapStart >= maximumGapStart
    ) {
      this.gapDirection *= -1;
    }

    this.gapStart = Phaser.Math.Clamp(
      nextGapStart,
      minimumGapStart,
      maximumGapStart
    );

    return shots;
  }
}
