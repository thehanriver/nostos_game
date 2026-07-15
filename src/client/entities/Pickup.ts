import * as Phaser from 'phaser';

export const PickupEffects = {
  Health: 'health',
  Damage: 'damage',
  FireRate: 'fire-rate',
  Spread: 'spread',
  ProjectileSpeed: 'projectile-speed',
  DashCooldown: 'dash-cooldown',
  DashDuration: 'dash-duration',
  Shield: 'shield',
  ScreenClear: 'screen-clear',
  Laser: 'laser',
} as const;

export type PickupEffect = (typeof PickupEffects)[keyof typeof PickupEffects];

export class Pickup extends Phaser.Physics.Arcade.Image {
  private readonly glow: Phaser.GameObjects.Arc;
  private nextDriftChangeAtMs = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    readonly effect: PickupEffect,
    readonly allowsOvercap = false
  ) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.glow = scene.add
      .circle(x, y, 21, 0xffe680, 0.2)
      .setStrokeStyle(2, 0xffffff, 0.55)
      .setDepth(3);
    this.setDisplaySize(32, 32).setDepth(4);
    scene.tweens.add({
      targets: this.glow,
      scale: 1.2,
      alpha: 0.42,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });
    this.changeDrift();
  }

  override update(): void {
    if (this.scene.time.now >= this.nextDriftChangeAtMs) {
      this.changeDrift();
    }

    this.rotation += 0.025;
    this.glow.setPosition(this.x, this.y);

    if (this.y - this.displayHeight / 2 > this.scene.scale.height) {
      this.destroy();
    }
  }

  private changeDrift(): void {
    this.setVelocity(
      Phaser.Math.Between(-45, 45),
      Phaser.Math.Between(45, 95)
    );
    this.nextDriftChangeAtMs = this.scene.time.now + 650;
  }

  override destroy(fromScene?: boolean): void {
    this.scene.tweens.killTweensOf(this.glow);
    this.glow.destroy();
    super.destroy(fromScene);
  }
}
