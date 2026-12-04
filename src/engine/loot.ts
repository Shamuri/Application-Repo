import {
  ARMOR_CRESTS,
  ARMOR_MATERIALS,
  GUILD_RANKS,
  TOWNS,
} from '../data/gameData';
import {
  ArmorCrestId,
  ArmorMaterialId,
  EquipSlot,
  Item,
  OriginClassId,
  Rarity,
  ShopKind,
  StatKey,
  StatsBlock,
  TownId,
} from '../types/game';
import { rollDie } from './dice';

export const RARITY_ORDER: Rarity[] = [
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
];

export const RARITY_META: Record<
  Rarity,
  { color: string; border: string; bg: string; mult: number; prefix: string }
> = {
  Common: {
    color: 'text-[#B8B2A6]',
    border: 'border-[#3B4254]',
    bg: 'bg-[#1A202B]',
    mult: 1.0,
    prefix: 'Worn',
  },
  Uncommon: {
    color: 'text-[#52B788]',
    border: 'border-[#3E9B6F]/60',
    bg: 'bg-[#142620]',
    mult: 1.45,
    prefix: 'Tempered',
  },
  Rare: {
    color: 'text-[#6BA4E8]',
    border: 'border-[#5B8EC9]/65',
    bg: 'bg-[#152133]',
    mult: 2.0,
    prefix: 'Runed',
  },
  Epic: {
    color: 'text-[#C084FC]',
    border: 'border-[#A855F7]/65',
    bg: 'bg-[#221933]',
    mult: 2.8,
    prefix: 'Astral',
  },
  Legendary: {
    color: 'text-[#EAB354]',
    border: 'border-[#D4A359]/80',
    bg: 'bg-[#2B2214]',
    mult: 3.9,
    prefix: 'Sovereign',
  },
  Mythic: {
    color: 'text-[#F87171]',
    border: 'border-[#DC4C4C]/85',
    bg: 'bg-[#2D1619]',
    mult: 5.5,
    prefix: 'Mythbound',
  },
};

const WEAPON_TEMPLATES: Array<{
  name: string;
  dice: string;
  range: number;
  stat: StatKey;
  desc: string;
}> = [
  { name: 'Longsword', dice: '1d8', range: 1, stat: 'STR', desc: 'Balanced guild blade forged for clean parries.' },
  { name: 'Greatsword', dice: '2d6', range: 1, stat: 'STR', desc: 'Heavy two-edged steel built to cleave shield walls.' },
  { name: 'Twin Dagger', dice: '1d6', range: 1, stat: 'DEX', desc: 'Featherweight blade favored by shadow scouts.' },
  { name: 'Recurve Bow', dice: '1d8', range: 4, stat: 'DEX', desc: 'Horn-laminated longbow with silent draw.' },
  { name: 'Astral Staff', dice: '1d8', range: 4, stat: 'INT', desc: 'Channels condensed rift energy across the chamber.' },
  { name: 'Battleaxe', dice: '1d10', range: 1, stat: 'STR', desc: 'Notched iron head capable of shattering bone.' },
];

const ARMOR_TEMPLATES: Array<{
  slot: EquipSlot;
  name: string;
  baseAc: number;
  desc: string;
}> = [
  { slot: 'OffHand', name: 'Kite Shield', baseAc: 2, desc: 'Reinforced guild shield braced with iron.' },
  { slot: 'OffHand', name: 'Spell Focus', baseAc: 1, desc: 'Etched brass orb amplifying ward sigils.' },
  { slot: 'Helm', name: 'Iron Sallet', baseAc: 1, desc: 'Visored steel helm protecting crown and brow.' },
  { slot: 'Helm', name: 'Scholar Hood', baseAc: 1, desc: 'Runic hood woven with silver thread.' },
  { slot: 'Armor', name: 'Chain Hauberk', baseAc: 3, desc: 'Interlocking steel rings over boiled leather.' },
  { slot: 'Armor', name: 'Riftwalker Coat', baseAc: 2, desc: 'Supple midnight leather lined with wards.' },
  { slot: 'Armor', name: 'Vanguard Cuirass', baseAc: 4, desc: 'Heavy fluted breastplate of Oakhaven knights.' },
  { slot: 'Boots', name: 'Strider Boots', baseAc: 1, desc: 'Silent soles stitched for dungeon stone.' },
  { slot: 'Amulet', name: 'Astral Pendant', baseAc: 0, desc: 'Warm crystalline charm humming with mana.' },
  { slot: 'Ring', name: 'Guild Signet', baseAc: 0, desc: 'Engraved crest certifying dungeon clearance.' },
];

