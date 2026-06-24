/**
 * Challenge Rating (CR) Calculation Utility
 * Derived from the SRD 5e guidelines for monster creation.
 */

interface CRTableEntry {
  cr: string;
  profBonus: number;
  ac: number;
  hpMin: number;
  hpMax: number;
  attackBonus: number;
  dprMin: number;
  dprMax: number;
}

// Simplified SRD Monster Statistics by Challenge Rating
const CR_TABLE: CRTableEntry[] = [
  { cr: '0', profBonus: 2, ac: 13, hpMin: 1, hpMax: 6, attackBonus: 3, dprMin: 0, dprMax: 1 },
  { cr: '1/8', profBonus: 2, ac: 13, hpMin: 7, hpMax: 35, attackBonus: 3, dprMin: 2, dprMax: 3 },
  { cr: '1/4', profBonus: 2, ac: 13, hpMin: 36, hpMax: 49, attackBonus: 3, dprMin: 4, dprMax: 5 },
  { cr: '1/2', profBonus: 2, ac: 13, hpMin: 50, hpMax: 70, attackBonus: 3, dprMin: 6, dprMax: 8 },
  { cr: '1', profBonus: 2, ac: 13, hpMin: 71, hpMax: 85, attackBonus: 3, dprMin: 9, dprMax: 14 },
  { cr: '2', profBonus: 2, ac: 13, hpMin: 86, hpMax: 100, attackBonus: 3, dprMin: 15, dprMax: 20 },
  { cr: '3', profBonus: 2, ac: 13, hpMin: 101, hpMax: 115, attackBonus: 4, dprMin: 21, dprMax: 26 },
  { cr: '4', profBonus: 2, ac: 14, hpMin: 116, hpMax: 130, attackBonus: 5, dprMin: 27, dprMax: 32 },
  { cr: '5', profBonus: 3, ac: 15, hpMin: 131, hpMax: 145, attackBonus: 6, dprMin: 33, dprMax: 38 },
  { cr: '6', profBonus: 3, ac: 15, hpMin: 146, hpMax: 160, attackBonus: 6, dprMin: 39, dprMax: 44 },
  { cr: '7', profBonus: 3, ac: 15, hpMin: 161, hpMax: 175, attackBonus: 6, dprMin: 45, dprMax: 50 },
  { cr: '8', profBonus: 3, ac: 16, hpMin: 176, hpMax: 190, attackBonus: 7, dprMin: 51, dprMax: 56 },
  { cr: '9', profBonus: 4, ac: 16, hpMin: 191, hpMax: 205, attackBonus: 7, dprMin: 57, dprMax: 62 },
  { cr: '10', profBonus: 4, ac: 17, hpMin: 206, hpMax: 220, attackBonus: 7, dprMin: 63, dprMax: 68 },
  { cr: '11', profBonus: 4, ac: 17, hpMin: 221, hpMax: 235, attackBonus: 8, dprMin: 69, dprMax: 74 },
  { cr: '12', profBonus: 4, ac: 17, hpMin: 236, hpMax: 250, attackBonus: 8, dprMin: 75, dprMax: 80 },
  { cr: '13', profBonus: 5, ac: 18, hpMin: 251, hpMax: 265, attackBonus: 8, dprMin: 81, dprMax: 86 },
  { cr: '14', profBonus: 5, ac: 18, hpMin: 266, hpMax: 280, attackBonus: 8, dprMin: 87, dprMax: 92 },
  { cr: '15', profBonus: 5, ac: 18, hpMin: 281, hpMax: 295, attackBonus: 8, dprMin: 93, dprMax: 98 },
  { cr: '16', profBonus: 5, ac: 18, hpMin: 296, hpMax: 310, attackBonus: 9, dprMin: 99, dprMax: 104 },
  { cr: '17', profBonus: 6, ac: 19, hpMin: 311, hpMax: 325, attackBonus: 10, dprMin: 105, dprMax: 110 },
  { cr: '18', profBonus: 6, ac: 19, hpMin: 326, hpMax: 340, attackBonus: 10, dprMin: 111, dprMax: 116 },
  { cr: '19', profBonus: 6, ac: 19, hpMin: 341, hpMax: 355, attackBonus: 10, dprMin: 117, dprMax: 122 },
  { cr: '20', profBonus: 6, ac: 19, hpMin: 356, hpMax: 400, attackBonus: 10, dprMin: 123, dprMax: 140 },
  { cr: '21', profBonus: 7, ac: 19, hpMin: 401, hpMax: 445, attackBonus: 11, dprMin: 141, dprMax: 158 },
  { cr: '22', profBonus: 7, ac: 19, hpMin: 446, hpMax: 490, attackBonus: 11, dprMin: 159, dprMax: 176 },
  { cr: '23', profBonus: 7, ac: 19, hpMin: 491, hpMax: 535, attackBonus: 11, dprMin: 177, dprMax: 194 },
  { cr: '24', profBonus: 7, ac: 19, hpMin: 536, hpMax: 580, attackBonus: 12, dprMin: 195, dprMax: 212 },
  { cr: '25', profBonus: 8, ac: 19, hpMin: 581, hpMax: 625, attackBonus: 12, dprMin: 213, dprMax: 230 },
  { cr: '26', profBonus: 8, ac: 19, hpMin: 626, hpMax: 670, attackBonus: 12, dprMin: 231, dprMax: 248 },
  { cr: '27', profBonus: 8, ac: 19, hpMin: 671, hpMax: 715, attackBonus: 13, dprMin: 249, dprMax: 266 },
  { cr: '28', profBonus: 8, ac: 19, hpMin: 716, hpMax: 760, attackBonus: 13, dprMin: 267, dprMax: 284 },
  { cr: '29', profBonus: 9, ac: 19, hpMin: 761, hpMax: 805, attackBonus: 13, dprMin: 285, dprMax: 302 },
  { cr: '30', profBonus: 9, ac: 19, hpMin: 806, hpMax: 850, attackBonus: 14, dprMin: 303, dprMax: 320 }
];

