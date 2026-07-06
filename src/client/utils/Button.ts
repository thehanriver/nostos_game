import * as Phaser from 'phaser';

export interface ButtonConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  label: string;
  bgColor: number;
  textColor: number;
  width?: number;
  height?: number;
  fontSize?: string;
  depth?: number;
  callback: () => void;
}

export interface Button {
  bg: Phaser.GameObjects.Rectangle;
  text: Phaser.GameObjects.Text;
  setPosition: (x: number, y: number) => void;
}

export function makeButton(config: ButtonConfig): Button {
  const {
    scene,
    x,
    y,
    label,
    bgColor,
    textColor,
    width = 160,
    height = 48,
    fontSize = '18px',
    callback,
  } = config;

  const bg = scene.add
    .rectangle(x, y, width, height, bgColor)
    .setInteractive({ useHandCursor: true });
  const text = scene.add
    .text(x, y, label, {
      fontSize,
      fontFamily: 'monospace',
      color: '#' + textColor.toString(16).padStart(6, '0'),
      align: 'center',
      letterSpacing: 4,
    })
    .setOrigin(0.5);

  bg.on('pointerover', () => bg.setAlpha(0.8));
  bg.on('pointerout', () => bg.setAlpha(1));
  bg.on('pointerdown', callback);

  bg.setDepth(config.depth ?? 0);
  text.setDepth(config.depth ?? 1);
  return {
    bg,
    text,
    setPosition: (newX: number, newY: number) => {
      bg.setPosition(newX, newY);
      text.setPosition(newX, newY);
    },
  };
}

export class PauseButton {
  private bg: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private hitArea: Phaser.GameObjects.Rectangle;

  private readonly W: 24;
  private readonly H: 24;

  constructor(scene: Phaser.Scene) {
    this.bg = scene.add.graphics();

    this.text = scene.add
      .text(0, 0, '⏸', {
        fontSize: '20px',
        fontFamily: 'monospace',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.hitArea = scene.add
      .rectangle(0, 0, this.W, this.H)
      .setAlpha(0.0001)
      .setInteractive({ useHandCursor: true });
    this.hitArea.on('pointerover', () => this.bg.setAlpha(0.9));
    this.hitArea.on('pointerout', () => this.bg.setAlpha(0.5));
    this.hitArea.on('pointerdown', () => {
      scene.scene.pause('Game');
      scene.scene.launch('PauseMenu', { gameOver: false });
    });

    this.draw(0.5);
  }

  private draw(alpha: number) {
    this.bg.clear();
    this.bg.fillStyle(0x0000ff, alpha);
    this.bg.fillRect(-this.W / 2, -this.H / 2, this.W, this.H);

    this.bg.lineStyle(2, 0xffffff, alpha);
    this.bg.strokeRect(-this.W / 2, -this.H / 2, this.W, this.H);
  }

  setPosition(x: number, y: number) {
    this.bg.setPosition(x, y);
    this.text.setPosition(x, y);
    this.hitArea.setPosition(x, y);
  }

  destroy() {
    this.bg.destroy();
    this.text.destroy();
    this.hitArea.destroy();
  }
}
