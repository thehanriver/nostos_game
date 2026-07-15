import Phaser from 'phaser';
import { ResponsiveScene } from './ResponsiveScene';
import { ALL_ENEMIES } from '../entities/enemy/EnemyDefinition';
import type { LeaderboardEntry, ScoresResponse } from '../../shared/api';

type GuideEntry = {
  texture: string;
  name: string;
  description: string;
};

const PICKUP_GUIDE: readonly GuideEntry[] = [
  {
    texture: 'PickupHealth',
    name: 'Ambrosia',
    description:
      '+1 health · The drink of the gods. Or according to the internet its a type of creamy fruit salad. Either way you are getting healed.',
  },
  {
    texture: 'PickupDamage',
    name: 'Ares Boon',
    description:
      '+1 damage · Ares has blessed you with the strength of another average man.',
  },
  {
    texture: 'PickupFireRate',
    name: 'Rapid Fire',
    description:
      '15% faster shooting · Hephaestus has blessed you with another gear to add to your collection!',
  },
  {
    texture: 'PickupProjectileCount',
    name: 'Multishot',
    description:
      '+1 shot direction · up to 5 total. I was an adventurer until I took another arrow to the knee.',
  },
  {
    texture: 'PickupProjectileSpeed',
    name: 'Swift Shot',
    description:
      '12% faster shooting speed · Congratulations you got a pair of wings that slightly make you faster!',
  },
  {
    texture: 'PickupDashCooldown',
    name: 'Hermes Shoes',
    description:
      '11% faster cooldown to dash · Looks like Hermes been partying with Dionysus too much. Tsk tsk. Forgot his shoe...',
  },
  {
    texture: 'PickupDashDuration',
    name: 'Winged Dash',
    description: '14% increased i-frame for Dash · Hour glass? or Our glass...',
  },
  {
    texture: 'PickupShield',
    name: 'Aegis',
    description:
      '3 seconds of invulnerability. · They say Leonidas himself wielded this shield! (I actually found it off the floor).',
  },
  {
    texture: 'PickupScreenClear',
    name: 'Divine Wave',
    description:
      'Clears 100% of enemy projectiles. · Idk I got nothing for this. It just clears enemy projectiles...',
  },
  {
    texture: 'PickupLaser',
    name: 'Sun Ray',
    description:
      'Fires a piercing laser for 5 seconds. · I wish the devs would drop this more often *hint* *hint* *nudge* *nudge*.',
  },
];

const ENEMY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  SkeletonWarrior:
    'Fast aimed shots. A fallen guard still obeying its final command, which was to find the answer to how fast is the airspeed velocity of an unladen swallow.',
  Trojan:
    'Three-shot fan. Pride keeps this disgraced warrior marching as well as a need to use the restroom.',
  Harpy:
    'Twin sine waves. A storm-winged thief hunting glory and gold. And also maybe a sugar daddy.',
  Siren:
    'Sweeping walls. Her song turns the sky itself into a cage. She is actually the worst one at karoke.',
  Chimera:
    'Radial bursts and streams. Three hungers sharing one monstrous body. But imagine their mukbangs.',
  PotHead:
    'Fan and spiral attacks. A cursed pothead that learned to hunt by learning from its cousin, the mimic. His cousin is more famous though.',
  Hydra:
    'Several weapons at once. Every severed legend returns twice as angry. And twice as annoying.',
};

export class MainMenu extends ResponsiveScene {
  private bg!: Phaser.GameObjects.Image;
  private mainMenuTitle!: Phaser.GameObjects.Image;
  private startButton!: Phaser.GameObjects.Image;
  private infoButton!: Phaser.GameObjects.Text;
  private leaderboardButton!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private guideContainer!: Phaser.GameObjects.Container;
  private guidePanel!: Phaser.GameObjects.Rectangle;
  private guideContent: Phaser.GameObjects.GameObject[] = [];
  private guidePage: 'pickups' | 'enemies' | 'leaderboard' = 'pickups';
  private leaderboard: LeaderboardEntry[] = [];
  private menuMusic!: Phaser.Sound.BaseSound;

