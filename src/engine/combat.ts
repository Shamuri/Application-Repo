import {
  CombatLogEntry,
  CombatVfxEvent,
  CombatVfxKind,
  Companion,
  DiceRollSnapshot,
  DungeonFloor,
  Enemy,
  FloatingText,
  InitiativeEntry,
  PlayerCharacter,
  Skill,
  StatKey,
  StatsBlock,
} from '../types/game';
import {
  formatMod,
  getMod,
  getProficiencyBonus,
  rollD20Accuracy,
  rollDiceFormula,
  rollDie,
} from './dice';
import { findNextStepBFS, getStairTileCoords, tileDistance } from './dungeon';
import { createConsumable, generateProceduralItem } from './loot';

let logUid = 1;
export function nextLogId(): string {
  logUid += 1;
  return `log_${Date.now().toString(36)}_${logUid}`;
}

export interface DerivedPlayerCombatStats {
  totalStats: StatsBlock;
  ac: number;
  proficiency: number;
  weaponDice: string;
  hitBonus: number;
  scalingStat: StatKey;
  attackRange: number;
  critThreshold: number;
}

export function computeDerivedPlayerStats(player: PlayerCharacter): DerivedPlayerCombatStats {
  const totalStats: StatsBlock = { ...player.baseStats };
  let equipmentAc = 0;
  let extraHit = 0;

  for (const slot of Object.keys(player.equipment) as Array<keyof typeof player.equipment>) {
    const item = player.equipment[slot];
    if (!item) continue;
    if (item.acBonus) equipmentAc += item.acBonus;
    if (item.hitBonus) extraHit += item.hitBonus;
    if (item.statBonuses) {
      for (const k of Object.keys(item.statBonuses) as StatKey[]) {
        totalStats[k] += item.statBonuses[k] ?? 0;
      }
    }
  }

  for (const k of Object.keys(totalStats) as StatKey[]) {
    totalStats[k] = Math.min(22, totalStats[k]);
  }
  equipmentAc = Math.min(8, equipmentAc);
  extraHit = Math.min(5, extraHit);

  const dexMod = getMod(totalStats.DEX);
  const proficiency = getProficiencyBonus(player.level);
  const mainHand = player.equipment.MainHand;
  const scalingStat: StatKey =
    mainHand?.scalingStat ??
    (player.classId === 'chronomage'
      ? 'INT'
      : player.classId === 'rift_stalker'
      ? 'DEX'
      : 'STR');
  const weaponDice = mainHand?.damageDice ?? '1d6';
  const hitBonus = getMod(totalStats[scalingStat]) + proficiency + extraHit;
  const attackRange = mainHand?.attackRange ?? (player.classId === 'astral_blade' ? 1 : 4);
  const critThreshold = mainHand?.critRange ?? 20;
  const ac = Math.min(
    23,
    Math.max(
      8,
      10 + dexMod + equipmentAc + (player.shieldTurns > 0 ? 2 : 0) - (player.corrodedTurns > 0 ? 2 : 0)
    )
  );

  return {
    totalStats,
    ac,
    proficiency,
    weaponDice,
    hitBonus,
    scalingStat,
    attackRange,
    critThreshold,
  };
}

export function computeCompanionCombatStats(comp: Companion) {
  let equipmentAc = 0;
  let extraHit = 0;
  let weaponDice = comp.weaponDice;
  const stats: StatsBlock = { ...comp.stats };

  if (comp.equipment) {
    for (const slot of Object.keys(comp.equipment) as Array<keyof typeof comp.equipment>) {
      const item = comp.equipment[slot];
      if (!item) continue;
      if (item.acBonus) equipmentAc += item.acBonus;
      if (item.hitBonus) extraHit += item.hitBonus;
      if (item.damageDice && slot === 'MainHand') weaponDice = item.damageDice;
      if (item.statBonuses) {
        for (const k of Object.keys(item.statBonuses) as StatKey[]) {
          stats[k] += item.statBonuses[k] ?? 0;
        }
      }
    }
  }

  const dexMod = getMod(stats.DEX);
  const ac = Math.max(8, comp.ac + equipmentAc + dexMod - getMod(comp.stats.DEX));
  const hitBonus = comp.hitBonus + extraHit;
  return { ac, hitBonus, weaponDice, stats };
}

export function rollAbilitySkillCheck(
  player: PlayerCharacter,
  stat: StatKey,
  dc: number,
  label: string
): {
  success: boolean;
  roll: number;
  modifier: number;
  total: number;
  diceSnapshot: DiceRollSnapshot;
  log: CombatLogEntry;
} {
  const derived = computeDerivedPlayerStats(player);
  const statMod = getMod(derived.totalStats[stat]);
  const prof = derived.proficiency;
  const modifier = statMod + prof;
  const roll = rollDie(20);
  const total = roll + modifier;
  const success = roll === 20 || (roll !== 1 && total >= dc);

  const diceSnapshot: DiceRollSnapshot = {
    id: nextLogId(),
    label: `${label} (${stat} DC ${dc})`,
    dieType: 'd20',
    rolls: [roll],
    modifier,
    total,
    targetAc: dc,
    isCrit: roll === 20,
    isFumble: roll === 1,
    hit: success,
    timestamp: Date.now(),
  };

  const log: CombatLogEntry = {
    id: nextLogId(),
    kind: 'decision',
    actor: player.name,
    summary: success
      ? `${label} SUCCEEDED (${total} vs DC ${dc})!`
      : `${label} FAILED (${total} vs DC ${dc}).`,
    statDetail: `Check: d20(${roll}) + ${stat}(${formatMod(statMod)}) + Prof(+${prof}) = ${total} vs DC ${dc}`,
  };

  return { success, roll, modifier, total, diceSnapshot, log };
}