const fractionToNum = (crStr: string) => {
  if (crStr === '1/8') return 0.125;
  if (crStr === '1/4') return 0.25;
  if (crStr === '1/2') return 0.5;
  return parseFloat(crStr) || 0;
};

export interface CRCalculationResult {
  estimatedCR: string;
  defensiveCR: number;
  offensiveCR: number;
  warningText: string | null;
}

export const calculateEstimatedCR = (
  hp: number, 
  ac: number, 
  dpr: number, 
  attackBonus: number
): CRCalculationResult => {
  
  // 1. Calculate Defensive CR
  let baseDefCRIndex = CR_TABLE.findIndex(row => hp >= row.hpMin && hp <= row.hpMax);
  if (baseDefCRIndex === -1) {
    baseDefCRIndex = hp > CR_TABLE[CR_TABLE.length - 1].hpMax ? CR_TABLE.length - 1 : 0;
  }
  
  const expectedAc = CR_TABLE[baseDefCRIndex].ac;
  const acDiff = ac - expectedAc;
  
  // Every 2 points of AC difference adjusts CR by 1 step
  let finalDefCRIndex = Math.max(0, Math.min(CR_TABLE.length - 1, baseDefCRIndex + Math.floor(acDiff / 2)));
  const defCRNum = fractionToNum(CR_TABLE[finalDefCRIndex].cr);

  // 2. Calculate Offensive CR
  let baseOffCRIndex = CR_TABLE.findIndex(row => dpr >= row.dprMin && dpr <= row.dprMax);
  if (baseOffCRIndex === -1) {
    baseOffCRIndex = dpr > CR_TABLE[CR_TABLE.length - 1].dprMax ? CR_TABLE.length - 1 : 0;
  }

  const expectedAtk = CR_TABLE[baseOffCRIndex].attackBonus;
  const atkDiff = attackBonus - expectedAtk;

  // Every 2 points of attack bonus difference adjusts CR by 1 step
  let finalOffCRIndex = Math.max(0, Math.min(CR_TABLE.length - 1, baseOffCRIndex + Math.floor(atkDiff / 2)));
  const offCRNum = fractionToNum(CR_TABLE[finalOffCRIndex].cr);

  // 3. Average CR
  const averageCRNum = (defCRNum + offCRNum) / 2;
  
  // Find the closest CR string in the table based on numerical value
  let closestIndex = 0;
  let minDiff = Infinity;
  CR_TABLE.forEach((row, idx) => {
    const diff = Math.abs(fractionToNum(row.cr) - averageCRNum);
    if (diff < minDiff) {
      minDiff = diff;
      closestIndex = idx;
    }
  });

  const estimatedCR = CR_TABLE[closestIndex].cr;

  // 4. Generate Warning Text if unbalanced
  let warningText = null;
  if (offCRNum - defCRNum >= 4) {
    warningText = `Glass Cannon: Hits like a CR ${CR_TABLE[finalOffCRIndex].cr} but defends like a CR ${CR_TABLE[finalDefCRIndex].cr}.`;
  } else if (defCRNum - offCRNum >= 4) {
    warningText = `Meat Shield: Defends like a CR ${CR_TABLE[finalDefCRIndex].cr} but hits like a CR ${CR_TABLE[finalOffCRIndex].cr}.`;
  }

  return {
    estimatedCR,
    defensiveCR: defCRNum,
    offensiveCR: offCRNum,
    warningText
  };
};