  constructor() {
    super('MainMenu');
  }

  preload() {
    this.load.image('MainBg', 'MainBg.png');
    this.load.image('StartButton', 'assets/StartBtn.png');
    this.load.image('Title', 'assets/Title.png');
    this.load.audio('MenuBlip', 'sounds/menu_blip.wav');
    this.load.audio('MenuForest', 'sounds/Forest Day.ogg');
    for (const pickup of PICKUP_GUIDE) {
      this.load.image(pickup.texture, `assets/${pickup.texture}.png`);
    }
    for (const enemy of ALL_ENEMIES) {
      this.load.spritesheet(
        enemy.texture,
        `assets/${enemy.assetFile ?? enemy.texture}.png`,
        {
          frameWidth: enemy.frameWidth,
          frameHeight: enemy.frameHeight,
        }
      );
    }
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
    this.menuMusic = this.sound.add('MenuForest', {
      loop: true,
      volume: 0.1,
    });
    this.menuMusic.play();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.menuMusic.stop();
    });

    this.highScoreText = this.add
      .text(width / 2, height * 0.52, 'PERSONAL BEST: --', {
        fontFamily: 'monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fff0ad',
        stroke: '#32180e',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.highScoreText.on('pointerdown', () => {
      this.sound.play('MenuBlip', { volume: 0.45 });
      this.guidePage = 'leaderboard';
      this.guideContainer.setVisible(true);
      this.renderGuidePage();
    });

    this.initStartButton();
    this.createGuide();
    this.startResponsiveLayout();
    void this.loadScores();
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
    this.bg.setScale(Math.max(width / this.bg.width, height / this.bg.height));

    this.mainMenuTitle.setPosition(width / 2, height * 0.22);
    const titleWidth = Math.min(this.mainMenuTitle.width * 0.5, width * 0.66);
    this.mainMenuTitle.setDisplaySize(
      titleWidth,
      titleWidth * (this.mainMenuTitle.height / this.mainMenuTitle.width)
    );

    const startButtonWidth = Math.min(
      this.startButton.width * 0.26,
      width * 0.58
    );
    this.startButton.setDisplaySize(
      startButtonWidth,
      startButtonWidth * (this.startButton.height / this.startButton.width)
    );
    const menuButtonGap = 10;
    const startButtonGap = 16;
    const requiredBelowStart =
      startButtonGap +
      this.leaderboardButton.displayHeight +
      menuButtonGap +
      this.infoButton.displayHeight +
      12;
    const startY = Math.min(
      height * 0.58,
      height - this.startButton.displayHeight / 2 - requiredBelowStart
    );
    this.startButton.setPosition(width / 2, startY);
    const titleBottom =
      this.mainMenuTitle.y + this.mainMenuTitle.displayHeight / 2;
    const startTop = startY - this.startButton.displayHeight / 2;
    this.highScoreText.setPosition(
      width / 2,
      titleBottom + Math.max(18, (startTop - titleBottom) / 2)
    );
    this.leaderboardButton.setPosition(
      width / 2,
      startY +
        this.startButton.displayHeight / 2 +
        startButtonGap +
        this.leaderboardButton.displayHeight / 2
    );
    this.infoButton.setPosition(
      width / 2,
      this.leaderboardButton.y +
        this.leaderboardButton.displayHeight / 2 +
        menuButtonGap +
        this.infoButton.displayHeight / 2
    );
    this.layoutGuide();
  }

  private initStartButton(): void {
    this.startButton.on('pointerover', () =>
      this.startButton.setTint(0x8d8e8f)
    );
    this.startButton.on('pointerout', () => this.startButton.clearTint());
    this.startButton.on('pointerdown', () => {
      this.sound.play('MenuBlip', { volume: 0.45 });
      this.startButton.setTint(0x8d8e8f);
      this.scene.stop('PauseMenu');
      this.scene.stop('UIOverlay');
      this.scene.stop('Game');
      this.scene.start('Game');
    });
  }

  private createGuide(): void {
    this.leaderboardButton = this.createMenuTextButton(
      'LEADERBOARD',
      () => {
        this.guidePage = 'leaderboard';
        this.guideContainer.setVisible(true);
        this.renderGuidePage();
      }
    );
    this.infoButton = this.add
      .text(0, 0, 'BESTIARY & PICKUPS', {
        fontFamily: 'Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fff0ad',
        backgroundColor: '#32180ed9',
        padding: { x: 16, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.infoButton.on('pointerover', () => this.infoButton.setAlpha(0.8));
    this.infoButton.on('pointerout', () => this.infoButton.setAlpha(1));
    this.infoButton.on('pointerdown', () => {
      this.sound.play('MenuBlip', { volume: 0.45 });
      this.guidePage = 'pickups';
      this.guideContainer.setVisible(true);
      this.renderGuidePage();
    });

    this.guideContainer = this.add
      .container(0, 0)
      .setDepth(50)
      .setVisible(false);
    this.guidePanel = this.add
      .rectangle(0, 0, 100, 100, 0x140d13, 0.97)
      .setStrokeStyle(3, 0xd4af37, 1)
      .setInteractive();
    this.guideContainer.add(this.guidePanel);
  }

  private createMenuTextButton(
    label: string,
    callback: () => void
  ): Phaser.GameObjects.Text {
    const button = this.add
      .text(0, 0, label, {
        fontFamily: 'Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fff0ad',
        backgroundColor: '#32180ed9',
        padding: { x: 16, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    button.on('pointerover', () => button.setAlpha(0.8));
    button.on('pointerout', () => button.setAlpha(1));
    button.on('pointerdown', () => {
      this.sound.play('MenuBlip', { volume: 0.45 });
      callback();
    });
    return button;
  }

  private layoutGuide(): void {
    const panelWidth = Math.min(this.scale.width - 20, 680);
    const panelHeight = Math.min(this.scale.height - 20, 700);
    this.guideContainer.setPosition(
      this.scale.width / 2,
      this.scale.height / 2
    );
    this.guidePanel.setSize(panelWidth, panelHeight);

    if (this.guideContainer.visible) {
      this.renderGuidePage();
    }
  }

  private renderGuidePage(): void {
    for (const object of this.guideContent) {
      object.destroy();
    }
    this.guideContent = [];

    const panelWidth = this.guidePanel.width;
    const panelHeight = this.guidePanel.height;

    if (this.guidePage === 'leaderboard') {
      this.renderLeaderboard(panelHeight);
      return;
    }

    const entries =
      this.guidePage === 'pickups'
        ? PICKUP_GUIDE
        : ALL_ENEMIES.map((enemy) => ({
            texture: enemy.texture,
            name: `${enemy.name} · ${enemy.role.toUpperCase()}`,
            description: ENEMY_DESCRIPTIONS[enemy.texture] ?? '',
          }));
    const useTwoColumns = panelWidth >= 520;
    const columnCount = useTwoColumns ? 2 : 1;
    const rowsPerColumn = Math.ceil(entries.length / columnCount);
    const rowHeight = Math.min(
      useTwoColumns ? 66 : 52,
      (panelHeight - 145) / rowsPerColumn
    );
    const columnWidth = (panelWidth - 28) / columnCount;
    const firstY = -panelHeight / 2 + 82;

    const title = this.add
      .text(
        0,
        -panelHeight / 2 + 28,
        this.guidePage === 'pickups' ? 'PICKUPS' : 'BESTIARY',
        {
          fontFamily: 'Georgia, serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#f4cf63',
        }
      )
      .setOrigin(0.5);
    this.addGuideObject(title);

    entries.forEach((entry, index) => {
      const column = Math.floor(index / rowsPerColumn);
      const row = index % rowsPerColumn;
      const left = -panelWidth / 2 + 22 + column * columnWidth;
      const y = firstY + row * rowHeight;
      const icon = this.add
        .image(left + 18, y, entry.texture, 0)
        .setDisplaySize(
          this.guidePage === 'pickups' ? 34 : 42,
          this.guidePage === 'pickups' ? 34 : 42
        );
      const text = this.add
        .text(left + 47, y, `${entry.name}\n${entry.description}`, {
          fontFamily: 'Arial, sans-serif',
          fontSize: useTwoColumns ? '12px' : '11px',
          color: '#fff4d6',
          wordWrap: { width: columnWidth - 62 },
          lineSpacing: 2,
        })
        .setOrigin(0, 0.5);
      this.addGuideObject(icon);
      this.addGuideObject(text);
    });

    this.createGuideControls(panelHeight);
  }

  private renderLeaderboard(panelHeight: number): void {
    const title = this.add
      .text(0, -panelHeight / 2 + 36, 'GLOBAL LEADERBOARD', {
        fontFamily: 'Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#f4cf63',
      })
      .setOrigin(0.5);
    this.addGuideObject(title);

    if (this.leaderboard.length === 0) {
      const emptyText = this.add
        .text(0, 0, 'No scores recorded yet.', {
          fontFamily: 'monospace',
          fontSize: '16px',
          color: '#fff4d6',
        })
        .setOrigin(0.5);
      this.addGuideObject(emptyText);
    } else {
      this.leaderboard.forEach((entry, index) => {
        const row = this.add
          .text(
            0,
            -panelHeight / 2 + 92 + index * 42,
            `${String(index + 1).padStart(2, '0')}. u/${entry.username}  ${entry.score.toLocaleString()}`,
            {
              fontFamily: 'monospace',
              fontSize: '15px',
              color: index < 3 ? '#f4cf63' : '#fff4d6',
              align: 'center',
            }
          )
          .setOrigin(0.5);
        this.addGuideObject(row);
      });
    }

    this.createGuideControls(panelHeight);
  }

  private createGuideControls(panelHeight: number): void {
    this.createGuideControl(-126, panelHeight / 2 - 32, 'PICKUPS', () => {
      this.guidePage = 'pickups';
      this.renderGuidePage();
    });
    this.createGuideControl(-42, panelHeight / 2 - 32, 'ENEMIES', () => {
      this.guidePage = 'enemies';
      this.renderGuidePage();
    });
    this.createGuideControl(48, panelHeight / 2 - 32, 'SCORES', () => {
      this.guidePage = 'leaderboard';
      this.renderGuidePage();
    });
    this.createGuideControl(126, panelHeight / 2 - 32, 'CLOSE', () => {
      this.guideContainer.setVisible(false);
    });
  }

  private async loadScores(): Promise<void> {
    try {
      const response = await fetch('/api/scores');

      if (!response.ok) {
        throw new Error(`Score request failed: ${response.status}`);
      }

      const data: ScoresResponse = await response.json();
      this.leaderboard = data.leaderboard;
      this.highScoreText.setText(
        `u/${data.username} · PERSONAL BEST: ${data.personalBest.toLocaleString()}`
      );

      if (this.guideContainer.visible && this.guidePage === 'leaderboard') {
        this.renderGuidePage();
      }
    } catch (error) {
      console.error('Could not load high scores:', error);
      this.highScoreText.setText('PERSONAL BEST: OFFLINE');
    }
  }

  private createGuideControl(
    x: number,
    y: number,
    label: string,
    callback: () => void
  ): void {
    const control = this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#241608',
        backgroundColor: '#d4af37',
        padding: { x: 9, y: 7 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    control.on('pointerdown', () => {
      this.sound.play('MenuBlip', { volume: 0.45 });
      callback();
    });
    this.addGuideObject(control);
  }

  private addGuideObject(object: Phaser.GameObjects.GameObject): void {
    this.guideContainer.add(object);
    this.guideContent.push(object);
  }
}