export function rollForInitiativePhase(
  player: PlayerCharacter,
  companions: Companion[],
  engagedEnemies: Enemy[]
): {
  order: InitiativeEntry[];
  logs: CombatLogEntry[];
  diceSnapshot: DiceRollSnapshot;
} {
  const derived = computeDerivedPlayerStats(player);
  const entries: InitiativeEntry[] = [];
  const logs: CombatLogEntry[] = [];

  const pRoll = rollDie(20);
  const pDex = getMod(derived.totalStats.DEX);
  entries.push({
    actorId: 'player',
    actorKind: 'player',
    name: player.name,
    d20Roll: pRoll,
    dexMod: pDex,
    total: pRoll + pDex,
  });

  for (const comp of companions) {
    if (!comp.inParty || comp.hp <= 0) continue;
    const cRoll = rollDie(20);
    const cDex = getMod(comp.stats.DEX);
    entries.push({
      actorId: comp.id,
      actorKind: 'companion',
      name: comp.name,
      d20Roll: cRoll,
      dexMod: cDex,
      total: cRoll + cDex,
      portrait: comp.portrait,
    });
  }

  for (const enemy of engagedEnemies) {
    if (enemy.hp <= 0) continue;
    const eRoll = rollDie(20);
    const eDex = getMod(enemy.stats.DEX);
    entries.push({
      actorId: enemy.id,
      actorKind: 'enemy',
      name: enemy.name,
      d20Roll: eRoll,
      dexMod: eDex,
      total: eRoll + eDex,
    });
  }

  entries.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    return b.dexMod - a.dexMod;
  });

  const orderSummary = entries
    .map((e, i) => `${i + 1}. ${e.name} (${e.total})`)
    .join(' → ');

  logs.push({
    id: nextLogId(),
    round: 1,
    kind: 'initiative',
    actor: 'Initiative Phase',
    summary: `Roll for Initiative! Turn Order: ${orderSummary}`,
    statDetail: entries
      .map((e) => `${e.name}: d20(${e.d20Roll}) ${formatMod(e.dexMod)} DEX = ${e.total}`)
      .join(' · '),
  });

  const diceSnapshot: DiceRollSnapshot = {
    id: nextLogId(),
    label: `${player.name} Initiative`,
    dieType: 'd20',
    rolls: [pRoll],
    modifier: pDex,
    total: pRoll + pDex,
    isCrit: pRoll === 20,
    isFumble: pRoll === 1,
    timestamp: Date.now(),
  };

  return { order: entries, logs, diceSnapshot };
}

export function computeMpHealBonus(
  remainingCasterMp: number,
  playerRemainingMp?: number
): number {
  if (playerRemainingMp !== undefined) {
    return Math.max(0, Math.floor((Math.max(0, remainingCasterMp) + Math.floor(Math.max(0, playerRemainingMp) * 0.4)) * 0.32));
  }
  return Math.max(0, Math.floor(Math.max(0, remainingCasterMp) * 0.35));
}

export interface SkillRankSpec {
  level: number;
  title: string;
  goldCost: number;
  shardCost: number;
  bonusPotency: number;
  bonusHit: number;
  mpReduction: number;
  accentHex: string;
}

export const SKILL_RANK_SPECS: SkillRankSpec[] = [
  { level: 1, title: 'Initiate', goldCost: 0, shardCost: 0, bonusPotency: 0, bonusHit: 0, mpReduction: 0, accentHex: '#9E978B' },
  { level: 2, title: 'Adept', goldCost: 50, shardCost: 1, bonusPotency: 2, bonusHit: 1, mpReduction: 0, accentHex: '#52B788' },
  { level: 3, title: 'Vanguard', goldCost: 95, shardCost: 2, bonusPotency: 4, bonusHit: 2, mpReduction: 0, accentHex: '#6BA4E8' },
  { level: 4, title: 'Sovereign', goldCost: 155, shardCost: 4, bonusPotency: 6, bonusHit: 2, mpReduction: 1, accentHex: '#C084FC' },
  { level: 5, title: 'Mythic Art', goldCost: 230, shardCost: 6, bonusPotency: 9, bonusHit: 3, mpReduction: 2, accentHex: '#F59E0B' },
];

export function getSkillLevel(skill?: Skill | null): number {
  if (!skill) return 1;
  return Math.max(1, Math.min(5, skill.skillLevel ?? 1));
}

export function getSkillUpgradeCost(
  skill: Skill,
  guildRankIndex = 0
): { nextSpec: SkillRankSpec; goldCost: number; shardCost: number } | null {
  const current = getSkillLevel(skill);
  if (current >= 5) return null;
  const nextSpec = SKILL_RANK_SPECS[current];
  const tierFactor = 1 + ((skill.tier ?? 1) - 1) * 0.25;
  const rankDiscount = Math.min(0.25, guildRankIndex * 0.04);
  const goldCost = Math.max(25, Math.round(nextSpec.goldCost * tierFactor * (1 - rankDiscount)));
  const shardCost = nextSpec.shardCost + ((skill.tier ?? 1) >= 3 ? 1 : 0);
  return { nextSpec, goldCost, shardCost };
}

function addSkillDiceBonus(diceFormula: string, delta: number, addExtraDie: boolean): string {
  const m = diceFormula.trim().match(/^(\d+)d(\d+)(?:\+(\d+))?$/i);
  if (!m) return diceFormula;
  const count = Number(m[1]) + (addExtraDie ? 1 : 0);
  const sides = Number(m[2]);
  const existing = m[3] ? Number(m[3]) : 0;
  const nextFlat = Math.max(0, existing + delta);
  return nextFlat > 0 ? `${count}d${sides}+${nextFlat}` : `${count}d${sides}`;
}

