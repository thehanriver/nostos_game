export const Units = {
  PlayerWidth: 40, // Pixels
  PlayerHeight: 80, // Pixels
  PlayerMaxSpeed: 320, // Pixels/Second
  PlayerAcceleration: 2600, // Pixels/Second^2
  PlayerDrag: 2200, // Pixels/Second^2
  PlayerDashSpeed: 850, // Pixels/Second
  PlayerDashDurationMs: 140,
  PlayerDashCooldownMs: 900,
  PlayerHitInvulnerabilityMs: 650,

  PlayerMaxHealth: 3,
  PlayerContactDamage: 1,

  PlayerProjectileSize: 16, // Pixels
  PlayerProjectileSpeed: 520, // Pixels/Second
  PlayerProjectileDamage: 1,
  PlayerFireCooldownMs: 190,

  EnemySize: 32, // Pixels
  EnemyMoveSpeed: 320, // Pixels/Second

  EnemyProjectileSize: 18, // Pixels
  EnemyProjectileSpeed: 260, // Pixels/Second
  EnemyProjectileDamage: 1,
  EnemyFireCooldownMs: 140,
} as const;
