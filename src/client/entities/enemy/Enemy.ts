import * as Phaser from 'phaser';
import { Units } from '../../constants/Units';
import { CombatEntity } from '../CombatEntity';
import { CombatTeam } from '../../combat/damage/CombatTeam';
import { EnemyMovement } from './movement/EnemyMovement';
import { Weapon } from '../../combat/weapon/Weapon';
import { DamageSource } from '../../combat/damage/DamageSource';

export type EnemyOptions = {
  health: number;
  weapons: readonly Weapon[];
  movement: EnemyMovement;
  target: Phaser.GameObjects.Sprite;
  size?: number;
  width?: number;
  height?: number;
  destroyBelowViewport?: boolean;
  animation?: string;
  hitboxScale?: number;
};

export class Enemy extends CombatEntity {
  private readonly weapons: readonly Weapon[];
  private readonly movement: EnemyMovement;
  private readonly target: Phaser.GameObjects.Sprite;
  private readonly destroyBelowViewport: boolean;
  private stunnedUntilMs = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    options: EnemyOptions
  ) {
    super(scene, x, y, texture, CombatTeam.Enemy, options.health);

    this.weapons = options.weapons;
    this.movement = options.movement;
    this.target = options.target;
    this.destroyBelowViewport = options.destroyBelowViewport ?? false;

    this.setDisplaySize(
      options.width ?? options.size ?? Units.EnemySize,
      options.height ?? options.size ?? Units.EnemySize
    );
    this.refreshBody();
    this.setBodySize(
      this.frame.width * (options.hitboxScale ?? 0.75),
      this.frame.height * (options.hitboxScale ?? 0.75),
      true
    );
    this.setCollideWorldBounds(!this.destroyBelowViewport);

    if (options.animation) {
      this.play(options.animation);
    }
  }

  override update(timeMs: number, deltaMs: number): void {
    if (this.isDead()) {
      return;
    }

    if (timeMs < this.stunnedUntilMs) {
      this.setVelocity(0, 0);
      return;
    }

    this.movement.update(this, this.target, timeMs, deltaMs);

    if (
      this.destroyBelowViewport &&
      this.y - this.displayHeight / 2 > this.scene.scale.height
    ) {
      this.destroy();
      return;
    }

    const directionToPlayer = new Phaser.Math.Vector2(
      this.target.x - this.x,
      this.target.y - this.y
    );

    if (directionToPlayer.lengthSq() <= 0.0001) {
      return;
    }

    directionToPlayer.normalize();

    const fireContext = {
      origin: new Phaser.Math.Vector2(this.x, this.y),
      direction: directionToPlayer,
      ownerId: this.getCombatId(),
      team: this.getTeam(),
    };

    for (const weapon of this.weapons) {
      weapon.tryFire(timeMs, fireContext);
    }
  }

  override canBeDamagedBy(source: DamageSource): boolean {
    return (
      this.scene.time.now >= this.stunnedUntilMs &&
      super.canBeDamagedBy(source)
    );
  }

  stun(durationMs: number): void {
    this.stunnedUntilMs = Math.max(
      this.stunnedUntilMs,
      this.scene.time.now + durationMs
    );
    this.setVelocity(0, 0);
  }

  override takeDamage(source: DamageSource): void {
    const healthBeforeDamage = this.getHealth();
    const scene = this.scene;
    super.takeDamage(source);

    if (this.active && this.getHealth() < healthBeforeDamage) {
      this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      scene.time.delayedCall(80, () => {
        if (this.active) {
          this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      });
    }
  }
}
