import * as Phaser from 'phaser';
import { Scene } from 'phaser';
import { PauseButton } from '../utils/Button';

const PADDING = 10;
const LIFE_GAP = 6;
const LIFE_SIZE = 16;

export class UIOverlay extends Scene {
  private scoreText: Phaser.GameObjects.Text | null = null;
  private healthIcons: Phaser.GameObjects.Rectangle[] = [];
  private pauseButton: PauseButton | null = null;

  constructor() {
    super('UIOverlay');
  }

  create(): void {
    this.healthIcons = [];

    this.pauseButton = new PauseButton(this);

    this.scoreText = this.add
      .text(this.scale.width / 2, PADDING, '0', {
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
      this.healthIcons.push(lifeTemp);
    }

    this.refreshLayout();

    this.scale.on('resize', this.refreshLayout, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.refreshLayout, this);
    });
  }

  private refreshLayout(): void {
    const width = this.scale.width;

    this.scoreText?.setPosition(width / 2, PADDING);
    this.pauseButton?.setPosition(width - 10 - 24, PADDING + 24);
    this.healthIcons?.forEach((life, index) => {
      const lifeX = PADDING + index * (LIFE_SIZE + LIFE_GAP) + LIFE_SIZE / 2;
      life.setPosition(lifeX, PADDING + LIFE_SIZE / 2);
    });
  }
}
