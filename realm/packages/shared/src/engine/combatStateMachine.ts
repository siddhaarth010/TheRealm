// ==========================================
// REALM — Combat State Machine
// Handles 5e combat logic: damage, conditions, turns
// ==========================================

import { LiveToken, CombatEncounter, Combatant, ConditionInstance } from '../index';

export function applyDamage(token: LiveToken, damage: number, isConcentrating: boolean): { updatedToken: LiveToken; requiresConcentrationSave: boolean; concentrationDC: number } {
  let remainingDamage = damage;
  let newTempHp = token.temp_hp;
  let newCurrentHp = token.current_hp;

  if (newTempHp > 0) {
    if (newTempHp >= remainingDamage) {
      newTempHp -= remainingDamage;
      remainingDamage = 0;
    } else {
      remainingDamage -= newTempHp;
      newTempHp = 0;
    }
  }

  if (remainingDamage > 0) {
    newCurrentHp = Math.max(0, newCurrentHp - remainingDamage);
  }

  const hpLost = token.current_hp - newCurrentHp;
  const requiresConcentrationSave = isConcentrating && hpLost > 0;
  const concentrationDC = Math.max(10, Math.floor(hpLost / 2));

  return {
    updatedToken: {
      ...token,
      temp_hp: newTempHp,
      current_hp: newCurrentHp
    },
    requiresConcentrationSave,
    concentrationDC
  };
}

export function applyTempHp(token: LiveToken, amount: number): LiveToken {
  // Temp HP does not stack, it takes the highest value
  return {
    ...token,
    temp_hp: Math.max(token.temp_hp, amount)
  };
}

export function applyHealing(token: LiveToken, amount: number): LiveToken {
  return {
    ...token,
    current_hp: Math.min(token.max_hp, token.current_hp + amount)
  };
}

export function sortInitiative(combatants: Combatant[]): Combatant[] {
  return [...combatants].sort((a, b) => {
    // 1. Highest initiative roll first
    if (a.initiative_roll !== b.initiative_roll) {
      return (b.initiative_roll || 0) - (a.initiative_roll || 0);
    }
    // 2. Highest Dexterity modifier first
    if (a.dexterity_modifier !== b.dexterity_modifier) {
      return b.dexterity_modifier - a.dexterity_modifier;
    }
    // 3. Manual tiebreaker (DM adjustment)
    return a.manual_tiebreak_order - b.manual_tiebreak_order;
  }).map((c, idx) => ({ ...c, turn_order_index: idx }));
}

export function advanceTurn(
  encounter: CombatEncounter, 
  combatants: Combatant[], 
  conditions: ConditionInstance[]
): {
  updatedEncounter: CombatEncounter;
  expiredConditions: string[]; // IDs of condition instances to remove
} {
  const numCombatants = combatants.length;
  if (numCombatants === 0) {
    return { updatedEncounter: encounter, expiredConditions: [] };
  }

  const oldTurnIndex = encounter.current_turn_index;
  const newTurnIndex = (oldTurnIndex + 1) % numCombatants;
  const isNewRound = newTurnIndex === 0;
  
  const currentRound = isNewRound ? encounter.current_round + 1 : encounter.current_round;

  const currentCombatant = combatants.find(c => c.turn_order_index === newTurnIndex);
  const previousCombatant = combatants.find(c => c.turn_order_index === oldTurnIndex);

  const expiredConditions: string[] = [];

  // Check condition expirations
  for (const condition of conditions) {
    switch (condition.duration_type) {
      case 'rounds':
        if (condition.duration_value) {
          const roundsElapsed = currentRound - condition.applied_at_round;
          if (roundsElapsed >= condition.duration_value) {
            expiredConditions.push(condition.id);
          }
        }
        break;
      case 'until_target_turn_start':
        // If the new turn is the target's turn
        if (currentCombatant && condition.combatant_id === currentCombatant.id) {
          expiredConditions.push(condition.id);
        }
        break;
      case 'until_target_turn_end':
        // If the previous turn was the target's turn
        if (previousCombatant && condition.combatant_id === previousCombatant.id) {
          expiredConditions.push(condition.id);
        }
        break;
      case 'until_source_turn_start':
        if (currentCombatant && condition.source_combatant_id === currentCombatant.id) {
          expiredConditions.push(condition.id);
        }
        break;
      case 'concentration':
      case 'permanent':
        // Doesn't expire on turn advance naturally
        break;
    }
  }

  return {
    updatedEncounter: {
      ...encounter,
      current_round: currentRound,
      current_turn_index: newTurnIndex
    },
    expiredConditions
  };
}
