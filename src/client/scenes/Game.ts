import * as Phaser from 'phaser';
import { playDeathBurst, playPickupSparkle } from '../effects/CombatEffects';
import { Player } from '../entities/Player';
import { Units } from '../constants/Units';
import { ResponsiveScene } from './ResponsiveScene';
import { Enemy } from '../entities/enemy/Enemy';
import { EnterFromTopMovement } from '../entities/enemy/movement/EnterFromTopMovement';
import { DownwardMovement } from '../entities/enemy/movement/DownwardMovement';
import { ProjectilePool } from '../combat/projectiles/ProjectilePool';
import { Weapon } from '../combat/weapon/Weapon';
import { SingleShotPattern } from '../combat/weapon/patterns/SingleShotPattern';
import { TripleShotPattern } from '../combat/weapon/patterns/TripleShotPattern';
import { RadialBurstPattern } from '../combat/weapon/patterns/RadialBurstPattern';
import { TwinWavePattern } from '../combat/weapon/patterns/TwinWavePattern';
import { DownwardWallPattern } from '../combat/weapon/patterns/DownwardWallPattern';
import { CrossingDiagonalsPattern } from '../combat/weapon/patterns/CrossingDiagonalsPattern';
import { RotatingSpiralPattern } from '../combat/weapon/patterns/RotatingSpiralPattern';
import { FocusedStreamPattern } from '../combat/weapon/patterns/FocusedStreamPattern';
import { FirePattern } from '../combat/weapon/FirePattern';
import { MultiShotPattern } from '../combat/weapon/patterns/MultiShotPattern';
import { CombatCollisionSystem } from '../combat/collision/CombatCollisionSystem';
import {
  CombatEntityEvents,
  HealthChangedEvent,
} from '../entities/CombatEntity';
import { GameEvents } from '../events/GameEvents';
import { Pickup, PickupEffect, PickupEffects } from '../entities/Pickup';
import { Projectile } from '../entities/Projectile';
import { CombatTeam } from '../combat/damage/CombatTeam';
import {
  ALL_ENEMIES,
  ELITE_ENEMIES,
  EnemyDefinition,
  HYDRA,
  SECRET_BOSS,
  STANDARD_ENEMIES,
} from '../entities/enemy/EnemyDefinition';
import type { StartRunResponse } from '../../shared/api';

const PROJECTILE_TEXTURE = 'ProjectileAimed';
const ENEMY_SCORE = 100;
const ELITE_SCORE = 250;
const BOSS_SCORE = 2000;
const ENEMY_SPAWN_MARGIN = 48;
const INITIAL_SPAWN_DELAY_MS = 2400;
const MINIMUM_SPAWN_DELAY_MS = 1000;
const SPAWN_DELAY_REDUCTION_MS = 280;
const DIFFICULTY_STEP_MS = 20_000;
const MAX_DIFFICULTY_LEVEL = 5;
const MAX_ACTIVE_ENEMIES = 8;
const BOSS_TRIGGER_MS = 90_000;
const LASER_DURATION_MS = 5000;
const LASER_DAMAGE_INTERVAL_MS = 80;
const LASER_WIDTH = 18;
const LASER_DAMAGE = 2;
const MAX_PLAYER_DAMAGE = 5;
const MIN_PLAYER_FIRE_COOLDOWN_MS = 60;
const MAX_PLAYER_PROJECTILE_COUNT = 5;
const MAX_PLAYER_PROJECTILE_SPEED = 800;
const SECRET_BOSS_FIRST_CHANCE = 0.35;
const SECRET_BOSS_SCORE = 100_000;
// Temporary playtest switch. Set to false before the production build.
const SECRET_BOSS_TEST_MODE = false;
const SPAWN_LANE_COUNT = 5;
const BOW_SOUND_INTERVAL_MS = 3000;
const SECRET_BOSS_PHASE_TWO_HEALTH = 240;
const SECRET_BOSS_PHASE_BREAK_MS = 2200;
const BACKGROUND_TINTS = [
  0x8795ad, 0x91899f, 0x9d7c91, 0xaa6e7f, 0xb7606d, 0xc4525b,
] as const;

const PICKUP_DEFINITIONS: readonly {
  effect: PickupEffect;
  texture: string;
}[] = [
  { effect: PickupEffects.Health, texture: 'PickupHealth' },
  { effect: PickupEffects.Damage, texture: 'PickupDamage' },
  {
    effect: PickupEffects.FireRate,
    texture: 'PickupFireRate',
  },
  { effect: PickupEffects.Spread, texture: 'PickupProjectileCount' },
  {
    effect: PickupEffects.ProjectileSpeed,
    texture: 'PickupProjectileSpeed',
  },
  {
    effect: PickupEffects.DashCooldown,
    texture: 'PickupDashCooldown',
  },
  {
    effect: PickupEffects.DashDuration,
    texture: 'PickupDashDuration',
  },
  { effect: PickupEffects.Shield, texture: 'PickupShield' },
  {
    effect: PickupEffects.ScreenClear,
    texture: 'PickupScreenClear',
  },
  {
    effect: PickupEffects.Laser,
    texture: 'PickupLaser',
  },
];

const OFFENSIVE_PICKUP_EFFECTS: readonly PickupEffect[] = [
  PickupEffects.Damage,
  PickupEffects.FireRate,
  PickupEffects.Spread,
  PickupEffects.ProjectileSpeed,
];

type EnemyPatternDefinition = {
  name: string;
  texture: string;
  tint: number;
  cooldownMs: number;
  projectileSpeed: number;
  projectileLifetimeMs?: number;
  createPattern: () => FirePattern;
};

