export const Units = {
  PlayerWidth: 32, // Pixels
  PlayerHeight: 64, //Pixels
  PlayerMaxSpeed: 320, // Pixels/Second
  PlayerAcceleration: 2600, // Pixels/Second^2
  PlayerDrag: 2200, // Pixels/Second^2
  PlayerFocusSpeedMultiplier: 0.55,

  PlayerMaxHealth: 3,
  PlayerContactDamage: 1,

  PlayerProjectileSize: 10, // Pixels
  PlayerProjectileSpeed: 520, // Pixels/Second
  PlayerProjectileDamage: 1,
  PlayerFireCooldownMs: 140,

  EnemySize: 32, // Pixels
  EnemyMoveSpeed: 320, // Pixels/Second

  EnemyProjectileSize: 10, // Pixels
  EnemyProjectileSpeed: 520, // Pixels/Second
  EnemyProjectileDamage: 1,
  EnemyFireCooldownMs: 140,
} as const;