export function upgradeSkillLevel(skill: Skill): Skill {
  const curLv = getSkillLevel(skill);
  if (curLv >= 5) return skill;
  const nextLv = curLv + 1;
  const curSpec = SKILL_RANK_SPECS[curLv - 1];
  const nextSpec = SKILL_RANK_SPECS[nextLv - 1];

  const baseDice = skill.baseDamageDice ?? skill.damageDice;
  const baseMp = skill.baseMpCost ?? skill.mpCost;
  const deltaPotency = nextSpec.bonusPotency - curSpec.bonusPotency;
  const deltaHit = nextSpec.bonusHit - curSpec.bonusHit;
  const grantExtraDie = nextLv === 3 || nextLv === 5;
  const nextDice = addSkillDiceBonus(skill.damageDice, grantExtraDie ? Math.max(0, deltaPotency - 1) : deltaPotency, grantExtraDie);
  const nextMpCost = Math.max(1, baseMp - nextSpec.mpReduction);

  return {
    ...skill,
    skillLevel: nextLv,
    baseDamageDice: baseDice,
    baseMpCost: baseMp,
    damageDice: nextDice,
    hitBonus: skill.hitBonus + deltaHit,
    mpCost: nextMpCost,
  };
}

export function resolvePlayerHeal(
  player: PlayerCharacter,
  skill: Skill,
  targetKind: 'player' | 'companion',
  targetCompanion: Companion | undefined,
  round: number
): {
  updatedPlayer: PlayerCharacter;
  updatedCompanion?: Companion;
  healAmount: number;
  mpBonus: number;
  logs: CombatLogEntry[];
  floats: FloatingText[];
  vfx: CombatVfxEvent;
} {
  const derived = computeDerivedPlayerStats(player);
  const statMod = Math.max(1, getMod(derived.totalStats[skill.scalingStat]));
  const remainingMp = Math.max(0, player.mp - skill.mpCost);
  const mpBonus = computeMpHealBonus(remainingMp);
  const rolled = rollDiceFormula(skill.damageDice, statMod);
  const healAmount = Math.max(1, rolled.total + mpBonus);
  const grantsWard = Boolean(skill.grantsShield || skill.id === 'aegis_ward');

  const updatedPlayer: PlayerCharacter = {
    ...player,
    mp: remainingMp,
    hp:
      targetKind === 'player'
        ? Math.min(player.maxHp, player.hp + healAmount)
        : player.hp,
    shieldTurns: grantsWard && targetKind === 'player' ? 2 : grantsWard ? Math.max(player.shieldTurns, 1) : player.shieldTurns,
  };

  let updatedCompanion: Companion | undefined;
  let actualRestored = updatedPlayer.hp - player.hp;
  let targetX = player.x;
  let targetY = player.y;
  let recipientName = player.name;

  if (targetKind === 'companion' && targetCompanion) {
    const newCompHp = Math.min(targetCompanion.maxHp, targetCompanion.hp + healAmount);
    actualRestored = newCompHp - targetCompanion.hp;
    updatedCompanion = {
      ...targetCompanion,
      hp: newCompHp,
    };
    targetX = targetCompanion.x;
    targetY = targetCompanion.y;
    recipientName = targetCompanion.name;
  }

  const displayHeal = Math.max(actualRestored, healAmount);
  const targetSuffix = targetKind === 'player' ? '' : ` on ${recipientName}`;
  const wardNote = grantsWard ? ' (+3 AC Ward)' : '';

  const logs: CombatLogEntry[] = [
    {
      id: nextLogId(),
      round,
      kind: 'heal',
      actor: player.name,
      summary: `${player.name} casts ${skill.name}${targetSuffix}, restoring ${actualRestored} HP${wardNote} (+${mpBonus} MP resonance).`,
      statDetail: `Heal: ${rolled.formula} [${rolled.rolls.join('+')}]${formatMod(rolled.flatBonus)} + ${mpBonus} MP = ${displayHeal} HP (${remainingMp} MP left)`,
    },
  ];

  const floats: FloatingText[] = [
    {
      id: nextLogId(),
      x: targetX,
      y: targetY,
      text: `+${actualRestored > 0 ? actualRestored : displayHeal} HP`,
      tone: 'heal',
    },
  ];

  const vfx: CombatVfxEvent = {
    id: nextLogId(),
    kind: 'heal',
    fromX: player.x,
    fromY: player.y,
    toX: targetX,
    toY: targetY,
    hit: true,
  };

  return {
    updatedPlayer,
    updatedCompanion,
    healAmount: actualRestored > 0 ? actualRestored : displayHeal,
    mpBonus,
    logs,
    floats,
    vfx,
  };
}

export function getCompanionHealSkill(comp: Companion): Skill {
  const existing = comp.skills.find((s) => s.effect === 'heal');
  if (existing) return existing;
  return {
    id: `${comp.id}_field_mend`,
    name: 'Mana Aid',
    mpCost: 3,
    range: 3,
    damageDice: '1d6',
    scalingStat: comp.stats.WIS >= comp.stats.INT ? 'WIS' : 'INT',
    hitBonus: 0,
    description: 'Restores party HP using available mana.',
    effect: 'heal',
    unlockLevel: 1,
  };
}