const ENEMY_PATTERNS: readonly EnemyPatternDefinition[] = [
  {
    name: 'Aimed Shot',
    texture: 'ProjectileAimed',
    tint: 0xff5a5f,
    cooldownMs: 1200,
    projectileSpeed: 300,
    createPattern: () => new SingleShotPattern(),
  },
  {
    name: 'Fan Spread',
    texture: 'ProjectileFan',
    tint: 0xffa62b,
    cooldownMs: 1500,
    projectileSpeed: 245,
    createPattern: () => new TripleShotPattern(18),
  },
  {
    name: 'Radial Burst',
    texture: 'ProjectileRadial',
    tint: 0x9b5de5,
    cooldownMs: 2200,
    projectileSpeed: 190,
    createPattern: () => new RadialBurstPattern(10),
  },
  {
    name: 'Twin Wave',
    texture: 'ProjectileTwinWave',
    tint: 0xffd166,
    cooldownMs: 1300,
    projectileSpeed: 129,
    projectileLifetimeMs: 3200,
    createPattern: () => new TwinWavePattern(150, 700, 60),
  },
  {
    name: 'Crossing Diagonals',
    texture: 'ProjectileCrossing',
    tint: 0x00d9ff,
    cooldownMs: 1400,
    projectileSpeed: 265,
    createPattern: () => new CrossingDiagonalsPattern(),
  },
  {
    name: 'Rotating Spiral',
    texture: 'ProjectileSpiral',
    tint: 0x54e38e,
    cooldownMs: 700,
    projectileSpeed: 175,
    createPattern: () => new RotatingSpiralPattern(5, 12),
  },
  {
    name: 'Focused Stream',
    texture: 'ProjectileFocused',
    tint: 0xff4fd8,
    cooldownMs: 850,
    projectileSpeed: 325,
    createPattern: () => new FocusedStreamPattern(10),
  },
  {
    name: 'Downward Wall',
    texture: 'ProjectileWall',
    tint: 0xffd166,
    cooldownMs: 2100,
    projectileSpeed: 185,
    createPattern: () => new DownwardWallPattern(11, 38, 2),
  },
];

export class Game extends ResponsiveScene {
  private combatCollisions!: CombatCollisionSystem;

  private player!: Player;
  private projectilePool!: ProjectilePool;
  private playerWeapon!: Weapon;

  private enemies!: Phaser.GameObjects.Group;
  private enemyProjectilePool!: ProjectilePool;
  private pickups!: Phaser.Physics.Arcade.Group;
  private laserGraphics!: Phaser.GameObjects.Graphics;
  private background!: Phaser.GameObjects.TileSprite;
  private enemySpawnTimer: Phaser.Time.TimerEvent | null = null;
  private score = 0;
  private runStartedAtMs = 0;
  private bossActive = false;
  private bossesDefeated = 0;
  private lastBossTexture: string | null = null;
  private pendingBossDefinition: EnemyDefinition | null = null;
  private secretBossEncountered = false;
  private playerDamage: number = Units.PlayerProjectileDamage;
  private playerFireCooldownMs: number = Units.PlayerFireCooldownMs;
  private playerProjectileSpeed: number = Units.PlayerProjectileSpeed;
  private playerProjectileCount = 1;
  private standardEnemiesDefeated = 0;
  private laserActiveUntilMs = 0;
  private nextLaserDamageAtMs = 0;
  private lastSpawnLane = -1;
  private lastBackgroundDifficulty = -1;
  private forestDayMusic!: Phaser.Sound.BaseSound;
  private forestNightMusic!: Phaser.Sound.BaseSound;
  private fireSpraySound!: Phaser.Sound.BaseSound;
  private nextBowSoundAtMs = 0;
  private nightMusicStarted = false;
  private scoreRunId: string | null = null;

  constructor() {
    super('Game');
  }

  preload() {
    this.load.image('ScrollerBg', 'ScrollerBg.png');
    this.load.image('ProjectileBasic', 'assets/ProjectileBasic.png');
    this.load.image(
      'PlayerProjectilePowered',
      'assets/PlayerProjectilePowered.png'
    );
    this.load.image('BossWarning', 'assets/BossWarning.png');
    this.load.audio('ForestDay', 'sounds/Forest Day.ogg');
    this.load.audio('ForestNight', 'sounds/Forest Night.ogg');
    this.load.audio('BowAttack', 'sounds/player_attack.ogg');
    this.load.audio('FireSpray', 'sounds/radial_fire.wav');
    this.load.audio('PlayerDamage', 'sounds/player_damage.wav');
    this.load.audio('PlayerDamageFire', 'sounds/player_damage_fire.wav');
    this.load.audio('DefaultHit', 'sounds/default_hit.ogg');
    this.load.audio('SkeletonDamage', 'sounds/skeleton_damage.wav');
    this.load.audio('HarpyDamage', 'sounds/harpy_damage.wav');
    this.load.audio('SirenDamage', 'sounds/siren_damage.wav');
    this.load.audio('ChimeraDamage', 'sounds/chimera_damage.wav');
    this.load.audio('PotHeadDamage', 'sounds/pothead_damage.wav');
    this.load.audio('Explosion', 'sounds/explosion.wav');
    this.load.audio('PlayerDefeated', 'sounds/grand_piano_defeated.wav');
    this.load.audio('ItemPickup', 'sounds/item_pickup.wav');
    this.load.audio('LaserSound', 'sounds/laser.ogg');
    this.load.audio('DashSound', 'sounds/dash.wav');
    for (const pattern of ENEMY_PATTERNS) {
      this.load.image(pattern.texture, `assets/${pattern.texture}.png`);
    }
    for (const pickup of PICKUP_DEFINITIONS) {
      this.load.image(pickup.texture, `assets/${pickup.texture}.png`);
    }
    this.load.spritesheet('PlayerIdle', 'assets/PlayerIdle.png', {
      frameWidth: 191,
      frameHeight: 397,
    });
    this.load.spritesheet('PlayerFire', 'assets/PlayerFire.png', {
      frameWidth: 201,
      frameHeight: 414,
    });

    for (const enemy of ALL_ENEMIES) {
      this.load.spritesheet(
        enemy.texture,
        `assets/${enemy.assetFile ?? enemy.texture}.png`,
        {
          frameWidth: enemy.frameWidth,
          frameHeight: enemy.frameHeight,
        }
      );
    }
    this.load.spritesheet(
      SECRET_BOSS.texture,
      `assets/${SECRET_BOSS.assetFile ?? SECRET_BOSS.texture}.png`,
      {
        frameWidth: SECRET_BOSS.frameWidth,
        frameHeight: SECRET_BOSS.frameHeight,
      }
    );
  }

