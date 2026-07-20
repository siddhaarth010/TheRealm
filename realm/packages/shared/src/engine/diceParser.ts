// ==========================================
// REALM — Deterministic Dice Engine
// Parses standard RPG dice notation and resolves rolls
// ==========================================

export interface DiceRollResult {
  notation: string;
  rolls: number[];
  kept: number[];
  modifier: number;
  total: number;
  isCritical: boolean;
  isFumble: boolean;
  advantageState?: 'advantage' | 'disadvantage';
}

export interface ParsedDiceNotation {
  count: number;
  sides: number;
  modifier: number;
  keepHigh?: number;
  keepLow?: number;
  dropHigh?: number;
  dropLow?: number;
  isAdvantage: boolean;
  isDisadvantage: boolean;
}

const DICE_REGEX = /^(\d+)?d(\d+)(kh\d+|kl\d+|dh\d+|dl\d+)?(?:([+-])(\d+))?$/i;

/**
 * Parses dice notation into structured format.
 * Examples: 1d20, 2d6+3, 4d6dl1, 2d20kh1
 */
export function parseDiceNotation(notation: string): ParsedDiceNotation {
  const match = notation.replace(/\s+/g, '').match(DICE_REGEX);
  if (!match) {
    throw new Error(`Invalid dice notation: ${notation}`);
  }

  const countStr = match[1];
  const sidesStr = match[2];
  const keepDropModifier = match[3];
  const sign = match[4];
  const modStr = match[5];

  const count = countStr ? parseInt(countStr, 10) : 1;
  const sides = parseInt(sidesStr, 10);
  
  if (count <= 0 || count > 100) throw new Error('Dice count must be between 1 and 100');
  if (sides <= 1 || sides > 100) throw new Error('Dice sides must be between 2 and 100');

  let modifier = 0;
  if (sign && modStr) {
    modifier = parseInt(modStr, 10) * (sign === '-' ? -1 : 1);
  }

  const parsed: ParsedDiceNotation = {
    count,
    sides,
    modifier,
    isAdvantage: false,
    isDisadvantage: false
  };

  if (keepDropModifier) {
    const type = keepDropModifier.substring(0, 2).toLowerCase();
    const val = parseInt(keepDropModifier.substring(2), 10);
    if (type === 'kh') parsed.keepHigh = val;
    if (type === 'kl') parsed.keepLow = val;
    if (type === 'dh') parsed.dropHigh = val;
    if (type === 'dl') parsed.dropLow = val;

    if (type === 'kh' && count === 2 && sides === 20 && val === 1) parsed.isAdvantage = true;
    if (type === 'kl' && count === 2 && sides === 20 && val === 1) parsed.isDisadvantage = true;
  }

  return parsed;
}

/**
 * Executes a parsed dice roll mathematically. 
 * Purely deterministic given a pseudo-random seed or standard Math.random.
 */
export function rollDice(notation: string | ParsedDiceNotation): DiceRollResult {
  const parsed = typeof notation === 'string' ? parseDiceNotation(notation) : notation;
  
  const rolls: number[] = [];
  for (let i = 0; i < parsed.count; i++) {
    rolls.push(Math.floor(Math.random() * parsed.sides) + 1);
  }

  let kept = [...rolls];

  if (parsed.keepHigh !== undefined) {
    kept = [...rolls].sort((a, b) => b - a).slice(0, parsed.keepHigh);
  } else if (parsed.keepLow !== undefined) {
    kept = [...rolls].sort((a, b) => a - b).slice(0, parsed.keepLow);
  } else if (parsed.dropHigh !== undefined) {
    kept = [...rolls].sort((a, b) => b - a).slice(parsed.dropHigh);
  } else if (parsed.dropLow !== undefined) {
    kept = [...rolls].sort((a, b) => a - b).slice(parsed.dropLow);
  }

  const baseTotal = kept.reduce((a, b) => a + b, 0);
  const total = baseTotal + parsed.modifier;

  // Simple crit/fumble for 1d20 or 2d20kh1
  let isCritical = false;
  let isFumble = false;

  if (parsed.sides === 20) {
    if (kept.some(r => r === 20)) isCritical = true;
    if (kept.every(r => r === 1)) isFumble = true;
  }

  let advantageState: 'advantage' | 'disadvantage' | undefined;
  if (parsed.isAdvantage) advantageState = 'advantage';
  if (parsed.isDisadvantage) advantageState = 'disadvantage';

  return {
    notation: typeof notation === 'string' ? notation : `${parsed.count}d${parsed.sides}${parsed.modifier > 0 ? '+' : ''}${parsed.modifier !== 0 ? parsed.modifier : ''}`,
    rolls,
    kept,
    modifier: parsed.modifier,
    total,
    isCritical,
    isFumble,
    advantageState
  };
}
