import * as Phaser from 'phaser';

export const SCORE_TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontSize: '22px',
  fontFamily: 'monospace',
  fontStyle: 'bold',
  color: '#f4cf63',
  stroke: '#241608',
  strokeThickness: 5,
  align: 'center',
  letterSpacing: 2,
};

export const formatScore = (score: number): string =>
  `SCORE ${score.toString().padStart(6, '0')}`;