  create() {
    const { width, height } = this.scale;
    this.score = 0;
    this.runStartedAtMs = this.time.now;
    this.bossActive = false;
    this.bossesDefeated = 0;
    this.lastBossTexture = null;
    this.pendingBossDefinition = null;
    this.secretBossEncountered = false;
    this.enemySpawnTimer = null;
    this.playerDamage = Units.PlayerProjectileDamage;
    this.playerFireCooldownMs = Units.PlayerFireCooldownMs;
    this.playerProjectileSpeed = Units.PlayerProjectileSpeed;
    this.playerProjectileCount = 1;
    this.standardEnemiesDefeated = 0;
    this.laserActiveUntilMs = 0;
    this.nextLaserDamageAtMs = 0;
    this.lastSpawnLane = -1;
    this.lastBackgroundDifficulty = -1;
    this.nextBowSoundAtMs = 0;
    this.nightMusicStarted = false;
    this.scoreRunId = null;

    this.background = this.add
      .tileSprite(0, 0, width, height, 'ScrollerBg')
      .setOrigin(0, 0);
    this.laserGraphics = this.add.graphics().setDepth(6);
    this.forestDayMusic = this.sound.add('ForestDay', {
      loop: true,
      volume: 0.2,
    });
    this.forestNightMusic = this.sound.add('ForestNight', {
      loop: true,
      volume: 0.22,
    });
    this.fireSpraySound = this.sound.add('FireSpray', { volume: 0.35 });
    this.forestDayMusic.play();
    void this.startScoreRun();

    this.createPlayer();
    this.player.once(CombatEntityEvents.Died, this.handlePlayerDeath, this);
    this.createEnemySystems();
    this.createPickupSystem();

    this.combatCollisions = new CombatCollisionSystem(this);
    this.combatCollisions.registerProjectileHits(
      this.projectilePool,
      this.enemies
    );
    this.combatCollisions.registerProjectileHits(
      this.enemyProjectilePool,
      this.player
    );
    this.physics.add.overlap(
      this.player,
      this.pickups,
      this.handlePickupOverlap,
      undefined,
      this
    );

    this.bindKeyDown('keydown-ESC', this.pauseGame, this);
    this.scene.launch('UIOverlay', {
      player: this.player,
      scoreEvents: this.events,
      initialScore: this.score,
    });

    if (SECRET_BOSS_TEST_MODE) {
      this.triggerBoss();
    } else {
      this.spawnNextEnemy();
      this.scheduleNextEnemySpawn();
      this.scheduleNextBoss();
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.player?.off(CombatEntityEvents.Died, this.handlePlayerDeath, this);
      this.enemySpawnTimer = null;
      this.forestDayMusic.stop();
      this.forestNightMusic.stop();
      this.fireSpraySound.stop();
    });

