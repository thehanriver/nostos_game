import * as Phaser from 'phaser';
import { Button, makeButton } from '../utils/Button';
import { ResponsiveScene } from './ResponsiveScene';

interface PauseData {
  gameOver?: boolean;
}

export class PauseMenu extends ResponsiveScene {
  private transparentOverlay!: Phaser.GameObjects.Rectangle;
  private pauseText!: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text | null = null;

  private resumeButton: Button | null = null;
  private exitButton: Button | null = null;
  private restartButton: Button | null = null;

  constructor() {
    super('PauseMenu');
  }

  create(data: PauseData): void {
    const { width, height } = this.scale;
    const isGameOver = data.gameOver ?? false;

    this.transparentOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.5)
      .setDepth(0);

    this.pauseText = this.add
      .text(width / 2, height * 0.3, isGameOver ? 'Game Over' : 'Paused', {
        fontSize: '48px',
        fontFamily: 'monospace',
        color: '#ffffff',
        letterSpacing: 2,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(1);

    if (isGameOver) {
      this.scoreText = this.add
        .text(width / 2, height * 0.4, 'SCORE PLACEHOLDER', {
          fontSize: '36px',
          fontFamily: 'monospace',
          color: '#ffffff',
          letterSpacing: 2,
          align: 'center',
        })
        .setOrigin(0.5);

      this.restartButton = makeButton({
        scene: this,
        x: width / 2,
        y: height * 0.5,
        label: 'Restart',
        bgColor: 0x00ff00,
        textColor: 0x000000,
        callback: () => {
          this.exitToMainMenu();
        },
      });
    } else {
      this.resumeButton = makeButton({
        scene: this,
        x: width / 2,
        y: height * 0.5,
        label: 'Resume',
        bgColor: 0x00ff00,
        textColor: 0x000000,
        callback: () => {
          this.resumeGame();
        },
      });

      this.exitButton = makeButton({
        scene: this,
        x: width / 2,
        y: height * 0.6,
        label: 'Exit',
        bgColor: 0xff0000,
        textColor: 0xffffff,
        callback: () => {
          this.exitToMainMenu();
        },
      });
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

    this.pauseText.setPosition(width / 2, height * 0.3);
    this.scoreText?.setPosition(width / 2, height * 0.4);

    this.resumeButton?.bg.setPosition(width / 2, height * 0.5);
    this.resumeButton?.text.setPosition(width / 2, height * 0.5);

    this.exitButton?.bg.setPosition(width / 2, height * 0.6);
    this.exitButton?.text.setPosition(width / 2, height * 0.6);

    this.restartButton?.bg.setPosition(width / 2, height * 0.5);
    this.restartButton?.text.setPosition(width / 2, height * 0.5);
  }

  private handleEsc = (): void => {
    this.resumeGame();
  };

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
}
