import * as Phaser from 'phaser';
import { Units } from '../constants/Units';
import { CombatEntity } from './CombatEntity';
import { CombatTeam } from '../combat/damage/CombatTeam';

type WasdKeys = {
  W: Phaser.Input.Keyboard.Key;
  A: Phaser.Input.Keyboard.Key;
  S: Phaser.Input.Keyboard.Key;
  D: Phaser.Input.Keyboard.Key;
};

export class Player extends CombatEntity {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: WasdKeys;
  private focusKey: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture, CombatTeam.Player, Units.PlayerMaxHealth);

    this.setDisplaySize(Units.PlayerSize, Units.PlayerSize);
    this.refreshBody();

    this.setCollideWorldBounds(true);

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

    if (leftPressed) ax -= 1;
    if (rightPressed) ax += 1;
    if (upPressed) ay -= 1;
    if (downPressed) ay += 1;

    if (ax !== 0 && ay !== 0) {
      const inv = 1 / Math.sqrt(2);
      ax *= inv;
      ay *= inv;
    }

    const isFocusing = this.focusKey.isDown;
    const maxSpeed = isFocusing
      ? Units.PlayerMaxSpeed * Units.PlayerFocusSpeedMultiplier
      : Units.PlayerMaxSpeed;

    this.setVelocity(ax * maxSpeed, ay * maxSpeed);
  }
}
