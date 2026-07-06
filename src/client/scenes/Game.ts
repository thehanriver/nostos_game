import * as Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Units } from '../constants/Units';
import { ProjectilePool } from '../combat/ProjectilePool';
import { Weapon } from '../combat/Weapon';
import { TripleShotPattern } from '../combat/patterns/TripleShotPattern';
import { ResponsiveScene } from './ResponsiveScene';

export class Game extends ResponsiveScene {
  private player!: Player;
  private projectilePool!: ProjectilePool;
  private weapon!: Weapon;
  private fireKey!: Phaser.Input.Keyboard.Key;

  private grid!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Game');
  }

  create() {
    this.grid = this.add.graphics();

    this.player = new Player(
      this,
      this.scale.width / 2,
      this.scale.height / 2,
      'player'
    );

    this.projectilePool = new ProjectilePool(this, 'player-projectile');
    this.weapon = new Weapon({
      pattern: new TripleShotPattern(),
      projectilePool: this.projectilePool,
      cooldownMs: Units.PlayerFireCooldownMs,
    });

    this.fireKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    this.bindKeyDown('keydown-ESC', this.pauseGame, this);

    this.scene.launch('UIOverlay');

    this.startResponsiveLayout();
  }

  override update(time: number, _: number): void {
    this.player.update();

    if (this.fireKey.isDown) {
      this.weapon.tryFire(time, {
        origin: new Phaser.Math.Vector2(this.player.x, this.player.y),
        direction: new Phaser.Math.Vector2(0, -1),
      });
    }
  }

  protected override refreshLayout(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.cameras.resize(width, height);
    this.physics.world.setBounds(0, 0, width, height);

    this.player?.setCollideWorldBounds(true);

    this.drawGrid(width, height);
  }

  private pauseGame(): void {
    this.scene.pause('Game');
    this.scene.launch('PauseMenu', { gameOver: false });
  }

  private drawGrid(width: number, height: number): void {
    this.grid.clear();
    this.grid.lineStyle(1, 0xffffff, 0.15);

    for (let x = 0; x < width; x += 64) {
      this.grid.lineBetween(x, 0, x, height);
    }

    for (let y = 0; y < height; y += 64) {
      this.grid.lineBetween(0, y, width, y);
    }
  }
}