export function executeCompanionAidHeal(
  comp: Companion,
  player: PlayerCharacter,
  companions: Companion[],
  round: number,
  preferredTargetId?: 'player' | string
): {
  updatedComp: Companion;
  updatedPlayer: PlayerCharacter;
  updatedCompanions: Companion[];
  healedAmount: number;
  mpBonus: number;
  logs: CombatLogEntry[];
  floats: FloatingText[];
  vfx?: CombatVfxEvent;
} {
  const healSkill = getCompanionHealSkill(comp);
  const updatedCompanions = companions.map((c) => ({ ...c }));
  const compIdx = updatedCompanions.findIndex((c) => c.id === comp.id);
  const updatedPlayer = { ...player };

  if (comp.hp <= 0 || comp.mp < healSkill.mpCost) {
    return {
      updatedComp: comp,
      updatedPlayer,
      updatedCompanions,
      healedAmount: 0,
      mpBonus: 0,
      logs: [],
      floats: [],
    };
  }

  const alliesPool: Array<{
    kind: 'player' | 'companion';
    id: string;
    name: string;
    hp: number;
    maxHp: number;
    x: number;
    y: number;
  }> = [
    {
      kind: 'player',
      id: 'player',
      name: player.name,
      hp: player.hp,
      maxHp: player.maxHp,
      x: player.x,
      y: player.y,
    },
    ...updatedCompanions
      .filter((c) => c.inParty && c.hp > 0)
      .map((c) => ({
        kind: 'companion' as const,
        id: c.id,
        name: c.name,
        hp: c.hp,
        maxHp: c.maxHp,
        x: c.x,
        y: c.y,
      })),
  ];

  const injured = alliesPool
    .filter((a) => a.hp < a.maxHp && tileDistance(comp.x, comp.y, a.x, a.y) <= Math.max(healSkill.range, 3))
    .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);

  const chosen =
    (preferredTargetId
      ? injured.find((a) => a.id === preferredTargetId)
      : undefined) ?? injured[0];

  if (!chosen) {
    return {
      updatedComp: comp,
      updatedPlayer,
      updatedCompanions,
      healedAmount: 0,
      mpBonus: 0,
      logs: [],
      floats: [],
    };
  }

  const cStats = computeCompanionCombatStats(comp);
  const remainingCompMp = Math.max(0, comp.mp - healSkill.mpCost);
  const mpBonus = computeMpHealBonus(remainingCompMp, player.mp);
  const statMod = Math.max(1, getMod(cStats.stats[healSkill.scalingStat]));
  const healRoll = rollDiceFormula(healSkill.damageDice, statMod);
  const totalPotency = Math.max(1, healRoll.total + mpBonus);

  const updatedComp: Companion = {
    ...comp,
    mp: remainingCompMp,
  };
  if (compIdx >= 0) {
    updatedCompanions[compIdx] = updatedComp;
  }

  let actualRestored = 0;
  if (chosen.kind === 'player') {
    const newHp = Math.min(updatedPlayer.maxHp, updatedPlayer.hp + totalPotency);
    actualRestored = newHp - updatedPlayer.hp;
    updatedPlayer.hp = newHp;
  } else {
    const tIdx = updatedCompanions.findIndex((c) => c.id === chosen.id);
    if (tIdx >= 0) {
      const targetComp = updatedCompanions[tIdx];
      const newHp = Math.min(targetComp.maxHp, targetComp.hp + totalPotency);
      actualRestored = newHp - targetComp.hp;
      updatedCompanions[tIdx] = { ...targetComp, hp: newHp };
      if (targetComp.id === updatedComp.id) {
        updatedComp.hp = newHp;
      }
    }
  }

  const recipientLabel = chosen.id === comp.id ? 'themself' : chosen.name;
  const logs: CombatLogEntry[] = [
    {
      id: nextLogId(),
      round,
      kind: 'heal',
      actor: comp.name,
      summary: `${comp.name} channels ${healSkill.name} on ${recipientLabel}, restoring ${actualRestored} HP (+${mpBonus} MP resonance).`,
      statDetail: `Heal: ${healRoll.formula} [${healRoll.rolls.join('+')}]${formatMod(healRoll.flatBonus)} + ${mpBonus} MP = +${totalPotency} HP`,
    },
  ];
  const floats: FloatingText[] = [
    {
      id: nextLogId(),
      x: chosen.x,
      y: chosen.y,
      text: `+${actualRestored > 0 ? actualRestored : totalPotency} HP`,
      tone: 'heal',
    },
  ];
  const vfx: CombatVfxEvent = {
    id: nextLogId(),
    kind: 'heal',
    fromX: comp.x,
    fromY: comp.y,
    toX: chosen.x,
    toY: chosen.y,
    hit: true,
  };

  return {
    updatedComp,
    updatedPlayer,
    updatedCompanions,
    healedAmount: actualRestored > 0 ? actualRestored : totalPotency,
    mpBonus,
    logs,
    floats,
    vfx,
  };
}

export interface AttackOutcome {
  hit: boolean;
  isCrit: boolean;
  damage: number;
  defeatedEnemy?: Enemy;
  diceSnapshot: DiceRollSnapshot;
  log: CombatLogEntry;
  floatingText: FloatingText;
}

