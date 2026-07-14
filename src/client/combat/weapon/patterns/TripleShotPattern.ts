import { FirePattern } from '../FirePattern';
import { FireContext } from '../FireContext';
import { Shot } from '../Shot';

export class TripleShotPattern implements FirePattern {
  constructor(private readonly spreadRadians: number) {}

  createShots(context: FireContext): Shot[] {
    return [-this.spreadRadians, 0, this.spreadRadians].map((angle) => ({
      origin: context.origin.clone(),
      direction: context.direction.clone().rotate(angle),
    }));
  }
}
