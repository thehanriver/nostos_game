import { Scene } from 'phaser';
import * as Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Units } from '../constants/Units';
import { ProjectilePool } from '../combat/ProjectilePool';
import { Weapon } from '../combat/Weapon';
// import { SingleShotPattern } from '../combat/patterns/SingleShotPattern';
import { TripleShotPattern } from '../combat/patterns/TripleShotPattern';

export class Game extends Scene {
  private player!: Player;
  private projectilePool!: ProjectilePool;
  private weapon!: Weapon;
  private fireKey!: Phaser.Input.Keyboard.Key;

  private grid!: Phaser.GameObjects.Graphics;

  WORLD_WIDTH = 1024;
  WORLD_HEIGHT = 768;

  constructor() {
    super('Game');
  }

  create() {
    this.grid = this.add.graphics();
    this.refreshLayout();

    this.physics.world.setBounds(0, 0, this.WORLD_WIDTH, this.WORLD_HEIGHT);
    this.player = new Player(
      this,
      this.WORLD_WIDTH / 2,
      this.WORLD_HEIGHT / 2,
      'player'
    );

    this.projectilePool = new ProjectilePool(this, 'player-projectile');
    this.weapon = new Weapon({
      pattern: new TripleShotPattern(),
      projectilePool: this.projectilePool,
      cooldownMs: Units.PlayerFireCooldownMs,
    });

    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.pause();
      this.scene.launch('PauseMenu', { gameOver: false });
    });
    this.scene.launch('UIOverlay');

    this.projectilePool = new ProjectilePool(this, 'player-projectile');
    this.weapon = new Weapon({
      pattern: new TripleShotPattern(),
      projectilePool: this.projectilePool,
      cooldownMs: Units.PlayerFireCooldownMs,
    });

    this.fireKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    this.scale.on('resize', this.refreshLayout, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.refreshLayout, this);
    });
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

  private refreshLayout(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.physics.world.setBounds(0, 0, width, height);

    if (this.player) {
      this.player.setCollideWorldBounds(true);
    }

    this.drawGrid(width, height);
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

    this.player.setCollideWorldBounds(true);
  }
}
