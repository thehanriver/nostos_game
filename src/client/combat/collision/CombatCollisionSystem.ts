import * as Phaser from 'phaser';
import { ProjectilePool } from '../projectiles/ProjectilePool';
import { Projectile } from '../../entities/Projectile';
import { Damageable, isDamageable } from '../damage/Damageable';
import { CombatTeam } from '../damage/CombatTeam';
import { playImpactBurst } from '../../effects/CombatEffects';
import { Player } from '../../entities/Player';
import { Enemy } from '../../entities/enemy/Enemy';

export class CombatCollisionSystem {
  private nextHitSoundAtMs = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  registerProjectileHits(
    projectilePool: ProjectilePool,
    targets: Phaser.Types.Physics.Arcade.ArcadeColliderType
  ): Phaser.Physics.Arcade.Collider {
    return this.scene.physics.add.overlap(
      projectilePool.getGroup(),
      targets,
      this.handleProjectileHit,
      undefined,
      this
    );
  }

  private handleProjectileHit: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback =
    (object1, object2): void => {
      const projectile =
        object1 instanceof Projectile
          ? object1
          : object2 instanceof Projectile
            ? object2
            : null;

      const target = isDamageable(object1)
        ? object1
        : isDamageable(object2)
          ? object2
          : null;

      if (!projectile) {
        return;
      }

      if (!target) {
        return;
      }

      if (!projectile.active || target.isDead()) {
        return;
      }

      if (!projectile.canDamage(target)) {
        return;
      }

      const damageSource = projectile.getDamageSource();
      this.playHitSound(target, projectile);
      target.takeDamage(damageSource);
      playImpactBurst(
        this.scene,
        projectile.x,
        projectile.y,
        damageSource.team === CombatTeam.Player ? 0xffd66b : 0xff5a5f
      );
      projectile.release();
    };

  private playHitSound(
    target: Damageable,
    projectile: Projectile
  ): void {
    if (this.scene.time.now < this.nextHitSoundAtMs) {
      return;
    }
    this.nextHitSoundAtMs = this.scene.time.now + 120;

    if (target instanceof Player) {
      const fireProjectile =
        projectile.texture.key === 'ProjectileFan' ||
        projectile.texture.key === 'ProjectileSpiral';
      this.scene.sound.play(
        fireProjectile ? 'PlayerDamageFire' : 'PlayerDamage',
        { volume: 0.4 }
      );
      return;
    }

    if (!(target instanceof Enemy)) {
      return;
    }

    if (target.texture.key === 'Hydra') {
      this.scene.sound.play('ChimeraDamage', { volume: 0.32, rate: 0.72 });
      return;
    }

    if (target.texture.key === 'SecretBoss') {
      this.scene.sound.play('ChimeraDamage', { volume: 0.36, rate: 0.52 });
      return;
    }

    if (target.texture.key === 'Trojan') {
      this.scene.sound.play('DefaultHit', { volume: 0.3, rate: 0.84 });
      return;
    }

    const enemyHitSounds: Readonly<Record<string, string>> = {
      SkeletonWarrior: 'SkeletonDamage',
      Harpy: 'HarpyDamage',
      Siren: 'SirenDamage',
      Chimera: 'ChimeraDamage',
      PotHead: 'PotHeadDamage',
    };
    this.scene.sound.play(enemyHitSounds[target.texture.key] ?? 'DefaultHit', {
      volume: 0.28,
    });
  }
}
