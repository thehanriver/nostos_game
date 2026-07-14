import { FirePattern } from '../FirePattern';
import { FireContext } from '../FireContext';
import { Shot } from '../Shot';

export class SingleShotPattern implements FirePattern {
  createShots(context: FireContext): Shot[] {
    return [
      {
        origin: context.origin.clone(),
        direction: context.direction.clone(),
      },
    ];
  }
}
