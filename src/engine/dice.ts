import { StatKey, StatsBlock } from '../types/game';

export function getMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function getProficiencyBonus(level: number): number {
  return 2 + Math.floor((level - 1) / 3);
}

export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export interface DiceRollResult {
  rolls: number[];
  flatBonus: number;
  total: number;
  sides: number;
  formula: string;
}

export function rollDiceFormula(formula: string, extraBonus = 0, doubleDice = false): DiceRollResult {
  const cleaned = formula.replace(/\s+/g, '').toLowerCase();
  const match = cleaned.match(/^(\d+)d(\d+)([+-]\d+)?$/);
  if (!match) {
    const val = Math.max(1, 4 + extraBonus);
    return { rolls: [4], flatBonus: extraBonus, total: val, sides: 6, formula };
  }

  const baseCount = parseInt(match[1], 10);
  const count = doubleDice ? baseCount * 2 : baseCount;
  const sides = parseInt(match[2], 10);
  const formulaBonus = match[3] ? parseInt(match[3], 10) : 0;

  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(rollDie(sides));
  }
  const flatBonus = formulaBonus + extraBonus;
  const sum = rolls.reduce((acc, n) => acc + n, 0);
  const total = Math.max(1, sum + flatBonus);

  return {
    rolls,
    flatBonus,
    total,
    sides,
    formula: `${count}d${sides}${flatBonus !== 0 ? formatMod(flatBonus) : ''}`,
  };
}

export interface D20AccuracyResult {
  rawRolls: number[];
  chosenRoll: number;
  modifier: number;
  total: number;
  isCrit: boolean;
  isFumble: boolean;
  hit: boolean;
  advantageMode: 'normal' | 'advantage' | 'disadvantage';
}

export function rollD20Accuracy(
  modifier: number,
  targetAc: number,
  advantageMode: 'normal' | 'advantage' | 'disadvantage' = 'normal',
  critThreshold = 20
): D20AccuracyResult {
  const r1 = rollDie(20);
  const r2 = advantageMode !== 'normal' ? rollDie(20) : r1;
  const rawRolls = advantageMode === 'normal' ? [r1] : [r1, r2];

  let chosenRoll = r1;
  if (advantageMode === 'advantage') {
    chosenRoll = Math.max(r1, r2);
  } else if (advantageMode === 'disadvantage') {
    chosenRoll = Math.min(r1, r2);
  }

  const isCrit = chosenRoll >= critThreshold;
  const isFumble = chosenRoll === 1;
  const total = chosenRoll + modifier;
  const hit = isCrit ? true : isFumble ? false : total >= targetAc;

  return {
    rawRolls,
    chosenRoll,
    modifier,
    total,
    isCrit,
    isFumble,
    hit,
    advantageMode,
  };
}

export function sumStats(base: StatsBlock, bonus?: Partial<StatsBlock>): StatsBlock {
  const keys: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const out = { ...base };
  if (bonus) {
    for (const k of keys) {
      out[k] += bonus[k] ?? 0;
    }
  }
  return out;
}
