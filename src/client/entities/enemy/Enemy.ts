import * as Phaser from 'phaser';
import { Units } from '../../constants/Units';
import { CombatEntity } from '../CombatEntity';
import { CombatTeam } from '../../combat/damage/CombatTeam';
import { EnemyMovement } from './movement/EnemyMovement';
import { Weapon } from '../../combat/weapon/Weapon';

export type EnemyOptions = {
  health: number;
  weapon: Weapon;
  movement: EnemyMovement;
  target: Phaser.GameObjects.Sprite;
  size?: number;
};

export class Enemy extends CombatEntity {
  private readonly weapon: Weapon;
  private readonly movement: EnemyMovement;
  private readonly target: Phaser.GameObjects.Sprite;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    options: EnemyOptions
  ) {
    super(scene, x, y, texture, CombatTeam.Enemy, options.health);

    this.weapon = options.weapon;
    this.movement = options.movement;
    this.target = options.target;

    this.setDisplaySize(
      options.size ?? Units.EnemySize,
      options.size ?? Units.EnemySize
    );
    this.refreshBody();
    this.setCollideWorldBounds(true);
  }

  override update(timeMs: number, deltaMs: number): void {
    if (this.isDead()) {
      return;
    }

    this.movement.update(this, this.target, timeMs, deltaMs);

    const directionToPlayer = new Phaser.Math.Vector2(
      this.target.x - this.x,
      this.target.y - this.y
    );

    if (directionToPlayer.lengthSq() <= 0.0001) {
      return;
    }

    directionToPlayer.normalize();

    this.weapon.tryFire(timeMs, {
      origin: new Phaser.Math.Vector2(this.x, this.y),
      direction: directionToPlayer,
      ownerId: this.getCombatId(),
      team: this.getTeam(),
    });
  }
}
