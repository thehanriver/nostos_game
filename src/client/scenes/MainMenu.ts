import Phaser from 'phaser';
import { ResponsiveScene } from './ResponsiveScene';

export class MainMenu extends ResponsiveScene {
  private bg!: Phaser.GameObjects.Image;
  private mainMenuTitle!: Phaser.GameObjects.Image;
  private startButton!: Phaser.GameObjects.Image;

  constructor() {
    super('MainMenu');
  }

  preload() {
    this.load.image('MainBg', 'MainBg.png');
    this.load.image('StartButton', 'assets/StartBtn.png');
    this.load.image('Title', 'assets/Title.png');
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

    this.mainMenuTitle = this.add
      .image(width / 2, height * 0.3, 'Title')
      .setOrigin(0.5)
      .setScale(0.6);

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

    this.mainMenuTitle.setPosition(width / 2, height * 0.3);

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
