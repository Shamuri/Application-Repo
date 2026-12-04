import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DecisionModal } from './components/DecisionModal';
import { DialogueModal, DialogueTarget } from './components/DialogueModal';
import { DungeonView } from './components/DungeonView';
import { EquipmentModal } from './components/EquipmentModal';
import { FastTravelModal } from './components/FastTravelModal';
import { GuildHall } from './components/GuildHall';
import { IsekaiPrologue } from './components/IsekaiPrologue';
import { PauseMenuModal } from './components/PauseMenuModal';
import { SkillAcademyModal } from './components/SkillAcademyModal';
import { SoundtrackModal } from './components/SoundtrackModal';
import { JourneyMapModal } from './components/JourneyMapModal';
import { RadioTalkShowModal } from './components/RadioTalkShowModal';
import { TitleScreen } from './components/TitleScreen';
import {
  DUNGEON_CATACOMB_BG,
  ENEMY_TEMPLATES,
  GUILD_RANKS,
  INITIAL_BOUNTIES,
  INITIAL_COMPANIONS,
  ORIGIN_CLASSES,
  TOWNS,
  generateTownBountyPool,
  isSkillAllowedForClass,
} from './data/gameData';
import { soundFx } from './engine/audio';
import { haptics } from './engine/haptics';
import {
  computeDerivedPlayerStats,
  executeCompanionAidHeal,
  executeCompanionTurn,
  executeEnemyTurn,
  nextLogId,
  resolvePlayerHeal,
  resolvePlayerStrike,
  rollAbilitySkillCheck,
  rollForInitiativePhase,
  upgradeSkillLevel,
} from './engine/combat';
import { getMod, rollDiceFormula, rollDie } from './engine/dice';
import {
  computeVisibility,
  findNearestFreeCompanionTile,
  findPathBFS,
  generateDungeonFloor,
  getStairTileCoords,
  isWalkableTile,
  resolvePartyPositions,
  scaleDiceFormula,
  tileDistance,
} from './engine/dungeon';
import {
  computeSalvageShards,
  createConsumable,
  createStarterEquipment,
  generateProceduralItem,
  generateTownShopStock,
  temperWeaponTier,
} from './engine/loot';
import { TownOverworldChest, TownOverworldDungeonPortal, TownRoamingMonster } from './engine/town';
import {
  AppearanceConfig,
  BountyQuest,
  CombatLogEntry,
  CombatVfxEvent,
  CombatVfxKind,
  Companion,
  DecisionChoice,
  DecisionEvent,
  DiceRollSnapshot,
  DungeonFloor,
  Enemy,
  EquipSlot,
  FloatingText,
  GamePhase,
  InitiativeEntry,
  Item,
  LayoutMode,
  OriginClassId,
  PlayerCharacter,
  ShopKind,
  Skill,
  StatKey,
  TimeOfDay,
  TownId,
  WeatherKind,
  WorldEnvironment,
} from './types/game';

const SAVE_KEY = 'ashenveil_chronicle_save_v1';
const LAYOUT_KEY = 'emberhearth_layout_mode';
const MAX_ACTIVE_COMPANIONS = 3; // Protagonist + 3 companions = max 4 participating members
const TIMES: TimeOfDay[] = ['Dawn', 'Day', 'Dusk', 'Night'];
const WEATHERS: WeatherKind[] = ['Clear', 'Misty Rain', 'Ash Storm', 'Starfall'];

function computeEnemyPower(e: Enemy): number {
  return e.maxHp + e.ac * 4 + e.level * 6 + e.hitBonus * 3;
}

function computeCompanionPower(c: Companion): number {
  return c.powerScore ?? c.maxHp + c.ac * 4 + c.level * 6 + c.hitBonus * 3;
}

function sanitizeCompanions(list: Companion[]): Companion[] {
  const guildMembers = list.filter((c) => !c.isDungeonAlly);
  const swornMonsters = list.filter((c) => c.isDungeonAlly);
  if (swornMonsters.length <= 1) return [...guildMembers, ...swornMonsters];
  const strongest = swornMonsters.reduce((best, cur) =>
    computeCompanionPower(cur) > computeCompanionPower(best) ? cur : best
  );
  return [...guildMembers, strongest];
}

interface PersistedSave {
  player: PlayerCharacter;
  companions: Companion[];
  shopStocks?: Record<ShopKind, Item[]>;
  currentTownId?: TownId;
  bounties: BountyQuest[];
  env: WorldEnvironment;
  lastSavedAt: number;
}

function buildAllTownShops(
  townId: TownId,
  level: number,
  deepestFloor: number,
  guildRankIndex: number
): Record<ShopKind, Item[]> {
  return {
    armory: generateTownShopStock(townId, 'armory', level, deepestFloor, guildRankIndex),
    apothecary: generateTownShopStock(townId, 'apothecary', level, deepestFloor, guildRankIndex),
    reliquary: generateTownShopStock(townId, 'reliquary', level, deepestFloor, guildRankIndex),
  };
}