const SUFFIXES: Array<{ label: string; stat: StatKey }> = [
  { label: 'of Might', stat: 'STR' },
  { label: 'of Alacrity', stat: 'DEX' },
  { label: 'of Vitality', stat: 'CON' },
  { label: 'of Arcana', stat: 'INT' },
  { label: 'of Insight', stat: 'WIS' },
  { label: 'of Renown', stat: 'CHA' },
];

let uidCounter = 100;
function nextItemId(prefix = 'item'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

export function rollRarity(floorNumber: number, luckBonus = 0, minRarityIndex = 0): Rarity {
  const roll = Math.random() * 100 + floorNumber * 4.2 + luckBonus;
  let idx = 0;
  if (roll > 106) idx = 5;
  else if (roll > 94) idx = 4;
  else if (roll > 80) idx = 3;
  else if (roll > 58) idx = 2;
  else if (roll > 30) idx = 1;
  idx = Math.max(idx, minRarityIndex);
  return RARITY_ORDER[Math.min(5, idx)];
}

export function generateProceduralItem(
  floorNumber: number,
  options?: { minRarity?: Rarity; forceSlot?: EquipSlot; luckBonus?: number }
): Item {
  const minIdx = options?.minRarity ? RARITY_ORDER.indexOf(options.minRarity) : 0;
  const rarity = rollRarity(floorNumber, options?.luckBonus ?? 0, minIdx);
  const rarityIdx = RARITY_ORDER.indexOf(rarity);
  const meta = RARITY_META[rarity];

  const chooseWeapon =
    options?.forceSlot === 'MainHand' || (!options?.forceSlot && Math.random() < 0.34);

  const cappedFloor = Math.min(10, floorNumber);
  const statBudget = Math.min(4, Math.max(1, Math.round((1 + rarityIdx) * (0.45 + cappedFloor * 0.055))));

  if (chooseWeapon) {
    const tpl = WEAPON_TEMPLATES[Math.floor(Math.random() * WEAPON_TEMPLATES.length)];
    const suffix = rarityIdx >= 1 ? SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)] : null;
    const hitBonus = Math.min(3, Math.floor(rarityIdx / 2) + (rarityIdx >= 2 ? 1 : 0));
    const dmgBonus = Math.min(4, Math.floor((rarityIdx + cappedFloor * 0.25) / 1.8));
    const dice = dmgBonus > 0 ? `${tpl.dice}+${dmgBonus}` : tpl.dice;
    const statBonuses: Partial<StatsBlock> = {};
    if (suffix) {
      statBonuses[suffix.stat] = statBudget;
    }

    return {
      id: nextItemId('wpn'),
      name: `${meta.prefix} ${tpl.name}${suffix ? ` ${suffix.label}` : ''}`,
      rarity,
      category: 'MainHand',
      slot: 'MainHand',
      description: tpl.desc,
      value: Math.round((24 + floorNumber * 11) * meta.mult),
      damageDice: dice,
      hitBonus,
      attackRange: tpl.range,
      scalingStat: tpl.stat,
      statBonuses,
      critRange: rarityIdx >= 4 ? 19 : 20,
    };
  }

  const eligibleTemplates = options?.forceSlot
    ? ARMOR_TEMPLATES.filter((t) => t.slot === options.forceSlot)
    : ARMOR_TEMPLATES;
  const tpl = eligibleTemplates[Math.floor(Math.random() * eligibleTemplates.length)];
  const suffix =
    rarityIdx >= 1 || tpl.slot === 'Amulet' || tpl.slot === 'Ring'
      ? SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)]
      : null;

  const statBonuses: Partial<StatsBlock> = {};
  if (suffix) {
    statBonuses[suffix.stat] = statBudget;
  }
  const acBonus =
    tpl.baseAc > 0
      ? Math.min(5, tpl.baseAc + Math.floor(rarityIdx * 0.45 + cappedFloor * 0.08))
      : rarityIdx >= 4
        ? 1
        : 0;

  return {
    id: nextItemId('gear'),
    name: `${meta.prefix} ${tpl.name}${suffix ? ` ${suffix.label}` : ''}`,
    rarity,
    category: tpl.slot,
    slot: tpl.slot,
    description: tpl.desc,
    value: Math.round((20 + floorNumber * 9) * meta.mult),
    acBonus,
    hitBonus: tpl.slot === 'Ring' && rarityIdx >= 3 ? 1 : 0,
    statBonuses,
  };
}

