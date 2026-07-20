// ==========================================
// REALM — 5e Rules Engine
// SRD Hydration and Math logic for CR, Budgets, and Modifiers
// ==========================================

import { XP_THRESHOLDS } from '../index';

export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function proficiencyBonus(level: number): number {
  if (level < 1 || level > 20) throw new Error("Level must be between 1 and 20");
  return Math.ceil(level / 4) + 1;
}

export function spellSaveDC(profBonus: number, abilityMod: number): number {
  return 8 + profBonus + abilityMod;
}

export function passivePerception(wisModifier: number, isProficient: boolean, profBonus: number): number {
  return 10 + wisModifier + (isProficient ? profBonus : 0);
}

export function gridDistanceCells(x1: number, y1: number, x2: number, y2: number): number {
  // D&D 5e distance uses Chebyshev distance for grid movement 
  // (diagonals cost the same as orthogonal, mostly. Optional rule alters this, but standard is 5ft = 1 cell).
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  return Math.max(dx, dy);
}

export interface EncounterBudget {
  easy: number;
  medium: number;
  hard: number;
  deadly: number;
  totalXp: number;
  difficulty: 'Trivial' | 'Easy' | 'Medium' | 'Hard' | 'Deadly';
}

export function calculateEncounterBudget(partyLevels: number[], monsterXpValues: number[]): EncounterBudget {
  let easy = 0, medium = 0, hard = 0, deadly = 0;
  
  for (const level of partyLevels) {
    if (XP_THRESHOLDS[level]) {
      easy += XP_THRESHOLDS[level].easy;
      medium += XP_THRESHOLDS[level].medium;
      hard += XP_THRESHOLDS[level].hard;
      deadly += XP_THRESHOLDS[level].deadly;
    }
  }

  const baseTotalXp = monsterXpValues.reduce((a, b) => a + b, 0);
  const numMonsters = monsterXpValues.length;
  
  // Apply encounter multiplier based on number of monsters (DMG p. 82)
  let multiplier = 1;
  if (numMonsters === 2) multiplier = 1.5;
  else if (numMonsters >= 3 && numMonsters <= 6) multiplier = 2;
  else if (numMonsters >= 7 && numMonsters <= 10) multiplier = 2.5;
  else if (numMonsters >= 11 && numMonsters <= 14) multiplier = 3;
  else if (numMonsters >= 15) multiplier = 4;

  // Party size adjustments
  if (partyLevels.length < 3) {
    // Shift multiplier up one tier
    if (multiplier === 1) multiplier = 1.5;
    else if (multiplier === 1.5) multiplier = 2;
    else if (multiplier === 2) multiplier = 2.5;
    else if (multiplier === 2.5) multiplier = 3;
    else if (multiplier === 3) multiplier = 4;
    else if (multiplier === 4) multiplier = 5;
  } else if (partyLevels.length > 5) {
    // Shift multiplier down one tier
    if (multiplier === 1.5) multiplier = 1;
    else if (multiplier === 2) multiplier = 1.5;
    else if (multiplier === 2.5) multiplier = 2;
    else if (multiplier === 3) multiplier = 2.5;
    else if (multiplier === 4) multiplier = 3;
    else multiplier = 0.5;
  }

  const adjustedXp = baseTotalXp * multiplier;

  let difficulty: EncounterBudget['difficulty'] = 'Trivial';
  if (adjustedXp >= deadly) difficulty = 'Deadly';
  else if (adjustedXp >= hard) difficulty = 'Hard';
  else if (adjustedXp >= medium) difficulty = 'Medium';
  else if (adjustedXp >= easy) difficulty = 'Easy';

  return { easy, medium, hard, deadly, totalXp: adjustedXp, difficulty };
}
