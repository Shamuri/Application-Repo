export type GamePhase =
  | 'TITLE_MENU'
  | 'ISEKAI_PROLOGUE'
  | 'GUILD_HALL'
  | 'DUNGEON_EXPLORE'
  | 'COMBAT_INITIATIVE'
  | 'COMBAT_ACTIVE'
  | 'VICTORY_RUN'
  | 'GAME_OVER';

export type LayoutMode = 'auto' | 'portrait' | 'landscape';

export type OriginClassId = 'astral_blade' | 'chronomage' | 'rift_stalker';

export type StatKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export type StatsBlock = Record<StatKey, number>;

export type TimeOfDay = 'Dawn' | 'Day' | 'Dusk' | 'Night';
export type WeatherKind = 'Clear' | 'Misty Rain' | 'Ash Storm' | 'Starfall';

export interface WorldEnvironment {
  turnCount: number;
  dayNumber: number;
  timeOfDay: TimeOfDay;
  weather: WeatherKind;
}

export type Rarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythic';

export type EquipSlot =
  | 'MainHand'
  | 'OffHand'
  | 'Helm'
  | 'Armor'
  | 'Boots'
  | 'Amulet'
  | 'Ring';

export type ItemCategory = EquipSlot | 'Consumable' | 'Relic';

export type TownId = 'oakhaven' | 'silvermist' | 'emberforge';

export type ShopKind = 'armory' | 'apothecary' | 'reliquary';

export type ArmorMaterialId =
  | 'tempered_steel'
  | 'silvermist_weave'
  | 'obsidian_plate'
  | 'astral_mythril';

export type ArmorCrestId = 'bulwark' | 'precision' | 'arcana' | 'shadowstep';

export type ActorPose = 'idle' | 'walk' | 'crouch' | 'lie_down' | 'bow' | 'converse';
export type ActorFacing = 'left' | 'right';

export interface Item {
  id: string;
  name: string;
  rarity: Rarity;
  category: ItemCategory;
  slot?: EquipSlot;
  description: string;
  value: number;
  damageDice?: string;
  hitBonus?: number;
  acBonus?: number;
  attackRange?: number;
  scalingStat?: StatKey;
  statBonuses?: Partial<StatsBlock>;
  healAmount?: number;
  manaAmount?: number;
  critRange?: number;
  isCustomForged?: boolean;
  forgedMaterial?: ArmorMaterialId;
  weaponTier?: number;
  baseName?: string;
  baseDamageDice?: string;
  isRation?: boolean;
}

export type SkillDiscipline =
  | 'magical'
  | 'fighting'
  | 'monk'
  | 'archer'
  | 'swordsman';

export interface Skill {
  id: string;
  name: string;
  mpCost: number;
  range: number;
  damageDice: string;
  scalingStat: StatKey;
  hitBonus: number;
  description: string;
  effect: 'damage' | 'heal' | 'aoe' | 'stun' | 'sneak' | 'taunt';
  advantage?: boolean;
  unlockLevel: number;
  discipline?: SkillDiscipline;
  tier?: 1 | 2 | 3 | 4;
  goldCost?: number;
  requiredLevel?: number;
  prerequisiteSkillId?: string;
  grantsShield?: boolean;
  skillLevel?: number;
  baseDamageDice?: string;
  baseMpCost?: number;
}

export interface AppearanceConfig {
  cloakColor: string;
  hairColor: string;
  sigilColor: string;
  skinTone?: string;
  hairStyle: 'swept' | 'hooded' | 'braided' | 'crest';
  armorStyle?: 'warden' | 'arcane' | 'shadow';
  mark: 'sigil' | 'scar' | 'circlet';
}

export interface PlayerCharacter {
  name: string;
  classId: OriginClassId;
  className: string;
  appearance: AppearanceConfig;
  level: number;
  xp: number;
  xpToNext: number;
  statPoints: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  baseStats: StatsBlock;
  gold: number;
  forgeShards?: number;
  currentTownId?: TownId;
  deepestFloorByTown?: Partial<Record<TownId, number>>;
  guildRankIndex: number;
  guildXp: number;
  deepestFloor: number;
  totalKills: number;
  equipment: Partial<Record<EquipSlot, Item>>;
  inventory: Item[];
  stashItems?: Item[];
  tavernSuiteReserved?: Partial<Record<TownId, boolean>>;
  skills: Skill[];
  x: number;
  y: number;
  shieldTurns: number;
  corrodedTurns: number;
}

export interface Companion {
  id: 'thorne' | 'lyra' | 'nyx' | string;
  name: string;
  title: string;
  role: 'Vanguard Tank' | 'Arcane Pyromancer' | 'Shadow Striker' | 'Recruited Ally';
  portrait: string;
  personality: string;
  recruited: boolean;
  inParty: boolean;
  affinity: number;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  ac: number;
  stats: StatsBlock;
  weaponDice: string;
  hitBonus: number;
  attackRange: number;
  scalingStat: StatKey;
  skills: Skill[];
  x: number;
  y: number;
  recruitCost: number;
  recruitDc: number;
  backstory: string;
  isDungeonAlly?: boolean;
  enemyArchetype?: EnemyArchetype;
  powerScore?: number;
  equipment?: Partial<Record<EquipSlot, Item>>;
}

export type EnemyArchetype =
  | 'goblin_skirmisher'
  | 'crypt_skeleton'
  | 'mire_slime'
  | 'cult_acolyte'
  | 'stone_gargoyle'
  | 'shadow_stalker'
  | 'mimic'
  | 'bone_sovereign'
  | 'abyssal_warden';

