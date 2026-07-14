import { CombatTeam } from './CombatTeam';

export type DamageSource = {
  damage: number;
  ownerId: string;
  team: CombatTeam;
  canDamageOwner?: boolean;
};
