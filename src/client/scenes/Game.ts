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

  WORLD_WIDTH = 1024;
  WORLD_HEIGHT = 768;

  constructor() {
    super('Game');
  }

  create() {
    this.createGrid();

    this.physics.world.setBounds(0, 0, this.WORLD_WIDTH, this.WORLD_HEIGHT);
    this.player = new Player(
      this,
      this.WORLD_WIDTH / 2,
      this.WORLD_HEIGHT / 2,
      'player'
    );

    this.projectilePool = new ProjectilePool(this, 'player-projectile');
    this.weapon = new Weapon(
      'Triple Shot',
      new TripleShotPattern(),
      this.projectilePool,
      Units.PlayerFireCooldownMs
    );

    this.fireKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );
  }

  override update(time: number, _: number) {
    this.player.update();

    if (this.fireKey.isDown) {
      this.weapon.tryFire(time, {
        origin: new Phaser.Math.Vector2(this.player.x, this.player.y),
        direction: new Phaser.Math.Vector2(0, -1),
      });
    }
  }

  private createGrid() {
    const graphics = this.add.graphics();

    graphics.lineStyle(1, 0xffffff, 0.15);

    for (let x = 0; x < this.WORLD_WIDTH; x += 64) {
      graphics.lineBetween(x, 0, x, this.WORLD_HEIGHT);
    }

    for (let y = 0; y < this.WORLD_HEIGHT; y += 64) {
      graphics.lineBetween(0, y, this.WORLD_WIDTH, y);
    }
  }
}
