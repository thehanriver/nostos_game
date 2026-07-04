import { Scene } from 'phaser';
import { PauseButton } from '../utils/Button';

const PADDING = 10;
const LIFE_GAP = 6;
const LIFE_SIZE = 16;

export class UIOverlay extends Scene {
  private scoreText: Phaser.GameObjects.Text | null = null;
  private healthTemp: Phaser.GameObjects.Rectangle[] = [];
  private pauseButton: PauseButton | null = null;

  constructor() {
    super('UIOverlay');
  }

  create() {
    const { width } = this.scale;

    this.healthTemp.forEach((life) => life.destroy());
    this.healthTemp = [];
    this.scoreText?.destroy();
    this.pauseButton?.destroy();

    this.pauseButton = new PauseButton(this);

    this.scoreText = this.add
      .text(width / 2, PADDING, '0', {
        fontSize: '16px',
        fontFamily: 'monospace',
        color: '#ffffff',
        align: 'center',
        letterSpacing: 3,
      })
      .setOrigin(0.5, 0);

    for (let i = 0; i < 3; i++) {
      const lifeX = PADDING + i * (LIFE_SIZE + LIFE_GAP) + LIFE_SIZE / 2;
      const lifeTemp = this.add.rectangle(
        lifeX,
        PADDING + LIFE_SIZE / 2,
        LIFE_SIZE,
        LIFE_SIZE,
        0xff0000
      );
      this.healthTemp.push(lifeTemp);
    }

    // Game logic for updating score and health. Game scene should emit events and UI overlay will listen to them.
    // need to add logic for health pickups, how to calculate score, and game over conditions
    //

    // const game = this.scene.get('Game');
    // game.events.on('score-updated', (score: number) => {
    //   this.scoreText?.setText(score.toString());
    // });
    // game.events.on('health-updated', (health: number) => {
    //   this.healthTemp.forEach((life, index) => {
    //     life.setAlpha(index < health ? 1 : 0.15);
    //   });
    // });
    this.refreshLayout();

    this.events.on('shutdown', () => {
      this.scale.off('resize');
    });
  }

  override update() {
    this.refreshLayout();
  }

  private refreshLayout() {
    const { width } = this.scale;

    this.scoreText?.setPosition(width / 2, PADDING);
    this.pauseButton?.setPosition(width - 10 - 24, PADDING + 24);
    this.healthTemp?.forEach((life, index) => {
      const lifeX = PADDING + index * (LIFE_SIZE + LIFE_GAP) + LIFE_SIZE / 2;
      life.setPosition(lifeX, PADDING + LIFE_SIZE / 2);
    });
  }
}