export function resolvePlayerStrike(
  player: PlayerCharacter,
  target: Enemy,
  round: number,
  skill?: Skill,
  companions: Companion[] = []
): {
  updatedEnemy: Enemy;
  outcome: AttackOutcome;
  extraLogs: CombatLogEntry[];
  xpGained: number;
  goldGained: number;
  lootDropped: ReturnType<typeof generateProceduralItem> | null;
} {
  const derived = computeDerivedPlayerStats(player);
  const statKey = skill ? skill.scalingStat : derived.scalingStat;
  const statMod = getMod(derived.totalStats[statKey]);
  const hitMod = skill ? statMod + derived.proficiency + skill.hitBonus : derived.hitBonus;

  const isFlanked = companions.some(
    (c) => c.inParty && c.hp > 0 && tileDistance(c.x, c.y, target.x, target.y) <= 1
  );
  const advantageMode = skill?.advantage || isFlanked ? 'advantage' : 'normal';

  const accuracy = rollD20Accuracy(hitMod, target.ac, advantageMode, derived.critThreshold);
  const extraLogs: CombatLogEntry[] = [];
  let xpGained = 0;
  let goldGained = 0;
  let lootDropped: ReturnType<typeof generateProceduralItem> | null = null;

  const actionName = skill ? skill.name : player.equipment.MainHand?.name ?? 'Strike';

  if (!accuracy.hit) {
    const diceSnapshot: DiceRollSnapshot = {
      id: nextLogId(),
      label: `${actionName} vs ${target.name}`,
      dieType: 'd20',
      rolls: accuracy.rawRolls,
      modifier: accuracy.modifier,
      total: accuracy.total,
      targetAc: target.ac,
      isCrit: false,
      isFumble: accuracy.isFumble,
      hit: false,
      advantageMode,
      timestamp: Date.now(),
    };

    const log: CombatLogEntry = {
      id: nextLogId(),
      round,
      kind: accuracy.isFumble ? 'fumble' : 'miss',
      actor: player.name,
      summary: accuracy.isFumble
        ? `${player.name} fumbles ${actionName} against ${target.name} (Natural 1)!`
        : `${player.name}'s ${actionName} misses ${target.name} (${accuracy.total} vs AC ${target.ac}).`,
      statDetail: `Accuracy: d20(${accuracy.rawRolls.join('/')}) ${formatMod(hitMod)} (${statKey}${formatMod(statMod)} + Prof+${derived.proficiency}) = ${accuracy.total} vs AC ${target.ac}${advantageMode === 'advantage' ? ' [Advantage]' : ''}`,
    };

    return {
      updatedEnemy: target,
      outcome: {
        hit: false,
        isCrit: false,
        damage: 0,
        diceSnapshot,
        log,
        floatingText: {
          id: nextLogId(),
          x: target.x,
          y: target.y,
          text: accuracy.isFumble ? 'FUMBLE!' : 'MISS',
          tone: 'miss',
        },
      },
      extraLogs,
      xpGained: 0,
      goldGained: 0,
      lootDropped: null,
    };
  }

  const diceFormula = skill ? skill.damageDice : derived.weaponDice;
  const dmgRoll = rollDiceFormula(diceFormula, statMod, accuracy.isCrit);
  const newHp = Math.max(0, target.hp - dmgRoll.total);
  const stunnedTurns =
    skill?.effect === 'stun' ? Math.max(target.stunnedTurns, 1) : target.stunnedTurns;

  const updatedEnemy: Enemy = {
    ...target,
    hp: newHp,
    stunnedTurns,
    aggro: true,
    chargingSpecial: stunnedTurns > target.stunnedTurns ? false : target.chargingSpecial,
    telegraph: stunnedTurns > target.stunnedTurns ? undefined : target.telegraph,
  };

  const diceSnapshot: DiceRollSnapshot = {
    id: nextLogId(),
    label: `${actionName} vs ${target.name}`,
    dieType: 'd20',
    rolls: accuracy.rawRolls,
    modifier: accuracy.modifier,
    total: accuracy.total,
    targetAc: target.ac,
    isCrit: accuracy.isCrit,
    isFumble: false,
    hit: true,
    advantageMode,
    damageDice: diceFormula,
    damageRolls: dmgRoll.rolls,
    damageModifier: dmgRoll.flatBonus,
    damageTotal: dmgRoll.total,
    timestamp: Date.now(),
  };

  const log: CombatLogEntry = {
    id: nextLogId(),
    round,
    kind: accuracy.isCrit ? 'crit' : 'hit',
    actor: player.name,
    summary: accuracy.isCrit
      ? `CRITICAL HIT! ${player.name}'s ${actionName} deals ${dmgRoll.total} damage to ${target.name}${stunnedTurns > target.stunnedTurns ? ' (Stunned!)' : ''}!`
      : `${player.name} hits ${target.name} with ${actionName} for ${dmgRoll.total} damage${stunnedTurns > target.stunnedTurns ? ' (Stunned!)' : ''}.`,
    statDetail: `Acc: d20(${accuracy.rawRolls.join('/')}) ${formatMod(hitMod)} = ${accuracy.total} vs AC ${target.ac}${advantageMode === 'advantage' ? ' [Adv]' : ''} · Dmg: ${dmgRoll.formula} [${dmgRoll.rolls.join('+')}]${dmgRoll.flatBonus !== 0 ? formatMod(dmgRoll.flatBonus) : ''} = ${dmgRoll.total}`,
  };

  if (newHp <= 0) {
    xpGained += target.xpReward;
    goldGained += target.goldReward;
    const dropChance = target.isBoss ? 1.0 : 0.5;
    if (Math.random() < dropChance) {
      lootDropped = generateProceduralItem(Math.max(1, target.level), {
        minRarity: target.isBoss ? 'Rare' : undefined,
        luckBonus: target.isBoss ? 22 : 5,
      });
    } else if (Math.random() < 0.35) {
      lootDropped = createConsumable('mana_draught');
    }
    extraLogs.push({
      id: nextLogId(),
      round,
      kind: 'loot',
      actor: target.name,
      summary: `${target.name} defeated! +${target.xpReward} XP, +${target.goldReward} Gold${lootDropped ? `, dropped [${lootDropped.rarity ?? 'Consumable'}] ${lootDropped.name}` : ''}.`,
    });
  }

  return {
    updatedEnemy,
    outcome: {
      hit: true,
      isCrit: accuracy.isCrit,
      damage: dmgRoll.total,
      defeatedEnemy: newHp <= 0 ? updatedEnemy : undefined,
      diceSnapshot,
      log,
      floatingText: {
        id: nextLogId(),
        x: target.x,
        y: target.y,
        text: accuracy.isCrit ? `CRIT -${dmgRoll.total}!` : `-${dmgRoll.total}`,
        tone: accuracy.isCrit ? 'crit' : 'damage',
      },
    },
    extraLogs,
    xpGained,
    goldGained,
    lootDropped,
  };
}

