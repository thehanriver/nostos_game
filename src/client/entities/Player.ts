import * as Phaser from 'phaser';
import { Units } from '../constants/Units';
import { CombatEntity } from './CombatEntity';
import { CombatTeam } from '../combat/damage/CombatTeam';
import { DamageSource } from '../combat/damage/DamageSource';
import { playDashTrail } from '../effects/CombatEffects';

const PlayerAnims = {
  IDLE: 'PlayerIdle',
  FIRE: 'PlayerFire',
} as const;

const DASH_BAR_WIDTH = 36;
const DASH_BAR_HEIGHT = 5;
const DASH_BAR_OFFSET = 10;

type WasdKeys = {
  W: Phaser.Input.Keyboard.Key;
  A: Phaser.Input.Keyboard.Key;
  S: Phaser.Input.Keyboard.Key;
  D: Phaser.Input.Keyboard.Key;
};

export class Player extends CombatEntity {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: WasdKeys;
  private dashKey: Phaser.Input.Keyboard.Key;
  private readonly lastMoveDirection = new Phaser.Math.Vector2(0, -1);
  private readonly dashDirection = new Phaser.Math.Vector2(0, -1);
  private dashEndsAtMs = 0;
  private dashCooldownStartedAtMs = 0;
  private nextDashAtMs = 0;
  private hitInvulnerableUntilMs = 0;
  private isDashing = false;
  private dashRequested = false;
  private dashDurationMs: number = Units.PlayerDashDurationMs;
  private dashCooldownMs: number = Units.PlayerDashCooldownMs;
  private nextDashTrailAtMs = 0;
  private readonly touchPointerPosition = new Phaser.Math.Vector2();
  private touchMovementActive = false;
  private movementPointerId: number | null = null;
  private dashBarBackground: Phaser.GameObjects.Rectangle;
  private dashBarFill: Phaser.GameObjects.Rectangle;
  private readonly touchEnabled: boolean;

  static readonly TEXTURE_IDLE = 'PlayerIdle';
  static readonly TEXTURE_FIRE = 'PlayerFire';

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(
      scene,
      x,
      y,
      Player.TEXTURE_IDLE,
      CombatTeam.Player,
      Units.PlayerMaxHealth
    );

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDisplaySize(Units.PlayerWidth, Units.PlayerHeight);
    this.setTint(0xffffcc);
    this.refreshBody();
    this.setBodySize(90, 125, true);
    this.setCollideWorldBounds(true);
    this.touchEnabled = scene.sys.game.device.input.touch;

