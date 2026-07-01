import * as Phaser from 'phaser';
import { Units } from '../constants/Units';

type WasdKeys = {
  W: Phaser.Input.Keyboard.Key;
  A: Phaser.Input.Keyboard.Key;
  S: Phaser.Input.Keyboard.Key;
  D: Phaser.Input.Keyboard.Key;
};

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: WasdKeys;
  private focusKey: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDisplaySize(Units.PlayerSize, Units.PlayerSize);

    this.setCollideWorldBounds(true);
    this.setMaxVelocity(Units.PlayerMaxSpeed);
    this.setDrag(Units.PlayerDrag, Units.PlayerDrag);

    this.cursors = scene.input.keyboard!.createCursorKeys();

    this.wasd = scene.input.keyboard!.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
    }) as WasdKeys;

    this.focusKey = scene.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SHIFT
    );
  }

  override update() {
    let ax = 0;
    let ay = 0;

    const leftPressed = this.cursors.left.isDown || this.wasd.A.isDown;
    const rightPressed = this.cursors.right.isDown || this.wasd.D.isDown;
    const upPressed = this.cursors.up.isDown || this.wasd.W.isDown;
    const downPressed = this.cursors.down.isDown || this.wasd.S.isDown;

    if (leftPressed) ax -= Units.PlayerAcceleration;
    if (rightPressed) ax += Units.PlayerAcceleration;
    if (upPressed) ay -= Units.PlayerAcceleration;
    if (downPressed) ay += Units.PlayerAcceleration;

    if (ax !== 0 && ay !== 0) {
      const inv = 1 / Math.sqrt(2);
      ax *= inv;
      ay *= inv;
    }

    const isFocusing = this.focusKey.isDown;
    const maxSpeed = isFocusing
      ? Units.PlayerMaxSpeed * Units.PlayerFocusSpeedMultiplier
      : Units.PlayerMaxSpeed;

    this.setMaxVelocity(maxSpeed);

    this.setAcceleration(ax, ay);
  }
}