export function createConsumable(kind: 'health_potion' | 'greater_potion' | 'mana_draught' | 'elixir' | 'ration'): Item {
  switch (kind) {
    case 'ration':
      return {
        id: nextItemId('rat'),
        name: "Traveler's Ration",
        rarity: 'Common',
        category: 'Consumable',
        description: 'Spiced jerky, hardtack & firestone flint used to pitch a wilderness campfire camp.',
        value: 14,
        healAmount: 8,
        isRation: true,
      };
    case 'health_potion':
      return {
        id: nextItemId('pot'),
        name: 'Crimson Healing Draught',
        rarity: 'Common',
        category: 'Consumable',
        description: 'Restores 14 HP immediately as a bonus action.',
        value: 22,
        healAmount: 14,
      };
    case 'greater_potion':
      return {
        id: nextItemId('pot'),
        name: 'Alchemist Vital Vial',
        rarity: 'Rare',
        category: 'Consumable',
        description: 'Concentrated ruby draught restoring 28 HP.',
        value: 52,
        healAmount: 28,
      };
    case 'mana_draught':
      return {
        id: nextItemId('pot'),
        name: 'Astral Mana Phial',
        rarity: 'Uncommon',
        category: 'Consumable',
        description: 'Restores 12 MP to fuel class abilities.',
        value: 26,
        manaAmount: 12,
      };
    case 'elixir':
      return {
        id: nextItemId('pot'),
        name: 'Phoenix Cordial',
        rarity: 'Epic',
        category: 'Consumable',
        description: 'Restores 24 HP and 14 MP in a single breath.',
        value: 78,
        healAmount: 24,
        manaAmount: 14,
      };
  }
}

export function createStarterEquipment(classId: OriginClassId): {
  equipment: Partial<Record<EquipSlot, Item>>;
  inventory: Item[];
} {
  if (classId === 'astral_blade') {
    return {
      equipment: {
        MainHand: {
          id: nextItemId('init'),
          name: 'Astral Initiate Longsword',
          rarity: 'Uncommon',
          category: 'MainHand',
          slot: 'MainHand',
          description: 'Summoned steel inscribed with your Astral Sigil.',
          value: 35,
          damageDice: '1d8+1',
          hitBonus: 1,
          attackRange: 1,
          scalingStat: 'STR',
          statBonuses: { STR: 1 },
        },
        OffHand: {
          id: nextItemId('init'),
          name: 'Oakhaven Buckler',
          rarity: 'Common',
          category: 'OffHand',
          slot: 'OffHand',
          description: 'Standard-issue wooden guild buckler.',
          value: 18,
          acBonus: 2,
        },
        Armor: {
          id: nextItemId('init'),
          name: 'Iron-Studded Jerkin',
          rarity: 'Common',
          category: 'Armor',
          slot: 'Armor',
          description: 'Travel leather reinforced with riveted plates.',
          value: 24,
          acBonus: 2,
        },
      },
      inventory: [
        createConsumable('health_potion'),
        createConsumable('health_potion'),
        createConsumable('mana_draught'),
        createConsumable('ration'),
        createConsumable('ration'),
      ],
    };
  }

  if (classId === 'chronomage') {
    return {
      equipment: {
        MainHand: {
          id: nextItemId('init'),
          name: 'Starlight Conduit Staff',
          rarity: 'Uncommon',
          category: 'MainHand',
          slot: 'MainHand',
          description: 'Focuses rift lightning at medium range.',
          value: 36,
          damageDice: '1d8+1',
          hitBonus: 1,
          attackRange: 4,
          scalingStat: 'INT',
          statBonuses: { INT: 1 },
        },
        Armor: {
          id: nextItemId('init'),
          name: 'Weathered Scholar Mantle',
          rarity: 'Common',
          category: 'Armor',
          slot: 'Armor',
          description: 'Ward-stitched mantle that turns glancing blows.',
          value: 22,
          acBonus: 1,
          statBonuses: { WIS: 1 },
        },
        Amulet: {
          id: nextItemId('init'),
          name: 'Pocket Chronometer',
          rarity: 'Uncommon',
          category: 'Amulet',
          slot: 'Amulet',
          description: 'Stopped at the exact minute you crossed worlds.',
          value: 40,
          statBonuses: { INT: 1, DEX: 1 },
        },
      },
      inventory: [
        createConsumable('health_potion'),
        createConsumable('mana_draught'),
        createConsumable('mana_draught'),
        createConsumable('ration'),
        createConsumable('ration'),
      ],
    };
  }

  return {
    equipment: {
      MainHand: {
        id: nextItemId('init'),
        name: 'Silvershard Bow',
        rarity: 'Uncommon',
        category: 'MainHand',
        slot: 'MainHand',
        description: 'Compact ranger bow built for tight dungeon halls.',
        value: 36,
        damageDice: '1d8+1',
        hitBonus: 1,
        attackRange: 4,
        scalingStat: 'DEX',
        statBonuses: { DEX: 1 },
        critRange: 19,
      },
      Armor: {
        id: nextItemId('init'),
        name: 'Shadowcloak Leathers',
        rarity: 'Common',
        category: 'Armor',
        slot: 'Armor',
        description: 'Matte dark hide that muffles footsteps.',
        value: 24,
        acBonus: 2,
      },
      Boots: {
        id: nextItemId('init'),
        name: 'Softstep Boots',
        rarity: 'Common',
        category: 'Boots',
        slot: 'Boots',
        description: 'Laced tightly for sudden lunges.',
        value: 16,
        acBonus: 1,
      },
    },
    inventory: [
      createConsumable('health_potion'),
      createConsumable('mana_draught'),
      createConsumable('ration'),
      createConsumable('ration'),
    ],
  };
}

