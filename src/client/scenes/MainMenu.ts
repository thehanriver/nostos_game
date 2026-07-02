import Phaser from 'phaser';
import { makeButton } from '../utils/Button';

export class MainMenu extends Phaser.Scene {
  // background: GameObjects.Image | null = null;
  // logo: GameObjects.Image | null = null;
  // title: GameObjects.Text | null = null;
  private tempBg: Phaser.GameObjects.Rectangle | null = null;
  private mainMenuText: Phaser.GameObjects.Text | null = null;
  private startButton: {
    bg: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
  } | null = null;

  constructor() {
    super('MainMenu');
  }

  create() {
    const { width, height } = this.scale;

    this.tempBg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x000000
    );

    this.mainMenuText = this.add
      .text(width / 2, height / 2, 'Main Menu', {
        fontSize: '48px',
        fontFamily: 'monospace',
        color: '#ffffff',
        letterSpacing: 2,
        align: 'center',
      })
      .setOrigin(0.5);

    this.startButton = makeButton({
      scene: this,
      x: width / 2,
      y: height * 0.65,
      label: 'Start Game',
      bgColor: 0x00ff00,
      textColor: 0x000000,
      callback: () => {
        this.scene.start('Game');
      },
    });

    this.refreshLayout();
    // // Re-calculate positions whenever the game canvas is resized (e.g. orientation change).
    this.scale.on('resize', () => this.refreshLayout());
    this.events.on('shutdown', () => {
      this.scale.off('resize');
    });
  }

  // /**
  //  * Positions and (lightly) scales all UI elements based on the current game size.
  //  * Call this from create() and from any resize events.
  //  */
  private refreshLayout(): void {
    const { width, height } = this.scale;

    // Resize camera to new viewport to prevent black bars
    this.cameras.resize(width, height);

    this.tempBg?.setPosition(width / 2, height / 2);
    this.tempBg?.setSize(width, height);
    this.mainMenuText?.setPosition(width / 2, height / 2);
    this.startButton?.bg.setPosition(width / 2, height * 0.65);
    this.startButton?.text.setPosition(width / 2, height * 0.65);
  }
}