    this.dashBarBackground = scene.add
      .rectangle(0, 0, DASH_BAR_WIDTH + 2, DASH_BAR_HEIGHT + 2, 0x241608, 0.9)
      .setDepth(10);
    this.dashBarFill = scene.add
      .rectangle(0, 0, DASH_BAR_WIDTH, DASH_BAR_HEIGHT, 0x54e38e)
      .setOrigin(0, 0.5)
      .setDepth(11);

    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.wasd = scene.input.keyboard!.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
    }) as WasdKeys;

    this.dashKey = scene.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    if (this.touchEnabled) {
      scene.input.on('pointerdown', this.handlePointerDown, this);
      scene.input.on('pointermove', this.handlePointerMove, this);
      scene.input.on('pointerup', this.handlePointerUp, this);
    }

    this.createAnims(scene);
    this.play(PlayerAnims.IDLE);
  }

  private createAnims(scene: Phaser.Scene) {
    if (!scene.anims.exists(PlayerAnims.IDLE)) {
      scene.anims.create({
        key: PlayerAnims.IDLE,
        frames: scene.anims.generateFrameNumbers(Player.TEXTURE_IDLE, {
          start: 0,
          end: 3,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }

    if (!scene.anims.exists(PlayerAnims.FIRE)) {
      scene.anims.create({
        key: PlayerAnims.FIRE,
        frames: scene.anims.generateFrameNumbers(Player.TEXTURE_FIRE, {
          start: 0,
          end: 3,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
  }

  override update() {
    const nowMs = this.scene.time.now;
    this.updateInvulnerabilityFlash(nowMs);
    this.updateDashBar(nowMs);

    if (this.isDashing) {
      if (nowMs < this.dashEndsAtMs) {
        if (nowMs >= this.nextDashTrailAtMs) {
          playDashTrail(
            this.scene,
            this.x,
            this.y,
            this.displayWidth,
            this.displayHeight
          );
          this.nextDashTrailAtMs = nowMs + 40;
        }
        this.setVelocity(
          this.dashDirection.x * Units.PlayerDashSpeed,
          this.dashDirection.y * Units.PlayerDashSpeed
        );
        return;
      }

      this.isDashing = false;
      this.setAlpha(1);
    }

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

    const moveDirection = new Phaser.Math.Vector2(ax, ay);

    if (moveDirection.lengthSq() > 0) {
      moveDirection.normalize();
      this.lastMoveDirection.copy(moveDirection);
    }

    if (
      (Phaser.Input.Keyboard.JustDown(this.dashKey) || this.dashRequested) &&
      nowMs >= this.nextDashAtMs
    ) {
      this.dashRequested = false;
      this.startDash(nowMs, moveDirection);
      return;
    }

    this.dashRequested = false;

    this.setVelocity(
      moveDirection.x * Units.PlayerMaxSpeed,
      moveDirection.y * Units.PlayerMaxSpeed
    );
  }

  override canBeDamagedBy(source: DamageSource): boolean {
    return (
      !this.isDashing &&
      this.scene.time.now >= this.hitInvulnerableUntilMs &&
      super.canBeDamagedBy(source)
    );
  }

  override takeDamage(source: DamageSource): void {
    const healthBeforeDamage = this.getHealth();
    const damageTimeMs = this.scene.time.now;
    super.takeDamage(source);

    if (this.getHealth() < healthBeforeDamage) {
      this.hitInvulnerableUntilMs =
        damageTimeMs + Units.PlayerHitInvulnerabilityMs;

      if (this.active) {
        this.setTint(0xff5a5f).setTintMode(Phaser.TintModes.FILL);
        this.scene.cameras.main.shake(100, 0.004);
        this.scene.time.delayedCall(100, () => {
          if (this.active) {
            this.setTint(0xffffcc).setTintMode(Phaser.TintModes.MULTIPLY);
          }
        });
      }
    }
  }

  playFire(): void {
    this.play(PlayerAnims.FIRE, true);
  }

  requestDash(): void {
    this.dashRequested = true;
  }

  reduceDashCooldown(amountMs: number): void {
    this.dashCooldownMs = Math.max(450, this.dashCooldownMs - amountMs);
  }

  canReduceDashCooldown(): boolean {
    return this.dashCooldownMs > 450;
  }

  extendDash(amountMs: number): void {
    this.dashDurationMs = Math.min(260, this.dashDurationMs + amountMs);
  }

  canExtendDash(): boolean {
    return this.dashDurationMs < 260;
  }

  grantOvercapDashUpgrades(): void {
    this.dashCooldownMs = Math.min(this.dashCooldownMs, 350);
    this.dashDurationMs = Math.max(this.dashDurationMs, 280);
  }

  grantShield(durationMs: number): void {
    this.hitInvulnerableUntilMs = Math.max(
      this.hitInvulnerableUntilMs,
      this.scene.time.now + durationMs
    );
  }

  private startDash(nowMs: number, moveDirection: Phaser.Math.Vector2): void {
    this.scene.sound.play('DashSound', { volume: 0.45 });
    this.dashDirection.copy(
      moveDirection.lengthSq() > 0 ? moveDirection : this.lastMoveDirection
    );
    this.isDashing = true;
    this.dashEndsAtMs = nowMs + this.dashDurationMs;
    this.dashCooldownStartedAtMs = nowMs;
    this.nextDashAtMs = nowMs + this.dashCooldownMs;
    this.nextDashTrailAtMs = nowMs;
    this.setAlpha(0.35);
    this.setVelocity(
      this.dashDirection.x * Units.PlayerDashSpeed,
      this.dashDirection.y * Units.PlayerDashSpeed
    );
  }

  private updateInvulnerabilityFlash(nowMs: number): void {
    const isInvulnerable =
      this.isDashing || nowMs < this.hitInvulnerableUntilMs;

    if (!isInvulnerable) {
      this.setAlpha(1);
      return;
    }

    this.setAlpha(Math.floor(nowMs / 60) % 2 === 0 ? 0.3 : 1);
  }

  private updateDashBar(nowMs: number): void {
    const cooldownDuration = this.nextDashAtMs - this.dashCooldownStartedAtMs;
    const cooldownProgress =
      cooldownDuration <= 0
        ? 1
        : Phaser.Math.Clamp(
            (nowMs - this.dashCooldownStartedAtMs) / cooldownDuration,
            0,
            1
          );
    const barY = Math.min(
      this.scene.scale.height - DASH_BAR_OFFSET,
      this.y + this.displayHeight / 2 + DASH_BAR_OFFSET
    );
    const barX = this.x - DASH_BAR_WIDTH / 2;

    this.dashBarBackground.setPosition(this.x, barY);
    this.dashBarFill.setPosition(barX, barY);
    this.dashBarFill.setScale(cooldownProgress, 1);
    this.dashBarFill.setFillStyle(cooldownProgress >= 1 ? 0x54e38e : 0xf4cf63);
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (
      this.isUiControlRegion(pointer.x, pointer.y) ||
      this.movementPointerId !== null
    ) {
      return;
    }

    this.movementPointerId = pointer.id;
    this.touchMovementActive = true;
    this.touchPointerPosition.set(pointer.x, pointer.y);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (
      !pointer.isDown ||
      !this.touchMovementActive ||
      pointer.id !== this.movementPointerId
    ) {
      return;
    }

    const deltaX = pointer.x - this.touchPointerPosition.x;
    const deltaY = pointer.y - this.touchPointerPosition.y;
    this.touchPointerPosition.set(pointer.x, pointer.y);

    if (this.isDashing) {
      return;
    }

    const dragDirection = new Phaser.Math.Vector2(deltaX, deltaY);
    if (dragDirection.lengthSq() > 0) {
      this.lastMoveDirection.copy(dragDirection.normalize());
    }

    const halfWidth = this.displayWidth / 2;
    const halfHeight = this.displayHeight / 2;
    this.setPosition(
      Phaser.Math.Clamp(
        this.x + deltaX,
        halfWidth,
        this.scene.scale.width - halfWidth
      ),
      Phaser.Math.Clamp(
        this.y + deltaY,
        halfHeight,
        this.scene.scale.height - halfHeight
      )
    );
    this.setVelocity(0, 0);
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.movementPointerId) {
      return;
    }

    this.touchMovementActive = false;
    this.movementPointerId = null;
  }

  private isUiControlRegion(x: number, y: number): boolean {
    const isDashButton =
      x > this.scene.scale.width - 120 && y > this.scene.scale.height - 120;
    const isPauseButton = x > this.scene.scale.width - 90 && y < 90;
    return isDashButton || isPauseButton;
  }

  protected override onDeath(source: DamageSource): void {
    if (this.touchEnabled) {
      this.scene.input.off('pointerdown', this.handlePointerDown, this);
      this.scene.input.off('pointermove', this.handlePointerMove, this);
      this.scene.input.off('pointerup', this.handlePointerUp, this);
    }
    this.dashBarBackground.destroy();
    this.dashBarFill.destroy();
    super.onDeath(source);
  }
}
