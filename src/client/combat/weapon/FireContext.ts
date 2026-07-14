import * as Phaser from 'phaser';
import { CombatTeam } from '../damage/CombatTeam';

export type FireContext = {
  origin: Phaser.Math.Vector2;
  direction: Phaser.Math.Vector2;
  ownerId: string;
  team: CombatTeam;
};