    this.startResponsiveLayout();
  }

  private createPlayer(): void {
    this.player = new Player(this, this.scale.width / 2, this.scale.height / 2);

    this.projectilePool = new ProjectilePool(this, 'ProjectileBasic');
    this.rebuildPlayerWeapon();
  }

  private rebuildPlayerWeapon(): void {
    this.playerWeapon = new Weapon({
      pattern:
        this.playerProjectileCount > 1
          ? new MultiShotPattern(this.playerProjectileCount)
          : new SingleShotPattern(),
      projectilePool: this.projectilePool,
      cooldownMs: this.playerFireCooldownMs,
      projectile: {
        texture:
          this.playerDamage > Units.PlayerProjectileDamage ||
          this.playerProjectileCount > 1
            ? 'PlayerProjectilePowered'
            : 'ProjectileBasic',
        speedPxPerSec: this.playerProjectileSpeed,
        damage: this.playerDamage,
        tint: 0xe1ff00,
        tintFill: false,
        behaviors: [],
        canDamageOwner: false,
      },
    });
  }

  private createEnemySystems(): void {
    this.createEnemyAnimations();
    this.enemyProjectilePool = new ProjectilePool(
      this,
      PROJECTILE_TEXTURE,
      256
    );

    this.enemies = this.add.group({ runChildUpdate: false });
  }

  private createPickupSystem(): void {
    this.pickups = this.physics.add.group({ runChildUpdate: true });
  }

  private spawnEnemy(): void {
    if (
      !this.player.active ||
      this.player.isDead() ||
      this.bossActive ||
      this.enemies.countActive(true) >= MAX_ACTIVE_ENEMIES
    ) {
      return;
    }

    const difficultyLevel = this.getDifficultyLevel();
    const enemyDefinition = Phaser.Utils.Array.GetRandom([...STANDARD_ENEMIES]);
    const patternIndex = enemyDefinition.defaultPatternIndices[0];
    const patternDefinition =
      patternIndex === undefined ? undefined : ENEMY_PATTERNS[patternIndex];

    if (!patternDefinition) {
      return;
    }

    const spawnX = this.chooseSpawnX([patternDefinition]);
    const enemy = new Enemy(
      this,
      spawnX,
      enemyDefinition.displayHeight / 2,
      enemyDefinition.texture,
      {
        health: 3 + difficultyLevel,
        width: this.getDisplayWidth(enemyDefinition),
        height: enemyDefinition.displayHeight,
        animation: enemyDefinition.animation,
        target: this.player,
        movement: new DownwardMovement(90 + difficultyLevel * 12),
        destroyBelowViewport: true,
        weapons: [
          this.createEnemyWeapon(
            patternDefinition,
            Math.max(600, patternDefinition.cooldownMs - difficultyLevel * 80)
          ),
        ],
      }
    );

    enemy.once(
      CombatEntityEvents.Died,
      () => this.handleEnemyDeath(enemy),
      this
    );
    this.enemies.add(enemy);
  }

  private spawnElite(): void {
    if (
      !this.player.active ||
      this.player.isDead() ||
      this.bossActive ||
      this.enemies.countActive(true) >= MAX_ACTIVE_ENEMIES
    ) {
      return;
    }

    const difficultyLevel = this.getDifficultyLevel();
    const enemyDefinition = Phaser.Utils.Array.GetRandom([...ELITE_ENEMIES]);
    const elitePatterns =
      this.bossesDefeated === 0
        ? enemyDefinition.defaultPatternIndices
            .map((index) => ENEMY_PATTERNS[index])
            .filter((pattern) => pattern !== undefined)
        : this.getRandomPatterns(2);
    const firstPattern = elitePatterns[0];
    const secondPattern = elitePatterns[1];

    if (!firstPattern || !secondPattern) {
      return;
    }

    const spawnX = this.chooseSpawnX(elitePatterns);
    const elite = new Enemy(
      this,
      spawnX,
      enemyDefinition.displayHeight / 2,
      enemyDefinition.texture,
      {
        health: 7 + difficultyLevel,
        width: this.getDisplayWidth(enemyDefinition),
        height: enemyDefinition.displayHeight,
        animation: enemyDefinition.animation,
        target: this.player,
        movement: new DownwardMovement(75 + difficultyLevel * 10),
        destroyBelowViewport: true,
        weapons: [
          this.createEnemyWeapon(firstPattern, firstPattern.cooldownMs + 250),
          this.createEnemyWeapon(secondPattern, secondPattern.cooldownMs + 400),
        ],
      }
    );

    elite.once(
      CombatEntityEvents.Died,
      () => this.handleEliteDeath(elite),
      this
    );
    this.enemies.add(elite);
  }

  private spawnNextEnemy(): void {
    if (Math.random() < this.getEliteSpawnChance()) {
      this.spawnElite();
      return;
    }

    this.spawnEnemy();
  }

  private getEliteSpawnChance(): number {
    if (this.bossesDefeated >= 2) {
      return 0.35;
    }

    if (this.bossesDefeated === 1) {
      return 0.3;
    }

    const elapsedMs = this.time.now - this.runStartedAtMs;

    if (elapsedMs >= 60_000) {
      return 0.2;
    }

    if (elapsedMs >= 30_000) {
      return 0.1;
    }

    return 0;
  }

  private scheduleNextEnemySpawn(): void {
    if (this.bossActive || !this.player.active || this.player.isDead()) {
      return;
    }

    const difficultyLevel = this.getDifficultyLevel();
    const spawnDelay = Math.max(
      MINIMUM_SPAWN_DELAY_MS,
      INITIAL_SPAWN_DELAY_MS - difficultyLevel * SPAWN_DELAY_REDUCTION_MS
    );

    this.enemySpawnTimer = this.time.delayedCall(spawnDelay, () => {
      this.spawnNextEnemy();
      this.scheduleNextEnemySpawn();
    });
  }

  private getDifficultyLevel(): number {
    const elapsedMs = this.time.now - this.runStartedAtMs;
    return Math.min(
      MAX_DIFFICULTY_LEVEL,
      Math.floor(elapsedMs / DIFFICULTY_STEP_MS)
    );
  }

  private createEnemyAnimations(): void {
    for (const enemy of [...ALL_ENEMIES, SECRET_BOSS]) {
      if (this.anims.exists(enemy.animation)) {
        continue;
      }

      this.anims.create({
        key: enemy.animation,
        frames: this.anims.generateFrameNumbers(enemy.texture, {
          start: 0,
          end: 3,
        }),
        frameRate: 4,
        repeat: -1,
      });
    }
  }

  private getDisplayWidth(
    enemy: EnemyDefinition,
    displayHeight = enemy.displayHeight
  ): number {
    return displayHeight * (enemy.frameWidth / enemy.frameHeight);
  }

  private chooseSpawnX(
    patterns: readonly EnemyPatternDefinition[]
  ): number {
    const requiresCenterLane = patterns.some(
      (pattern) =>
        pattern.name === 'Downward Wall' || pattern.name === 'Rotating Spiral'
    );

    if (requiresCenterLane) {
      this.lastSpawnLane = Math.floor(SPAWN_LANE_COUNT / 2);
      return this.scale.width / 2;
    }

    const availableLanes = Array.from(
      { length: SPAWN_LANE_COUNT },
      (_, lane) => lane
    ).filter((lane) => lane !== this.lastSpawnLane);
    const lane = Phaser.Utils.Array.GetRandom(availableLanes);
    const usableWidth = Math.max(
      0,
      this.scale.width - ENEMY_SPAWN_MARGIN * 2
    );

    this.lastSpawnLane = lane;
    return (
      ENEMY_SPAWN_MARGIN +
      (usableWidth * lane) / Math.max(1, SPAWN_LANE_COUNT - 1)
    );
  }

  private updateBackgroundTint(): void {
    const difficultyLevel = this.getDifficultyLevel();

    if (difficultyLevel === this.lastBackgroundDifficulty) {
      return;
    }

    this.lastBackgroundDifficulty = difficultyLevel;
    this.background.setTint(BACKGROUND_TINTS[difficultyLevel]);
  }

  private createEnemyWeapon(
    definition: EnemyPatternDefinition,
    cooldownMs: number,
    pattern = definition.createPattern(),
    initialDelayMs = 0,
    maxFires?: number
  ): Weapon {
    const limitedFireOptions =
      maxFires === undefined ? {} : { maxFires };
    return new Weapon({
      name: definition.name,
      pattern,
      projectilePool: this.enemyProjectilePool,
      cooldownMs,
      initialDelayMs,
      ...limitedFireOptions,
      projectile: {
        texture: definition.texture,
        speedPxPerSec: definition.projectileSpeed,
        damage: Units.EnemyProjectileDamage,
        tint: definition.tint,
        behaviors: [],
        canDamageOwner: false,
        ...(definition.projectileLifetimeMs === undefined
          ? {}
          : { lifetimeMs: definition.projectileLifetimeMs }),
      },
      ...(definition.name === 'Radial Burst' ||
      definition.name === 'Rotating Spiral'
        ? { onFire: () => this.playFireSpraySound() }
        : {}),
    });
  }

  override update(timeMs: number, deltaMs: number): void {
    this.background.tilePositionY -= 0.5;
    this.updateBackgroundTint();

    if (!this.player.active || this.player.isDead()) {
      this.laserGraphics.clear();
      return;
    }

    this.updateLaser(timeMs);

    this.player.update();

    this.player.playFire();
    this.playerWeapon.tryFire(timeMs, {
      origin: new Phaser.Math.Vector2(this.player.x, this.player.y),
      direction: new Phaser.Math.Vector2(0, -1),
      ownerId: this.player.getCombatId(),
      team: this.player.getTeam(),
    });
    this.playBowSound(timeMs);

    this.enemies.children.forEach((child) => {
      const enemy = child as Enemy;

      if (enemy.active) {
        enemy.update(timeMs, deltaMs);
      }

      return true;
    });
  }

  private playBowSound(timeMs: number): void {
    if (timeMs < this.nextBowSoundAtMs) {
      return;
    }

    this.sound.play('BowAttack', { volume: 0.28 });
    this.nextBowSoundAtMs = timeMs + BOW_SOUND_INTERVAL_MS;
  }

  private playFireSpraySound(): void {
    if (!this.fireSpraySound.isPlaying) {
      this.fireSpraySound.play();
    }
  }

  private startNightMusic(): void {
    if (this.nightMusicStarted) {
      return;
    }

    this.nightMusicStarted = true;
    this.forestDayMusic.stop();
    this.forestNightMusic.play();
  }

  protected override refreshLayout(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.physics.world.setBounds(0, 0, width, height);

    this.background.setSize(width, height);
    if (this.player?.active && this.player.body) {
      this.player.setCollideWorldBounds(true);
    }
  }

  private pauseGame(): void {
    this.scene.pause('Game');
    this.scene.launch('PauseMenu', { gameOver: false });
  }

  private handlePlayerDeath(): void {
    this.sound.play('PlayerDefeated', { volume: 0.5 });
    void this.submitScore(this.score);
    this.scene.pause('Game');
    this.scene.launch('PauseMenu', { gameOver: true, score: this.score });
  }

  private async submitScore(score: number): Promise<void> {
    if (!this.scoreRunId) {
      console.error('Score submission skipped: no authenticated run ID');
      return;
    }

    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score, runId: this.scoreRunId }),
      });

      if (!response.ok) {
        console.error(`Score submission failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Score submission failed:', error);
    }
  }

  private async startScoreRun(): Promise<void> {
    try {
      const response = await fetch('/api/score-runs', { method: 'POST' });

      if (!response.ok) {
        throw new Error(`Run request failed: ${response.status}`);
      }

      const data: StartRunResponse = await response.json();
      this.scoreRunId = data.runId;
    } catch (error) {
      console.error('Could not start authenticated score run:', error);
    }
  }

  private handleEnemyDeath(enemy: Enemy): void {
    this.sound.play('Explosion', { volume: 0.2 });
    playDeathBurst(this, enemy.x, enemy.y, {
      color: 0xffd66b,
      radius: 14,
      rays: 6,
      durationMs: 220,
    });
    this.standardEnemiesDefeated += 1;
    this.score += ENEMY_SCORE;
    this.events.emit(GameEvents.ScoreChanged, this.score);

    if (this.standardEnemiesDefeated % 8 === 0) {
      this.spawnOffensivePickup(enemy.x, enemy.y);
    } else if (Math.random() < 0.12) {
      this.spawnRandomPickup(enemy.x, enemy.y, false);
    }
  }

  private handleEliteDeath(enemy: Enemy): void {
    this.sound.play('Explosion', { volume: 0.32 });
    playDeathBurst(this, enemy.x, enemy.y, {
      color: 0xb980ff,
      radius: 22,
      rays: 8,
      durationMs: 300,
    });
    this.score += ELITE_SCORE;
    this.events.emit(GameEvents.ScoreChanged, this.score);

    if (
      this.player.getHealth() < this.player.getMaxHealth() &&
      Math.random() < 0.25
    ) {
      this.spawnPickup(enemy.x, enemy.y, PickupEffects.Health);
    } else if (Math.random() < 0.22) {
      this.spawnRandomPickup(enemy.x, enemy.y, false);
    }
  }

  private scheduleNextBoss(): void {
    if (!this.player.active || this.player.isDead()) {
      return;
    }

    this.time.delayedCall(BOSS_TRIGGER_MS, this.triggerBoss, undefined, this);
  }

  private triggerBoss(): void {
    if (this.bossActive || !this.player.active || this.player.isDead()) {
      return;
    }

    this.bossActive = true;
    this.enemySpawnTimer?.remove(false);
    this.enemySpawnTimer = null;

    if (this.bossesDefeated === 0) {
      this.startNightMusic();
    }

    const secretBossSelected =
      !this.secretBossEncountered &&
      (SECRET_BOSS_TEST_MODE ||
        this.bossesDefeated >= 2 ||
        (this.bossesDefeated === 1 &&
          Math.random() < SECRET_BOSS_FIRST_CHANCE));
    this.pendingBossDefinition = secretBossSelected
      ? SECRET_BOSS
      : this.bossesDefeated === 0
        ? HYDRA
        : this.chooseBossDefinition();
    this.secretBossEncountered ||= secretBossSelected;

    const warningWidth = Math.min(320, this.scale.width * 0.72);
    this.sound.play('FireSpray', { volume: 0.22, rate: 0.62 });
    const warningY = this.scale.height * 0.28;
    const warning = this.add
      .image(this.scale.width / 2, warningY, 'BossWarning')
      .setDisplaySize(warningWidth, warningWidth * (327 / 641))
      .setDepth(30)
      .setAlpha(0);
    const warningText = this.add
      .text(
        this.scale.width / 2,
        warningY + warning.displayHeight * 0.08,
        `BOSS APPROACHING\n${this.pendingBossDefinition.name.toUpperCase()}`,
        {
          fontFamily: 'Georgia, serif',
          fontSize: `${Math.max(14, Math.round(warningWidth * 0.055))}px`,
          fontStyle: 'bold',
          color: '#fff0ad',
          stroke: '#3b160c',
          strokeThickness: 4,
          align: 'center',
        }
      )
      .setOrigin(0.5)
      .setDepth(31)
      .setAlpha(0);

    this.tweens.add({
      targets: [warning, warningText],
      alpha: 1,
      duration: 180,
      yoyo: true,
      hold: 520,
      onComplete: () => {
        warning.destroy();
        warningText.destroy();
      },
    });
    this.time.delayedCall(900, this.spawnBoss, undefined, this);
  }

  private spawnBoss(): void {
    if (!this.player.active || this.player.isDead()) {
      return;
    }

    const weaponCount = this.bossesDefeated >= 2 ? 4 : 3;
    const bossDefinition = this.pendingBossDefinition ?? HYDRA;
    this.pendingBossDefinition = null;
    const isSecretBoss = bossDefinition.texture === SECRET_BOSS.texture;
    const bossPatterns = isSecretBoss
      ? [...ENEMY_PATTERNS]
      : this.bossesDefeated === 0
        ? bossDefinition.defaultPatternIndices
            .map((index) => ENEMY_PATTERNS[index])
            .filter((pattern) => pattern !== undefined)
        : this.getRandomPatterns(weaponCount);
    const bossDisplayHeight = bossDefinition.displayHeight;

    this.lastBossTexture = bossDefinition.texture;

    const boss = new Enemy(
      this,
      this.scale.width / 2,
      ENEMY_SPAWN_MARGIN + 36,
      bossDefinition.texture,
      {
        health: isSecretBoss
          ? 500
          : Math.min(240, 120 + this.bossesDefeated * 30),
        width: this.getDisplayWidth(bossDefinition, bossDisplayHeight),
        height: bossDisplayHeight,
        animation: bossDefinition.animation,
        target: this.player,
        movement: new EnterFromTopMovement(
          Math.min(150, this.scale.height * 0.2),
          70
        ),
        weapons: bossPatterns.map((definition, index) =>
          this.createEnemyWeapon(
            definition,
            definition.cooldownMs + (isSecretBoss ? 400 : 250),
            undefined,
            isSecretBoss ? index * 180 : 0
          )
        ),
      }
    );

    if (isSecretBoss) {
      let phaseBroken = false;
      boss.on(
        CombatEntityEvents.HealthChanged,
        (event: HealthChangedEvent) => {
          if (phaseBroken || event.health > SECRET_BOSS_PHASE_TWO_HEALTH) {
            return;
          }

          phaseBroken = true;
          boss.stun(SECRET_BOSS_PHASE_BREAK_MS);
          playDeathBurst(this, boss.x, boss.y, {
            color: 0xff334f,
            radius: 34,
            rays: 12,
            durationMs: 600,
          });
          this.cameras.main.flash(220, 255, 60, 75, false, undefined, 0.28);
          this.cameras.main.shake(320, 0.012);
          this.sound.play('Explosion', { volume: 0.58, rate: 0.72 });

          if (this.player.getHealth() < this.player.getMaxHealth()) {
            this.spawnPickup(boss.x, boss.y + 50, PickupEffects.Health);
          }
        }
      );
    }

    boss.once(
      CombatEntityEvents.Died,
      () => this.handleBossDeath(boss, isSecretBoss),
      this
    );
    this.enemies.add(boss);
  }

  private handleBossDeath(boss: Enemy, isSecretBoss: boolean): void {
    this.sound.play('Explosion', { volume: isSecretBoss ? 0.65 : 0.5 });
    if (isSecretBoss) {
      this.sound.play('PlayerDefeated', { volume: 0.55, rate: 1.08 });
    }
    playDeathBurst(this, boss.x, boss.y, {
      color: 0xffc24d,
      radius: 38,
      rays: 12,
      durationMs: 480,
    });
    this.bossActive = false;
    this.bossesDefeated += 1;
    this.cameras.main.shake(220, 0.008);
    this.score += isSecretBoss ? SECRET_BOSS_SCORE : BOSS_SCORE;
    this.events.emit(GameEvents.ScoreChanged, this.score);
    if (isSecretBoss) {
      this.rewardSecretBossVictory(boss.x, boss.y);
    } else {
      this.spawnPickup(boss.x, boss.y, PickupEffects.Health);
      this.spawnRandomPickup(boss.x + 30, boss.y, false);

      if (Math.random() < 0.35) {
        this.spawnPickup(boss.x - 30, boss.y, PickupEffects.Laser);
      }
    }

    this.scheduleNextEnemySpawn();
    this.scheduleNextBoss();
  }

  private rewardSecretBossVictory(x: number, y: number): void {
    this.player.heal(this.player.getMaxHealth());

    PICKUP_DEFINITIONS.forEach((definition, index) => {
      const column = index % 5;
      const row = Math.floor(index / 5);
      this.spawnPickup(
        x + (column - 2) * 42,
        y + row * 46,
        definition.effect,
        true
      );
    });
  }

  private chooseBossDefinition(): EnemyDefinition {
    const alternatives = ALL_ENEMIES.filter(
      (enemy) => enemy.texture !== this.lastBossTexture
    );
    const candidates =
      alternatives.length > 0 ? alternatives : [...ALL_ENEMIES];
    const selectedEnemy = Phaser.Utils.Array.GetRandom(candidates);

    this.lastBossTexture = selectedEnemy.texture;
    return selectedEnemy;
  }

  private spawnRandomPickup(
    x: number,
    y: number,
    includeHealth: boolean
  ): void {
    const candidates = PICKUP_DEFINITIONS.filter(
      (pickup) =>
        (includeHealth || pickup.effect !== PickupEffects.Health) &&
        this.canBenefitFromPickup(pickup.effect)
    );

    if (candidates.length === 0) {
      return;
    }

    const pickup = Phaser.Utils.Array.GetRandom(candidates);
    this.spawnPickup(x, y, pickup.effect);
  }

  private spawnPickup(
    x: number,
    y: number,
    effect: PickupEffect,
    allowsOvercap = false
  ): Pickup | null {
    const definition = PICKUP_DEFINITIONS.find(
      (pickup) => pickup.effect === effect
    );

    if (
      !definition ||
      (!allowsOvercap && !this.canBenefitFromPickup(effect))
    ) {
      return null;
    }

    const pickup = new Pickup(
      this,
      x,
      y,
      definition.texture,
      effect,
      allowsOvercap
    );
    this.pickups.add(pickup);
    return pickup;
  }

  private spawnOffensivePickup(x: number, y: number): void {
    const availableEffects = OFFENSIVE_PICKUP_EFFECTS.filter((effect) =>
      this.canBenefitFromPickup(effect)
    );

    if (availableEffects.length === 0) {
      return;
    }

    const effect = Phaser.Utils.Array.GetRandom(availableEffects);
    this.spawnPickup(x, y, effect);
  }

  private canBenefitFromPickup(effect: PickupEffect): boolean {
    switch (effect) {
      case PickupEffects.Health:
        return this.player.getHealth() < this.player.getMaxHealth();
      case PickupEffects.Damage:
        return this.playerDamage < MAX_PLAYER_DAMAGE;
      case PickupEffects.FireRate:
        return this.playerFireCooldownMs > MIN_PLAYER_FIRE_COOLDOWN_MS;
      case PickupEffects.Spread:
        return this.playerProjectileCount < MAX_PLAYER_PROJECTILE_COUNT;
      case PickupEffects.ProjectileSpeed:
        return this.playerProjectileSpeed < MAX_PLAYER_PROJECTILE_SPEED;
      case PickupEffects.DashCooldown:
        return this.player.canReduceDashCooldown();
      case PickupEffects.DashDuration:
        return this.player.canExtendDash();
      case PickupEffects.Shield:
      case PickupEffects.ScreenClear:
      case PickupEffects.Laser:
        return true;
    }
  }

  private handlePickupOverlap: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback =
    (object1, object2): void => {
      const pickup =
        object1 instanceof Pickup
          ? object1
          : object2 instanceof Pickup
            ? object2
            : null;

      if (!pickup || !pickup.active) {
        return;
      }

      playPickupSparkle(this, pickup.x, pickup.y);
      if (pickup.effect === PickupEffects.Shield) {
        this.sound.play('ItemPickup', { volume: 0.5, rate: 1.35 });
      } else if (pickup.effect === PickupEffects.ScreenClear) {
        this.sound.play('FireSpray', { volume: 0.35, rate: 0.7 });
      } else {
        this.sound.play('ItemPickup', { volume: 0.45 });
      }
      this.applyPickupEffect(pickup.effect, pickup.allowsOvercap);
      pickup.destroy();
    };

  private applyPickupEffect(
    effect: PickupEffect,
    allowsOvercap = false
  ): void {
    if (allowsOvercap) {
      this.applyOvercapPickupEffect(effect);
      return;
    }

    switch (effect) {
      case PickupEffects.Health:
        this.player.heal(1);
        break;
      case PickupEffects.Damage:
        this.playerDamage = Math.min(
          MAX_PLAYER_DAMAGE,
          this.playerDamage + 1
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.FireRate:
        this.playerFireCooldownMs = Math.max(
          MIN_PLAYER_FIRE_COOLDOWN_MS,
          this.playerFireCooldownMs - 15
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.Spread:
        this.playerProjectileCount = Math.min(
          MAX_PLAYER_PROJECTILE_COUNT,
          this.playerProjectileCount + 1
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.ProjectileSpeed:
        this.playerProjectileSpeed = Math.min(
          MAX_PLAYER_PROJECTILE_SPEED,
          this.playerProjectileSpeed + 60
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.DashCooldown:
        this.player.reduceDashCooldown(100);
        break;
      case PickupEffects.DashDuration:
        this.player.extendDash(20);
        break;
      case PickupEffects.Shield:
        this.player.grantShield(3000);
        break;
      case PickupEffects.ScreenClear:
        this.playScreenClearEffect();
        this.clearEnemyProjectiles();
        break;
      case PickupEffects.Laser:
        this.sound.play('LaserSound', { volume: 0.4 });
        this.laserActiveUntilMs = this.time.now + LASER_DURATION_MS;
        this.nextLaserDamageAtMs = 0;
        break;
    }
  }

  private applyOvercapPickupEffect(effect: PickupEffect): void {
    switch (effect) {
      case PickupEffects.Health:
        if (this.player.getMaxHealth() <= Units.PlayerMaxHealth) {
          this.player.increaseMaxHealth(1, true);
        } else {
          this.player.heal(this.player.getMaxHealth());
        }
        break;
      case PickupEffects.Damage:
        this.playerDamage = Math.max(this.playerDamage, MAX_PLAYER_DAMAGE + 1);
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.FireRate:
        this.playerFireCooldownMs = Math.min(
          this.playerFireCooldownMs,
          MIN_PLAYER_FIRE_COOLDOWN_MS - 15
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.Spread:
        this.playerProjectileCount = Math.max(
          this.playerProjectileCount,
          MAX_PLAYER_PROJECTILE_COUNT + 1
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.ProjectileSpeed:
        this.playerProjectileSpeed = Math.max(
          this.playerProjectileSpeed,
          MAX_PLAYER_PROJECTILE_SPEED + 60
        );
        this.rebuildPlayerWeapon();
        break;
      case PickupEffects.DashCooldown:
      case PickupEffects.DashDuration:
        this.player.grantOvercapDashUpgrades();
        break;
      case PickupEffects.Shield:
        this.player.grantShield(5000);
        break;
      case PickupEffects.ScreenClear:
        this.playScreenClearEffect();
        this.clearEnemyProjectiles();
        break;
      case PickupEffects.Laser:
        this.sound.play('LaserSound', { volume: 0.5 });
        this.laserActiveUntilMs = this.time.now + LASER_DURATION_MS * 2;
        this.nextLaserDamageAtMs = 0;
        break;
    }
  }

  private clearEnemyProjectiles(): void {
    for (const child of this.enemyProjectilePool.getGroup().getChildren()) {
      if (child instanceof Projectile && child.active) {
        child.release();
      }
    }
  }

  private playScreenClearEffect(): void {
    const shockwave = this.add
      .circle(this.player.x, this.player.y, 36, 0x7df9ff, 0.12)
      .setStrokeStyle(6, 0xffffff, 0.95)
      .setDepth(8)
      .setScale(0.2);
    const targetScale =
      Math.hypot(this.scale.width, this.scale.height) / shockwave.radius;

    this.tweens.add({
      targets: shockwave,
      scale: targetScale,
      alpha: 0,
      duration: 450,
      ease: 'Cubic.Out',
      onComplete: () => shockwave.destroy(),
    });
    this.cameras.main.flash(100, 125, 249, 255, false, undefined, 0.12);
  }

  private updateLaser(timeMs: number): void {
    this.laserGraphics.clear();

    if (timeMs >= this.laserActiveUntilMs) {
      return;
    }

    const laserStartY = this.player.y - this.player.displayHeight / 2;
    this.laserGraphics.lineStyle(24, 0x7df9ff, 0.18);
    this.laserGraphics.lineBetween(
      this.player.x,
      laserStartY,
      this.player.x,
      0
    );
    this.laserGraphics.lineStyle(LASER_WIDTH, 0xffffff, 0.85);
    this.laserGraphics.lineBetween(
      this.player.x,
      laserStartY,
      this.player.x,
      0
    );

    if (timeMs < this.nextLaserDamageAtMs) {
      return;
    }

    this.nextLaserDamageAtMs = timeMs + LASER_DAMAGE_INTERVAL_MS;

    for (const child of this.enemies.getChildren()) {
      if (
        child instanceof Enemy &&
        child.active &&
        child.y < this.player.y &&
        Math.abs(child.x - this.player.x) <=
          LASER_WIDTH / 2 + child.displayWidth / 2
      ) {
        child.takeDamage({
          damage: LASER_DAMAGE,
          ownerId: this.player.getCombatId(),
          team: CombatTeam.Player,
          canDamageOwner: false,
        });
      }
    }
  }

  private getRandomPatterns(count: number): EnemyPatternDefinition[] {
    const patternCandidates = [...ENEMY_PATTERNS];
    Phaser.Utils.Array.Shuffle(patternCandidates);
    return patternCandidates.slice(0, count);
  }
}
