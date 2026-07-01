import { Scene } from 'phaser';
import * as Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Units } from '../constants/Units';

export class Game extends Scene {
  private projectiles!: Phaser.Physics.Arcade.Group;
  private fireKey!: Phaser.Input.Keyboard.Key;
  private nextFireTime = 0;

  private player!: Player;

  constructor() {
    super('Game');
  }

  create() {
    this.createGrid();

    this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);
    this.player = new Player(
      this,
      this.scale.width / 2,
      this.scale.height / 2,
      'player'
    );

    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.pause();
      this.scene.launch('PauseMenu', { gameOver: false });
    });
    this.scene.launch('UIOverlay');

    this.scale.on('resize', this.handleResize, this);

    this.createProjectileTexture();
    this.projectiles = this.physics.add.group({
      classType: Projectile,
      maxSize: 128,
      runChildUpdate: true,
    });

    this.fireKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );
  }

  override update(time: number, _: number) {
    this.player.update();

    if (this.fireKey.isDown && time >= this.nextFireTime) {
      this.fireProjectile(0, -1);
      this.nextFireTime = time + Units.PlayerFireCooldownMs;
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    console.log('resize', {
      width: gameSize.width,
      height: gameSize.height,
    });

    this.physics.world.setBounds(0, 0, gameSize.width, gameSize.height);

    this.player.setCollideWorldBounds(true);
  }

  private fireProjectile(dx: number, dy: number) {
    const projectile = this.projectiles.get(
      this.player.x,
      this.player.y,
      'player-projectile'
    ) as Projectile | null;

    if (!projectile) {
      return;
    }

    projectile.fire(this.player.x, this.player.y, dx, dy);
  }

  private createProjectileTexture() {
    const graphics = this.add.graphics();

    graphics.fillStyle(0xffffff);
    graphics.fillCircle(
      Units.PlayerProjectileSize / 2,
      Units.PlayerProjectileSize / 2,
      Units.PlayerProjectileSize / 2
    );

    graphics.generateTexture(
      'player-projectile',
      Units.PlayerProjectileSize,
      Units.PlayerProjectileSize
    );

    graphics.destroy();
  }

  private createGrid() {
    const graphics = this.add.graphics();

    graphics.lineStyle(1, 0xffffff, 0.15);

    for (let x = 0; x < this.scale.width; x += 64) {
      graphics.lineBetween(x, 0, x, this.scale.height);
    }

    for (let y = 0; y < this.scale.height; y += 64) {
      graphics.lineBetween(0, y, this.scale.width, y);
    }
  }
}
