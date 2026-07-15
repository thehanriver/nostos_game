import * as Phaser from 'phaser';
import { ResponsiveScene } from './ResponsiveScene';
import { formatScore, SCORE_TEXT_STYLE } from '../utils/ScoreText';

type PauseData = {
  gameOver?: boolean;
  score?: number;
};

const BUTTON_CENTER_Y_RATIO = 0.55;
const BUTTON_GAP = 80;
const PAUSED_STATUS_Y_RATIO = 0.2;
const GAME_OVER_STATUS_Y_RATIO = 0.25;
const GAME_OVER_SCORE_Y_RATIO = 0.42;
const GAME_OVER_BUTTON_CENTER_Y_RATIO = 0.65;

export class PauseMenu extends ResponsiveScene {
  private isGameOver = false;
  private transparentOverlay!: Phaser.GameObjects.Rectangle;
  private scoreText!: Phaser.GameObjects.Text;
  private status!: Phaser.GameObjects.Image;

  private resumeButton!: Phaser.GameObjects.Image;
  private exitButton!: Phaser.GameObjects.Image;
  private restartButton!: Phaser.GameObjects.Image;

  constructor() {
    super('PauseMenu');
  }

  preload() {
    this.load.image('GameOver', 'assets/GameOver.png');
    this.load.image('Paused', 'assets/Paused.png');
    this.load.image('Resume', 'assets/Resume.png');
    this.load.image('Exit', 'assets/Exit.png');
    this.load.image('Restart', 'assets/Restart.png');
  }
  create(data: PauseData): void {
    const { width, height } = this.scale;
    this.isGameOver = data.gameOver ?? false;

    this.transparentOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.5)
      .setDepth(0);

    if (this.isGameOver) {
      this.status = this.add
        .image(width / 2, height * GAME_OVER_STATUS_Y_RATIO, 'GameOver')
        .setScale(0.5);

      this.scoreText = this.add
        .text(
          width / 2,
          height * GAME_OVER_SCORE_Y_RATIO,
          formatScore(data.score ?? 0),
          SCORE_TEXT_STYLE
        )
        .setOrigin(0.5);

      this.restartButton = this.add
        .image(
          width / 2,
          height * GAME_OVER_BUTTON_CENTER_Y_RATIO - BUTTON_GAP / 2,
          'Restart'
        )
        .setScale(0.4);
      this.configureButton(this.restartButton, () => this.restartGame());

      this.exitButton = this.add
        .image(
          width / 2,
          height * GAME_OVER_BUTTON_CENTER_Y_RATIO + BUTTON_GAP / 2,
          'Exit'
        )
        .setScale(0.33);
      this.configureButton(this.exitButton, () => this.exitToMainMenu());
    } else {
      const buttonCenterY = height * BUTTON_CENTER_Y_RATIO;

      this.status = this.add
        .image(width / 2, height * PAUSED_STATUS_Y_RATIO, 'Paused')
        .setScale(0.5);

      this.resumeButton = this.add
        .image(width / 2, buttonCenterY - BUTTON_GAP / 2, 'Resume')
        .setScale(0.33);
      this.configureButton(this.resumeButton, () => this.resumeGame());

      this.exitButton = this.add
        .image(width / 2, buttonCenterY + BUTTON_GAP / 2, 'Exit')
        .setScale(0.33);
      this.configureButton(this.exitButton, () => this.exitToMainMenu());
    }

    this.bindKeyDown('keydown-ESC', this.handleEsc, this);
    this.startResponsiveLayout();
  }

  protected override refreshLayout(): void {
    const { width, height } = this.scale;

    // Resize camera to new viewport to prevent black bars
    this.cameras.resize(width, height);

    this.transparentOverlay.setPosition(width / 2, height / 2);
    this.transparentOverlay.setSize(width, height);

    this.status?.setPosition(
      width / 2,
      height *
        (this.isGameOver ? GAME_OVER_STATUS_Y_RATIO : PAUSED_STATUS_Y_RATIO)
    );
    this.scoreText?.setPosition(width / 2, height * GAME_OVER_SCORE_Y_RATIO);

    const buttonCenterY =
      height *
      (this.isGameOver
        ? GAME_OVER_BUTTON_CENTER_Y_RATIO
        : BUTTON_CENTER_Y_RATIO);

    this.resumeButton?.setPosition(width / 2, buttonCenterY - BUTTON_GAP / 2);
    this.exitButton?.setPosition(width / 2, buttonCenterY + BUTTON_GAP / 2);
    this.restartButton?.setPosition(width / 2, buttonCenterY - BUTTON_GAP / 2);
  }

  private handleEsc = (): void => {
    if (!this.isGameOver) {
      this.resumeGame();
    }
  };

  private configureButton(
    button: Phaser.GameObjects.Image,
    onClick: () => void
  ): void {
    button.setInteractive({ useHandCursor: true });
    button.on('pointerover', () => button.setTint(0x8d8e8f));
    button.on('pointerout', () => button.clearTint());
    button.on('pointerdown', onClick);
  }

  private resumeGame(): void {
    this.scene.stop('PauseMenu');
    this.scene.resume('Game');
  }

  private exitToMainMenu(): void {
    this.scene.stop('UIOverlay');
    this.scene.stop('Game');
    this.scene.start('MainMenu');
    this.scene.stop('PauseMenu');
  }

  private restartGame(): void {
    this.scene.stop('UIOverlay');
    this.scene.stop('Game');
    this.scene.start('Game');
  }
}
