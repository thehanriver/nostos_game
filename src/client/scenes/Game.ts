import * as Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Units } from '../constants/Units';
import { ResponsiveScene } from './ResponsiveScene';
import { Enemy } from '../entities/enemy/Enemy';
import { ChaseTargetMovement } from '../entities/enemy/movement/ChaseTargetMovement';
import { ProjectilePool } from '../combat/projectiles/ProjectilePool';
import { Weapon } from '../combat/weapon/Weapon';
import { SingleShotPattern } from '../combat/weapon/patterns/SingleShotPattern';
import { TripleShotPattern } from '../combat/weapon/patterns/TripleShotPattern';
import { CombatCollisionSystem } from '../combat/collision/CombatCollisionSystem';
import { CombatEntityEvents } from '../entities/CombatEntity';

export class Game extends ResponsiveScene {
  private grid!: Phaser.GameObjects.Graphics;
  private combatCollisions!: CombatCollisionSystem;

  private player!: Player;
  private projectilePool!: ProjectilePool;
  private playerWeapon!: Weapon;
  private fireKey!: Phaser.Input.Keyboard.Key;

  private enemies!: Phaser.GameObjects.Group;
  private enemyProjectilePool!: ProjectilePool;
  private background!: Phaser.GameObjects.TileSprite;

  constructor() {
    super('Game');
  }

  preload() {
    this.load.image('ScrollerBg', 'ScrollerBg.png');
    this.load.image('ProjectileBasic', 'assets/ProjectileBasic.png');
    this.load.spritesheet('PlayerIdle', 'assets/PlayerIdle.png', {
      frameWidth: 192,
      frameHeight: 397,
    });
    this.load.spritesheet('PlayerFire', 'assets/PlayerFire.png', {
      frameWidth: 201,
      frameHeight: 404,
    });
  }

  create() {
    const { width, height } = this.scale;

    this.background = this.add
      .tileSprite(0, 0, width, height, 'ScrollerBg')
      .setOrigin(0, 0);

    this.grid = this.add.graphics();

    this.createPlayer();
    this.player.once(CombatEntityEvents.Died, this.handlePlayerDeath, this);
    this.createEnemy();

    this.combatCollisions = new CombatCollisionSystem(this);
    this.combatCollisions.registerProjectileHits(
      this.projectilePool,
      this.enemies
    );
    this.combatCollisions.registerProjectileHits(
      this.enemyProjectilePool,
      this.player
    );

    this.bindKeyDown('keydown-ESC', this.pauseGame, this);
    this.scene.launch('UIOverlay', {
      player: this.player,
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.player?.off(CombatEntityEvents.Died, this.handlePlayerDeath, this);
    });

    this.startResponsiveLayout();
  }

  createPlayer() {
    this.fireKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    this.player = new Player(this, this.scale.width / 2, this.scale.height / 2);

    this.projectilePool = new ProjectilePool(this, 'player-projectile');
    this.playerWeapon = new Weapon({
      pattern: new TripleShotPattern(15),
      projectilePool: this.projectilePool,
      cooldownMs: Units.PlayerFireCooldownMs,
      projectile: {
        speedPxPerSec: Units.PlayerProjectileSpeed,
        damage: Units.PlayerProjectileDamage,
        behaviors: [],
        canDamageOwner: false,
      },
    });
  }

  createEnemy() {
    this.enemyProjectilePool = new ProjectilePool(this, 'enemy-projectile');

    this.enemies = this.add.group({ runChildUpdate: false });
    const enemy = new Enemy(this, 200, 200, 'enemy', {
      health: 3,
      target: this.player,
      movement: new ChaseTargetMovement(120),
      weapon: new Weapon({
        name: 'Enemy Single Shot',
        pattern: new SingleShotPattern(),
        projectilePool: this.enemyProjectilePool,
        cooldownMs: 900,
        projectile: {
          speedPxPerSec: Units.EnemyProjectileSpeed,
          damage: Units.EnemyProjectileDamage,
          behaviors: [],
          canDamageOwner: false,
        },
      }),
    });
    this.enemies.add(enemy);
  }

  override update(timeMs: number, deltaMs: number): void {
    this.background.tilePositionY -= 0.5;

    if (!this.player.active || this.player.isDead()) {
      return;
    }

    this.player.update();

    if (this.fireKey.isDown) {
      this.playerWeapon.tryFire(timeMs, {
        origin: new Phaser.Math.Vector2(this.player.x, this.player.y),
        direction: new Phaser.Math.Vector2(0, -1),
        ownerId: this.player.getCombatId(),
        team: this.player.getTeam(),
      });
    } else {
      this.player.stopFire();
    }

    this.enemies.children.forEach((child) => {
      const enemy = child as Enemy;

      if (enemy.active) {
        enemy.update(timeMs, deltaMs);
      }

      return true;
    });
  }

  protected override refreshLayout(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.physics.world.setBounds(0, 0, width, height);

    this.player?.setCollideWorldBounds(true);

    this.drawGrid(width, height);
  }

  private pauseGame(): void {
    this.scene.pause('Game');
    this.scene.launch('PauseMenu', { gameOver: false });
  }

  private handlePlayerDeath(): void {
    this.scene.pause('Game');
    this.scene.launch('PauseMenu', { gameOver: true });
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
