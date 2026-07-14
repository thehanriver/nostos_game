import { FireContext } from './FireContext';
import { Shot } from './Shot';

export interface FirePattern {
  createShots(context: FireContext): Shot[];
}
