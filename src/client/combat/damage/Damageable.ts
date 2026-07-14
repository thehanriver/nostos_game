import { DamageSource } from './DamageSource';

export interface Damageable {
  getCombatId(): string;
  canBeDamagedBy(source: DamageSource): boolean;
  takeDamage(source: DamageSource): void;
  isDead(): boolean;
}

export function isDamageable(value: unknown): value is Damageable {
  if (typeof value !== 'object' || value == null) {
    return false;
  }

  const candidate = value as Partial<Damageable>;

  return (
    typeof candidate.getCombatId === 'function' &&
    typeof candidate.canBeDamagedBy === 'function' &&
    typeof candidate.takeDamage === 'function' &&
    typeof candidate.isDead === 'function'
  );
}