export function generateTownShopStock(
  townId: TownId,
  shopKind: ShopKind,
  playerLevel: number,
  deepestFloor: number,
  guildRankIndex = 0
): Item[] {
  const rankBoost = Math.floor(guildRankIndex / 2);
  const townTier = townId === 'emberforge' ? 2 : townId === 'silvermist' ? 1 : 0;
  const floorTier = Math.max(1, deepestFloor, Math.ceil(playerLevel * 1.1) + townTier);
  const rankInfo = GUILD_RANKS[guildRankIndex] ?? GUILD_RANKS[0];

  if (shopKind === 'apothecary') {
    const stock: Item[] = [
      createConsumable('ration'),
      createConsumable('ration'),
      createConsumable('health_potion'),
      createConsumable('mana_draught'),
      createConsumable(floorTier >= 2 ? 'greater_potion' : 'health_potion'),
      createConsumable('elixir'),
    ];
    if (townId === 'silvermist') {
      stock.push(createConsumable('mana_draught'));
      stock.push(createConsumable('elixir'));
    } else if (townId === 'emberforge') {
      stock.push(createConsumable('greater_potion'));
    }
    const charmSlots: EquipSlot[] = ['Amulet', 'Ring'];
    for (let i = 0; i < 3; i++) {
      stock.push(
        generateProceduralItem(floorTier, {
          forceSlot: charmSlots[i % charmSlots.length],
          minRarity: guildRankIndex >= 3 ? 'Rare' : 'Uncommon',
          luckBonus: 14 + rankBoost * 6,
        })
      );
    }
    return stock;
  }

  if (shopKind === 'reliquary') {
    const relicSlots: EquipSlot[] = ['Amulet', 'Ring', 'OffHand', 'MainHand', 'Helm'];
    const stock: Item[] = [createConsumable('elixir')];
    for (let i = 0; i < 6; i++) {
      const slot = relicSlots[(i + rollDie(relicSlots.length) - 1) % relicSlots.length];
      const minRarity: Rarity =
        rankInfo.rank === 'S' || rankInfo.rank === 'A'
          ? 'Epic'
          : i < 2 || guildRankIndex >= 3
            ? 'Rare'
            : 'Uncommon';
      stock.push(
        generateProceduralItem(floorTier + 1, {
          forceSlot: slot,
          minRarity,
          luckBonus: 22 + rankBoost * 8,
        })
      );
    }
    return stock;
  }

  // 'armory'
  const stock: Item[] = [
    createConsumable('ration'),
    createConsumable('health_potion'),
    createConsumable(floorTier >= 3 ? 'greater_potion' : 'mana_draught'),
  ];
  const townSlots: EquipSlot[] =
    townId === 'emberforge'
      ? ['Armor', 'Helm', 'MainHand', 'OffHand', 'Armor', 'Boots']
      : townId === 'silvermist'
        ? ['MainHand', 'OffHand', 'Armor', 'Boots', 'Helm', 'Ring']
        : ['MainHand', 'Armor', 'OffHand', 'Helm', 'Boots', 'MainHand'];

  for (let i = 0; i < 6; i++) {
    const slot = townSlots[i % townSlots.length];
    const minRarity: Rarity | undefined =
      i === 0 || guildRankIndex >= 3 ? 'Rare' : i <= 2 ? 'Uncommon' : undefined;
    stock.push(
      generateProceduralItem(floorTier, {
        forceSlot: slot,
        minRarity,
        luckBonus: 12 + rankBoost * 6,
      })
    );
  }
  return stock;
}