function createInitialPlayer(
  name: string,
  classId: OriginClassId,
  appearance: AppearanceConfig
): PlayerCharacter {
  const tpl = ORIGIN_CLASSES.find((c) => c.id === classId) ?? ORIGIN_CLASSES[0];
  const starter = createStarterEquipment(classId);
  return {
    name,
    classId,
    className: tpl.name,
    appearance,
    level: 1,
    xp: 0,
    xpToNext: 100,
    statPoints: 0,
    hp: tpl.baseHp,
    maxHp: tpl.baseHp,
    mp: tpl.baseMp,
    maxMp: tpl.baseMp,
    baseStats: { ...tpl.stats },
    gold: 130,
    forgeShards: 5,
    currentTownId: 'oakhaven',
    deepestFloorByTown: { oakhaven: 1, silvermist: 1, emberforge: 1 },
    guildRankIndex: 0,
    guildXp: 0,
    deepestFloor: 1,
    totalKills: 0,
    equipment: starter.equipment,
    inventory: starter.inventory,
    stashItems: [],
    tavernSuiteReserved: {},
    skills: tpl.skills,
    x: 0,
    y: 0,
    shieldTurns: 0,
    corrodedTurns: 0,
  };
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [currentTownId, setCurrentTownId] = useState<TownId>('oakhaven');
  const [player, setPlayer] = useState<PlayerCharacter>(() =>
    createInitialPlayer('Kaelen', 'astral_blade', {
      cloakColor: '#242B38',
      hairColor: '#9E4B2F',
      sigilColor: '#D4A359',
      hairStyle: 'hooded',
      mark: 'sigil',
    })
  );
  const [companions, setCompanions] = useState<Companion[]>(() =>
    INITIAL_COMPANIONS.map((c) => ({ ...c }))
  );
  const [shopStocks, setShopStocks] = useState<Record<ShopKind, Item[]>>(() =>
    buildAllTownShops('oakhaven', 1, 1, 0)
  );
  const [bounties, setBounties] = useState<BountyQuest[]>(() =>
    INITIAL_BOUNTIES.map((b) => ({ ...b }))
  );
  const [env, setEnv] = useState<WorldEnvironment>({
    turnCount: 0,
    dayNumber: 1,
    timeOfDay: 'Dawn',
    weather: 'Clear',
  });
  const [floor, setFloor] = useState<DungeonFloor | null>(null);
  const [exploredMilestones, setExploredMilestones] = useState<Set<number>>(new Set());
  const [clearedOverworldIds, setClearedOverworldIds] = useState<Set<string>>(() => new Set());

  // Combat Engine State
  const [initiativeOrder, setInitiativeOrder] = useState<InitiativeEntry[]>([]);
  const [activeTurnIndex, setActiveTurnIndex] = useState(0);
  const [combatRound, setCombatRound] = useState(1);
  const [playerActionUsed, setPlayerActionUsed] = useState(false);
  const [playerMovesLeft, setPlayerMovesLeft] = useState(3);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [tapTargetTile, setTapTargetTile] = useState<{ x: number; y: number } | null>(null);
  const [tapPathQueue, setTapPathQueue] = useState<Array<{ x: number; y: number }>>([]);
  const [pendingAttackEnemyId, setPendingAttackEnemyId] = useState<string | null>(null);
  const [lastDiceRoll, setLastDiceRoll] = useState<DiceRollSnapshot | null>(null);
  const [combatLogs, setCombatLogs] = useState<CombatLogEntry[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [combatVfx, setCombatVfx] = useState<CombatVfxEvent[]>([]);

  // Overlays & Audio
  const [showEquipment, setShowEquipment] = useState(false);
  const [showFastTravel, setShowFastTravel] = useState(false);
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showSoundtrack, setShowSoundtrack] = useState(false);
  const [showTalkShow, setShowTalkShow] = useState(false);
  const [showJourneyMap, setShowJourneyMap] = useState(false);
  const [showSkillAcademy, setShowSkillAcademy] = useState(false);
  const [dialogueTarget, setDialogueTarget] = useState<DialogueTarget | null>(null);
  const [decisionEvent, setDecisionEvent] = useState<DecisionEvent | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_KEY);
      if (saved === 'auto' || saved === 'portrait' || saved === 'landscape') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const [viewportIsLandscape, setViewportIsLandscape] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth > window.innerHeight && window.innerHeight <= 560;
  });
  const [hasSave, setHasSave] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(SAVE_KEY));
    } catch {
      return false;
    }
  });
  const [showMiniMap, setShowMiniMap] = useState<boolean>(() => {
    try {
      return localStorage.getItem('emberhearth_show_minimap') !== 'false';
    } catch {
      return true;
    }
  });

  const handleToggleMiniMap = useCallback(() => {
    setShowMiniMap((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('emberhearth_show_minimap', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const aiTimerRef = useRef<number | null>(null);
  const userToggledMusicRef = useRef(false);

  // Listen to phone orientation / landscape viewport size changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(orientation: landscape) and (max-height: 560px)');
    const syncOrientation = () => {
      setViewportIsLandscape(
        mq.matches || (window.innerWidth > window.innerHeight && window.innerHeight <= 560)
      );
    };
    syncOrientation();
    mq.addEventListener?.('change', syncOrientation);
    window.addEventListener('resize', syncOrientation);
    return () => {
      mq.removeEventListener?.('change', syncOrientation);
      window.removeEventListener('resize', syncOrientation);
    };
  }, []);

  const isLandscapeActive =
    layoutMode === 'landscape'
      ? true
      : layoutMode === 'portrait'
        ? false
        : viewportIsLandscape;

  const handleCycleLayoutMode = useCallback(() => {
    setLayoutMode((prev) => {
      const next: LayoutMode =
        prev === 'auto' ? 'landscape' : prev === 'landscape' ? 'portrait' : 'auto';
      try {
        localStorage.setItem(LAYOUT_KEY, next);
      } catch {
        // ignore storage errors
      }
      try {
        const orientationApi = (
          screen as unknown as {
            orientation?: { lock?: (mode: string) => Promise<void>; unlock?: () => void };
          }
        ).orientation;
        if (next === 'auto') {
          orientationApi?.unlock?.();
        } else {
          orientationApi?.lock?.(next)?.catch?.(() => {});
        }
      } catch {
        // ignore unsupported browser lock
      }
      return next;
    });
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, []);

  const persistSave = useCallback(
    (
      nextPlayer = player,
      nextComps = companions,
      nextBounties = bounties,
      nextEnv = env,
      nextTown = currentTownId,
      nextShopStocks = shopStocks
    ) => {
      try {
        const now = Date.now();
        const payload: PersistedSave = {
          player: { ...nextPlayer, currentTownId: nextTown },
          companions: nextComps,
          shopStocks: nextShopStocks,
          currentTownId: nextTown,
          bounties: nextBounties,
          env: nextEnv,
          lastSavedAt: now,
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        setLastSavedAt(now);
        setHasSave(true);
      } catch {
        // Storage full or disabled
      }
    },
    [bounties, companions, currentTownId, env, player, shopStocks]
  );

  // Autosave whenever core progression changes outside title
  useEffect(() => {
    if (phase !== 'TITLE_MENU' && phase !== 'ISEKAI_PROLOGUE') {
      persistSave();
    }
  }, [
    phase,
    currentTownId,
    player.level,
    player.gold,
    player.forgeShards,
    player.deepestFloor,
    player.inventory.length,
    player.stashItems?.length,
    player.tavernSuiteReserved,
    companions,
    bounties,
    persistSave,
  ]);

  const triggerAreaFade = useCallback((action: () => void) => {
    setTransitioning(true);
    window.setTimeout(() => {
      action();
      window.setTimeout(() => setTransitioning(false), 140);
    }, 140);
  }, []);

  const pushLog = useCallback((entry: CombatLogEntry | CombatLogEntry[]) => {
    const arr = Array.isArray(entry) ? entry : [entry];
    setCombatLogs((prev) => [...prev.slice(-80), ...arr]);
  }, []);

  const pushFloat = useCallback((ft: FloatingText | FloatingText[]) => {
    const arr = Array.isArray(ft) ? ft : [ft];
    setFloatingTexts((prev) => [...prev, ...arr]);
    window.setTimeout(() => {
      const ids = new Set(arr.map((a) => a.id));
      setFloatingTexts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 950);
  }, []);

  const pushVfx = useCallback((vfx: CombatVfxEvent | CombatVfxEvent[]) => {
    const arr = Array.isArray(vfx) ? vfx : [vfx];
    setCombatVfx((prev) => [...prev, ...arr]);
    window.setTimeout(() => {
      const ids = new Set(arr.map((a) => a.id));
      setCombatVfx((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 680);
  }, []);

  const advanceWorldClock = useCallback((steps = 1) => {
    setEnv((prev) => {
      const nextTurn = prev.turnCount + steps;
      const watchIdx = Math.floor(nextTurn / 18) % 4;
      const nextDay = 1 + Math.floor(nextTurn / 72);
      const nextTime = TIMES[watchIdx];
      let nextWeather = prev.weather;
      if (Math.floor(nextTurn / 18) !== Math.floor(prev.turnCount / 18)) {
        nextWeather =
          nextTime === 'Night' && Math.random() < 0.45
            ? 'Starfall'
            : WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      }
      return {
        turnCount: nextTurn,
        dayNumber: nextDay,
        timeOfDay: nextTime,
        weather: nextWeather,
      };
    });
  }, []);

  const applyXpAndRewards = useCallback(
    (xpGain: number, goldGain: number, droppedItem?: Item | null, bossKilled = false, killsDelta = 0) => {
      setPlayer((prev) => {
        let xp = prev.xp + xpGain;
        let level = prev.level;
        let xpToNext = prev.xpToNext;
        let maxHp = prev.maxHp;
        let hp = prev.hp;
        let maxMp = prev.maxMp;
        let mp = prev.mp;
        let statPoints = prev.statPoints;
        const tpl = ORIGIN_CLASSES.find((c) => c.id === prev.classId) ?? ORIGIN_CLASSES[0];
        let leveledUp = false;

        while (xp >= xpToNext) {
          xp -= xpToNext;
          level += 1;
          xpToNext = Math.round(xpToNext * 1.55);
          const baseHpGain = level <= 5 ? Math.ceil(tpl.hitDie / 2) + 1 : Math.ceil(tpl.hitDie / 2);
          const hpGain = Math.max(4, baseHpGain + Math.min(3, getMod(prev.baseStats.CON)));
          const mpGain = prev.classId === 'chronomage' ? 4 : 2;
          maxHp += hpGain;
          hp = maxHp;
          maxMp += mpGain;
          mp = maxMp;
          statPoints += 1;
          leveledUp = true;
        }

        if (leveledUp) {
          soundFx.playLevelUp();
          haptics.levelUp();
          pushLog({
            id: nextLogId(),
            kind: 'level',
            actor: prev.name,
            summary: `LEVEL UP! ${prev.name} reached Level ${level}! (+1 Attribute Point, HP/MP restored)`,
          });
        }

        const nextInventory =
          droppedItem && prev.inventory.length < 24
            ? [...prev.inventory, droppedItem]
            : prev.inventory;

        return {
          ...prev,
          xp,
          level,
          xpToNext,
          maxHp,
          hp,
          maxMp,
          mp,
          statPoints,
          gold: prev.gold + goldGain,
          totalKills: prev.totalKills + killsDelta,
          inventory: nextInventory,
        };
      });

      if (killsDelta > 0 || bossKilled) {
        setBounties((prev) =>
          prev.map((b) => {
            if (b.claimed) return b;
            let progress = b.progress;
            if (b.type === 'kills') progress += killsDelta;
            if (b.type === 'boss' && bossKilled) progress += 1;
            return {
              ...b,
              progress,
              completed: progress >= b.target,
            };
          })
        );
      }

      if (xpGain > 0) {
        setCompanions((prev) =>
          prev.map((c) =>
            c.inParty && c.hp > 0
              ? { ...c, level: Math.max(c.level, player.level) }
              : c
          )
        );
      }
    },
    [player.level, pushLog]
  );

  // Sync AI Music scene
  const hasActiveBossCombat = Boolean(
    floor?.enemies.some((e) => e.hp > 0 && e.aggro && e.isBoss)
  );
  useEffect(() => {
    const scene =
      phase === 'TITLE_MENU' || phase === 'ISEKAI_PROLOGUE'
        ? 'title'
        : phase === 'GUILD_HALL'
        ? 'guild'
        : phase === 'COMBAT_ACTIVE' || phase === 'COMBAT_INITIATIVE'
        ? 'combat'
        : 'dungeon';
    soundFx.setDungeonTheme(
      phase === 'GUILD_HALL' || phase === 'TITLE_MENU' || phase === 'ISEKAI_PROLOGUE' || !floor
        ? null
        : floor.theme ?? 'catacombs'
    );
    if (phase !== 'GUILD_HALL') {
      soundFx.setIndoorState(false, false);
    }
    soundFx.setScene(scene, env.weather, env.timeOfDay, { isBoss: hasActiveBossCombat });
  }, [env.timeOfDay, env.weather, floor, hasActiveBossCombat, phase]);

  const buildMimicEnemy = useCallback(
    (chestX: number, chestY: number, chestId: string, floorNumber: number, difficulty: number): Enemy => {
      const tpl = ENEMY_TEMPLATES.mimic;
      const maxHp = Math.round(tpl.baseHp * (0.95 + difficulty * 0.48));
      const ac = Math.min(22, tpl.baseAc + Math.floor((difficulty - 1) * 1.35));
      const hitBonus = tpl.hitBonus + Math.floor((difficulty - 1) * 1.45);
      const damageDice = scaleDiceFormula(tpl.damageDice, Math.floor((difficulty - 1) * 1.35));
      return {
        id: `mimic_${chestId}_${Date.now()}`,
        archetype: 'mimic',
        name: tpl.name,
        isBoss: false,
        level: Math.max(1, Math.round(floorNumber * difficulty)),
        hp: maxHp,
        maxHp,
        ac,
        stats: { ...tpl.stats },
        hitBonus,
        damageDice,
        attackRange: tpl.range,
        xpReward: Math.round(tpl.xp * (0.9 + difficulty * 0.22)),
        goldReward: Math.round(tpl.gold * (0.9 + difficulty * 0.22)),
        x: chestX,
        y: chestY,
        stunnedTurns: 0,
        aggro: true,
      };
    },
    []
  );

  const runPerceptionScan = useCallback(
    (targetFloor: DungeonFloor, px: number, py: number, curPlayer: PlayerCharacter) => {
      const derived = computeDerivedPlayerStats(curPlayer);
      const wisMod = getMod(derived.totalStats.WIS);
      const classBonus = curPlayer.classId === 'rift_stalker' ? 2 : 0;
      const passivePerception = 10 + wisMod + Math.floor(derived.proficiency) + classBonus;
      const logs: CombatLogEntry[] = [];
      const floats: FloatingText[] = [];

      for (const trap of targetFloor.traps ?? []) {
        if (trap.revealed) continue;
        const dist = tileDistance(px, py, trap.x, trap.y);
        if (dist <= 3 && (passivePerception >= trap.dc || (dist <= 1 && passivePerception + 2 >= trap.dc))) {
          trap.revealed = true;
          logs.push({
            id: nextLogId(),
            kind: 'trap',
            actor: 'Perception',
            summary: `[Perception ${passivePerception}] Spotted hidden ${trap.name} (${trap.disarmStat} DC ${trap.dc})!`,
          });
          floats.push({ id: nextLogId(), x: trap.x, y: trap.y, text: 'TRAP SPOTTED!', tone: 'xp' });
        }
      }

      for (const sr of targetFloor.secretRooms ?? []) {
        if (sr.discovered) continue;
        const dist = tileDistance(px, py, sr.doorX, sr.doorY);
        if (dist <= 3 && (passivePerception >= 12 || (dist <= 1 && passivePerception >= 10))) {
          sr.discovered = true;
          logs.push({
            id: nextLogId(),
            kind: 'decision',
            actor: 'Perception',
            summary: `[Perception ${passivePerception}] Draft blowing through loose masonry—a concealed secret door!`,
          });
          floats.push({ id: nextLogId(), x: sr.doorX, y: sr.doorY, text: 'SECRET SEAM!', tone: 'xp' });
        }
      }

      for (const chest of targetFloor.chests) {
        if (chest.opened || !chest.isMimic || chest.discoveredMimic) continue;
        const dist = tileDistance(px, py, chest.x, chest.y);
        if (dist <= 2 && (passivePerception >= 13 || (dist <= 1 && passivePerception >= 11))) {
          chest.discoveredMimic = true;
          logs.push({
            id: nextLogId(),
            kind: 'trap',
            actor: 'Perception',
            summary: `[Perception ${passivePerception}] That chest's iron clasps are breathing—suspected Mimic!`,
          });
          floats.push({ id: nextLogId(), x: chest.x, y: chest.y, text: 'MIMIC?!', tone: 'damage' });
        }
      }

      if (logs.length > 0) pushLog(logs);
      if (floats.length > 0) pushFloat(floats);
    },
    [pushFloat, pushLog]
  );

  const enterFloor = useCallback(
    (targetFloorNum: number, townIdOverride?: TownId) => {
      const targetTown = townIdOverride ?? floor?.townId ?? currentTownId;
      triggerAreaFade(() => {
        const nextFloor = generateDungeonFloor(targetFloorNum, targetTown, player.level);
        const visRadius = env.weather === 'Ash Storm' ? 5 : 6;
        computeVisibility(nextFloor, nextFloor.spawnPoint.x, nextFloor.spawnPoint.y, visRadius);

        setPlayer((prev) => {
          const nextDeepest = Math.max(prev.deepestFloor, targetFloorNum);
          const prevTownDeepest = prev.deepestFloorByTown?.[targetTown] ?? 1;
          return {
            ...prev,
            x: nextFloor.spawnPoint.x,
            y: nextFloor.spawnPoint.y,
            deepestFloor: nextDeepest,
            deepestFloorByTown: {
              ...(prev.deepestFloorByTown ?? {}),
              [targetTown]: Math.max(prevTownDeepest, targetFloorNum),
            },
          };
        });

        // Position active companions safely around entrance (never on stairs, enemies, or stacked)
        setCompanions((prev) => {
          const revived = prev.map((c) => (c.inParty ? { ...c, hp: Math.max(1, c.hp) } : c));
          return resolvePartyPositions(nextFloor, nextFloor.spawnPoint, revived, nextFloor.enemies, {
            repositionAllNearPlayer: true,
          });
        });

        setBounties((prev) =>
          prev.map((b) => {
            if (b.type !== 'floor' || b.claimed) return b;
            const progress = Math.max(b.progress, targetFloorNum);
            return { ...b, progress, completed: progress >= b.target };
          })
        );

        setFloor(nextFloor);
        runPerceptionScan(nextFloor, nextFloor.spawnPoint.x, nextFloor.spawnPoint.y, player);
        setExploredMilestones(new Set());
        setInitiativeOrder([]);
        setSelectedSkill(null);
        setTapTargetTile(null);
        setTapPathQueue([]);
        setPendingAttackEnemyId(null);
        setPhase('DUNGEON_EXPLORE');
        pushLog({
          id: nextLogId(),
          kind: 'system',
          actor: TOWNS[targetTown].dungeonName,
          summary: `Entered ${TOWNS[targetTown].dungeonName} Floor ${targetFloorNum} (Difficulty ${nextFloor.difficulty}x · ${env.timeOfDay}, ${env.weather}).`,
        });

        if (musicEnabled) {
          soundFx.requestAiMotif('dungeon', targetFloorNum, env.weather, env.timeOfDay);
        }
      });
    },
    [
      currentTownId,
      env.timeOfDay,
      env.weather,
      floor?.townId,
      musicEnabled,
      player,
      pushLog,
      runPerceptionScan,
      triggerAreaFade,
    ]
  );

  // Calculate exploration % & reward thorough exploration
  const exploredPct = useMemo(() => {
    if (!floor) return 0;
    let totalWalkable = 0;
    let totalExplored = 0;
    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        if (isWalkableTile(floor.tiles[y][x])) {
          totalWalkable += 1;
          if (floor.explored[y][x]) totalExplored += 1;
        }
      }
    }
    return totalWalkable > 0 ? Math.round((totalExplored / totalWalkable) * 100) : 0;
  }, [floor]);

  useEffect(() => {
    if (!floor) return;
    if (exploredPct >= 50 && !exploredMilestones.has(50)) {
      setExploredMilestones((s) => new Set(s).add(50));
      applyXpAndRewards(30, 25);
      pushLog({
        id: nextLogId(),
        kind: 'loot',
        actor: 'Cartographer Bonus',
        summary: `50% of Floor ${floor.floorNumber} charted! +30 XP, +25 Gold.`,
      });
    }
    if (exploredPct >= 85 && !exploredMilestones.has(85)) {
      setExploredMilestones((s) => new Set(s).add(85));
      const bonusRelic = generateProceduralItem(floor.floorNumber, {
        minRarity: 'Rare',
        luckBonus: 18,
      });
      applyXpAndRewards(60, 50, bonusRelic);
      soundFx.playLevelUp();
      pushLog({
        id: nextLogId(),
        kind: 'loot',
        actor: 'Cartographer Mastery',
        summary: `85%+ of Floor ${floor.floorNumber} surveyed! +60 XP, +50 Gold, found [${bonusRelic.rarity}] ${bonusRelic.name}!`,
      });
    }
  }, [applyXpAndRewards, exploredMilestones, exploredPct, floor, pushLog]);

  // Trigger Roll for Initiative when visible enemies spot the party
  const startCombatWithEnemies = useCallback(
    (currentFloor: DungeonFloor, currentPlayer: PlayerCharacter, currentComps: Companion[]) => {
      const visibleAggro = currentFloor.enemies.filter(
        (e) => e.hp > 0 && currentFloor.visible[e.y]?.[e.x]
      );
      if (visibleAggro.length === 0) return false;

      const updatedEnemies = currentFloor.enemies.map((e) =>
        visibleAggro.some((v) => v.id === e.id) ? { ...e, aggro: true } : e
      );
      const nextFloor = { ...currentFloor, enemies: updatedEnemies };
      const sanitizedComps = resolvePartyPositions(nextFloor, currentPlayer, currentComps, updatedEnemies);
      setFloor(nextFloor);
      setCompanions(sanitizedComps);

      soundFx.playDiceRoll();
      const initResult = rollForInitiativePhase(
        currentPlayer,
        sanitizedComps,
        updatedEnemies.filter((e) => e.aggro && e.hp > 0)
      );
      setInitiativeOrder(initResult.order);
      setActiveTurnIndex(0);
      setCombatRound(1);
      setPlayerActionUsed(false);
      setPlayerMovesLeft(3);
      setLastDiceRoll(initResult.diceSnapshot);
      pushLog(initResult.logs);
      setPhase('COMBAT_INITIATIVE');
      return true;
    },
    [pushLog]
  );

  // Advance turn queue automatically for AI companions and enemies
  const advanceTurnQueue = useCallback(
    (
      nextIdx: number,
      nextRound: number,
      order: InitiativeEntry[],
      curFloor: DungeonFloor,
      curPlayer: PlayerCharacter,
      curComps: Companion[]
    ) => {
      const livingActorIds = new Set<string>(['player']);
      curComps.forEach((c) => {
        if (c.inParty && c.hp > 0) livingActorIds.add(c.id);
      });
      curFloor.enemies.forEach((e) => {
        if (e.hp > 0 && e.aggro) livingActorIds.add(e.id);
      });

      const activeEnemiesRemaining = curFloor.enemies.some((e) => e.hp > 0 && e.aggro);
      if (!activeEnemiesRemaining) {
        setPhase('DUNGEON_EXPLORE');
        setInitiativeOrder([]);
        setSelectedSkill(null);
        pushLog({
          id: nextLogId(),
          kind: 'system',
          actor: 'Combat',
          summary: 'All engaged foes vanquished! Exploration resumes.',
        });
        return;
      }

      // Find next living actor in turn order
      let idx = nextIdx;
      let round = nextRound;
      let guard = 0;
      while (guard < order.length + 2) {
        if (idx >= order.length) {
          idx = 0;
          round += 1;
        }
        if (livingActorIds.has(order[idx].actorId)) {
          break;
        }
        idx += 1;
        guard += 1;
      }

      setActiveTurnIndex(idx);
      setCombatRound(round);

      const actor = order[idx];
      if (!actor) return;

      if (actor.actorKind === 'player') {
        setPlayerActionUsed(false);
        setPlayerMovesLeft(3);
        setPlayer((p) => ({
          ...p,
          shieldTurns: Math.max(0, p.shieldTurns - 1),
          corrodedTurns: Math.max(0, p.corrodedTurns - 1),
        }));
        return;
      }

      // AI Companion or Enemy turn after crisp 420ms beat
      aiTimerRef.current = window.setTimeout(() => {
        if (actor.actorKind === 'companion') {
          const comp = curComps.find((c) => c.id === actor.actorId);
          if (!comp || comp.hp <= 0) {
            advanceTurnQueue(idx + 1, round, order, curFloor, curPlayer, curComps);
            return;
          }
          const res = executeCompanionTurn(
            comp,
            curPlayer,
            curComps,
            curFloor.enemies,
            curFloor,
            round
          );
          if (res.vfx) {
            if (res.vfx.kind === 'heal') soundFx.playHeal();
            else if (res.vfx.kind === 'spell' || res.vfx.kind === 'fire') soundFx.playSpell();
            pushVfx(res.vfx);
          }
          if (res.diceSnapshot) {
            soundFx.playDiceRoll();
            if (res.diceSnapshot.isCrit) soundFx.playCrit();
            else if (res.diceSnapshot.hit) soundFx.playHit();
            else soundFx.playMiss();
            setLastDiceRoll(res.diceSnapshot);
          }
          if (res.logs.length > 0) pushLog(res.logs);
          if (res.floats.length > 0) pushFloat(res.floats);

          const nextComps = res.updatedCompanions;
          const nextFloor = { ...curFloor, enemies: res.updatedEnemies };
          setCompanions(nextComps);
          setPlayer(res.updatedPlayer);
          setFloor(nextFloor);
          if (res.xpGained > 0 || res.goldGained > 0) {
            applyXpAndRewards(res.xpGained, res.goldGained, null, false, 1);
          }
          advanceTurnQueue(idx + 1, round, order, nextFloor, res.updatedPlayer, nextComps);
        } else {
          const enemy = curFloor.enemies.find((e) => e.id === actor.actorId);
          if (!enemy || enemy.hp <= 0) {
            advanceTurnQueue(idx + 1, round, order, curFloor, curPlayer, curComps);
            return;
          }
          const res = executeEnemyTurn(
            enemy,
            curPlayer,
            curComps,
            curFloor.enemies,
            curFloor,
            round
          );
          if (res.vfx) {
            pushVfx(res.vfx);
          }
          if (res.diceSnapshot) {
            soundFx.playDiceRoll();
            if (res.diceSnapshot.isCrit) soundFx.playCrit();
            else if (res.diceSnapshot.hit) soundFx.playHit();
            else soundFx.playMiss();
            setLastDiceRoll(res.diceSnapshot);
          }
          if (res.logs.length > 0) pushLog(res.logs);
          if (res.floats.length > 0) pushFloat(res.floats);

          const nextEnemies = curFloor.enemies.map((e) =>
            e.id === enemy.id ? res.updatedEnemy : e
          );
          const nextFloor = { ...curFloor, enemies: nextEnemies };
          setFloor(nextFloor);
          setPlayer(res.updatedPlayer);
          setCompanions(res.updatedCompanions);

          if (res.updatedPlayer.hp <= 0) {
            setPhase('GAME_OVER');
            return;
          }
          advanceTurnQueue(idx + 1, round, order, nextFloor, res.updatedPlayer, res.updatedCompanions);
        }
      }, 420);
    },
    [applyXpAndRewards, pushFloat, pushLog, pushVfx]
  );

  const handlePlayerMove = useCallback(
    (nx: number, ny: number) => {
      if (!floor) return;
      if (phase === 'COMBAT_INITIATIVE') return;
      if (phase === 'COMBAT_ACTIVE') {
        const cur = initiativeOrder[activeTurnIndex];
        if (!cur || cur.actorId !== 'player' || playerMovesLeft <= 0) return;
      }

      if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) return;
      const tile = floor.tiles[ny][nx];
      if (!isWalkableTile(tile)) return;

      const enemyOnTile = floor.enemies.find((e) => e.hp > 0 && e.x === nx && e.y === ny);
      if (enemyOnTile) return;

      soundFx.playStep();
      haptics.step();
      advanceWorldClock(1);

      const nextFloor: DungeonFloor = {
        ...floor,
        tiles: floor.tiles.map((r) => [...r]),
        explored: floor.explored.map((r) => [...r]),
        visible: floor.visible.map((r) => [...r]),
        chests: floor.chests.map((c) => ({ ...c })),
        traps: floor.traps?.map((t) => ({ ...t })),
        secretRooms: floor.secretRooms?.map((sr) => ({ ...sr })),
        enemies: floor.enemies.map((e) => ({ ...e })),
      };

      const visRadius = env.weather === 'Ash Storm' ? 5 : 6;
      computeVisibility(nextFloor, nx, ny, visRadius);

      let nextPlayer: PlayerCharacter = { ...player, x: nx, y: ny };
      if (env.weather === 'Starfall' && env.turnCount % 4 === 0) {
        nextPlayer.mp = Math.min(nextPlayer.maxMp, nextPlayer.mp + 1);
      }

      runPerceptionScan(nextFloor, nx, ny, nextPlayer);

      // Check Trap trigger (hidden or revealed armed traps)
      const steppedTrap = nextFloor.traps?.find((t) => !t.disarmed && t.x === nx && t.y === ny);
      if (steppedTrap || nextFloor.tiles[ny][nx] === 'TRAP') {
        const trapName = steppedTrap?.name ?? 'Pressure-Plate Trap';
        const baseDc = steppedTrap?.dc ?? (env.weather === 'Misty Rain' ? 10 : 12);
        const dc = steppedTrap?.revealed ? Math.max(8, baseDc - 3) : baseDc;
        const check = rollAbilitySkillCheck(nextPlayer, 'DEX', dc, `${trapName} Evasion`);
        setLastDiceRoll(check.diceSnapshot);
        pushLog(check.log);
        if (steppedTrap) {
          steppedTrap.revealed = true;
          steppedTrap.disarmed = true;
        }
        if (nextFloor.tiles[ny][nx] === 'TRAP') {
          nextFloor.tiles[ny][nx] = 'TRAP_DISARMED';
        }
        if (!check.success) {
          const dmg = steppedTrap
            ? Math.max(2, rollDiceFormula(steppedTrap.damageDice).total)
            : rollDie(6) + floor.floorNumber;
          nextPlayer.hp = Math.max(1, nextPlayer.hp - dmg);
          soundFx.playHit();
          haptics.hit();
          pushFloat({
            id: nextLogId(),
            x: nx,
            y: ny,
            text: `-${dmg} ${steppedTrap?.kind === 'POISON_DART' ? 'VENOM' : 'TRAP'}`,
            tone: 'damage',
          });
        } else {
          applyXpAndRewards(18, 0);
          pushFloat({ id: nextLogId(), x: nx, y: ny, text: 'EVADED +18XP', tone: 'xp' });
        }
      }

      // Check Chest pickup OR Mimic Surprise Ambush!
      const chest = nextFloor.chests.find((c) => !c.opened && c.x === nx && c.y === ny);
      let spawnedMimicAmbush = false;
      if (chest) {
        chest.opened = true;
        if (chest.isMimic) {
          const mimicEnemy = buildMimicEnemy(
            chest.x,
            chest.y,
            chest.id,
            nextFloor.floorNumber,
            nextFloor.difficulty
          );
          nextFloor.enemies.push(mimicEnemy);
          soundFx.playCrit();
          haptics.crit();
          spawnedMimicAmbush = true;
          pushLog({
            id: nextLogId(),
            kind: 'trap',
            actor: 'Mimic Ambush',
            summary: 'The treasure chest snaps open with razor teeth — a Voracious Mimic ambushes you!',
          });
          pushFloat({ id: nextLogId(), x: nx, y: ny, text: 'MIMIC AMBUSH!', tone: 'damage' });
        } else {
          soundFx.playCoin();
          const itemsText = chest.items.map((i) => `[${i.rarity}] ${i.name}`).join(', ');
          const shardGain = chest.forgeShards ?? 0;
          nextPlayer.gold += chest.gold;
          nextPlayer.forgeShards = (nextPlayer.forgeShards ?? 0) + shardGain;
          nextPlayer.inventory = [
            ...nextPlayer.inventory,
            ...chest.items.slice(0, Math.max(0, 24 - nextPlayer.inventory.length)),
          ];
          pushLog({
            id: nextLogId(),
            kind: 'loot',
            actor: 'Treasure Chest',
            summary: `Opened chest: +${chest.gold} Gold${shardGain > 0 ? `, +${shardGain} Shards` : ''}${itemsText ? `, ${itemsText}` : ''}!`,
          });
          pushFloat({
            id: nextLogId(),
            x: nx,
            y: ny,
            text: shardGain > 0 ? `+${chest.gold}g · +${shardGain} Shards` : `+${chest.gold}g`,
            tone: 'gold',
          });
        }
      }

      // Check Shrine interaction -> Decision Modal!
      if (nextFloor.tiles[ny][nx] === 'SHRINE') {
        setDecisionEvent({
          id: `shrine_${nx}_${ny}`,
          title: 'Astral Waystone Shrine',
          kicker: 'Dungeon Encounter · Decision',
          narrative:
            'A crystalline obelisk hums softly beneath the stone vault. Its runes respond to the Astral Sigil on your collar.',
          tileX: nx,
          tileY: ny,
          choices: [
            {
              id: 'shrine_heal',
              label: 'Rest by the Sanctuary Light',
              description: 'Safely restore 45% HP and 50% MP.',
              outcomeType: 'shrine_blessing',
            },
            {
              id: 'shrine_arcana',
              label: 'Channel Rift Resonance (INT Check)',
              description: 'Attempt to siphon latent Astral power for XP and a Relic.',
              checkStat: 'INT',
              dc: 12,
              outcomeType: 'disarm_chest',
            },
          ],
        });
      }

      // Companions follow cleanly outside combat without ever overlapping player, stairs, enemies, or each other
      let nextComps = companions;
      if (phase === 'DUNGEON_EXPLORE') {
        const occupied = new Set<string>([`${nx},${ny}`]);
        nextFloor.enemies.forEach((e) => {
          if (e.hp > 0) occupied.add(`${e.x},${e.y}`);
        });
        const stairs = getStairTileCoords(nextFloor);

        nextComps = companions.map((c) => {
          if (!c.inParty) return c;
          const key = `${c.x},${c.y}`;
          const tileAtComp = nextFloor.tiles[c.y]?.[c.x] ?? 'VOID';
          const needsMove =
            tileDistance(nx, ny, c.x, c.y) > 2 ||
            occupied.has(key) ||
            stairs.has(key) ||
            !isWalkableTile(tileAtComp);

          if (!needsMove) {
            occupied.add(key);
            return c;
          }

          const freeTile = findNearestFreeCompanionTile(nextFloor, nx, ny, occupied, true);
          occupied.add(`${freeTile.x},${freeTile.y}`);
          return {
            ...c,
            x: freeTile.x,
            y: freeTile.y,
          };
        });
        setCompanions(nextComps);
      } else if (phase === 'COMBAT_ACTIVE') {
        setPlayerMovesLeft((m) => Math.max(0, m - 1));
      }

      setPlayer(nextPlayer);
      setFloor(nextFloor);

      if (phase === 'DUNGEON_EXPLORE' || spawnedMimicAmbush) {
        startCombatWithEnemies(nextFloor, nextPlayer, nextComps);
      }
    },
    [
      activeTurnIndex,
      advanceWorldClock,
      applyXpAndRewards,
      buildMimicEnemy,
      companions,
      env.turnCount,
      env.weather,
      floor,
      initiativeOrder,
      phase,
      player,
      playerMovesLeft,
      pushFloat,
      pushLog,
      runPerceptionScan,
      startCombatWithEnemies,
    ]
  );

  // Keyboard WASD / Arrow movement + E Equipment + Space End Turn + Esc Pause Menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (dialogueTarget) setDialogueTarget(null);
        else if (decisionEvent) setDecisionEvent(null);
        else if (showEquipment) setShowEquipment(false);
        else if (showFastTravel) setShowFastTravel(false);
        else if (phase !== 'TITLE_MENU' && phase !== 'ISEKAI_PROLOGUE') {
          setShowPauseMenu((v) => !v);
        }
        return;
      }

      if (showPauseMenu || showEquipment || showFastTravel || dialogueTarget || decisionEvent) {
        return;
      }

      if (phase === 'DUNGEON_EXPLORE' || phase === 'COMBAT_ACTIVE') {
        if (e.key === 'e' || e.key === 'E') {
          setShowEquipment(true);
          return;
        }
        if (e.key === ' ' && phase === 'COMBAT_ACTIVE') {
          e.preventDefault();
          const cur = initiativeOrder[activeTurnIndex];
          if (cur?.actorId === 'player' && floor) {
            advanceTurnQueue(activeTurnIndex + 1, combatRound, initiativeOrder, floor, player, companions);
          }
          return;
        }
        let dx = 0;
        let dy = 0;
        if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') dy = -1;
        else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') dy = 1;
        else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') dx = -1;
        else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') dx = 1;
        else if (e.key === 'Enter' && floor && phase === 'DUNGEON_EXPLORE') {
          if (player.x === floor.stairsDownPoint.x && player.y === floor.stairsDownPoint.y) {
            enterFloor(floor.floorNumber + 1);
          }
          return;
        }
        if (dx !== 0 || dy !== 0) {
          e.preventDefault();
          setTapPathQueue([]);
          setTapTargetTile(null);
          setPendingAttackEnemyId(null);
          handlePlayerMove(player.x + dx, player.y + dy);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTurnIndex,
    advanceTurnQueue,
    combatRound,
    companions,
    decisionEvent,
    dialogueTarget,
    enterFloor,
    floor,
    handlePlayerMove,
    initiativeOrder,
    phase,
    player,
    showEquipment,
    showFastTravel,
    showPauseMenu,
  ]);

  const executePlayerAttack = useCallback(
    (enemy: Enemy) => {
      if (!floor || phase !== 'COMBAT_ACTIVE') return;
      const cur = initiativeOrder[activeTurnIndex];
      if (!cur || cur.actorId !== 'player' || playerActionUsed) return;

      const derived = computeDerivedPlayerStats(player);
      const range = selectedSkill ? selectedSkill.range : derived.attackRange;
      if (tileDistance(player.x, player.y, enemy.x, enemy.y) > range) {
        pushLog({
          id: nextLogId(),
          round: combatRound,
          kind: 'system',
          actor: player.name,
          summary: `${enemy.name} is out of range (${range} tile${range > 1 ? 's' : ''}). Move closer or switch weapon.`,
        });
        return;
      }

      if (selectedSkill && selectedSkill.effect === 'heal') {
        return;
      }

      const nextPlayer = { ...player };
      const activeSkill =
        selectedSkill && isSkillAllowedForClass(selectedSkill, player.classId)
          ? selectedSkill
          : null;
      if (activeSkill) {
        if (nextPlayer.mp < activeSkill.mpCost) return;
        nextPlayer.mp -= activeSkill.mpCost;
      }

      soundFx.playDiceRoll();
      if (activeSkill) {
        soundFx.playSpell();
      }
      const result = resolvePlayerStrike(
        nextPlayer,
        enemy,
        combatRound,
        activeSkill ?? undefined,
        companions
      );

      if (result.outcome.isCrit) {
        soundFx.playCrit();
        haptics.crit();
      } else if (result.outcome.hit) {
        soundFx.playHit();
        if (activeSkill) haptics.spell();
        else haptics.hit();
      } else {
        soundFx.playMiss();
      }

      setLastDiceRoll(result.outcome.diceSnapshot);
      pushLog([result.outcome.log, ...result.extraLogs]);
      pushFloat(result.outcome.floatingText);

      let updatedEnemies = floor.enemies.map((e) =>
        e.id === enemy.id ? result.updatedEnemy : e
      );

      let extraXp = result.xpGained;
      let extraGold = result.goldGained;
      let bossKilled = Boolean(result.outcome.defeatedEnemy?.isBoss);
      let kills = result.outcome.defeatedEnemy ? 1 : 0;

      const splashCoords: Array<{ x: number; y: number }> = [];
      if (activeSkill?.effect === 'aoe' && result.outcome.hit) {
        const nearby = updatedEnemies.filter(
          (e) =>
            e.id !== enemy.id &&
            e.hp > 0 &&
            tileDistance(enemy.x, enemy.y, e.x, e.y) <= 2
        );
        for (const splash of nearby) {
          splashCoords.push({ x: splash.x, y: splash.y });
          const splashDmg = Math.max(2, Math.floor(result.outcome.damage * 0.55));
          const newHp = Math.max(0, splash.hp - splashDmg);
          updatedEnemies = updatedEnemies.map((e) =>
            e.id === splash.id ? { ...e, hp: newHp, aggro: true } : e
          );
          pushFloat({
            id: nextLogId(),
            x: splash.x,
            y: splash.y,
            text: `-${splashDmg}`,
            tone: 'damage',
          });
          if (newHp <= 0) {
            extraXp += splash.xpReward;
            extraGold += splash.goldReward;
            kills += 1;
            if (splash.isBoss) bossKilled = true;
          }
        }
      }

      const vfxKind: CombatVfxKind = activeSkill
        ? activeSkill.id.includes('fire') ||
          activeSkill.name.toLowerCase().includes('fire') ||
          activeSkill.name.toLowerCase().includes('cataclysm') ||
          activeSkill.name.toLowerCase().includes('sunburst')
          ? 'fire'
          : activeSkill.effect === 'sneak'
          ? 'shadow'
          : (activeSkill.discipline === 'swordsman' || activeSkill.discipline === 'fighting') &&
            activeSkill.range <= 2
          ? 'slash'
          : 'spell'
        : player.classId === 'chronomage' || derived.attackRange >= 3
        ? 'spell'
        : 'slash';

      pushVfx({
        id: nextLogId(),
        kind: vfxKind,
        fromX: player.x,
        fromY: player.y,
        toX: enemy.x,
        toY: enemy.y,
        splashCoords: splashCoords.length > 0 ? splashCoords : undefined,
        isCrit: result.outcome.isCrit,
        hit: result.outcome.hit,
      });

      const nextFloor = { ...floor, enemies: updatedEnemies };
      setFloor(nextFloor);
      setPlayer(nextPlayer);
      setSelectedSkill(null);
      setPlayerActionUsed(true);

      if (extraXp > 0 || extraGold > 0 || result.lootDropped) {
        applyXpAndRewards(extraXp, extraGold, result.lootDropped, bossKilled, kills);
      }

      const anyAggroAlive = updatedEnemies.some((e) => e.hp > 0 && e.aggro);
      if (!anyAggroAlive) {
        setPhase('DUNGEON_EXPLORE');
        setInitiativeOrder([]);
        pushLog({
          id: nextLogId(),
          kind: 'system',
          actor: 'Combat',
          summary: 'Encounter cleared!',
        });
      }
    },
    [
      activeTurnIndex,
      applyXpAndRewards,
      combatRound,
      companions,
      floor,
      initiativeOrder,
      phase,
      player,
      playerActionUsed,
      pushFloat,
      pushLog,
      pushVfx,
      selectedSkill,
    ]
  );

  // Tap-to-pathfind stepper for mobile touch gameplay
  useEffect(() => {
    const blockedByModal =
      showPauseMenu || showEquipment || showFastTravel || Boolean(dialogueTarget) || Boolean(decisionEvent);
    const isPlayerCombatTurn =
      phase === 'COMBAT_ACTIVE' &&
      initiativeOrder[activeTurnIndex]?.actorId === 'player' &&
      playerMovesLeft > 0;
    const canStep = Boolean(floor) && !blockedByModal && (phase === 'DUNGEON_EXPLORE' || isPlayerCombatTurn);

    if (!canStep) {
      if (tapPathQueue.length > 0 || tapTargetTile || pendingAttackEnemyId) {
        setTapPathQueue([]);
        setTapTargetTile(null);
        setPendingAttackEnemyId(null);
      }
      return;
    }

    if (tapPathQueue.length === 0) {
      if (pendingAttackEnemyId && floor && phase === 'COMBAT_ACTIVE') {
        const targetEnemy = floor.enemies.find((e) => e.id === pendingAttackEnemyId && e.hp > 0);
        setPendingAttackEnemyId(null);
        setTapTargetTile(null);
        if (targetEnemy && !playerActionUsed) {
          executePlayerAttack(targetEnemy);
        }
      } else if (tapTargetTile) {
        setTapTargetTile(null);
      }
      return;
    }

    const timer = window.setTimeout(() => {
      const [nextStep, ...rest] = tapPathQueue;
      setTapPathQueue(rest);
      handlePlayerMove(nextStep.x, nextStep.y);
    }, 110);

    return () => window.clearTimeout(timer);
  }, [
    activeTurnIndex,
    decisionEvent,
    dialogueTarget,
    executePlayerAttack,
    floor,
    handlePlayerMove,
    initiativeOrder,
    pendingAttackEnemyId,
    phase,
    playerActionUsed,
    playerMovesLeft,
    showEquipment,
    showFastTravel,
    showPauseMenu,
    tapPathQueue,
    tapTargetTile,
  ]);

  // Gentle patrolling for un-aggroed dungeon monsters during exploration
  useEffect(() => {
    if (
      phase !== 'DUNGEON_EXPLORE' ||
      !floor ||
      showPauseMenu ||
      showEquipment ||
      showFastTravel ||
      Boolean(dialogueTarget) ||
      Boolean(decisionEvent) ||
      tapPathQueue.length > 0
    ) {
      return;
    }

    const patrolTimer = window.setInterval(() => {
      setFloor((prevFloor) => {
        if (!prevFloor) return prevFloor;
        const occupied = new Set<string>();
        occupied.add(`${player.x},${player.y}`);
        companions.forEach((c) => {
          if (c.inParty && c.hp > 0) occupied.add(`${c.x},${c.y}`);
        });
        prevFloor.enemies.forEach((e) => {
          if (e.hp > 0) occupied.add(`${e.x},${e.y}`);
        });

        let movedAny = false;
        const nextEnemies = prevFloor.enemies.map((e) => {
          if (e.hp <= 0 || e.aggro || e.isBoss) return e;
          if (tileDistance(player.x, player.y, e.x, e.y) < 5) return e;
          if (Math.random() > 0.55) return e;

          const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
          ].sort(() => Math.random() - 0.5);

          for (const d of dirs) {
            const nx = e.x + d.dx;
            const ny = e.y + d.dy;
            if (nx < 1 || ny < 1 || nx >= prevFloor.width - 1 || ny >= prevFloor.height - 1) continue;
            const tile = prevFloor.tiles[ny]?.[nx] ?? 'VOID';
            if (!isWalkableTile(tile)) continue;
            if (tile === 'TRAP' || tile === 'STAIRS_DOWN' || tile === 'STAIRS_UP' || tile === 'SHRINE') continue;
            if (prevFloor.traps?.some((t) => !t.disarmed && t.x === nx && t.y === ny)) continue;
            if (occupied.has(`${nx},${ny}`)) continue;
            if (tileDistance(player.x, player.y, nx, ny) < 4) continue;
            occupied.delete(`${e.x},${e.y}`);
            occupied.add(`${nx},${ny}`);
            movedAny = true;
            return { ...e, x: nx, y: ny };
          }
          return e;
        });

        return movedAny ? { ...prevFloor, enemies: nextEnemies } : prevFloor;
      });
    }, 3100);

    return () => window.clearInterval(patrolTimer);
  }, [
    companions,
    decisionEvent,
    dialogueTarget,
    floor,
    phase,
    player.x,
    player.y,
    showEquipment,
    showFastTravel,
    showPauseMenu,
    tapPathQueue.length,
  ]);

  const executePlayerHealTarget = useCallback(
    (targetKind: 'player' | 'companion', companionId?: string, skillOverride?: Skill) => {
      const healSkill = skillOverride ?? selectedSkill;
      if (!healSkill || healSkill.effect !== 'heal') return;
      if (!isSkillAllowedForClass(healSkill, player.classId)) return;
      if (phase === 'COMBAT_ACTIVE') {
        const cur = initiativeOrder[activeTurnIndex];
        if (!cur || cur.actorId !== 'player' || playerActionUsed) return;
      }
      if (player.mp < healSkill.mpCost) return;

      const targetComp =
        targetKind === 'companion'
          ? companions.find((c) => c.id === companionId && c.inParty && c.hp > 0)
          : undefined;
      if (targetKind === 'companion' && !targetComp) return;

      const maxHealRange = Math.max(healSkill.range, 3);
      if (
        targetComp &&
        tileDistance(player.x, player.y, targetComp.x, targetComp.y) > maxHealRange
      ) {
        pushLog({
          id: nextLogId(),
          round: combatRound,
          kind: 'system',
          actor: player.name,
          summary: `${targetComp.name} is outside ${healSkill.name} range (${maxHealRange} tiles).`,
        });
        return;
      }

      const res = resolvePlayerHeal(player, healSkill, targetKind, targetComp, combatRound);
      soundFx.playHeal();
      setPlayer(res.updatedPlayer);
      if (res.updatedCompanion) {
        setCompanions((prev) =>
          prev.map((c) => (c.id === res.updatedCompanion!.id ? res.updatedCompanion! : c))
        );
      }
      pushVfx(res.vfx);
      pushLog(res.logs);
      pushFloat(res.floats);
      if (phase === 'COMBAT_ACTIVE') {
        setPlayerActionUsed(true);
      }
      setSelectedSkill(null);
    },
    [
      activeTurnIndex,
      combatRound,
      companions,
      initiativeOrder,
      phase,
      player,
      playerActionUsed,
      pushFloat,
      pushLog,
      pushVfx,
      selectedSkill,
    ]
  );

  const handleCompanionAidHeal = useCallback(
    (companionId: string, preferredTargetId?: 'player' | string) => {
      const comp = companions.find((c) => c.id === companionId && c.inParty && c.hp > 0);
      if (!comp) return;
      if (phase === 'COMBAT_ACTIVE') {
        pushLog({
          id: nextLogId(),
          round: combatRound,
          kind: 'system',
          actor: comp.name,
          summary: `${comp.name} automatically tends party wounds during their combat turn.`,
        });
        return;
      }
      const res = executeCompanionAidHeal(comp, player, companions, combatRound, preferredTargetId);
      if (res.healedAmount <= 0) {
        pushLog({
          id: nextLogId(),
          round: combatRound,
          kind: 'system',
          actor: comp.name,
          summary: `${comp.name} needs enough MP or a nearby wounded party member to channel healing.`,
        });
        return;
      }
      soundFx.playHeal();
      setCompanions(res.updatedCompanions);
      setPlayer(res.updatedPlayer);
      if (res.vfx) pushVfx(res.vfx);
      pushLog(res.logs);
      pushFloat(res.floats);
    },
    [combatRound, companions, phase, player, pushFloat, pushLog, pushVfx]
  );

  const handleTileClick = (tx: number, ty: number) => {
    if (!floor) return;
    if (phase === 'COMBAT_INITIATIVE') return;

    if (selectedSkill && selectedSkill.effect === 'heal') {
      if (tx === player.x && ty === player.y) {
        executePlayerHealTarget('player');
        return;
      }
      const allyAtTile = companions.find(
        (c) => c.inParty && c.hp > 0 && c.x === tx && c.y === ty
      );
      if (allyAtTile) {
        executePlayerHealTarget('companion', allyAtTile.id);
        return;
      }
    }

    const enemy = floor.enemies.find((e) => e.hp > 0 && e.x === tx && e.y === ty);
    if (enemy) {
      setTapPathQueue([]);
      setTapTargetTile(null);
      setPendingAttackEnemyId(null);

      if (phase === 'DUNGEON_EXPLORE') {
        startCombatWithEnemies(floor, player, companions);
        return;
      }
      if (phase === 'COMBAT_ACTIVE') {
        const cur = initiativeOrder[activeTurnIndex];
        if (!cur || cur.actorId !== 'player' || playerActionUsed) return;

        const derived = computeDerivedPlayerStats(player);
        const range = selectedSkill ? selectedSkill.range : derived.attackRange;
        if (tileDistance(player.x, player.y, enemy.x, enemy.y) <= range) {
          executePlayerAttack(enemy);
          return;
        }

        if (playerMovesLeft > 0) {
          const blocked = new Set<string>(
            floor.enemies.filter((e) => e.hp > 0).map((e) => `${e.x},${e.y}`)
          );
          const fullPath = findPathBFS(floor, player.x, player.y, enemy.x, enemy.y, blocked, false);
          const approachSteps = fullPath.slice(0, -1).slice(0, playerMovesLeft);
          if (approachSteps.length > 0) {
            setTapTargetTile({ x: enemy.x, y: enemy.y });
            setPendingAttackEnemyId(enemy.id);
            setTapPathQueue(approachSteps);
            return;
          }
        }

        pushLog({
          id: nextLogId(),
          round: combatRound,
          kind: 'system',
          actor: player.name,
          summary: `${enemy.name} is out of range (${range} tile${range > 1 ? 's' : ''}). Move closer or switch weapon.`,
        });
        return;
      }
    }

    // Tap stairs while already standing on them to descend seamlessly
    if (
      phase === 'DUNGEON_EXPLORE' &&
      tx === player.x &&
      ty === player.y &&
      floor.tiles[ty]?.[tx] === 'STAIRS_DOWN'
    ) {
      enterFloor(floor.floorNumber + 1);
      return;
    }

    if (phase === 'COMBAT_ACTIVE') {
      const cur = initiativeOrder[activeTurnIndex];
      if (!cur || cur.actorId !== 'player' || playerMovesLeft <= 0) return;
    }

    if (!floor.explored[ty]?.[tx] || !isWalkableTile(floor.tiles[ty][tx])) return;

    setPendingAttackEnemyId(null);

    // Immediate single-step orthogonal tap
    if (Math.abs(player.x - tx) + Math.abs(player.y - ty) === 1) {
      setTapPathQueue([]);
      setTapTargetTile(null);
      handlePlayerMove(tx, ty);
      return;
    }

    const blocked = new Set<string>(
      floor.enemies.filter((e) => e.hp > 0).map((e) => `${e.x},${e.y}`)
    );
    const path = findPathBFS(floor, player.x, player.y, tx, ty, blocked, true);
    if (path.length === 0) return;

    const cappedPath = phase === 'COMBAT_ACTIVE' ? path.slice(0, playerMovesLeft) : path;
    if (cappedPath.length === 0) return;

    const dest = cappedPath[cappedPath.length - 1];
    setTapTargetTile({ x: dest.x, y: dest.y });
    setTapPathQueue(cappedPath);
  };

  const handleSelectSkill = (skill: Skill | null) => {
    if (skill && !isSkillAllowedForClass(skill, player.classId)) {
      pushLog({
        id: nextLogId(),
        kind: 'system',
        actor: player.name,
        summary: `${player.className} cannot utilize ${skill.name}.`,
      });
      setSelectedSkill(null);
      return;
    }
    setSelectedSkill(skill);
  };

  const handleUseQuickPotion = () => {
    const potIdx = player.inventory.findIndex(
      (i) => i.category === 'Consumable' && (i.healAmount ?? 0) > 0
    );
    if (potIdx === -1) return;
    const pot = player.inventory[potIdx];
    const heal = pot.healAmount ?? 14;
    soundFx.playHeal();
    haptics.potion();
    setPlayer((prev) => {
      const nextInv = [...prev.inventory];
      nextInv.splice(potIdx, 1);
      return {
        ...prev,
        hp: Math.min(prev.maxHp, prev.hp + heal),
        mp: Math.min(prev.maxMp, prev.mp + (pot.manaAmount ?? 0)),
        inventory: nextInv,
      };
    });
    pushLog({
      id: nextLogId(),
      round: combatRound,
      kind: 'heal',
      actor: player.name,
      summary: `${player.name} drinks ${pot.name}, restoring ${heal} HP.`,
    });
    pushFloat({ id: nextLogId(), x: player.x, y: player.y, text: `+${heal} HP`, tone: 'heal' });
  };

  const handleUseQuickManaPotion = () => {
    const potIdx = player.inventory.findIndex(
      (i) => i.category === 'Consumable' && (i.manaAmount ?? 0) > 0
    );
    if (potIdx === -1) return;
    const pot = player.inventory[potIdx];
    const manaRestored = pot.manaAmount ?? 16;
    soundFx.playSpell();
    haptics.potion();
    setPlayer((prev) => {
      const nextInv = [...prev.inventory];
      nextInv.splice(potIdx, 1);
      return {
        ...prev,
        hp: Math.min(prev.maxHp, prev.hp + (pot.healAmount ?? 0)),
        mp: Math.min(prev.maxMp, prev.mp + manaRestored),
        inventory: nextInv,
      };
    });
    pushLog({
      id: nextLogId(),
      round: combatRound,
      kind: 'heal',
      actor: player.name,
      summary: `${player.name} drinks ${pot.name}, restoring ${manaRestored} MP.`,
    });
    pushFloat({ id: nextLogId(), x: player.x, y: player.y, text: `+${manaRestored} MP`, tone: 'heal' });
  };

  const returnToGuildHall = useCallback(
    (restoreVitals = false) => {
      const departingAllies = companions.filter((c) => c.isDungeonAlly);
      triggerAreaFade(() => {
        setTapPathQueue([]);
        setTapTargetTile(null);
        setPendingAttackEnemyId(null);
        setInitiativeOrder([]);
        if (restoreVitals) {
          setPlayer((p) => ({ ...p, hp: p.maxHp, mp: p.maxMp, corrodedTurns: 0 }));
        }
        setCompanions((prev) =>
          prev
            .filter((c) => !c.isDungeonAlly)
            .map((c) => (restoreVitals ? { ...c, hp: c.maxHp, mp: c.maxMp } : c))
        );
        if (departingAllies.length > 0) {
          pushLog({
            id: nextLogId(),
            kind: 'decision',
            actor: 'Parley Pact',
            summary: `${departingAllies.map((a) => a.name).join(', ')} departed as you exited the dungeon for Oakhaven.`,
          });
        }
        setPhase('GUILD_HALL');
      });
    },
    [companions, pushLog, triggerAreaFade]
  );

  const handleParleyNearest = () => {
    if (!floor) return;
    const candidates = floor.enemies
      .filter((e) => e.hp > 0 && !e.isBoss && tileDistance(player.x, player.y, e.x, e.y) <= 2)
      .sort(
        (a, b) =>
          tileDistance(player.x, player.y, a.x, a.y) - tileDistance(player.x, player.y, b.x, b.y)
      );
    const target = candidates[0];
    if (!target) return;

    const existingAllies = companions.filter((c) => c.isDungeonAlly);
    const existingAlly =
      existingAllies.length > 0
        ? existingAllies.reduce((best, cur) =>
            computeCompanionPower(cur) > computeCompanionPower(best) ? cur : best
          )
        : undefined;
    const targetPower = computeEnemyPower(target);
    const existingPower = existingAlly ? computeCompanionPower(existingAlly) : 0;

    setDecisionEvent({
      id: `parley_${target.id}`,
      title: `Parley with ${target.name}`,
      kicker: 'Tactical Decision · Charisma Check',
      narrative: `${target.name} pauses mid-lunge, squinting at your glowing Astral Sigil—and your suspiciously well-oiled boots. You can fast-talk them into defecting until you return to town${
        existingAlly
          ? ` (currently retaining ${existingAlly.name}; only the mightiest monster stays)`
          : ''
      }, chuck gold at the problem, or settle it with steel.`,
      enemyId: target.id,
      choices: [
        {
          id: 'recruit',
          label: 'Persuade to Defect & Accompany Party',
          description:
            existingAlly && existingPower >= targetPower
              ? `Roll Charisma to sway ${target.name}. ${existingAlly.name} is stronger and will remain retained.`
              : `Roll Charisma to recruit ${target.name} until you exit the dungeon (max 1 sworn beast).`,
          checkStat: 'CHA',
          dc: 12 + Math.floor(target.level / 2),
          outcomeType: 'recruit_enemy',
        },
        {
          id: 'bribe',
          label: 'Toss Gold Bribe (25 Gold)',
          description: 'Pay off the creature to withdraw peacefully and grant XP.',
          goldCost: 25,
          outcomeType: 'bribe_pass',
        },
        {
          id: 'fight',
          label: 'Press the Attack',
          description: 'Break parley and return to combat.',
          outcomeType: 'attack_now',
        },
      ],
    });
  };

  const handleDecisionChoice = (choice: DecisionChoice) => {
    if (!decisionEvent) return;

    if (choice.outcomeType === 'attack_now') {
      setDecisionEvent(null);
      return;
    }

    if (choice.outcomeType === 'shrine_blessing' && floor) {
      soundFx.playHeal();
      setPlayer((prev) => ({
        ...prev,
        hp: Math.min(prev.maxHp, prev.hp + Math.round(prev.maxHp * 0.45)),
        mp: Math.min(prev.maxMp, prev.mp + Math.round(prev.maxMp * 0.5)),
      }));
      if (decisionEvent.tileX !== undefined && decisionEvent.tileY !== undefined) {
        const nextTiles = floor.tiles.map((r) => [...r]);
        nextTiles[decisionEvent.tileY][decisionEvent.tileX] = 'SHRINE_USED';
        setFloor({ ...floor, tiles: nextTiles });
      }
      pushLog({
        id: nextLogId(),
        kind: 'heal',
        actor: 'Astral Shrine',
        summary: 'Sanctuary light restores your vitality and mana.',
      });
      setDecisionEvent(null);
      return;
    }

    if (choice.outcomeType === 'disarm_chest' && floor) {
      const check = rollAbilitySkillCheck(player, choice.checkStat ?? 'INT', choice.dc ?? 12, 'Shrine Resonance');
      setLastDiceRoll(check.diceSnapshot);
      pushLog(check.log);
      if (decisionEvent.tileX !== undefined && decisionEvent.tileY !== undefined) {
        const nextTiles = floor.tiles.map((r) => [...r]);
        nextTiles[decisionEvent.tileY][decisionEvent.tileX] = 'SHRINE_USED';
        setFloor({ ...floor, tiles: nextTiles });
      }
      if (check.success) {
        soundFx.playCrit();
        const relic = generateProceduralItem(floor.floorNumber, { minRarity: 'Rare', luckBonus: 16 });
        applyXpAndRewards(45, 30, relic);
      } else {
        soundFx.playMiss();
      }
      setDecisionEvent(null);
      return;
    }

    if (choice.outcomeType === 'bribe_pass' && floor && decisionEvent.enemyId) {
      const cost = choice.goldCost ?? 25;
      if (player.gold < cost) return;
      soundFx.playCoin();
      const enemy = floor.enemies.find((e) => e.id === decisionEvent.enemyId);
      const updatedEnemies = floor.enemies.map((e) =>
        e.id === decisionEvent.enemyId ? { ...e, hp: 0, aggro: false } : e
      );
      setPlayer((p) => ({ ...p, gold: p.gold - cost }));
      setFloor({ ...floor, enemies: updatedEnemies });
      if (enemy) applyXpAndRewards(Math.round(enemy.xpReward * 0.7), 0);
      pushLog({
        id: nextLogId(),
        kind: 'decision',
        actor: player.name,
        summary: `Bribed ${enemy?.name ?? 'enemy'} with ${cost} Gold; they slip away into the dark.`,
      });
      if (!updatedEnemies.some((e) => e.hp > 0 && e.aggro)) {
        setPhase('DUNGEON_EXPLORE');
        setInitiativeOrder([]);
      }
      setDecisionEvent(null);
      return;
    }

    if (choice.outcomeType === 'recruit_enemy' && floor && decisionEvent.enemyId) {
      const enemy = floor.enemies.find((e) => e.id === decisionEvent.enemyId);
      if (!enemy) {
        setDecisionEvent(null);
        return;
      }
      const check = rollAbilitySkillCheck(
        player,
        'CHA',
        choice.dc ?? 13,
        `Recruit ${enemy.name}`
      );
      soundFx.playDiceRoll();
      setLastDiceRoll(check.diceSnapshot);
      pushLog(check.log);

      if (check.success) {
        soundFx.playLevelUp();
        const updatedEnemies = floor.enemies.map((e) =>
          e.id === enemy.id ? { ...e, hp: 0, aggro: false } : e
        );

        const newPower = computeEnemyPower(enemy);
        const existingAllies = companions.filter((c) => c.isDungeonAlly);
        const existingBest =
          existingAllies.length > 0
            ? existingAllies.reduce((best, cur) =>
                computeCompanionPower(cur) > computeCompanionPower(best) ? cur : best
              )
            : undefined;
        const existingPower = existingBest ? computeCompanionPower(existingBest) : 0;

        if (existingBest && existingPower >= newPower) {
          setCompanions((prev) => [...prev.filter((c) => !c.isDungeonAlly), existingBest]);
          pushLog({
            id: nextLogId(),
            kind: 'decision',
            actor: 'Parley Pact',
            summary: `${enemy.name} stepped aside! Only 1 monster may tag along, and stronger ${existingBest.name} remains your sworn ally.`,
          });
        } else {
          const scalingStat: StatKey =
            enemy.stats.INT > enemy.stats.STR
              ? 'INT'
              : enemy.stats.DEX > enemy.stats.STR
                ? 'DEX'
                : 'STR';
          const occupied = new Set<string>([`${player.x},${player.y}`]);
          updatedEnemies.forEach((e) => {
            if (e.hp > 0) occupied.add(`${e.x},${e.y}`);
          });
          companions.forEach((c) => {
            if (c.inParty && !c.isDungeonAlly) occupied.add(`${c.x},${c.y}`);
          });
          const safeSpot = findNearestFreeCompanionTile(floor, enemy.x, enemy.y, occupied, true);

          const newAlly: Companion = {
            id: `ally_${enemy.id}_${Date.now()}`,
            name: `${enemy.name}`,
            title: 'Sworn Dungeon Ally',
            role: 'Recruited Ally',
            portrait: companions[0]?.portrait ?? '/src/assets/images/companion_thorne_1796129931804.jpg',
            personality: 'Loyal dungeon creature swayed by your Charisma and Astral Sigil until you return to Oakhaven.',
            recruited: true,
            inParty: true,
            affinity: 70,
            level: enemy.level,
            hp: enemy.maxHp,
            maxHp: enemy.maxHp,
            mp: 12,
            maxMp: 12,
            ac: enemy.ac,
            stats: { ...enemy.stats },
            weaponDice: enemy.damageDice,
            hitBonus: enemy.hitBonus,
            attackRange: enemy.attackRange,
            scalingStat,
            skills: [],
            x: safeSpot.x,
            y: safeSpot.y,
            recruitCost: 0,
            recruitDc: 10,
            backstory: `Swore fealty to ${player.name} on Floor ${floor.floorNumber} until returning to town.`,
            isDungeonAlly: true,
            enemyArchetype: enemy.archetype,
            powerScore: newPower,
          };

          const replacedIds = new Set(existingAllies.map((a) => a.id));
          setCompanions((prev) => [...prev.filter((c) => !c.isDungeonAlly), newAlly]);
          setInitiativeOrder((prev) =>
            prev.filter((entry) => !replacedIds.has(entry.actorId) && entry.actorId !== enemy.id)
          );

          pushLog({
            id: nextLogId(),
            kind: 'decision',
            actor: 'Parley Pact',
            summary: existingBest
              ? `${enemy.name} (stronger) replaces ${existingBest.name} as your sole sworn beast!`
              : `${enemy.name} joins your party as your sole sworn beast until you return to town!`,
          });
        }

        setFloor({ ...floor, enemies: updatedEnemies });
        applyXpAndRewards(enemy.xpReward, 0);
        if (!updatedEnemies.some((e) => e.hp > 0 && e.aggro)) {
          setPhase('DUNGEON_EXPLORE');
          setInitiativeOrder([]);
        }
      } else {
        soundFx.playMiss();
      }
      setDecisionEvent(null);
    }
  };

  // Equipment handlers
  const handleEquipItem = (item: Item) => {
    if (!item.slot) return;
    soundFx.playStep();
    setPlayer((prev) => {
      const slot = item.slot!;
      const prevEquipped = prev.equipment[slot];
      const nextInventory = prev.inventory.filter((i) => i.id !== item.id);
      if (prevEquipped) nextInventory.push(prevEquipped);
      return {
        ...prev,
        equipment: { ...prev.equipment, [slot]: item },
        inventory: nextInventory,
      };
    });
  };

  const handleUnequipSlot = (slot: EquipSlot) => {
    setPlayer((prev) => {
      const eq = prev.equipment[slot];
      if (!eq || prev.inventory.length >= 24) return prev;
      const nextEq = { ...prev.equipment };
      delete nextEq[slot];
      return {
        ...prev,
        equipment: nextEq,
        inventory: [...prev.inventory, eq],
      };
    });
  };

  const handleUseConsumable = (item: Item) => {
    soundFx.playHeal();
    setPlayer((prev) => ({
      ...prev,
      hp: Math.min(prev.maxHp, prev.hp + (item.healAmount ?? 0)),
      mp: Math.min(prev.maxMp, prev.mp + (item.manaAmount ?? 0)),
      inventory: prev.inventory.filter((i) => i.id !== item.id),
    }));
  };

  const handleAllocateStat = (stat: StatKey) => {
    setPlayer((prev) => {
      if (prev.statPoints <= 0 || prev.baseStats[stat] >= 20) return prev;
      const nextHpMax = stat === 'CON' ? prev.maxHp + 2 : prev.maxHp;
      return {
        ...prev,
        statPoints: prev.statPoints - 1,
        maxHp: nextHpMax,
        hp: stat === 'CON' ? prev.hp + 2 : prev.hp,
        baseStats: { ...prev.baseStats, [stat]: prev.baseStats[stat] + 1 },
      };
    });
  };

  // Guild, Multi-Shop & Forge handlers
  const handleBuyItem = (item: Item, shopKind: ShopKind = 'armory') => {
    const derived = computeDerivedPlayerStats(player);
    const chaMod = getMod(derived.totalStats.CHA);
    const rankInfo = GUILD_RANKS[player.guildRankIndex] ?? GUILD_RANKS[0];
    const discount = Math.min(0.4, Math.max(0, chaMod * 0.04) + rankInfo.shopDiscountPct / 100);
    const price = Math.max(5, Math.round(item.value * 1.45 * (1 - discount)));
    if (player.gold < price || player.inventory.length >= 24) return;
    soundFx.playCoin();
    setPlayer((p) => ({
      ...p,
      gold: p.gold - price,
      inventory: [...p.inventory, item],
    }));
    if (item.category !== 'Consumable') {
      setShopStocks((prev) => ({
        ...prev,
        [shopKind]: prev[shopKind].filter((m) => m.id !== item.id),
      }));
    }
  };

  const handleForgeArmor = (forgedItem: Item, goldCost: number, shardCost: number) => {
    if (player.gold < goldCost || (player.forgeShards ?? 0) < shardCost || player.inventory.length >= 24) {
      return;
    }
    soundFx.playLevelUp();
    setPlayer((p) => ({
      ...p,
      gold: p.gold - goldCost,
      forgeShards: Math.max(0, (p.forgeShards ?? 0) - shardCost),
      inventory: [...p.inventory, forgedItem],
    }));
  };

  const handleTemperWeapon = (weaponId: string, goldCost: number, shardCost: number) => {
    if (player.gold < goldCost || (player.forgeShards ?? 0) < shardCost) return;
    const isEquippedMain = player.equipment.MainHand?.id === weaponId;
    const isEquippedOff = player.equipment.OffHand?.id === weaponId;
    const invItem = player.inventory.find((i) => i.id === weaponId);
    const target = isEquippedMain
      ? player.equipment.MainHand
      : isEquippedOff
        ? player.equipment.OffHand
        : invItem;
    if (!target || (target.category !== 'MainHand' && target.slot !== 'MainHand')) return;

    const upgraded = temperWeaponTier(target);
    soundFx.playLevelUp();
    setPlayer((p) => ({
      ...p,
      gold: p.gold - goldCost,
      forgeShards: Math.max(0, (p.forgeShards ?? 0) - shardCost),
      equipment: {
        ...p.equipment,
        MainHand: isEquippedMain ? upgraded : p.equipment.MainHand,
        OffHand: isEquippedOff ? upgraded : p.equipment.OffHand,
      },
      inventory: invItem
        ? p.inventory.map((i) => (i.id === weaponId ? upgraded : i))
        : p.inventory,
    }));
    pushLog({
      id: nextLogId(),
      kind: 'loot',
      actor: 'Grand Forge',
      summary: `Tempered ${upgraded.name} (${upgraded.damageDice ?? 'weapon'})!`,
    });
  };

  const handleSalvageItem = (item: Item) => {
    const gain = computeSalvageShards(item);
    if (gain <= 0) return;
    soundFx.playCoin();
    setPlayer((p) => ({
      ...p,
      forgeShards: (p.forgeShards ?? 0) + gain,
      inventory: p.inventory.filter((i) => i.id !== item.id),
    }));
  };

  const handleSellItem = (item: Item) => {
    const sellVal = Math.max(4, Math.round(item.value * 0.72));
    soundFx.playCoin();
    setPlayer((p) => ({
      ...p,
      gold: p.gold + sellVal,
      inventory: p.inventory.filter((i) => i.id !== item.id),
    }));
  };

  const handleSellAllCommon = () => {
    const commons = player.inventory.filter((i) => i.rarity === 'Common' && i.category !== 'Consumable');
    if (commons.length === 0) return;
    const total = commons.reduce((sum, i) => sum + Math.max(4, Math.round(i.value * 0.72)), 0);
    soundFx.playCoin();
    setPlayer((p) => ({
      ...p,
      gold: p.gold + total,
      inventory: p.inventory.filter((i) => !(i.rarity === 'Common' && i.category !== 'Consumable')),
    }));
  };

  const handleSelectTown = useCallback(
    (townId: TownId) => {
      triggerAreaFade(() => {
        setCurrentTownId(townId);
        setPlayer((p) => ({ ...p, currentTownId: townId }));
        setShopStocks(
          buildAllTownShops(townId, player.level, player.deepestFloor, player.guildRankIndex)
        );
        setPhase('GUILD_HALL');
      });
    },
    [player.deepestFloor, player.guildRankIndex, player.level, triggerAreaFade]
  );

  const handleRecruitWithCharisma = (companionId: string) => {
    const comp = companions.find((c) => c.id === companionId);
    if (!comp) return { success: false, message: 'Companion unavailable.' };
    const check = rollAbilitySkillCheck(player, 'CHA', comp.recruitDc, `Persuade ${comp.name}`);
    soundFx.playDiceRoll();
    setLastDiceRoll(check.diceSnapshot);
    if (check.success) {
      soundFx.playLevelUp();
      const activeCount = companions.filter((c) => c.inParty && !c.isDungeonAlly).length;
      setCompanions((prev) =>
        prev.map((c) =>
          c.id === companionId
            ? {
                ...c,
                recruited: true,
                inParty: activeCount < MAX_ACTIVE_COMPANIONS,
                affinity: Math.min(100, c.affinity + 12),
              }
            : c
        )
      );
      return {
        success: true,
        message: `Persuasion succeeded (${check.total} vs DC ${comp.recruitDc})! ${comp.name} joined your Guild roster for free.`,
      };
    }
    soundFx.playMiss();
    return {
      success: false,
      message: `Persuasion failed (${check.total} vs DC ${comp.recruitDc}). Raise CHA or pay the retainer.`,
    };
  };

  const handleRecruitWithGold = (companionId: string) => {
    const comp = companions.find((c) => c.id === companionId);
    if (!comp || player.gold < comp.recruitCost) return;
    soundFx.playCoin();
    const activeCount = companions.filter((c) => c.inParty && !c.isDungeonAlly).length;
    setPlayer((p) => ({ ...p, gold: p.gold - comp.recruitCost }));
    setCompanions((prev) =>
      prev.map((c) =>
        c.id === companionId
          ? { ...c, recruited: true, inParty: activeCount < MAX_ACTIVE_COMPANIONS }
          : c
      )
    );
  };

  const handleTogglePartyMember = (companionId: string) => {
    setCompanions((prev) => {
      const target = prev.find((c) => c.id === companionId);
      if (!target || !target.recruited) return prev;
      const activeCount = prev.filter((c) => c.inParty && !c.isDungeonAlly).length;
      if (!target.inParty && activeCount >= MAX_ACTIVE_COMPANIONS) {
        return prev;
      }
      return prev.map((c) => (c.id === companionId ? { ...c, inParty: !c.inParty } : c));
    });
  };

  const handleDismissCompanion = (companionId: string) => {
    const target = companions.find((c) => c.id === companionId);
    if (!target) return;

    const nextComps = target.isDungeonAlly
      ? companions.filter((c) => c.id !== companionId)
      : companions.map((c) => (c.id === companionId ? { ...c, inParty: false } : c));

    setCompanions(nextComps);
    soundFx.playStep();
    pushLog({
      id: nextLogId(),
      kind: 'decision',
      actor: 'Party Formation',
      summary: target.isDungeonAlly
        ? `Dismissed ${target.name} from your party.`
        : `${target.name} stepped out of active delve formation.`,
    });

    const filteredOrder = initiativeOrder.filter((entry) => entry.actorId !== companionId);
    if (phase === 'COMBAT_ACTIVE' && floor) {
      const removedActiveTurn = initiativeOrder[activeTurnIndex]?.actorId === companionId;
      setInitiativeOrder(filteredOrder);
      if (removedActiveTurn && filteredOrder.length > 0) {
        const clampedIdx = activeTurnIndex % filteredOrder.length;
        advanceTurnQueue(clampedIdx, combatRound, filteredOrder, floor, player, nextComps);
      } else if (filteredOrder.length > 0) {
        const currentActorId = initiativeOrder[activeTurnIndex]?.actorId;
        const newIdx = Math.max(0, filteredOrder.findIndex((e) => e.actorId === currentActorId));
        setActiveTurnIndex(newIdx);
      }
    } else if (filteredOrder.length !== initiativeOrder.length) {
      setInitiativeOrder(filteredOrder);
    }
  };

  const handleLootOverworldChest = (chest: TownOverworldChest) => {
    if (clearedOverworldIds.has(chest.id)) return;
    setClearedOverworldIds((prev) => new Set(prev).add(chest.id));
    soundFx.playCoin();
    const rewardItem = generateProceduralItem(Math.max(1, player.level), {
      minRarity: chest.zone === 'lake' || chest.zone === 'caves' ? 'Rare' : 'Uncommon',
      luckBonus: 14,
    });
    setPlayer((p) => ({
      ...p,
      gold: p.gold + chest.gold,
      forgeShards: (p.forgeShards ?? 0) + chest.shards,
      inventory: p.inventory.length < 24 ? [...p.inventory, rewardItem] : p.inventory,
    }));
    pushLog({
      id: nextLogId(),
      kind: 'loot',
      actor: 'Wilds Cache',
      summary: `Opened chest in ${chest.zone}: +${chest.gold} Gold, +${chest.shards} Shards, [${rewardItem.rarity}] ${rewardItem.name}!`,
    });
  };

  const handleUseOverworldShrine = (tx: number, ty: number) => {
    const key = `shrine_${tx}_${ty}`;
    if (clearedOverworldIds.has(key)) return;
    setClearedOverworldIds((prev) => new Set(prev).add(key));
    soundFx.playHeal();
    setPlayer((p) => ({
      ...p,
      hp: Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.5)),
      mp: Math.min(p.maxMp, p.mp + Math.round(p.maxMp * 0.5)),
    }));
    pushLog({
      id: nextLogId(),
      kind: 'heal',
      actor: 'Wilds Shrine',
      summary: 'Ancient outdoor sanctuary restored 50% HP and MP!',
    });
  };

  const handleUseOverworldCampfire = (tx: number, ty: number) => {
    const key = `campfire_${tx}_${ty}`;
    if (clearedOverworldIds.has(key)) return;
    setClearedOverworldIds((prev) => new Set(prev).add(key));
    soundFx.playHeal();
    setPlayer((p) => ({
      ...p,
      hp: Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.4)),
      mp: Math.min(p.maxMp, p.mp + Math.round(p.maxMp * 0.4)),
    }));
    setCompanions((prev) =>
      prev.map((c) =>
        c.inParty
          ? {
              ...c,
              hp: Math.min(c.maxHp, c.hp + Math.round(c.maxHp * 0.4)),
              mp: Math.min(c.maxMp, c.mp + Math.round(c.maxMp * 0.4)),
            }
          : c
      )
    );
    pushLog({
      id: nextLogId(),
      kind: 'heal',
      actor: 'Wilds Campfire',
      summary: 'Rested beside a crackling wilderness campfire, restoring 40% HP & MP!',
    });
  };

  const handleForageTallGrass = (tx: number, ty: number): { rewardText: string } | null => {
    const key = `grass_${tx}_${ty}`;
    if (clearedOverworldIds.has(key)) return null;
    setClearedOverworldIds((prev) => new Set(prev).add(key));

    const roll = Math.random();
    if (roll < 0.25) {
      const gold = 5 + Math.floor(Math.random() * 9);
      soundFx.playCoin();
      setPlayer((p) => ({ ...p, gold: p.gold + gold }));
      return { rewardText: `Cleared tall grass and uncovered +${gold} Gold!` };
    }
    if (roll < 0.42) {
      soundFx.playHeal();
      setPlayer((p) => ({
        ...p,
        hp: Math.min(p.maxHp, p.hp + 8),
        mp: Math.min(p.maxMp, p.mp + 5),
      }));
      return { rewardText: 'Discovered Wild Heart Herbs in the tall grass (+8 HP, +5 MP)!' };
    }
    if (roll < 0.58 && player.inventory.length < 24) {
      const ration = createConsumable('ration');
      soundFx.playCoin();
      setPlayer((p) => ({
        ...p,
        inventory: [...p.inventory, ration],
      }));
      return { rewardText: "Foraged dried trail berries & venison — gained +1 Traveler's Ration!" };
    }
    return null;
  };

  const handlePitchWildernessCamp = (): { ok: boolean; message: string } => {
    const rationItem = player.inventory.find(
      (i) => i.isRation || i.name.toLowerCase().includes('ration')
    );
    if (!rationItem) {
      return {
        ok: false,
        message:
          "No Traveler's Rations in your pack! Buy rations at the Tavern or Apothecary, or forage tall grass in the wilds.",
      };
    }

    soundFx.playHeal();
    advanceWorldClock(8);
    setPlayer((p) => ({
      ...p,
      inventory: p.inventory.filter((i) => i.id !== rationItem.id),
      hp: Math.min(p.maxHp, p.hp + Math.ceil(p.maxHp * 0.65)),
      mp: Math.min(p.maxMp, p.mp + Math.ceil(p.maxMp * 0.65)),
      corrodedTurns: 0,
    }));
    setCompanions((prev) =>
      prev.map((c) =>
        c.inParty
          ? {
              ...c,
              hp: Math.min(c.maxHp, c.hp + Math.ceil(c.maxHp * 0.65)),
              mp: Math.min(c.maxMp, c.mp + Math.ceil(c.maxMp * 0.65)),
            }
          : c
      )
    );
    pushLog({
      id: nextLogId(),
      kind: 'heal',
      actor: 'Wilderness Camp',
      summary: 'Struck flint to light a warm campfire, ate 1 ration, and slept on your bedroll (+65% HP & MP).',
    });
    return {
      ok: true,
      message: 'Struck flint, lit your campfire, and rested upon your bedroll (+65% HP & MP)!',
    };
  };

  const handleBuyTavernRation = (cost: number = 14): { ok: boolean; message: string } => {
    if (player.gold < cost) {
      return { ok: false, message: `Need ${cost} Gold to buy a Traveler's Ration.` };
    }
    if (player.inventory.length >= 24) {
      return { ok: false, message: 'Your backpack is full (24/24 slots).' };
    }
    const ration = createConsumable('ration');
    soundFx.playCoin();
    setPlayer((p) => ({
      ...p,
      gold: p.gold - cost,
      inventory: [...p.inventory, ration],
    }));
    return {
      ok: true,
      message: `Bought 1 Traveler's Ration for ${cost}g. Use Camp outside town to rest in the wilds!`,
    };
  };

  const handleEnterOverworldDungeon = (portal: TownOverworldDungeonPortal) => {
    triggerAreaFade(() => {
      const targetFloor = Math.max(portal.recommendedFloor, player.level);
      const nextFloor = generateDungeonFloor(targetFloor, currentTownId, player.level);
      nextFloor.dungeonName = portal.name;
      nextFloor.theme = portal.theme;

      const visRadius = env.weather === 'Ash Storm' ? 5 : 6;
      computeVisibility(nextFloor, nextFloor.spawnPoint.x, nextFloor.spawnPoint.y, visRadius);

      const updatedPlayer = {
        ...player,
        x: nextFloor.spawnPoint.x,
        y: nextFloor.spawnPoint.y,
      };
      const healedComps = companions.map((c) => (c.inParty ? { ...c, hp: Math.max(1, c.hp) } : c));
      const updatedComps = resolvePartyPositions(
        nextFloor,
        nextFloor.spawnPoint,
        healedComps,
        nextFloor.enemies,
        { repositionAllNearPlayer: true }
      );

      setPlayer(updatedPlayer);
      setCompanions(updatedComps);
      setFloor(nextFloor);
      runPerceptionScan(nextFloor, nextFloor.spawnPoint.x, nextFloor.spawnPoint.y, updatedPlayer);
      setExploredMilestones(new Set());
      setSelectedSkill(null);
      setTapTargetTile(null);
      setTapPathQueue([]);
      setPendingAttackEnemyId(null);
      setPhase('DUNGEON_EXPLORE');
      pushLog({
        id: nextLogId(),
        kind: 'system',
        actor: portal.name,
        summary: `Entered ${portal.name} from the open world (Depth Tier ${targetFloor})!`,
      });
    });
  };

  const handleOverworldEncounter = (monster: TownRoamingMonster) => {
    if (clearedOverworldIds.has(monster.id)) return;
    setClearedOverworldIds((prev) => new Set(prev).add(monster.id));

    triggerAreaFade(() => {
      const targetFloorNum = Math.max(1, monster.dangerLevel * 2 - 1);
      const nextFloor = generateDungeonFloor(targetFloorNum, currentTownId, player.level);
      nextFloor.dungeonName = monster.zoneLabel;
      nextFloor.theme =
        monster.zone === 'lake' || monster.zone === 'plains'
          ? 'sunken_abbey'
          : monster.zone === 'caves' || monster.zone === 'highlands'
            ? 'obsidian_keep'
            : 'catacombs';

      // Spawn the roaming overworld monster right ahead of the party entrance, scaled cleanly
      const tpl = ENEMY_TEMPLATES[monster.archetype];
      const spawnCandidate = [
        { x: nextFloor.spawnPoint.x + 2, y: nextFloor.spawnPoint.y },
        { x: nextFloor.spawnPoint.x - 2, y: nextFloor.spawnPoint.y },
        { x: nextFloor.spawnPoint.x, y: nextFloor.spawnPoint.y + 2 },
        { x: nextFloor.spawnPoint.x, y: nextFloor.spawnPoint.y - 2 },
        { x: nextFloor.spawnPoint.x + 1, y: nextFloor.spawnPoint.y },
        { x: nextFloor.spawnPoint.x - 1, y: nextFloor.spawnPoint.y },
      ].find((pt) => {
        const t = nextFloor.tiles[pt.y]?.[pt.x] ?? 'VOID';
        return isWalkableTile(t) && t !== 'STAIRS_UP' && t !== 'STAIRS_DOWN';
      });

      if (spawnCandidate && tpl) {
        const effectiveLv = Math.max(monster.dangerLevel * 2, player.level);
        const diff = 1 + (effectiveLv - 1) * 0.28;
        const scaledHp = Math.round(tpl.baseHp * (0.95 + diff * 0.48));
        const roamEnemy: Enemy = {
          id: `overworld_${monster.id}_${Date.now()}`,
          archetype: monster.archetype,
          name: monster.name,
          isBoss: false,
          level: effectiveLv,
          hp: scaledHp,
          maxHp: scaledHp,
          ac: Math.min(22, tpl.baseAc + Math.floor((diff - 1) * 1.25)),
          stats: { ...tpl.stats },
          hitBonus: tpl.hitBonus + Math.floor((diff - 1) * 1.35),
          damageDice: scaleDiceFormula(tpl.damageDice, Math.floor((diff - 1) * 1.35)),
          attackRange: tpl.range,
          xpReward: Math.round(tpl.xp * (0.95 + diff * 0.2)),
          goldReward: Math.round(tpl.gold * (1 + diff * 0.2)),
          x: spawnCandidate.x,
          y: spawnCandidate.y,
          stunnedTurns: 0,
          aggro: true,
        };
        nextFloor.enemies = [roamEnemy, ...nextFloor.enemies];
      }

      const visRadius = env.weather === 'Ash Storm' ? 5 : 6;
      computeVisibility(nextFloor, nextFloor.spawnPoint.x, nextFloor.spawnPoint.y, visRadius);

      const updatedPlayer = {
        ...player,
        x: nextFloor.spawnPoint.x,
        y: nextFloor.spawnPoint.y,
      };
      const healedComps = companions.map((c) => (c.inParty ? { ...c, hp: Math.max(1, c.hp) } : c));
      const updatedComps = resolvePartyPositions(
        nextFloor,
        nextFloor.spawnPoint,
        healedComps,
        nextFloor.enemies,
        { repositionAllNearPlayer: true }
      );

      setPlayer(updatedPlayer);
      setCompanions(updatedComps);
      setFloor(nextFloor);
      setExploredMilestones(new Set());
      setSelectedSkill(null);
      setTapTargetTile(null);
      setTapPathQueue([]);
      setPendingAttackEnemyId(null);

      pushLog({
        id: nextLogId(),
        kind: 'system',
        actor: monster.zoneLabel,
        summary: `Ambushed by ${monster.name} in ${monster.zoneLabel}!`,
      });
      startCombatWithEnemies(nextFloor, updatedPlayer, updatedComps);
    });
  };

  const handleClaimBounty = (bountyId: string) => {
    const b = bounties.find((q) => q.id === bountyId);
    if (!b || !b.completed || b.claimed) return;
    soundFx.playLevelUp();
    const curRank = GUILD_RANKS[player.guildRankIndex] ?? GUILD_RANKS[0];
    const goldReward = Math.round(b.rewardGold * (1 + curRank.bountyBonusPct / 100));
    const shardReward = b.rewardShards ?? 0;

    setBounties((prev) => prev.map((q) => (q.id === bountyId ? { ...q, claimed: true } : q)));
    setPlayer((prev) => {
      const nextGxp = prev.guildXp + b.rewardGuildXp;
      let nextRank = prev.guildRankIndex;
      for (let i = GUILD_RANKS.length - 1; i >= 0; i--) {
        if (nextGxp >= GUILD_RANKS[i].minXp) {
          nextRank = i;
          break;
        }
      }
      return {
        ...prev,
        gold: prev.gold + goldReward,
        forgeShards: (prev.forgeShards ?? 0) + shardReward,
        guildXp: nextGxp,
        guildRankIndex: nextRank,
      };
    });
  };

  const handleRefreshBounties = () => {
    soundFx.playStep();
    setBounties(generateTownBountyPool(currentTownId, player.guildRankIndex));
  };

  const handleLearnSkill = (skill: Skill) => {
    if (!isSkillAllowedForClass(skill, player.classId)) return;
    const cost = skill.goldCost ?? 0;
    const reqLevel = skill.requiredLevel ?? 1;
    const learnedIds = new Set(player.skills.map((s) => s.id));
    if (learnedIds.has(skill.id)) return;
    if (player.level < reqLevel) return;
    if (skill.prerequisiteSkillId && !learnedIds.has(skill.prerequisiteSkillId)) return;
    if (player.gold < cost) return;

    soundFx.playLevelUp();
    setPlayer((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      skills: [...prev.skills, { ...skill, unlockLevel: 1 }],
    }));
    pushLog({
      id: nextLogId(),
      kind: 'skill',
      actor: player.name,
      summary: `${player.name} mastered ${skill.name}${skill.tier ? ` (Tier ${skill.tier})` : ''}!`,
    });
  };

  const handleUpgradeSkill = (skillId: string, goldCost: number, shardCost: number) => {
    if (player.gold < goldCost || (player.forgeShards ?? 0) < shardCost) return;
    const existing = player.skills.find((s) => s.id === skillId);
    if (!existing) return;

    const upgraded = upgradeSkillLevel(existing);
    soundFx.playLevelUp();
    setPlayer((prev) => ({
      ...prev,
      gold: prev.gold - goldCost,
      forgeShards: Math.max(0, (prev.forgeShards ?? 0) - shardCost),
      skills: prev.skills.map((s) => (s.id === skillId ? upgraded : s)),
    }));
    if (selectedSkill?.id === skillId) {
      setSelectedSkill(upgraded);
    }
    pushLog({
      id: nextLogId(),
      kind: 'skill',
      actor: 'Skill Academy',
      summary: `Elevated ${upgraded.name} to Rank ${upgraded.skillLevel ?? 2} (${upgraded.damageDice}, ${upgraded.mpCost} MP)!`,
    });
  };

  const handleToggleMute = () => {
    soundFx.muted = !soundFx.muted;
    setMuted(soundFx.muted);
  };

  const handleToggleMusic = () => {
    userToggledMusicRef.current = true;
    const next = soundFx.toggleMusic();
    setMusicEnabled(next);
  };

  const ensureInitialSoundtrack = () => {
    soundFx.unlock();
    if (!userToggledMusicRef.current && !soundFx.musicEnabled && !soundFx.muted) {
      const started = soundFx.toggleMusic(true);
      setMusicEnabled(started);
    }
  };

  const handleContinueSave = () => {
    ensureInitialSoundtrack();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as PersistedSave;
      const loadedTown = saved.currentTownId ?? saved.player.currentTownId ?? 'oakhaven';
      setCurrentTownId(loadedTown);
      setPlayer({
        ...saved.player,
        skills: (saved.player.skills ?? []).filter((s) =>
          isSkillAllowedForClass(s, saved.player.classId)
        ),
        forgeShards: saved.player.forgeShards ?? 4,
        stashItems: saved.player.stashItems ?? [],
        tavernSuiteReserved: saved.player.tavernSuiteReserved ?? {},
        currentTownId: loadedTown,
        deepestFloorByTown: saved.player.deepestFloorByTown ?? {
          oakhaven: saved.player.deepestFloor,
          silvermist: 1,
          emberforge: 1,
        },
      });
      setCompanions(sanitizeCompanions(saved.companions));
      setShopStocks(
        saved.shopStocks ??
          buildAllTownShops(
            loadedTown,
            saved.player.level,
            saved.player.deepestFloor,
            saved.player.guildRankIndex
          )
      );
      setBounties(saved.bounties);
      setEnv(saved.env);
      setLastSavedAt(saved.lastSavedAt);
      setPhase('GUILD_HALL');
    } catch {
      setPhase('ISEKAI_PROLOGUE');
    }
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#0E1117]">
      {phase === 'TITLE_MENU' && (
        <TitleScreen
          hasSave={hasSave}
          onStartNew={() => {
            ensureInitialSoundtrack();
            setPhase('ISEKAI_PROLOGUE');
          }}
          onContinue={handleContinueSave}
          muted={muted}
          musicEnabled={musicEnabled}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onOpenSoundtrack={() => setShowSoundtrack(true)}
        />
      )}

      {phase === 'ISEKAI_PROLOGUE' && (
        <IsekaiPrologue
          onBack={() => setPhase('TITLE_MENU')}
          onConfirmHero={(name, classId, appearance) => {
            const hero = createInitialPlayer(name, classId, appearance);
            setCurrentTownId('oakhaven');
            setPlayer(hero);
            setCompanions(INITIAL_COMPANIONS.map((c) => ({ ...c })));
            setBounties(INITIAL_BOUNTIES.map((b) => ({ ...b })));
            setShopStocks(buildAllTownShops('oakhaven', 1, 1, 0));
            setPhase('GUILD_HALL');
          }}
        />
      )}

      {phase === 'GUILD_HALL' && (
        <GuildHall
          player={player}
          companions={companions}
          currentTownId={currentTownId}
          shopStocks={shopStocks}
          bounties={bounties}
          env={env}
          muted={muted}
          musicEnabled={musicEnabled}
          showMiniMap={showMiniMap}
          lastSkillRoll={lastDiceRoll}
          clearedOverworldIds={clearedOverworldIds}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onToggleMiniMap={handleToggleMiniMap}
          layoutMode={layoutMode}
          isLandscapeActive={isLandscapeActive}
          onCycleLayoutMode={handleCycleLayoutMode}
          onSelectTown={handleSelectTown}
          onEnterDungeon={enterFloor}
          onRestAtTavern={() => {
            soundFx.playHeal();
            advanceWorldClock(18);
            const rankInfo = GUILD_RANKS[player.guildRankIndex] ?? GUILD_RANKS[0];
            setPlayer((p) => ({
              ...p,
              hp: p.maxHp,
              mp: p.maxMp,
              corrodedTurns: 0,
              gold: p.gold + rankInfo.restStipendGold,
            }));
            setCompanions((prev) => prev.map((c) => ({ ...c, hp: c.maxHp, mp: c.maxMp })));
            setShopStocks(
              buildAllTownShops(currentTownId, player.level, player.deepestFloor, player.guildRankIndex)
            );
            setClearedOverworldIds((prev) => {
              const next = new Set<string>();
              prev.forEach((id) => {
                if (!id.startsWith('roam_')) next.add(id);
              });
              return next;
            });
          }}
          onShortRest={() => {
            soundFx.playHeal();
            advanceWorldClock(6);
            setPlayer((p) => ({
              ...p,
              hp: Math.min(p.maxHp, p.hp + Math.ceil(p.maxHp * 0.5)),
              mp: Math.min(p.maxMp, p.mp + Math.ceil(p.maxMp * 0.5)),
            }));
            setCompanions((prev) =>
              prev.map((c) => ({
                ...c,
                hp: Math.min(c.maxHp, c.hp + Math.ceil(c.maxHp * 0.5)),
                mp: Math.min(c.maxMp, c.mp + Math.ceil(c.maxMp * 0.5)),
              }))
            );
          }}
          onDepositToStash={(itemId) => {
            const target = player.inventory.find((i) => i.id === itemId);
            if (!target || (player.stashItems?.length ?? 0) >= 24) return;
            soundFx.playStep();
            setPlayer((p) => ({
              ...p,
              inventory: p.inventory.filter((i) => i.id !== itemId),
              stashItems: [...(p.stashItems ?? []), target],
            }));
          }}
          onWithdrawFromStash={(itemId) => {
            const target = (player.stashItems ?? []).find((i) => i.id === itemId);
            if (!target || player.inventory.length >= 24) return;
            soundFx.playStep();
            setPlayer((p) => ({
              ...p,
              stashItems: (p.stashItems ?? []).filter((i) => i.id !== itemId),
              inventory: [...p.inventory, target],
            }));
          }}
          onReserveTavernSuite={(townId, cost) => {
            if (player.gold < cost) return false;
            soundFx.playLevelUp();
            advanceWorldClock(12);
            setPlayer((p) => ({
              ...p,
              gold: p.gold - cost,
              hp: p.maxHp,
              mp: p.maxMp,
              corrodedTurns: 0,
              tavernSuiteReserved: {
                ...(p.tavernSuiteReserved ?? {}),
                [townId]: true,
              },
            }));
            setCompanions((prev) => prev.map((c) => ({ ...c, hp: c.maxHp, mp: c.maxMp })));
            return true;
          }}
          onOpenEquipment={() => setShowEquipment(true)}
          onOpenSkillAcademy={() => setShowSkillAcademy(true)}
          onOpenFastTravel={() => setShowFastTravel(true)}
          onOpenSoundtrack={() => setShowSoundtrack(true)}
          onOpenRadio={() => setShowTalkShow(true)}
          onOpenPauseMenu={() => setShowPauseMenu(true)}
          onBuyItem={handleBuyItem}
          onSellItem={handleSellItem}
          onSellAllCommon={handleSellAllCommon}
          onRefreshShop={(shopKind) => {
            if (player.gold < 20) return;
            soundFx.playCoin();
            setPlayer((p) => ({ ...p, gold: p.gold - 20 }));
            setShopStocks((prev) => ({
              ...prev,
              [shopKind]: generateTownShopStock(
                currentTownId,
                shopKind,
                player.level,
                player.deepestFloor,
                player.guildRankIndex
              ),
            }));
          }}
          onForgeArmor={handleForgeArmor}
          onTemperWeapon={handleTemperWeapon}
          onSalvageItem={handleSalvageItem}
          onClaimBounty={handleClaimBounty}
          onRefreshBounties={handleRefreshBounties}
          onRecruitWithGold={handleRecruitWithGold}
          onRecruitWithCharisma={handleRecruitWithCharisma}
          onTogglePartyMember={handleTogglePartyMember}
          onOpenDialogue={(target) => setDialogueTarget(target)}
          onOpenJourneyMap={() => setShowJourneyMap(true)}
          onLootOverworldChest={handleLootOverworldChest}
          onUseOverworldShrine={handleUseOverworldShrine}
          onOverworldEncounter={handleOverworldEncounter}
          onEnterOverworldDungeon={handleEnterOverworldDungeon}
          onUseOverworldCampfire={handleUseOverworldCampfire}
          onForageTallGrass={handleForageTallGrass}
          onPitchWildernessCamp={handlePitchWildernessCamp}
          onBuyTavernRation={handleBuyTavernRation}
        />
      )}

      {(phase === 'DUNGEON_EXPLORE' ||
        phase === 'COMBAT_INITIATIVE' ||
        phase === 'COMBAT_ACTIVE') &&
        floor && (
          <DungeonView
            phase={phase}
            floor={floor}
            exploredPct={exploredPct}
            player={player}
            companions={companions}
            env={env}
            initiativeOrder={initiativeOrder}
            activeTurnIndex={activeTurnIndex}
            combatRound={combatRound}
            playerActionUsed={playerActionUsed}
            playerMovesLeft={playerMovesLeft}
            selectedSkill={selectedSkill}
            tapTargetTile={tapTargetTile}
            tapPathQueue={tapPathQueue}
            lastDiceRoll={lastDiceRoll}
            combatLogs={combatLogs}
            floatingTexts={floatingTexts}
            combatVfx={combatVfx}
            muted={muted}
            musicEnabled={musicEnabled}
            showMiniMap={showMiniMap}
            onToggleMute={handleToggleMute}
            onToggleMusic={handleToggleMusic}
            onToggleMiniMap={handleToggleMiniMap}
            layoutMode={layoutMode}
            isLandscapeActive={isLandscapeActive}
            onCycleLayoutMode={handleCycleLayoutMode}
            onBeginCombatFromInitiative={() => {
              setPhase('COMBAT_ACTIVE');
              advanceTurnQueue(0, 1, initiativeOrder, floor, player, companions);
            }}
            onTileClick={handleTileClick}
            onSelectSkill={handleSelectSkill}
            onCastHealTarget={executePlayerHealTarget}
            onCompanionAidHeal={handleCompanionAidHeal}
            onEndPlayerTurn={() => {
              setTapPathQueue([]);
              setTapTargetTile(null);
              setPendingAttackEnemyId(null);
              advanceTurnQueue(
                activeTurnIndex + 1,
                combatRound,
                initiativeOrder,
                floor,
                player,
                companions
              );
            }}
            onUseQuickPotion={handleUseQuickPotion}
            onUseQuickManaPotion={handleUseQuickManaPotion}
            onOpenEquipment={() => setShowEquipment(true)}
            onOpenFastTravel={() => setShowFastTravel(true)}
            onOpenSoundtrack={() => setShowSoundtrack(true)}
            onOpenRadio={() => setShowTalkShow(true)}
            onOpenPauseMenu={() => setShowPauseMenu(true)}
            onParleyNearest={handleParleyNearest}
            onReturnToGuild={() => returnToGuildHall(false)}
            onDescendStairs={() => enterFloor(floor.floorNumber + 1)}
            onTalkCompanion={(c) =>
              setDialogueTarget({
                id: c.id,
                name: c.name,
                role: c.role,
                personality: c.personality,
                portraitUrl: c.portrait,
                affinity: c.affinity,
                initialGreeting: `Eyes sharp, ${player.name}. ${floor.dungeonName ?? TOWNS[floor.townId ?? currentTownId].dungeonName} Floor ${floor.floorNumber} smells of damp torch-soot, bad decisions, and freshly sharpened iron.`,
                initialChoices: [
                  'How are your wounds holding up?',
                  'What is our tactical priority?',
                  'What about fifth-floor bosses?',
                ],
              })
            }
            onDismissCompanion={handleDismissCompanion}
            onDisarmTrap={(tx, ty) => {
              if (!floor || phase !== 'DUNGEON_EXPLORE') return;
              const nextFloor: DungeonFloor = {
                ...floor,
                traps: floor.traps?.map((t) => ({ ...t })),
              };
              const trap = nextFloor.traps?.find((t) => t.x === tx && t.y === ty && t.revealed && !t.disarmed);
              if (!trap) return;
              const check = rollAbilitySkillCheck(player, trap.disarmStat, trap.dc, `Disarm ${trap.name}`);
              soundFx.playDiceRoll();
              setLastDiceRoll(check.diceSnapshot);
              pushLog(check.log);
              trap.disarmed = true;
              if (check.success) {
                soundFx.playStep();
                applyXpAndRewards(25 + floor.floorNumber * 3, 6);
                pushFloat({ id: nextLogId(), x: tx, y: ty, text: 'DISARMED +XP', tone: 'xp' });
              } else {
                const dmg = Math.max(2, rollDiceFormula(trap.damageDice).total);
                soundFx.playHit();
                haptics.hit();
                setPlayer((p) => ({ ...p, hp: Math.max(1, p.hp - dmg) }));
                pushFloat({ id: nextLogId(), x: tx, y: ty, text: `-${dmg} TRIGGERED`, tone: 'damage' });
              }
              setFloor(nextFloor);
            }}
            onProbeChest={(chestId) => {
              if (!floor || phase !== 'DUNGEON_EXPLORE') return;
              const nextFloor: DungeonFloor = {
                ...floor,
                chests: floor.chests.map((c) => ({ ...c })),
                enemies: floor.enemies.map((e) => ({ ...e })),
              };
              const chest = nextFloor.chests.find((c) => c.id === chestId && !c.opened);
              if (!chest) return;
              if (chest.isMimic) {
                chest.opened = true;
                const mimicEnemy = buildMimicEnemy(
                  chest.x,
                  chest.y,
                  chest.id,
                  nextFloor.floorNumber,
                  nextFloor.difficulty
                );
                // Catching a Mimic by probing deals an opening stun/surprise penalty
                mimicEnemy.stunnedTurns = 1;
                mimicEnemy.hp = Math.max(1, Math.round(mimicEnemy.maxHp * 0.8));
                nextFloor.enemies.push(mimicEnemy);
                soundFx.playCrit();
                pushLog({
                  id: nextLogId(),
                  kind: 'decision',
                  actor: 'Mimic Unmasked',
                  summary: `Your probe unmasks a Voracious Mimic before it can ambush! Stunned for 1 round.`,
                });
                pushFloat({ id: nextLogId(), x: chest.x, y: chest.y, text: 'AMBUSH BROKEN!', tone: 'crit' });
                setFloor(nextFloor);
                startCombatWithEnemies(nextFloor, player, companions);
              } else {
                chest.opened = true;
                soundFx.playCoin();
                const shardGain = chest.forgeShards ?? 0;
                setPlayer((p) => ({
                  ...p,
                  gold: p.gold + chest.gold,
                  forgeShards: (p.forgeShards ?? 0) + shardGain,
                  inventory: [
                    ...p.inventory,
                    ...chest.items.slice(0, Math.max(0, 24 - p.inventory.length)),
                  ],
                }));
                pushLog({
                  id: nextLogId(),
                  kind: 'loot',
                  actor: 'Chest Safe',
                  summary: `Probed & opened safe chest: +${chest.gold} Gold${shardGain > 0 ? `, +${shardGain} Shards` : ''}!`,
                });
                pushFloat({ id: nextLogId(), x: chest.x, y: chest.y, text: `+${chest.gold}g SAFE`, tone: 'gold' });
                setFloor(nextFloor);
              }
            }}
            onOpenSecretDoor={(tx, ty) => {
              if (!floor || phase !== 'DUNGEON_EXPLORE') return;
              const nextFloor: DungeonFloor = {
                ...floor,
                tiles: floor.tiles.map((r) => [...r]),
                explored: floor.explored.map((r) => [...r]),
                visible: floor.visible.map((r) => [...r]),
                secretRooms: floor.secretRooms?.map((sr) => ({ ...sr })),
              };
              const sr = nextFloor.secretRooms?.find((s) => s.doorX === tx && s.doorY === ty && !s.opened);
              if (!sr) return;
              sr.discovered = true;
              sr.opened = true;
              nextFloor.tiles[ty][tx] = 'DOOR';
              computeVisibility(nextFloor, player.x, player.y, env.weather === 'Ash Storm' ? 5 : 6);
              soundFx.playLevelUp();
              applyXpAndRewards(35, 0);
              pushLog({
                id: nextLogId(),
                kind: 'loot',
                actor: 'Secret Vault',
                summary: `Unlatched the hidden masonry doorway! (+35 XP)`,
              });
              pushFloat({ id: nextLogId(), x: tx, y: ty, text: 'SECRET VAULT!', tone: 'xp' });
              setFloor(nextFloor);
            }}
          />
        )}

      {/* Game Over Modal */}
      {phase === 'GAME_OVER' && (
        <div className="fixed inset-0 z-50 bg-[#05070B]/92 flex items-center justify-center p-4 sm:p-6">
          <div className="pointer-events-none absolute inset-0">
            <img
              src={DUNGEON_CATACOMB_BG}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-25"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#05070B]/85 via-[#07090F]/75 to-[#040508]/95" />
          </div>
          <div className="relative z-10 max-w-md w-full max-h-[92dvh] overflow-y-auto bg-[#141923]/95 backdrop-blur-md border border-[#C94A4A]/70 rounded-xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <div className="text-xs text-[#E87A7A]">Fallen in Emberhearth&apos;s Depths</div>
            <h2 className="text-3xl font-display font-bold text-[#EDE6D6]">Astral Recall</h2>
            <p className="text-sm text-[#C4BDB0] leading-relaxed">
              Your Astral Sigil flared as darkness closed in, pulling your party back to Oakhaven
              Guildhall. You retain your level, gear, and Guild rank.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => returnToGuildHall(true)}
                className="flex-1 min-h-[48px] py-3 text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-lg hover:bg-[#E2B46D] cursor-pointer"
              >
                Awaken in Guildhall
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showEquipment && (
        <EquipmentModal
          player={player}
          onClose={() => setShowEquipment(false)}
          onEquipItem={handleEquipItem}
          onUnequipSlot={handleUnequipSlot}
          onUseConsumable={handleUseConsumable}
          onAllocateStat={handleAllocateStat}
          onDiscardItem={(id) =>
            setPlayer((p) => ({ ...p, inventory: p.inventory.filter((i) => i.id !== id) }))
          }
          onOpenSkillAcademy={() => {
            setShowEquipment(false);
            setShowSkillAcademy(true);
          }}
        />
      )}

      {showSkillAcademy && (
        <SkillAcademyModal
          player={player}
          onLearnSkill={handleLearnSkill}
          onUpgradeSkill={handleUpgradeSkill}
          onClose={() => setShowSkillAcademy(false)}
        />
      )}

      {showFastTravel && (
        <FastTravelModal
          currentLocation={phase === 'GUILD_HALL' ? 'guild' : 'dungeon'}
          currentTownId={currentTownId}
          floor={floor}
          deepestFloor={player.deepestFloor}
          deepestFloorByTown={player.deepestFloorByTown}
          inCombat={phase === 'COMBAT_ACTIVE' || phase === 'COMBAT_INITIATIVE'}
          onClose={() => setShowFastTravel(false)}
          onTravelToTown={(tid) => {
            setShowFastTravel(false);
            handleSelectTown(tid);
          }}
          onTravelToFloor={(fNum, tid) => {
            setShowFastTravel(false);
            if (tid) setCurrentTownId(tid);
            enterFloor(fNum, tid);
          }}
          onWarpToTile={(wx, wy, label) => {
            if (!floor) return;
            setShowFastTravel(false);
            triggerAreaFade(() => {
              const nextFloor = {
                ...floor,
                explored: floor.explored.map((r) => [...r]),
                visible: floor.visible.map((r) => [...r]),
              };
              computeVisibility(nextFloor, wx, wy, 6);
              setFloor(nextFloor);
              setPlayer((p) => ({ ...p, x: wx, y: wy }));
              pushLog({
                id: nextLogId(),
                kind: 'system',
                actor: 'Waystone',
                summary: `Fast-traveled to ${label} (${wx}, ${wy}).`,
              });
            });
          }}
        />
      )}

      {showPauseMenu && (
        <PauseMenuModal
          lastSavedAt={lastSavedAt}
          muted={muted}
          musicEnabled={musicEnabled}
          inDungeon={phase !== 'GUILD_HALL'}
          layoutMode={layoutMode}
          isLandscapeActive={isLandscapeActive}
          onCycleLayoutMode={handleCycleLayoutMode}
          onResume={() => setShowPauseMenu(false)}
          onManualSave={() => persistSave()}
          onOpenEquipment={() => setShowEquipment(true)}
          onOpenFastTravel={() => setShowFastTravel(true)}
          onOpenSoundtrack={() => setShowSoundtrack(true)}
          onReturnToGuild={() => returnToGuildHall(false)}
          onReturnToTitle={() => {
            persistSave();
            setShowPauseMenu(false);
            setPhase('TITLE_MENU');
          }}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {showSoundtrack && (
        <SoundtrackModal
          musicEnabled={musicEnabled}
          onToggleMusic={handleToggleMusic}
          onClose={() => setShowSoundtrack(false)}
          onOpenTalkShow={() => {
            setShowSoundtrack(false);
            setShowTalkShow(true);
          }}
        />
      )}

      {showTalkShow && (
        <RadioTalkShowModal
          onClose={() => setShowTalkShow(false)}
          onOpenSoundtrack={() => {
            setShowTalkShow(false);
            setShowSoundtrack(true);
          }}
        />
      )}

      {showJourneyMap && (
        <JourneyMapModal
          player={player}
          currentTownId={currentTownId}
          onClose={() => setShowJourneyMap(false)}
          onStartEncounter={(biomeName, dangerLevel) => {
            setShowJourneyMap(false);
            enterFloor(dangerLevel * 5, currentTownId);
          }}
          onGrantReward={(gold, xp) => {
            setPlayer((p) => ({
              ...p,
              gold: p.gold + gold,
              xp: p.xp + xp,
            }));
          }}
        />
      )}

      {dialogueTarget && (
        <DialogueModal
          target={dialogueTarget}
          player={player}
          currentTownId={phase !== 'GUILD_HALL' && floor?.townId ? floor.townId : currentTownId}
          locationLabel={
            phase === 'GUILD_HALL'
              ? TOWNS[currentTownId].guildName
              : `${floor?.dungeonName ?? TOWNS[floor?.townId ?? currentTownId].dungeonName} Floor ${floor?.floorNumber ?? 1}`
          }
          dungeonFloor={floor?.floorNumber ?? 1}
          onClose={() => setDialogueTarget(null)}
          onAffinityChange={(targetId, delta) => {
            setCompanions((prev) =>
              prev.map((c) =>
                c.id === targetId
                  ? { ...c, affinity: Math.max(0, Math.min(100, c.affinity + delta)) }
                  : c
              )
            );
            setDialogueTarget((prev) =>
              prev && prev.id === targetId
                ? { ...prev, affinity: Math.max(0, Math.min(100, prev.affinity + delta)) }
                : prev
            );
          }}
          onAcceptQuest={(quest: BountyQuest) => {
            soundFx.playCoin();
            setBounties((prev) => {
              if (prev.some((q) => q.id === quest.id)) return prev;
              return [quest, ...prev];
            });
            pushLog({
              id: nextLogId(),
              kind: 'system',
              actor: dialogueTarget.name,
              summary: `Accepted quest "${quest.title}" (+${quest.rewardGold}g, +${quest.rewardGuildXp} Guild XP).`,
            });
          }}
        />
      )}

      {decisionEvent && (
        <DecisionModal
          event={decisionEvent}
          player={player}
          onSelectChoice={handleDecisionChoice}
          onClose={() => setDecisionEvent(null)}
        />
      )}

      {/* Seamless Area Fade Scrim */}
      <div
        className={`pointer-events-none fixed inset-0 z-[70] bg-[#080A0F] transition-opacity duration-150 ${
          transitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
