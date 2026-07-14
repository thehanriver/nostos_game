import * as Phaser from 'phaser';
import { Scene } from 'phaser';
import { PauseButton } from '../utils/Button';
import { Player } from '../entities/Player';
import {
  CombatEntityEvents,
  HealthChangedEvent,
} from '../entities/CombatEntity';

const PADDING = 10;
const LIFE_GAP = 6;
const LIFE_SIZE = 32;

interface UIOverlayData {
  player: Player;
}

export class UIOverlay extends Scene {
  private scoreText: Phaser.GameObjects.Text | null = null;
  private healthIcons: Phaser.GameObjects.Image[] = [];
  private pauseButton: PauseButton | null = null;

  private player: Player | null = null;

  constructor() {
    super('UIOverlay');
  }

  preload(): void {
    this.load.image('Heart', 'assets/Heart.png');
  }

  create(data: UIOverlayData): void {
    this.player = data.player;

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

    this.createHealthIcons(this.player.getMaxHealth());
    this.updateHealthIcons(this.player.getHealth());

    this.player.on(
      CombatEntityEvents.HealthChanged,
      this.handleHealthChanged,
      this
    );

    this.refreshLayout();

    this.scale.on('resize', this.refreshLayout, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.refreshLayout, this);

      this.player?.off(
        CombatEntityEvents.HealthChanged,
        this.handleHealthChanged,
        this
      );

      this.player = null;
    });
  }

  private createHealthIcons(maxHealth: number): void {
    for (const icon of this.healthIcons) {
      icon.destroy();
    }

    this.healthIcons = [];

    for (let i = 0; i < maxHealth; i++) {
      const icon = this.add.image(0, PADDING + LIFE_SIZE / 2, 'Heart');
      icon.setDisplaySize(LIFE_SIZE, LIFE_SIZE);
      this.healthIcons.push(icon);
    }
  }

  private handleHealthChanged(event: HealthChangedEvent): void {
    this.updateHealthIcons(event.health);
  }

  private updateHealthIcons(health: number): void {
    this.healthIcons.forEach((icon, index) => {
      icon.setVisible(index < health);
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
