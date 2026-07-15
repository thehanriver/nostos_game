import * as Phaser from 'phaser';
import { Units } from '../constants/Units';
import { ProjectileBehavior } from '../combat/projectiles/ProjectileBehavior';
import { CombatTeam } from '../combat/damage/CombatTeam';
import { DamageSource } from '../combat/damage/DamageSource';
import { Damageable } from '../combat/damage/Damageable';

export type ProjectileConfig = {
  texture?: string;
  speedPxPerSec: number;
  damage: number;
  behaviors: ProjectileBehavior[];
  canDamageOwner?: boolean;
  tint?: number;
  tintFill?: boolean;
  lifetimeMs?: number;
};

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  private damageSource: DamageSource = {
    damage: 0,
    ownerId: '',
    team: CombatTeam.Neutral,
    canDamageOwner: false,
  };

  private behaviors: ProjectileBehavior[] = [];
  private expiresAtMs = Number.POSITIVE_INFINITY;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
  }

  reset(x: number, y: number): void {
    this.behaviors = [];
    this.expiresAtMs = Number.POSITIVE_INFINITY;

    this.damageSource = {
      damage: 0,
      ownerId: '',
      team: CombatTeam.Neutral,
      canDamageOwner: false,
    };

    this.setVelocity(0, 0);
    this.clearTint();
    this.enableBody(true, x, y, true, true);

    this.setDisplaySize(Units.PlayerProjectileSize, Units.PlayerProjectileSize);

    this.refreshBody();
  }

  configure(
    direction: Phaser.Math.Vector2,
    speedPxPerSec: number,
    behaviors: readonly ProjectileBehavior[],
    damageSource: DamageSource,
    texture?: string,
    tint?: number,
    tintFill = false,
    lifetimeMs?: number
  ): void {
    const normalizedDirection = direction.clone();

    if (normalizedDirection.lengthSq() <= 0.0001) {
      this.release();
      return;
    }

    normalizedDirection.normalize();

    this.behaviors = [...behaviors];
    this.expiresAtMs =
      lifetimeMs === undefined
        ? Number.POSITIVE_INFINITY
        : this.scene.time.now + lifetimeMs;

    if (texture) {
      this.setTexture(texture);
      this.setDisplaySize(
        damageSource.team === CombatTeam.Player
          ? Units.PlayerProjectileSize
          : Units.EnemyProjectileSize,
        damageSource.team === CombatTeam.Player
          ? Units.PlayerProjectileSize
          : Units.EnemyProjectileSize
      );
      this.refreshBody();
    }

    if (tint !== undefined) {
      if (tintFill) {
        this.setTint(tint).setTintMode(Phaser.TintModes.FILL);
      } else {
        this.setTint(tint);
      }
    }

    this.damageSource = {
      damage: damageSource.damage,
      ownerId: damageSource.ownerId,
      team: damageSource.team,
      canDamageOwner: damageSource.canDamageOwner ?? false,
    };

    this.setVelocity(
      normalizedDirection.x * speedPxPerSec,
      normalizedDirection.y * speedPxPerSec
    );
  }

  canDamage(target: Damageable): boolean {
    if (
      !this.damageSource.canDamageOwner &&
      target.getCombatId() == this.damageSource.ownerId
    ) {
      return false;
    }

    return target.canBeDamagedBy(this.damageSource);
  }

  getDamageSource(): Readonly<DamageSource> {
    return this.damageSource;
  }

  getDamage(): number {
    return this.damageSource.damage;
  }

  release(): void {
    this.setVelocity(0, 0);
    this.behaviors = [];

    this.damageSource = {
      damage: 0,
      ownerId: '',
      team: CombatTeam.Neutral,
      canDamageOwner: false,
    };

    this.disableBody(true, true);
  }

  override preUpdate(time: number, delta: number) {
    super.preUpdate(time, delta);

    if (time >= this.expiresAtMs) {
      this.release();
      return;
    }

    for (const behavior of this.behaviors) {
      behavior.update(this, time, delta);
    }

    const bounds = this.scene.physics.world.bounds;

    if (
      this.x < bounds.x - 64 ||
      this.x > bounds.right + 64 ||
      this.y < bounds.y - 64 ||
      this.y > bounds.bottom + 64
    ) {
      this.release();
    }
  }
}
