import * as Phaser from 'phaser';
import { CombatTeam } from '../combat/damage/CombatTeam';
import { Damageable } from '../combat/damage/Damageable';
import { DamageSource } from '../combat/damage/DamageSource';

export const CombatEntityEvents = {
  HealthChanged: 'health-changed',
  Died: 'died',
} as const;

export type HealthChangedEvent = {
  health: number;
  maxHealth: number;
};

export abstract class CombatEntity
  extends Phaser.Physics.Arcade.Sprite
  implements Damageable
{
  private readonly combatId = Phaser.Math.RND.uuid();
  private maxHealth: number;
  private health: number;

  protected constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    private readonly team: CombatTeam,
    maxHealth: number
  ) {
    super(scene, x, y, texture);

    this.maxHealth = maxHealth;
    this.health = maxHealth;

    scene.add.existing(this);
    scene.physics.add.existing(this);
  }

  getCombatId(): string {
    return this.combatId;
  }

  getTeam(): CombatTeam {
    return this.team;
  }

  getHealth(): number {
    return this.health;
  }

  getMaxHealth(): number {
    return this.maxHealth;
  }

  heal(amount: number): void {
    if (this.isDead() || amount <= 0) {
      return;
    }

    const previousHealth = this.health;
    this.health = Math.min(this.maxHealth, this.health + amount);

    if (this.health !== previousHealth) {
      this.emit(CombatEntityEvents.HealthChanged, {
        health: this.health,
        maxHealth: this.maxHealth,
      } satisfies HealthChangedEvent);
    }
  }

  increaseMaxHealth(amount: number, fullyHeal = false): void {
    if (this.isDead() || amount <= 0) {
      return;
    }

    this.maxHealth += amount;
    this.health = fullyHeal
      ? this.maxHealth
      : Math.min(this.maxHealth, this.health + amount);
    this.emit(CombatEntityEvents.HealthChanged, {
      health: this.health,
      maxHealth: this.maxHealth,
    } satisfies HealthChangedEvent);
  }

  canBeDamagedBy(source: DamageSource): boolean {
    if (!source.canDamageOwner && source.ownerId == this.combatId) {
      return false;
    }

    return source.team !== this.team;
  }

  takeDamage(source: DamageSource): void {
    if (!this.canBeDamagedBy(source) || this.isDead()) {
      return;
    }

    const previousHealth = this.health;

    this.health = Math.max(0, this.health - source.damage);

    if (this.health !== previousHealth) {
      this.emit(CombatEntityEvents.HealthChanged, {
        health: this.health,
        maxHealth: this.maxHealth,
      } satisfies HealthChangedEvent);
    }

    if (this.health <= 0) {
      this.emit(CombatEntityEvents.Died, source);
      this.onDeath(source);
    }
  }

  isDead(): boolean {
    return this.health <= 0;
  }

  protected onDeath(_source: DamageSource): void {
    this.destroy();
  }
}
