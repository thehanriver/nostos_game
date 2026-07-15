export type EnemyDefinition = {
  name: string;
  texture: string;
  assetFile?: string;
  animation: string;
  role: 'standard' | 'elite' | 'boss';
  defaultPatternIndices: readonly number[];
  frameWidth: number;
  frameHeight: number;
  displayHeight: number;
};

export const STANDARD_ENEMIES: readonly EnemyDefinition[] = [
  {
    name: 'Skeleton Warrior',
    texture: 'SkeletonWarrior',
    animation: 'SkeletonWarrior-anim',
    role: 'standard',
    defaultPatternIndices: [0],
    frameWidth: 375,
    frameHeight: 615,
    displayHeight: 90,
  },
  {
    name: 'Trojan',
    texture: 'Trojan',
    assetFile: 'EvilSpartan',
    animation: 'Trojan-anim',
    role: 'standard',
    defaultPatternIndices: [1],
    frameWidth: 536,
    frameHeight: 650,
    displayHeight: 90,
  },
  {
    name: 'Harpy',
    texture: 'Harpy',
    animation: 'Harpy-anim',
    role: 'standard',
    defaultPatternIndices: [3],
    frameWidth: 457,
    frameHeight: 533,
    displayHeight: 90,
  },
  {
    name: 'Siren',
    texture: 'Siren',
    animation: 'Siren-anim',
    role: 'standard',
    defaultPatternIndices: [7],
    frameWidth: 324,
    frameHeight: 507,
    displayHeight: 90,
  },
];

export const ELITE_ENEMIES: readonly EnemyDefinition[] = [
  {
    name: 'Chimera',
    texture: 'Chimera',
    animation: 'Chimera-anim',
    role: 'elite',
    defaultPatternIndices: [2, 6],
    frameWidth: 365,
    frameHeight: 564,
    displayHeight: 120,
  },
  {
    name: 'PotHead',
    texture: 'PotHead',
    assetFile: 'FireBreathingPotMonster',
    animation: 'PotHead-anim',
    role: 'elite',
    defaultPatternIndices: [1, 5],
    frameWidth: 266,
    frameHeight: 577,
    displayHeight: 120,
  },
];

export const HYDRA: EnemyDefinition = {
  name: 'Hydra',
  texture: 'Hydra',
  animation: 'Hydra-anim',
  role: 'boss',
  defaultPatternIndices: [2, 5, 6],
  frameWidth: 378,
  frameHeight: 483,
  displayHeight: 180,
};

export const SECRET_BOSS: EnemyDefinition = {
  name: '???',
  texture: 'SecretBoss',
  assetFile: 'SecretBosst',
  animation: 'SecretBoss-anim',
  role: 'boss',
  defaultPatternIndices: [0, 1, 2, 3, 4, 5, 6, 7],
  frameWidth: 602,
  frameHeight: 561,
  displayHeight: 220,
};

export const ALL_ENEMIES: readonly EnemyDefinition[] = [
  ...STANDARD_ENEMIES,
  ...ELITE_ENEMIES,
  HYDRA,
];
