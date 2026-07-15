import * as Phaser from 'phaser';
import { Scene } from 'phaser';
import { PauseButton } from '../utils/Button';
import { Player } from '../entities/Player';
import {
  CombatEntityEvents,
  HealthChangedEvent,
} from '../entities/CombatEntity';
import { GameEvents } from '../events/GameEvents';
import { formatScore, SCORE_TEXT_STYLE } from '../utils/ScoreText';

const PADDING = 10;
const LIFE_GAP = 6;
const LIFE_SIZE = 32;
const NARROW_LAYOUT_WIDTH = 520;
const SCORE_ROW_GAP = 8;
let hasShownControls = false;

type UIOverlayData = {
  player: Player;
  scoreEvents: Phaser.Events.EventEmitter;
  initialScore: number;
};

export class UIOverlay extends Scene {
  private scoreText: Phaser.GameObjects.Text | null = null;
  private healthIcons: Phaser.GameObjects.Image[] = [];
  private pauseButton: PauseButton | null = null;
  private dashButton: Phaser.GameObjects.Image | null = null;
  private controlsPanel: Phaser.GameObjects.Rectangle | null = null;
  private controlsText: Phaser.GameObjects.Text | null = null;

  private player: Player | null = null;
  private scoreEvents: Phaser.Events.EventEmitter | null = null;

  constructor() {
    super('UIOverlay');
  }

  preload(): void {
    this.load.image('Heart', 'assets/Heart.png');
    this.load.image('PauseButton', 'assets/PauseButton.png');
    this.load.image('DashButton', 'assets/DashButton.png');
  }

  create(data: UIOverlayData): void {
    this.player = data.player;
    this.scoreEvents = data.scoreEvents;

    this.healthIcons = [];

    this.pauseButton = new PauseButton(this);

    if (this.sys.game.device.input.touch) {
      this.dashButton = this.add
        .image(0, 0, 'DashButton')
        .setDisplaySize(72, 72)
        .setInteractive({ useHandCursor: true });
      this.dashButton.on('pointerdown', () => this.player?.requestDash());
    }

    this.scoreText = this.add
      .text(
        this.scale.width / 2,
        PADDING,
        formatScore(data.initialScore),
        SCORE_TEXT_STYLE
      )
      .setOrigin(0.5, 0);

    if (!hasShownControls) {
      this.createControlsHint();
    }

    this.createHealthIcons(this.player.getMaxHealth());
    this.updateHealthIcons(this.player.getHealth());

    this.player.on(
      CombatEntityEvents.HealthChanged,
      this.handleHealthChanged,
      this
    );
    this.scoreEvents.on(GameEvents.ScoreChanged, this.handleScoreChanged, this);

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

      this.scoreEvents?.off(
        GameEvents.ScoreChanged,
        this.handleScoreChanged,
        this
      );
      this.scoreEvents = null;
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
    if (this.healthIcons.length !== event.maxHealth) {
      this.createHealthIcons(event.maxHealth);
    }
    this.updateHealthIcons(event.health);
  }

  private updateHealthIcons(health: number): void {
    this.healthIcons.forEach((icon, index) => {
      icon.setVisible(index < health);
    });
  }

  private handleScoreChanged(score: number): void {
    this.scoreText?.setText(formatScore(score));
  }

  private refreshLayout(): void {
    const width = this.scale.width;
    const isNarrow = width < NARROW_LAYOUT_WIDTH;
    const scoreY = isNarrow ? PADDING + LIFE_SIZE + SCORE_ROW_GAP : PADDING;

    this.scoreText?.setPosition(width / 2, scoreY);
    this.pauseButton?.setPosition(width - 10 - 24, PADDING + 24);
    this.dashButton?.setPosition(width - 54, this.scale.height - 54);

    const controlsWidth = Math.min(width - 32, 480);
    const controlsY = this.scale.height * 0.72;
    this.controlsPanel?.setPosition(width / 2, controlsY);
    this.controlsPanel?.setSize(controlsWidth, 74);
    this.controlsText?.setPosition(width / 2, controlsY);
    this.controlsText?.setWordWrapWidth(controlsWidth - 24);

    this.healthIcons?.forEach((life, index) => {
      const lifeX = PADDING + index * (LIFE_SIZE + LIFE_GAP) + LIFE_SIZE / 2;
      life.setPosition(lifeX, PADDING + LIFE_SIZE / 2);
    });
  }

  private createControlsHint(): void {
    const isTouch = this.sys.game.device.input.touch;
    const message = isTouch
      ? 'DRAG TO MOVE  •  TAP DASH  •  AUTO-FIRE'
      : 'WASD / ARROWS TO MOVE  •  SPACE TO DASH  •  AUTO-FIRE';

    this.controlsPanel = this.add
      .rectangle(0, 0, 100, 74, 0x090d1f, 0.82)
      .setStrokeStyle(2, 0xd4af37, 0.9)
      .setDepth(20);
    this.controlsText = this.add
      .text(0, 0, message, {
        fontFamily: 'monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f4cf63',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(21);

    this.time.delayedCall(5000, this.dismissControls, undefined, this);
  }

  private dismissControls(): void {
    if (!this.controlsPanel && !this.controlsText) {
      return;
    }

    hasShownControls = true;
    this.controlsPanel?.destroy();
    this.controlsText?.destroy();
    this.controlsPanel = null;
    this.controlsText = null;
  }
}
