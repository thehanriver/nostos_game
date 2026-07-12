import Phaser from 'phaser';
import { ResponsiveScene } from './ResponsiveScene';

export class MainMenu extends ResponsiveScene {
  // background: GameObjects.Image | null = null;
  // logo: GameObjects.Image | null = null;
  // title: GameObjects.Text | null = null;
  private bg!: Phaser.GameObjects.Image;
  private mainMenuText!: Phaser.GameObjects.Text;
  private startButton!: Phaser.GameObjects.Image;
  // private startButton!: {
  //   bg: Phaser.GameObjects.Rectangle;
  //   text: Phaser.GameObjects.Text;
  // };

  constructor() {
    super('MainMenu');
  }

  preload() {
    this.load.image('MainBg', 'MainBg.png');
    this.load.image('StartButton', 'assets/StartBtn.png');
  }

  create(): void {
    const { width, height } = this.scale;
    this.bg = this.add
      .image(width / 2, height / 2, 'MainBg')
      .setOrigin(0.5, 0.5);

    this.startButton = this.add
      .image(width / 2, height * 0.75, 'StartButton')
      .setInteractive({ useHandCursor: true })
      .setScale(0.33);

    this.mainMenuText = this.add
      .text(width / 2, height / 2, 'Main Menu', {
        fontSize: '48px',
        fontFamily: 'monospace',
        color: '#ffffff',
        letterSpacing: 2,
        align: 'center',
      })
      .setOrigin(0.5);

    this.initStartButton();
    this.startResponsiveLayout();
  }

  // /**
  //  * Positions and (lightly) scales all UI elements based on the current game size.
  //  * Call this from create() and from any resize events.
  //  */
  protected override refreshLayout(): void {
    const { width, height } = this.scale;

    // Resize camera to new viewport to prevent black bars
    this.cameras.resize(width, height);

    this.bg.setPosition(width / 2, height / 2);

    this.mainMenuText.setPosition(width / 2, height / 2);

    this.startButton.setPosition(width / 2, height * 0.75);
    // this.startButton.text.setPosition(width / 2, height * 0.65);
  }

  private initStartButton(): void {
    this.startButton.on('pointerover', () =>
      this.startButton.setTint(0x8d8e8f)
    );
    this.startButton.on('pointerout', () => this.startButton.clearTint());
    this.startButton.on('pointerdown', () => {
      this.startButton.setTint(0x8d8e8f);
      this.scene.stop('PauseMenu');
      this.scene.stop('UIOverlay');
      this.scene.stop('Game');
      this.scene.start('Game');
    });
  }
}
