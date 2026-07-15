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
  private image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.image = scene.add
      .image(0, 0, 'PauseButton')
      .setDisplaySize(48, 48)
      .setInteractive({ useHandCursor: true });
    this.image.on('pointerover', () => this.image.setAlpha(0.8));
    this.image.on('pointerout', () => this.image.setAlpha(1));
    this.image.on('pointerdown', () => {
      scene.scene.pause('Game');
      scene.scene.launch('PauseMenu', { gameOver: false });
    });
  }

  setPosition(x: number, y: number) {
    this.image.setPosition(x, y);
  }

  destroy() {
    this.image.destroy();
  }
}
