import * as Phaser from 'phaser';
// import { Boot } from './scenes/Boot';
// import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { AUTO, Game } from 'phaser';
import { UIOverlay } from './scenes/UIOverlay';
import { PauseMenu } from './scenes/PauseMenu';
// import { Preloader } from './scenes/Preloader';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
  type: AUTO,
  parent: 'game-container',
  backgroundColor: '#028af8',
  input: {
    activePointers: 3,
  },
  scale: {
    // Keep a fixed game resolution but automatically scale it to fit within the available
    // web-view / device while maintaining aspect ratio.
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1024,
    height: 768,
  },
  physics: {
    default: 'arcade',
    arcade: {
      fixedStep: true,
      fps: 60,
      debug: false,
    },
  },
  // scene: [Boot, Preloader, MainMenu, MainGame, GameOver],
  scene: [MainMenu, MainGame, UIOverlay, PauseMenu],
};

const StartGame = (parent: string) => {
  return new Game({ ...config, parent });
};

document.addEventListener('DOMContentLoaded', () => {
  StartGame('game-container');
});
