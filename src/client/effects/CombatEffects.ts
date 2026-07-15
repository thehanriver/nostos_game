import * as Phaser from 'phaser';

type BurstOptions = {
  color: number;
  radius: number;
  rays: number;
  durationMs: number;
};

export const playImpactBurst = (
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number
): void => {
  const ring = scene.add
    .circle(x, y, 5, color, 0.25)
    .setStrokeStyle(2, color, 0.95)
    .setDepth(20);

  scene.tweens.add({
    targets: ring,
    scale: 2.4,
    alpha: 0,
    duration: 90,
    ease: 'Quad.Out',
    onComplete: () => ring.destroy(),
  });
};

export const playDeathBurst = (
  scene: Phaser.Scene,
  x: number,
  y: number,
  options: BurstOptions
): void => {
  const container = scene.add.container(x, y).setDepth(19);
  const core = scene.add.circle(0, 0, options.radius * 0.45, 0xffffff, 0.9);
  const ring = scene.add
    .circle(0, 0, options.radius * 0.55, options.color, 0.3)
    .setStrokeStyle(3, options.color, 1);
  container.add([core, ring]);

  for (let index = 0; index < options.rays; index += 1) {
    const angle = (Math.PI * 2 * index) / options.rays;
    const ray = scene.add
      .rectangle(0, 0, options.radius, 3, options.color, 0.9)
      .setOrigin(0, 0.5)
      .setRotation(angle);
    container.add(ray);
  }

  scene.tweens.add({
    targets: container,
    scale: 2.2,
    alpha: 0,
    duration: options.durationMs,
    ease: 'Cubic.Out',
    onComplete: () => container.destroy(),
  });
};

export const playPickupSparkle = (
  scene: Phaser.Scene,
  x: number,
  y: number
): void => {
  playDeathBurst(scene, x, y, {
    color: 0xffdf70,
    radius: 8,
    rays: 6,
    durationMs: 180,
  });
};

export const playDashTrail = (
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number
): void => {
  const trail = scene.add
    .ellipse(x, y, width * 0.7, height * 0.7, 0xfff0b3, 0.22)
    .setStrokeStyle(2, 0xffffff, 0.35)
    .setDepth(2);

  scene.tweens.add({
    targets: trail,
    scale: 0.45,
    alpha: 0,
    duration: 140,
    ease: 'Quad.Out',
    onComplete: () => trail.destroy(),
  });
};