export function computeAverageDice(dice?: string): number {
  if (!dice) return 0;
  const match = dice.trim().match(/^(\d+)d(\d+)(?:\+(\d+))?$/i);
  if (!match) return 0;
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const flat = match[3] ? Number(match[3]) : 0;
  return count * ((sides + 1) / 2) + flat;
}

export function computeItemPowerScore(item: Item, preferredStat?: StatKey): number {
  if (item.category === 'Consumable') return 0;
  let score = 0;
  score += (item.acBonus ?? 0) * 6.5;
  score += (item.hitBonus ?? 0) * 5.0;
  score += computeAverageDice(item.damageDice) * 2.2;
  if (item.critRange === 19) score += 4.5;
  if (item.statBonuses) {
    for (const [k, v] of Object.entries(item.statBonuses)) {
      const val = v ?? 0;
      const weight = preferredStat && k === preferredStat ? 3.2 : 2.1;
      score += val * weight;
    }
  }
  return Number(score.toFixed(1));
}

export interface ItemUpgradeComparison {
  isUpgrade: boolean;
  isDowngrade: boolean;
  deltaScore: number;
  acDiff: number;
  hitDiff: number;
  dmgDiff: number;
  statDiff: number;
  summaryBadge: string;
}

export function compareItemToEquipped(
  candidate: Item,
  equipped?: Item,
  preferredStat?: StatKey
): ItemUpgradeComparison {
  if (!candidate.slot || candidate.category === 'Consumable') {
    return {
      isUpgrade: false,
      isDowngrade: false,
      deltaScore: 0,
      acDiff: 0,
      hitDiff: 0,
      dmgDiff: 0,
      statDiff: 0,
      summaryBadge: '',
    };
  }
  if (equipped && equipped.id === candidate.id) {
    return {
      isUpgrade: false,
      isDowngrade: false,
      deltaScore: 0,
      acDiff: 0,
      hitDiff: 0,
      dmgDiff: 0,
      statDiff: 0,
      summaryBadge: '',
    };
  }

  const candScore = computeItemPowerScore(candidate, preferredStat);
  const eqScore = equipped ? computeItemPowerScore(equipped, preferredStat) : 0;
  const deltaScore = Number((candScore - eqScore).toFixed(1));

  const acDiff = (candidate.acBonus ?? 0) - (equipped?.acBonus ?? 0);
  const hitDiff = (candidate.hitBonus ?? 0) - (equipped?.hitBonus ?? 0);
  const dmgDiff = Number(
    (computeAverageDice(candidate.damageDice) - computeAverageDice(equipped?.damageDice)).toFixed(1)
  );
  const candStatsSum = Object.values(candidate.statBonuses ?? {}).reduce((a, b) => a + (b ?? 0), 0);
  const eqStatsSum = Object.values(equipped?.statBonuses ?? {}).reduce((a, b) => a + (b ?? 0), 0);
  const statDiff = candStatsSum - eqStatsSum;

  const isUpgrade = !equipped ? candScore > 0 : deltaScore > 0.4;
  const isDowngrade = Boolean(equipped) && deltaScore < -0.4;

  let summaryBadge = '';
  if (!equipped && isUpgrade) {
    summaryBadge = acDiff > 0 ? `+${acDiff} AC` : dmgDiff > 0 ? `+${dmgDiff} Dmg` : 'Empty Slot';
  } else if (isUpgrade) {
    if (acDiff > 0) summaryBadge = `+${acDiff} AC`;
    else if (dmgDiff >= 1) summaryBadge = `+${dmgDiff} Dmg`;
    else if (hitDiff > 0) summaryBadge = `+${hitDiff} Hit`;
    else if (statDiff > 0) summaryBadge = `+${statDiff} Stat`;
    else summaryBadge = `+${Math.max(1, Math.round(deltaScore))} Pwr`;
  }

  return {
    isUpgrade,
    isDowngrade,
    deltaScore,
    acDiff,
    hitDiff,
    dmgDiff,
    statDiff,
    summaryBadge,
  };
}

