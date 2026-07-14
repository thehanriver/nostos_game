import * as Phaser from 'phaser';
import { ProjectilePool } from '../projectiles/ProjectilePool';
import { Projectile } from '../../entities/Projectile';
import { isDamageable } from '../damage/Damageable';

export class CombatCollisionSystem {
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
      console.log('[CombatCollision] Overlap callback', {
        object1,
        object2,
        object1Constructor: object1?.constructor?.name,
        object2Constructor: object2?.constructor?.name,
        object1IsProjectile: object1 instanceof Projectile,
        object2IsDamageable: isDamageable(object2),
      });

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
        console.warn('[CombatCollision] Projectile is inactive');
        return;
      }

      if (!target) {
        console.warn('[CombatCollision] Target is already dead');
        return;
      }

      if (!projectile.active || target.isDead()) {
        return;
      }

      if (!projectile.canDamage(target)) {
        return;
      }

      target.takeDamage(projectile.getDamageSource());
      projectile.release();
    };
}
