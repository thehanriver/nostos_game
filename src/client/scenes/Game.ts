import { Scene } from 'phaser';
import { Player } from '../entities/Player';
export class Game extends Scene {
  background: Phaser.GameObjects.Image;
  private player!: Player;

  constructor() {
    super('Game');
  }

  create() {
    // Optional: semi-transparent background image if one has been loaded elsewhere
    this.background = this.add.image(512, 384, 'background').setAlpha(0.25);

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
  }

  override update() {
    this.player.update();
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    const width = gameSize.width;
    const height = gameSize.height;

    this.cameras.resize(width, height);
    this.physics.world.setBounds(0, 0, width, height);

    this.player.setCollideWorldBounds(true);
    this.background.setPosition(width / 2, height / 2);
    this.background.setSize(width, height);
  }
}