export function getWeaponTier(item?: Item | null): number {
  if (!item || item.slot !== 'MainHand') return 1;
  return Math.max(1, Math.min(5, item.weaponTier ?? 1));
}

export interface WeaponTierSpec {
  tier: number;
  roman: string;
  title: string;
  badge: string;
  goldCost: number;
  shardCost: number;
  dmgStep: number;
  hitStep: number;
  critUnlock: boolean;
  accentHex: string;
}

export const WEAPON_TIER_SPECS: WeaponTierSpec[] = [
  { tier: 1, roman: 'Tier I', title: 'Standard Iron', badge: 'T1', goldCost: 0, shardCost: 0, dmgStep: 0, hitStep: 0, critUnlock: false, accentHex: '#9E978B' },
  { tier: 2, roman: 'Tier II', title: 'Fine Folded (+1)', badge: 'T2 · +1', goldCost: 45, shardCost: 1, dmgStep: 1, hitStep: 1, critUnlock: false, accentHex: '#52B788' },
  { tier: 3, roman: 'Tier III', title: 'Tempered Edge (+2)', badge: 'T3 · +2', goldCost: 95, shardCost: 3, dmgStep: 2, hitStep: 1, critUnlock: false, accentHex: '#6BA4E8' },
  { tier: 4, roman: 'Tier IV', title: 'Masterwork Fold (+3)', badge: 'T4 · +3', goldCost: 175, shardCost: 5, dmgStep: 3, hitStep: 2, critUnlock: true, accentHex: '#C084FC' },
  { tier: 5, roman: 'Tier V', title: 'Mythic Runeblade (+4)', badge: 'T5 · +4', goldCost: 290, shardCost: 8, dmgStep: 5, hitStep: 2, critUnlock: true, accentHex: '#F59E0B' },
];

export function getWeaponTierSpec(tier: number): WeaponTierSpec {
  return WEAPON_TIER_SPECS[Math.max(0, Math.min(WEAPON_TIER_SPECS.length - 1, tier - 1))];
}

export function getWeaponTemperUpgradeCost(
  item: Item,
  guildRankIndex = 0
): { nextSpec: WeaponTierSpec; goldCost: number; shardCost: number } | null {
  if (item.slot !== 'MainHand') return null;
  const currentTier = getWeaponTier(item);
  if (currentTier >= 5) return null;
  const nextSpec = getWeaponTierSpec(currentTier + 1);
  const rankDiscount = Math.min(0.25, guildRankIndex * 0.04);
  const goldCost = Math.max(20, Math.round(nextSpec.goldCost * (1 - rankDiscount)));
  return {
    nextSpec,
    goldCost,
    shardCost: nextSpec.shardCost,
  };
}

function addDiceFlatBonus(diceFormula: string, bonus: number): string {
  if (bonus === 0) return diceFormula;
  const m = diceFormula.trim().match(/^(\d+)d(\d+)(?:\+(\d+))?$/i);
  if (!m) return diceFormula;
  const count = Number(m[1]);
  const sides = Number(m[2]);
  const existing = m[3] ? Number(m[3]) : 0;
  const nextFlat = existing + bonus;
  return nextFlat > 0 ? `${count}d${sides}+${nextFlat}` : `${count}d${sides}`;
}