export interface Enemy {
  id: string;
  archetype: EnemyArchetype;
  name: string;
  isBoss: boolean;
  level: number;
  hp: number;
  maxHp: number;
  ac: number;
  stats: StatsBlock;
  hitBonus: number;
  damageDice: string;
  attackRange: number;
  xpReward: number;
  goldReward: number;
  x: number;
  y: number;
  stunnedTurns: number;
  aggro: boolean;
  telegraph?: string;
  chargingSpecial?: boolean;
  negotiable?: boolean;
}

export type TileKind =
  | 'VOID'
  | 'WALL'
  | 'FLOOR'
  | 'CORRIDOR'
  | 'DOOR'
  | 'CONCEALED_DOOR'
  | 'CARPET'
  | 'PILLAR'
  | 'BRAZIER'
  | 'WATER'
  | 'STAIRS_UP'
  | 'STAIRS_DOWN'
  | 'TRAP'
  | 'TRAP_DISARMED'
  | 'SHRINE'
  | 'SHRINE_USED';

export type DungeonTrapKind =
  | 'SPIKE_PLATE'
  | 'POISON_DART'
  | 'PENDULUM_BLADE'
  | 'ARCANE_RUNE';

export interface DungeonTrap {
  id: string;
  x: number;
  y: number;
  kind: DungeonTrapKind;
  name: string;
  dc: number;
  disarmStat: 'DEX' | 'INT';
  damageDice: string;
  revealed: boolean;
  disarmed: boolean;
}

export interface SecretRoomInfo {
  id: string;
  doorX: number;
  doorY: number;
  roomX: number;
  roomY: number;
  roomWidth: number;
  roomHeight: number;
  discovered: boolean;
  opened: boolean;
}

export interface DungeonChest {
  id: string;
  x: number;
  y: number;
  opened: boolean;
  locked: boolean;
  gold: number;
  forgeShards?: number;
  items: Item[];
  isMimic?: boolean;
  discoveredMimic?: boolean;
}

export interface DungeonRoom {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  role: 'ENTRANCE' | 'COMBAT' | 'TREASURE' | 'SHRINE' | 'BOSS';
  name?: string;
  architecture?: 'gatehouse' | 'colonnade' | 'cistern' | 'sanctum' | 'treasury' | 'crypt';
  center: { x: number; y: number };
}

export type DungeonTheme = 'catacombs' | 'obsidian_keep' | 'sunken_abbey';

export interface DungeonFloor {
  floorNumber: number;
  difficulty: number;
  townId?: TownId;
  dungeonName?: string;
  theme?: DungeonTheme;
  width: number;
  height: number;
  tiles: TileKind[][];
  explored: boolean[][];
  visible: boolean[][];
  rooms: DungeonRoom[];
  enemies: Enemy[];
  chests: DungeonChest[];
  traps?: DungeonTrap[];
  secretRooms?: SecretRoomInfo[];
  spawnPoint: { x: number; y: number };
  stairsDownPoint: { x: number; y: number };
}

export type ActorKind = 'player' | 'companion' | 'enemy';

export interface InitiativeEntry {
  actorId: string;
  actorKind: ActorKind;
  name: string;
  d20Roll: number;
  dexMod: number;
  total: number;
  portrait?: string;
}

export interface DiceRollSnapshot {
  id: string;
  label: string;
  dieType: 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';
  rolls: number[];
  modifier: number;
  total: number;
  targetAc?: number;
  isCrit?: boolean;
  isFumble?: boolean;
  hit?: boolean;
  advantageMode?: 'normal' | 'advantage' | 'disadvantage';
  damageDice?: string;
  damageRolls?: number[];
  damageModifier?: number;
  damageTotal?: number;
  timestamp: number;
}

export type CombatLogKind =
  | 'initiative'
  | 'hit'
  | 'crit'
  | 'miss'
  | 'fumble'
  | 'heal'
  | 'skill'
  | 'loot'
  | 'level'
  | 'trap'
  | 'decision'
  | 'system';

export interface CombatLogEntry {
  id: string;
  round?: number;
  kind: CombatLogKind;
  actor: string;
  summary: string;
  statDetail?: string;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'miss' | 'gold' | 'xp';
}

export type CombatVfxKind = 'spell' | 'fire' | 'shadow' | 'heal' | 'slash' | 'enemy_hit';

export interface CombatVfxEvent {
  id: string;
  kind: CombatVfxKind;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  splashCoords?: Array<{ x: number; y: number }>;
  isCrit?: boolean;
  hit?: boolean;
}

export interface BountyQuest {
  id: string;
  title: string;
  description: string;
  type: 'kills' | 'floor' | 'boss';
  townId?: TownId;
  requiredRankIndex?: number;
  target: number;
  progress: number;
  rewardGold: number;
  rewardGuildXp: number;
  rewardShards?: number;
  completed: boolean;
  claimed: boolean;
}

export interface DialogueMessage {
  id: string;
  sender: 'player' | 'npc';
  text: string;
  mood?: string;
}

export interface DecisionChoice {
  id: string;
  label: string;
  description: string;
  checkStat?: StatKey;
  dc?: number;
  goldCost?: number;
  outcomeType:
    | 'recruit_enemy'
    | 'bribe_pass'
    | 'shrine_blessing'
    | 'disarm_chest'
    | 'attack_now'
    | 'probe_mimic'
    | 'disarm_trap'
    | 'open_secret_door';
}

export interface DecisionEvent {
  id: string;
  title: string;
  kicker: string;
  narrative: string;
  enemyId?: string;
  chestId?: string;
  tileX?: number;
  tileY?: number;
  choices: DecisionChoice[];
}

export interface MusicMotif {
  title: string;
  bpm: number;
  rootMidi: number;
  scaleIntervals: number[];
  mood: string;
}