export function executeCompanionTurn(
  comp: Companion,
  player: PlayerCharacter,
  companions: Companion[],
  enemies: Enemy[],
  floor: DungeonFloor,
  round: number
): {
  updatedComp: Companion;
  updatedPlayer: PlayerCharacter;
  updatedCompanions: Companion[];
  updatedEnemies: Enemy[];
  logs: CombatLogEntry[];
  floats: FloatingText[];
  vfx?: CombatVfxEvent;
  diceSnapshot?: DiceRollSnapshot;
  xpGained: number;
  goldGained: number;
} {
  const logs: CombatLogEntry[] = [];
  const floats: FloatingText[] = [];
  let updatedComp = { ...comp };
  let updatedPlayer = { ...player };
  let updatedCompanions = companions.map((c) => ({ ...c }));
  const updatedEnemies = enemies.map((e) => ({ ...e }));
  let diceSnapshot: DiceRollSnapshot | undefined;
  let vfx: CombatVfxEvent | undefined;
  let xpGained = 0;
  let goldGained = 0;

  const aliveEnemies = updatedEnemies.filter((e) => e.hp > 0 && e.aggro);
  if (aliveEnemies.length === 0) {
    return {
      updatedComp,
      updatedPlayer,
      updatedCompanions,
      updatedEnemies,
      logs,
      floats,
      vfx,
      xpGained,
      goldGained,
    };
  }

  // Evaluate all living party members (player + active teammates) for mana-boosted healing
  const healSkill = getCompanionHealSkill(comp);
  if (comp.mp >= healSkill.mpCost) {
    const woundedMembers: Array<{
      id: string;
      hp: number;
      maxHp: number;
      x: number;
      y: number;
    }> = [
      {
        id: 'player',
        hp: player.hp,
        maxHp: player.maxHp,
        x: player.x,
        y: player.y,
      },
      ...updatedCompanions
        .filter((c) => c.inParty && c.hp > 0)
        .map((c) => ({
          id: c.id,
          hp: c.hp,
          maxHp: c.maxHp,
          x: c.x,
          y: c.y,
        })),
    ]
      .filter((m) => m.hp / m.maxHp < 0.72)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);

    const priorityWounded = woundedMembers.find(
      (m) => tileDistance(comp.x, comp.y, m.x, m.y) <= Math.max(healSkill.range, 3)
    );

    if (priorityWounded) {
      const aidRes = executeCompanionAidHeal(
        comp,
        player,
        updatedCompanions,
        round,
        priorityWounded.id
      );
      if (aidRes.healedAmount > 0) {
        return {
          updatedComp: aidRes.updatedComp,
          updatedPlayer: aidRes.updatedPlayer,
          updatedCompanions: aidRes.updatedCompanions,
          updatedEnemies,
          logs: aidRes.logs,
          floats: aidRes.floats,
          vfx: aidRes.vfx,
          xpGained,
          goldGained,
        };
      }
    }
  }

  aliveEnemies.sort(
    (a, b) => tileDistance(comp.x, comp.y, a.x, a.y) - tileDistance(comp.x, comp.y, b.x, b.y)
  );
  const target = aliveEnemies[0];

  const blocked = new Set<string>([`${player.x},${player.y}`]);
  companions.forEach((c) => {
    if (c.id !== comp.id && c.inParty && c.hp > 0) blocked.add(`${c.x},${c.y}`);
  });
  updatedEnemies.forEach((e) => {
    if (e.hp > 0) blocked.add(`${e.x},${e.y}`);
  });
  getStairTileCoords(floor).forEach((coord) => blocked.add(coord));

  let steps = 0;
  while (tileDistance(updatedComp.x, updatedComp.y, target.x, target.y) > updatedComp.attackRange && steps < 2) {
    const next = findNextStepBFS(floor, updatedComp.x, updatedComp.y, target.x, target.y, blocked);
    if (!next || (next.x === target.x && next.y === target.y) || blocked.has(`${next.x},${next.y}`)) break;
    updatedComp.x = next.x;
    updatedComp.y = next.y;
    steps += 1;
  }

  const cStats = computeCompanionCombatStats(updatedComp);
  const dist = tileDistance(updatedComp.x, updatedComp.y, target.x, target.y);
  if (dist <= updatedComp.attackRange) {
    const offSkill = updatedComp.skills.find(
      (s) => s.effect !== 'heal' && updatedComp.mp >= s.mpCost && dist <= s.range
    );
    if (offSkill) {
      updatedComp.mp -= offSkill.mpCost;
    }

    const statMod = getMod(cStats.stats[updatedComp.scalingStat]);
    const prof = getProficiencyBonus(updatedComp.level);
    const hitMod = statMod + prof + cStats.hitBonus + (offSkill?.hitBonus ?? 0);
    const adv = offSkill?.advantage ? 'advantage' : 'normal';
    const acc = rollD20Accuracy(hitMod, target.ac, adv, 20);

    if (acc.hit) {
      const formula = offSkill ? offSkill.damageDice : cStats.weaponDice;
      const dmg = rollDiceFormula(formula, statMod, acc.isCrit);
      target.hp = Math.max(0, target.hp - dmg.total);
      if (offSkill?.effect === 'stun') {
        target.stunnedTurns = Math.max(target.stunnedTurns, 1);
      }

      diceSnapshot = {
        id: nextLogId(),
        label: `${comp.name} → ${target.name}`,
        dieType: 'd20',
        rolls: acc.rawRolls,
        modifier: hitMod,
        total: acc.total,
        targetAc: target.ac,
        isCrit: acc.isCrit,
        hit: true,
        advantageMode: adv,
        damageDice: formula,
        damageRolls: dmg.rolls,
        damageModifier: dmg.flatBonus,
        damageTotal: dmg.total,
        timestamp: Date.now(),
      };

      logs.push({
        id: nextLogId(),
        round,
        kind: acc.isCrit ? 'crit' : 'hit',
        actor: comp.name,
        summary: acc.isCrit
          ? `${comp.name} lands a CRITICAL ${offSkill?.name ?? 'Strike'} on ${target.name} for ${dmg.total} damage!`
          : `${comp.name} strikes ${target.name} (${offSkill?.name ?? 'Weapon'}) for ${dmg.total} damage.`,
        statDetail: `Acc: d20(${acc.rawRolls.join('/')}) ${formatMod(hitMod)} = ${acc.total} vs AC ${target.ac} · Dmg: ${dmg.formula} [${dmg.rolls.join('+')}]${formatMod(dmg.flatBonus)} = ${dmg.total}`,
      });

      floats.push({
        id: nextLogId(),
        x: target.x,
        y: target.y,
        text: acc.isCrit ? `CRIT -${dmg.total}` : `-${dmg.total}`,
        tone: acc.isCrit ? 'crit' : 'damage',
      });

      if (target.hp <= 0) {
        xpGained += target.xpReward;
        goldGained += target.goldReward;
        logs.push({
          id: nextLogId(),
          round,
          kind: 'loot',
          actor: target.name,
          summary: `${comp.name} vanquishes ${target.name}! +${target.xpReward} XP, +${target.goldReward} Gold.`,
        });
      }
    } else {
      diceSnapshot = {
        id: nextLogId(),
        label: `${comp.name} → ${target.name}`,
        dieType: 'd20',
        rolls: acc.rawRolls,
        modifier: hitMod,
        total: acc.total,
        targetAc: target.ac,
        isFumble: acc.isFumble,
        hit: false,
        advantageMode: adv,
        timestamp: Date.now(),
      };
      logs.push({
        id: nextLogId(),
        round,
        kind: acc.isFumble ? 'fumble' : 'miss',
        actor: comp.name,
        summary: `${comp.name}'s attack misses ${target.name} (${acc.total} vs AC ${target.ac}).`,
        statDetail: `Acc: d20(${acc.rawRolls.join('/')}) ${formatMod(hitMod)} = ${acc.total} vs AC ${target.ac}`,
      });
      floats.push({
        id: nextLogId(),
        x: target.x,
        y: target.y,
        text: 'MISS',
        tone: 'miss',
      });
    }

    const vfxKind: CombatVfxKind =
      offSkill?.id.includes('fire') || updatedComp.role === 'Arcane Pyromancer'
        ? 'fire'
        : offSkill?.effect === 'sneak'
        ? 'shadow'
        : updatedComp.attackRange >= 3 ||
          updatedComp.scalingStat === 'INT' ||
          updatedComp.scalingStat === 'WIS' ||
          updatedComp.scalingStat === 'CHA'
        ? 'spell'
        : 'slash';
    vfx = {
      id: nextLogId(),
      kind: vfxKind,
      fromX: updatedComp.x,
      fromY: updatedComp.y,
      toX: target.x,
      toY: target.y,
      isCrit: acc.isCrit,
      hit: acc.hit,
    };
  } else if (steps > 0) {
    logs.push({
      id: nextLogId(),
      round,
      kind: 'system',
      actor: comp.name,
      summary: `${comp.name} advances toward ${target.name}.`,
    });
  }

  updatedCompanions = updatedCompanions.map((c) => (c.id === updatedComp.id ? updatedComp : c));

  return {
    updatedComp,
    updatedPlayer,
    updatedCompanions,
    updatedEnemies,
    logs,
    floats,
    vfx,
    diceSnapshot,
    xpGained,
    goldGained,
  };
}