export function temperWeaponTier(item: Item): Item {
  if (item.slot !== 'MainHand') return item;
  const currentTier = getWeaponTier(item);
  if (currentTier >= 5) return item;
  const nextTier = currentTier + 1;
  const curSpec = getWeaponTierSpec(currentTier);
  const nextSpec = getWeaponTierSpec(nextTier);

  const deltaDmg = nextSpec.dmgStep - curSpec.dmgStep;
  const deltaHit = nextSpec.hitStep - curSpec.hitStep;
  const rawBaseName = item.baseName ?? item.name.replace(/\s+\+\d+$/, '');
  const baseDamage = item.baseDamageDice ?? item.damageDice ?? '1d8';
  const nextDamageDice = addDiceFlatBonus(item.damageDice ?? baseDamage, deltaDmg);

  const rarityIdx = Math.max(0, RARITY_ORDER.indexOf(item.rarity));
  const minRarityByTier = nextTier >= 5 ? 4 : nextTier >= 4 ? 3 : nextTier >= 3 ? 2 : 1;
  const nextRarity = RARITY_ORDER[Math.max(rarityIdx, minRarityByTier)] ?? item.rarity;

  return {
    ...item,
    baseName: rawBaseName,
    baseDamageDice: baseDamage,
    weaponTier: nextTier,
    rarity: nextRarity,
    name: `${rawBaseName} +${nextTier - 1}`,
    damageDice: nextDamageDice,
    hitBonus: (item.hitBonus ?? 0) + deltaHit,
    critRange: nextSpec.critUnlock ? 19 : item.critRange,
    value: Math.round(item.value * 1.38 + nextTier * 22),
    isCustomForged: true,
    description: `${item.description.replace(/\s*\[Tempered .*?\]$/, '')} [Tempered ${nextSpec.roman}]`,
  };
}

export function computeSalvageShards(item: Item): number {
  if (item.category === 'Consumable') return 0;
  const rarityIdx = Math.max(0, RARITY_ORDER.indexOf(item.rarity));
  const tierBonus = item.slot === 'MainHand' ? Math.max(0, getWeaponTier(item) - 1) : 0;
  return 1 + rarityIdx + tierBonus;
}

export function forgeCustomArmor(params: {
  slot: 'Armor' | 'Helm' | 'Boots' | 'OffHand';
  materialId: ArmorMaterialId;
  crestId: ArmorCrestId;
  statKey: StatKey;
  customName: string;
  playerLevel: number;
  guildRankIndex: number;
  townId: TownId;
}): Item {
  const mat = ARMOR_MATERIALS.find((m) => m.id === params.materialId) ?? ARMOR_MATERIALS[0];
  const crest = ARMOR_CRESTS.find((c) => c.id === params.crestId) ?? ARMOR_CRESTS[0];
  const rankInfo = GUILD_RANKS[params.guildRankIndex] ?? GUILD_RANKS[0];
  const town = TOWNS[params.townId];

  const baseSlotAc =
    params.slot === 'Armor' ? 2 : params.slot === 'OffHand' ? 1 : 0;
  const masterworkBonus = Math.min(2, rankInfo.forgeBonusAc);
  const levelScale = Math.min(1, Math.floor((params.playerLevel - 1) / 5));
  const acBonus = Math.min(
    6,
    baseSlotAc + Math.min(2, mat.bonusAc) + Math.min(1, crest.extraAc) + masterworkBonus + levelScale
  );

  const statBonuses: Partial<StatsBlock> = {
    [params.statKey]: Math.min(4, Math.max(1, mat.statPower + (params.statKey === crest.primaryStat ? 1 : 0))),
  };
  if (params.statKey !== crest.primaryStat) {
    statBonuses[crest.primaryStat] = Math.min(2, Math.max(1, Math.floor(mat.statPower / 2)));
  }

  const slotTitle =
    params.slot === 'Armor'
      ? 'Cuirass'
      : params.slot === 'Helm'
        ? 'Greathelm'
        : params.slot === 'Boots'
          ? 'Greaves'
          : 'Aegis Shield';

  const cleanName = params.customName.trim() || `${town.name.split(' ')[0]} ${mat.name.split(' ')[0]} ${slotTitle}`;

  return {
    id: nextItemId('forged'),
    name: cleanName,
    rarity: mat.rarity,
    category: params.slot,
    slot: params.slot,
    description: `Custom-forged in ${town.name} using ${mat.name} and etched with the ${crest.name} crest.`,
    value: Math.round((mat.goldCost + 45) * 1.15),
    acBonus,
    hitBonus: Math.min(2, crest.extraHit),
    statBonuses,
    isCustomForged: true,
    forgedMaterial: mat.id,
  };
}
