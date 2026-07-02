import { Scene } from 'phaser';
import { makeButton } from '../utils/Button';

interface PauseData {
  gameOver?: boolean;
}

export class PauseMenu extends Scene {
  private transparentOverlay: Phaser.GameObjects.Rectangle | null = null;
  private pauseText: Phaser.GameObjects.Text | null = null;
  private scoreText: Phaser.GameObjects.Text | null = null;
  private resumeButton: {
    bg: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
  } | null = null;
  private exitButton: {
    bg: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
  } | null = null;
  private restartButton: {
    bg: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
  } | null = null;

  constructor() {
    super('PauseMenu');
  }

  create(data: PauseData) {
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
          this.scene.stop('Game');
          this.scene.stop('UIOverlay');
          this.scene.start('MainMenu');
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
          this.scene.stop();
          this.scene.resume('Game');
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
          this.scene.stop('Game');
          this.scene.stop('UIOverlay');
          this.scene.start('MainMenu');
        },
      });
    }

    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.stop();
      this.scene.resume('Game');
    });

    this.refreshLayout();
    // // Re-calculate positions whenever the game canvas is resized (e.g. orientation change).
    this.scale.on('resize', () => this.refreshLayout());
    this.events.on('shutdown', () => {
      this.scale.off('resize');
    });
  }

  private refreshLayout(): void {
    const { width, height } = this.scale;

    // Resize camera to new viewport to prevent black bars
    this.cameras.resize(width, height);
    this.transparentOverlay?.setPosition(width / 2, height / 2);
    this.transparentOverlay?.setSize(width, height);
    this.pauseText?.setPosition(width / 2, height * 0.3);
    this.resumeButton?.bg.setPosition(width / 2, height * 0.5);
    this.resumeButton?.text.setPosition(width / 2, height * 0.5);
    this.exitButton?.bg.setPosition(width / 2, height * 0.6);
    this.exitButton?.text.setPosition(width / 2, height * 0.6);
    this.restartButton?.bg.setPosition(width / 2, height * 0.5);
    this.restartButton?.text.setPosition(width / 2, height * 0.5);
    this.scoreText?.setPosition(width / 2, height * 0.4);
  }
}