export function executeEnemyTurn(
  enemy: Enemy,
  player: PlayerCharacter,
  companions: Companion[],
  allEnemies: Enemy[],
  floor: DungeonFloor,
  round: number
): {
  updatedEnemy: Enemy;
  updatedPlayer: PlayerCharacter;
  updatedCompanions: Companion[];
  logs: CombatLogEntry[];
  floats: FloatingText[];
  vfx?: CombatVfxEvent;
  diceSnapshot?: DiceRollSnapshot;
} {
  const logs: CombatLogEntry[] = [];
  const floats: FloatingText[] = [];
  let updatedEnemy = { ...enemy };
  let updatedPlayer = { ...player };
  const updatedCompanions = companions.map((c) => ({ ...c }));
  let diceSnapshot: DiceRollSnapshot | undefined;
  let vfx: CombatVfxEvent | undefined;

  if (updatedEnemy.hp <= 0) {
    return { updatedEnemy, updatedPlayer, updatedCompanions, logs, floats };
  }

  if (updatedEnemy.stunnedTurns > 0) {
    updatedEnemy.stunnedTurns -= 1;
    updatedEnemy.chargingSpecial = false;
    updatedEnemy.telegraph = undefined;
    logs.push({
      id: nextLogId(),
      round,
      kind: 'system',
      actor: enemy.name,
      summary: `${enemy.name} is stunned and forfeits its turn!`,
    });
    return { updatedEnemy, updatedPlayer, updatedCompanions, logs, floats };
  }

  // Telegraph windup mechanic for Bosses & Stone Gargoyle heavy blows
  if (
    (enemy.isBoss || enemy.archetype === 'stone_gargoyle') &&
    !enemy.chargingSpecial &&
    round % 3 === 1 &&
    Math.random() < 0.65
  ) {
    updatedEnemy.chargingSpecial = true;
    updatedEnemy.telegraph = enemy.isBoss
      ? 'Channeling Ruin Cleave (+1d8 dmg next turn!)'
      : 'Bracing Granite Slam (+1d6 dmg next turn!)';
    logs.push({
      id: nextLogId(),
      round,
      kind: 'skill',
      actor: enemy.name,
      summary: `${enemy.name} winds up: ${updatedEnemy.telegraph}`,
    });
    floats.push({
      id: nextLogId(),
      x: enemy.x,
      y: enemy.y,
      text: 'CHARGING!',
      tone: 'crit',
    });
    return { updatedEnemy, updatedPlayer, updatedCompanions, logs, floats };
  }

  const candidates: Array<{
    kind: 'player' | 'companion';
    id: string;
    name: string;
    x: number;
    y: number;
    ac: number;
  }> = [
    {
      kind: 'player',
      id: 'player',
      name: player.name,
      x: player.x,
      y: player.y,
      ac: computeDerivedPlayerStats(player).ac,
    },
  ];
  updatedCompanions.forEach((c) => {
    if (c.inParty && c.hp > 0) {
      candidates.push({
        kind: 'companion',
        id: c.id,
        name: c.name,
        x: c.x,
        y: c.y,
        ac: c.ac,
      });
    }
  });

  candidates.sort(
    (a, b) => tileDistance(enemy.x, enemy.y, a.x, a.y) - tileDistance(enemy.x, enemy.y, b.x, b.y)
  );
  const target = candidates[0];

  const blocked = new Set<string>();
  candidates.forEach((c) => blocked.add(`${c.x},${c.y}`));
  allEnemies.forEach((e) => {
    if (e.id !== enemy.id && e.hp > 0) blocked.add(`${e.x},${e.y}`);
  });
  getStairTileCoords(floor).forEach((coord) => blocked.add(coord));

  // Balanced archetype movement: Gargoyle moves 1 tile; Cultist tries to maintain range 2-3; others move 2
  const maxMove = enemy.archetype === 'stone_gargoyle' ? 1 : 2;
  let steps = 0;
  while (tileDistance(updatedEnemy.x, updatedEnemy.y, target.x, target.y) > updatedEnemy.attackRange && steps < maxMove) {
    const next = findNextStepBFS(floor, updatedEnemy.x, updatedEnemy.y, target.x, target.y, blocked);
    if (!next || (next.x === target.x && next.y === target.y) || blocked.has(`${next.x},${next.y}`)) break;
    updatedEnemy.x = next.x;
    updatedEnemy.y = next.y;
    steps += 1;
  }

  if (tileDistance(updatedEnemy.x, updatedEnemy.y, target.x, target.y) <= updatedEnemy.attackRange) {
    const isHeavyCharge = Boolean(updatedEnemy.chargingSpecial);
    updatedEnemy.chargingSpecial = false;
    updatedEnemy.telegraph = undefined;

    const adv = enemy.archetype === 'shadow_stalker' && round === 1 ? 'advantage' : 'normal';
    const acc = rollD20Accuracy(updatedEnemy.hitBonus, target.ac, adv, 20);
    if (acc.hit) {
      const bonusDie = isHeavyCharge ? (enemy.isBoss ? '+4' : '+2') : '';
      const dmg = rollDiceFormula(updatedEnemy.damageDice, isHeavyCharge ? (enemy.isBoss ? 4 : 2) : 0, acc.isCrit);

      if (target.kind === 'player') {
        const corroded = enemy.archetype === 'mire_slime' && Math.random() < 0.45 ? 2 : updatedPlayer.corrodedTurns;
        updatedPlayer = {
          ...updatedPlayer,
          hp: Math.max(0, updatedPlayer.hp - dmg.total),
          corrodedTurns: corroded,
        };
      } else {
        const idx = updatedCompanions.findIndex((c) => c.id === target.id);
        if (idx >= 0) {
          updatedCompanions[idx].hp = Math.max(0, updatedCompanions[idx].hp - dmg.total);
        }
      }

      diceSnapshot = {
        id: nextLogId(),
        label: `${enemy.name} → ${target.name}`,
        dieType: 'd20',
        rolls: acc.rawRolls,
        modifier: updatedEnemy.hitBonus,
        total: acc.total,
        targetAc: target.ac,
        isCrit: acc.isCrit,
        hit: true,
        advantageMode: adv,
        damageDice: `${updatedEnemy.damageDice}${bonusDie}`,
        damageRolls: dmg.rolls,
        damageModifier: dmg.flatBonus,
        damageTotal: dmg.total,
        timestamp: Date.now(),
      };

      logs.push({
        id: nextLogId(),
        round,
        kind: acc.isCrit ? 'crit' : 'hit',
        actor: enemy.name,
        summary: acc.isCrit
          ? `${enemy.name} lands a CRITICAL strike on ${target.name} for ${dmg.total} damage!`
          : `${enemy.name} ${isHeavyCharge ? 'unleashes a heavy blow on' : 'hits'} ${target.name} for ${dmg.total} damage.${enemy.archetype === 'mire_slime' && target.kind === 'player' ? ' (Acidic splash!)' : ''}`,
        statDetail: `Acc: d20(${acc.rawRolls.join('/')}) ${formatMod(updatedEnemy.hitBonus)} = ${acc.total} vs AC ${target.ac} · Dmg: ${dmg.formula} [${dmg.rolls.join('+')}]${formatMod(dmg.flatBonus)} = ${dmg.total}`,
      });

      floats.push({
        id: nextLogId(),
        x: target.x,
        y: target.y,
        text: acc.isCrit ? `CRIT -${dmg.total}` : `-${dmg.total}`,
        tone: acc.isCrit ? 'crit' : 'damage',
      });
    } else {
      diceSnapshot = {
        id: nextLogId(),
        label: `${enemy.name} → ${target.name}`,
        dieType: 'd20',
        rolls: acc.rawRolls,
        modifier: updatedEnemy.hitBonus,
        total: acc.total,
        targetAc: target.ac,
        isFumble: acc.isFumble,
        hit: false,
        advantageMode: adv,
        timestamp: Date.now(),
      };
      logs.push({
        id: nextLogId(),
        round,
        kind: acc.isFumble ? 'fumble' : 'miss',
        actor: enemy.name,
        summary: `${enemy.name} swings at ${target.name} and misses (${acc.total} vs AC ${target.ac}).`,
        statDetail: `Acc: d20(${acc.rawRolls.join('/')}) ${formatMod(updatedEnemy.hitBonus)} = ${acc.total} vs AC ${target.ac}`,
      });
      floats.push({
        id: nextLogId(),
        x: target.x,
        y: target.y,
        text: 'DODGE',
        tone: 'miss',
      });
    }

    vfx = {
      id: nextLogId(),
      kind: enemy.archetype === 'cult_acolyte' || enemy.isBoss ? 'spell' : 'enemy_hit',
      fromX: updatedEnemy.x,
      fromY: updatedEnemy.y,
      toX: target.x,
      toY: target.y,
      isCrit: acc.isCrit,
      hit: acc.hit,
    };
  } else if (steps > 0) {
    logs.push({
      id: nextLogId(),
      round,
      kind: 'system',
      actor: enemy.name,
      summary: `${enemy.name} stalks closer through the chamber.`,
    });
  }

  return {
    updatedEnemy,
    updatedPlayer,
    updatedCompanions,
    logs,
    floats,
    vfx,
    diceSnapshot,
  };
}
