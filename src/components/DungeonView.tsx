import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Backpack,
  ChevronDown,
  ChevronUp,
  Compass,
  DoorOpen,
  Eye,
  Flag,
  Handshake,
  Heart,
  Home,
  ListMusic,
  Map as MapIcon,
  Menu,
  MonitorSmartphone,
  Moon,
  Music,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { DUNGEON_CATACOMB_BG, DUNGEON_THEME_BG, isSkillAllowedForClass } from '../data/gameData';
import {
  computeDerivedPlayerStats,
  computeMpHealBonus,
  getCompanionHealSkill,
  getSkillLevel,
} from '../engine/combat';
import { isWalkableTile, tileDistance } from '../engine/dungeon';
import { formatMod, getMod } from '../engine/dice';
import { getWeaponTier } from '../engine/loot';
import {
  ActorFacing,
  ActorPose,
  CombatLogEntry,
  CombatVfxEvent,
  Companion,
  DiceRollSnapshot,
  DungeonFloor,
  FloatingText,
  GamePhase,
  InitiativeEntry,
  LayoutMode,
  PlayerCharacter,
  Skill,
  TileKind,
  WorldEnvironment,
} from '../types/game';
import { AnimatedActorSprite } from './AnimatedActorSprite';
import { AnimatedMonsterSprite } from './AnimatedMonsterSprite';
import { DungeonMiniMap } from './DungeonMiniMap';
import { DungeonChestSvg, DungeonTileArt } from './DungeonTileArt';
import { LiveRadioBanner } from './LiveRadioBanner';
import { PartyAvatarRing } from './PartyAvatarRing';
import { PolyhedralDieSvg } from './SvgArt';
import { WeatherOverlay } from './WeatherOverlay';

interface DungeonViewProps {
  phase: GamePhase;
  floor: DungeonFloor;
  exploredPct: number;
  player: PlayerCharacter;
  companions: Companion[];
  env: WorldEnvironment;
  initiativeOrder: InitiativeEntry[];
  activeTurnIndex: number;
  combatRound: number;
  playerActionUsed: boolean;
  playerMovesLeft: number;
  selectedSkill: Skill | null;
  tapTargetTile: { x: number; y: number } | null;
  tapPathQueue?: Array<{ x: number; y: number }>;
  lastDiceRoll: DiceRollSnapshot | null;
  combatLogs: CombatLogEntry[];
  floatingTexts: FloatingText[];
  combatVfx: CombatVfxEvent[];
  muted: boolean;
  musicEnabled: boolean;
  showMiniMap: boolean;
  layoutMode: LayoutMode;
  isLandscapeActive: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleMiniMap: () => void;
  onCycleLayoutMode: () => void;
  onBeginCombatFromInitiative: () => void;
  onTileClick: (x: number, y: number) => void;
  onSelectSkill: (skill: Skill | null) => void;
  onCastHealTarget: (targetKind: 'player' | 'companion', companionId?: string, skillOverride?: Skill) => void;
  onCompanionAidHeal: (companionId: string, preferredTargetId?: 'player' | string) => void;
  onEndPlayerTurn: () => void;
  onUseQuickPotion: () => void;
  onUseQuickManaPotion: () => void;
  onOpenEquipment: () => void;
  onOpenFastTravel: () => void;
  onOpenSoundtrack: () => void;
  onOpenRadio: () => void;
  onOpenPauseMenu: () => void;
  onParleyNearest: () => void;
  onReturnToGuild: () => void;
  onDescendStairs: () => void;
  onTalkCompanion: (comp: Companion) => void;
  onDismissCompanion: (companionId: string) => void;
  onDisarmTrap?: (x: number, y: number) => void;
  onProbeChest?: (chestId: string) => void;
  onOpenSecretDoor?: (x: number, y: number) => void;
}

const TILE_PX = 44;

export const DungeonView: React.FC<DungeonViewProps> = ({
  phase,
  floor,
  exploredPct,
  player,
  companions,
  env,
  initiativeOrder,
  activeTurnIndex,
  combatRound,
  playerActionUsed,
  playerMovesLeft,
  selectedSkill,
  tapTargetTile,
  tapPathQueue = [],
  lastDiceRoll,
  combatLogs,
  floatingTexts,
  combatVfx,
  muted,
  musicEnabled,
  showMiniMap,
  layoutMode,
  isLandscapeActive,
  onToggleMute,
  onToggleMusic,
  onToggleMiniMap,
  onCycleLayoutMode,
  onBeginCombatFromInitiative,
  onTileClick,
  onSelectSkill,
  onCastHealTarget,
  onCompanionAidHeal,
  onEndPlayerTurn,
  onUseQuickPotion,
  onUseQuickManaPotion,
  onOpenEquipment,
  onOpenFastTravel,
  onOpenSoundtrack,
  onOpenRadio,
  onOpenPauseMenu,
  onParleyNearest,
  onReturnToGuild,
  onDescendStairs,
  onTalkCompanion,
  onDismissCompanion,
  onDisarmTrap,
  onProbeChest,
  onOpenSecretDoor,
}) => {
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 352, height: 440 });
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [commandDrawerOpen, setCommandDrawerOpen] = useState(false);
  const [commandTab, setCommandTab] = useState<'combat' | 'spells' | 'items'>('combat');
  const [manualPose, setManualPose] = useState<'none' | 'crouch' | 'lie_down'>('none');
  const [playerFacing, setPlayerFacing] = useState<ActorFacing>('right');
  const [isWalkingStep, setIsWalkingStep] = useState(false);
  const walkStepTimerRef = useRef<number | null>(null);
  const prevPlayerPosRef = useRef({ x: player.x, y: player.y });
  const prevCompPosRef = useRef<Record<string, { x: number; y: number }>>({});
  const [compMotion, setCompMotion] = useState<Record<string, { facing: ActorFacing; moving: boolean }>>({});

  const derived = computeDerivedPlayerStats(player);

  useEffect(() => {
    const prev = prevPlayerPosRef.current;
    if (prev.x !== player.x || prev.y !== player.y) {
      if (player.x < prev.x) setPlayerFacing('left');
      else if (player.x > prev.x) setPlayerFacing('right');
      prevPlayerPosRef.current = { x: player.x, y: player.y };
      setManualPose((m) => (m === 'lie_down' ? 'none' : m));
      setIsWalkingStep(true);
      if (walkStepTimerRef.current) window.clearTimeout(walkStepTimerRef.current);
      walkStepTimerRef.current = window.setTimeout(() => setIsWalkingStep(false), 320);
    }
  }, [player.x, player.y]);

  useEffect(() => {
    const changes: Record<string, { facing: ActorFacing; moving: boolean }> = {};
    for (const c of companions) {
      const prev = prevCompPosRef.current[c.id];
      if (prev && (prev.x !== c.x || prev.y !== c.y)) {
        changes[c.id] = {
          facing: c.x < prev.x ? 'left' : c.x > prev.x ? 'right' : compMotion[c.id]?.facing ?? 'right',
          moving: true,
        };
      }
      prevCompPosRef.current[c.id] = { x: c.x, y: c.y };
    }
    if (Object.keys(changes).length === 0) return;
    setCompMotion((prev) => ({ ...prev, ...changes }));
    const t = window.setTimeout(() => {
      setCompMotion((prev) => {
        const settled = { ...prev };
        for (const id of Object.keys(changes)) {
          if (settled[id]) settled[id] = { ...settled[id], moving: false };
        }
        return settled;
      });
    }, 340);
    return () => window.clearTimeout(t);
  }, [companions]);

  useEffect(() => {
    if (phase === 'COMBAT_ACTIVE' || phase === 'COMBAT_INITIATIVE') {
      setManualPose((p) => (p === 'lie_down' ? 'none' : p));
    }
  }, [phase]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [combatLogs.length]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      setViewportSize({
        width: Math.max(176, el.clientWidth - 12),
        height: Math.max(176, el.clientHeight - 12),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isLandscapeActive]);

  const inCombat = phase === 'COMBAT_ACTIVE' || phase === 'COMBAT_INITIATIVE';
  const currentActor = initiativeOrder[activeTurnIndex];
  const isPlayerTurn = phase === 'COMBAT_ACTIVE' && currentActor?.actorId === 'player';
  const activeRange = selectedSkill ? selectedSkill.range : derived.attackRange;

  const potionCount = player.inventory.filter(
    (i) => i.category === 'Consumable' && (i.healAmount ?? 0) > 0
  ).length;

  const manaPotionCount = player.inventory.filter(
    (i) => i.category === 'Consumable' && (i.manaAmount ?? 0) > 0
  ).length;

  const negotiableEnemyAdjacent = floor.enemies.some(
    (e) => e.hp > 0 && !e.isBoss && tileDistance(player.x, player.y, e.x, e.y) <= 2
  );

  const onStairsDown =
    player.x === floor.stairsDownPoint.x && player.y === floor.stairsDownPoint.y;

  const nearbyArmedTrap = useMemo(
    () =>
      phase === 'DUNGEON_EXPLORE'
        ? floor.traps?.find(
            (t) => t.revealed && !t.disarmed && tileDistance(player.x, player.y, t.x, t.y) <= 1
          )
        : undefined,
    [floor.traps, phase, player.x, player.y]
  );

  const nearbyUnopenedChest = useMemo(
    () =>
      phase === 'DUNGEON_EXPLORE'
        ? floor.chests.find(
            (c) => !c.opened && tileDistance(player.x, player.y, c.x, c.y) <= 1
          )
        : undefined,
    [floor.chests, phase, player.x, player.y]
  );

  const nearbySecretDoor = useMemo(
    () =>
      phase === 'DUNGEON_EXPLORE'
        ? floor.secretRooms?.find(
            (sr) =>
              sr.discovered &&
              !sr.opened &&
              tileDistance(player.x, player.y, sr.doorX, sr.doorY) <= 1
          )
        : undefined,
    [floor.secretRooms, phase, player.x, player.y]
  );

  const viewCols = Math.max(4, Math.floor(viewportSize.width / TILE_PX));
  const viewRows = Math.max(4, Math.floor(viewportSize.height / TILE_PX));

  const cameraOffset = useMemo(() => {
    const maxOffsetX = Math.max(0, floor.width - viewCols);
    const maxOffsetY = Math.max(0, floor.height - viewRows);
    const ox = Math.max(0, Math.min(maxOffsetX, player.x - Math.floor(viewCols / 2)));
    const oy = Math.max(0, Math.min(maxOffsetY, player.y - Math.floor(viewRows / 2)));
    return { ox, oy };
  }, [floor.height, floor.width, player.x, player.y, viewCols, viewRows]);

  const currentRoom = useMemo(
    () =>
      floor.rooms.find(
        (r) =>
          player.x >= r.x &&
          player.x < r.x + r.width &&
          player.y >= r.y &&
          player.y < r.y + r.height
      ),
    [floor.rooms, player.x, player.y]
  );

  const tapPathSet = useMemo(() => {
    const set = new Set<string>();
    for (const step of tapPathQueue) {
      set.add(`${step.x},${step.y}`);
    }
    return set;
  }, [tapPathQueue]);

  const floorTheme = floor.theme ?? 'catacombs';
  const visibleBraziers = useMemo(() => {
    const list: Array<{ x: number; y: number }> = [];
    floor.tiles.forEach((row, y) => {
      row.forEach((t, x) => {
        if (t === 'BRAZIER' && floor.visible[y]?.[x]) {
          list.push({ x, y });
        }
      });
    });
    return list;
  }, [floor.tiles, floor.visible]);
  const latestLog = combatLogs[combatLogs.length - 1];
  const unlockedSkills = player.skills.filter(
    (s) => player.level >= s.unlockLevel && isSkillAllowedForClass(s, player.classId)
  );
  const isHealTargeting = Boolean(selectedSkill && selectedSkill.effect === 'heal');
  const activeHealSkill = isHealTargeting ? selectedSkill : null;
  const activeHealRange = activeHealSkill ? Math.max(activeHealSkill.range, 3) : 0;
  const activeHealMpBonus = activeHealSkill
    ? computeMpHealBonus(Math.max(0, player.mp - activeHealSkill.mpCost))
    : 0;
  const canCastActiveHealNow =
    Boolean(activeHealSkill) &&
    player.mp >= (activeHealSkill?.mpCost ?? 0) &&
    (phase !== 'COMBAT_ACTIVE' || (isPlayerTurn && !playerActionUsed));
  const anyPartyMemberInjured =
    player.hp < player.maxHp || companions.some((c) => c.inParty && c.hp > 0 && c.hp < c.maxHp);

  const logBadgeColor = (kind: CombatLogEntry['kind']) => {
    switch (kind) {
      case 'crit':
        return 'text-[#F59E0B]';
      case 'hit':
        return 'text-[#E87A7A]';
      case 'heal':
        return 'text-[#52B788]';
      case 'initiative':
        return 'text-[#D4A359]';
      case 'loot':
      case 'level':
        return 'text-[#FBBF24]';
      case 'decision':
        return 'text-[#6BA4E8]';
      case 'miss':
      case 'fumble':
        return 'text-[#8E96A4]';
      default:
        return 'text-[#B8B2A6]';
    }
  };

  const isNearStealthHazard = useMemo(() => {
    if (phase !== 'DUNGEON_EXPLORE') return false;
    const trapNear = floor.traps?.some(
      (t) => t.revealed && !t.disarmed && tileDistance(player.x, player.y, t.x, t.y) <= 2
    );
    const secretNear = floor.secretRooms?.some(
      (sr) => sr.discovered && !sr.opened && tileDistance(player.x, player.y, sr.doorX, sr.doorY) <= 2
    );
    const mimicNear = floor.chests.some(
      (c) => !c.opened && c.discoveredMimic && tileDistance(player.x, player.y, c.x, c.y) <= 2
    );
    return Boolean(trapNear || secretNear || mimicNear);
  }, [floor.chests, floor.secretRooms, floor.traps, phase, player.x, player.y]);

  const resolvedPlayerPose: ActorPose = useMemo(() => {
    if (tapPathQueue.length > 0 || isWalkingStep) return 'walk';
    if (manualPose !== 'none') return manualPose;
    if (isNearStealthHazard) return 'crouch';
    return 'idle';
  }, [isNearStealthHazard, isWalkingStep, manualPose, tapPathQueue.length]);

  const equippedWeapon = player.equipment.MainHand;
  const equippedWeaponTier = equippedWeapon ? getWeaponTier(equippedWeapon) : 1;

  const renderCommandTriggerBar = (vertical: boolean) => {
    const activeSkillRank = selectedSkill ? getSkillLevel(selectedSkill) : 0;
    return (
      <>
        {/* Active Strike / Selected Art Quick Switch */}
        <button
          type="button"
          onClick={() => {
            setCommandTab(selectedSkill ? 'spells' : 'combat');
            setCommandDrawerOpen((o) => !o);
          }}
          className={`flex items-center gap-2 px-3 min-h-[44px] text-xs font-semibold rounded-xl border cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
            vertical ? 'w-full justify-between' : ''
          } ${
            selectedSkill
              ? selectedSkill.effect === 'heal'
                ? 'bg-[#142921] border-[#52B788] text-[#A7F3D0]'
                : 'bg-[#17263D] border-[#5B8EC9] text-[#DBEAFE]'
              : 'bg-[#211C13] border-[#D4A359] text-[#FDE68A]'
          }`}
        >
          <span className="flex items-center gap-1.5 truncate">
            {selectedSkill?.effect === 'heal' ? (
              <Heart className="w-4 h-4 shrink-0 text-[#52B788]" />
            ) : (
              <Swords className="w-4 h-4 shrink-0 text-[#D4A359]" />
            )}
            <span className="truncate">
              {selectedSkill
                ? `${selectedSkill.name} R${activeSkillRank}`
                : `Strike ${equippedWeapon ? `[T${equippedWeaponTier}]` : ''}`}
            </span>
          </span>
          {commandDrawerOpen ? (
            <ChevronDown className="w-4 h-4 shrink-0 opacity-85" />
          ) : (
            <ChevronUp className="w-4 h-4 shrink-0 opacity-85" />
          )}
        </button>

        {/* Primary Consolidated Command Drawer Button */}
        <button
          type="button"
          onClick={() => setCommandDrawerOpen((o) => !o)}
          className={`flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-semibold rounded-xl border cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
            vertical ? 'w-full justify-between' : ''
          } ${
            commandDrawerOpen
              ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359]'
              : 'bg-[#18202D] text-[#EDE6D6] border-[#2E384B] hover:border-[#D4A359]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Commands</span>
          </span>
          <span className="text-[10px] font-mono-num opacity-80">
            {unlockedSkills.length + potionCount + manaPotionCount}
          </span>
        </button>

        {/* Contextual Adjacent Dungeon Prompts (1-Tap Convenience) */}
        {nearbyArmedTrap && onDisarmTrap && (
          <button
            type="button"
            onClick={() => onDisarmTrap(nearbyArmedTrap.x, nearbyArmedTrap.y)}
            className={`flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-medium bg-[#291519] border border-[#E87A7A]/70 text-[#FECACA] rounded-xl hover:border-[#F87171] cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
              vertical ? 'w-full justify-start' : ''
            }`}
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span>Disarm ({nearbyArmedTrap.disarmStat})</span>
          </button>
        )}

        {nearbyUnopenedChest && onProbeChest && (
          <button
            type="button"
            onClick={() => onProbeChest(nearbyUnopenedChest.id)}
            className={`flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-medium rounded-xl border cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
              vertical ? 'w-full justify-start' : ''
            } ${
              nearbyUnopenedChest.discoveredMimic
                ? 'bg-[#36131A] border-[#EF4444] text-[#FCA5A5]'
                : 'bg-[#221D13] border-[#D4A359]/70 text-[#FDE68A]'
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>{nearbyUnopenedChest.discoveredMimic ? 'Strike Mimic' : 'Probe Chest'}</span>
          </button>
        )}

        {nearbySecretDoor && onOpenSecretDoor && (
          <button
            type="button"
            onClick={() => onOpenSecretDoor(nearbySecretDoor.doorX, nearbySecretDoor.doorY)}
            className={`flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-medium bg-[#221635] border border-[#C084FC]/70 text-[#E9D5FF] rounded-xl hover:border-[#D8B4FE] cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
              vertical ? 'w-full justify-start' : ''
            }`}
          >
            <DoorOpen className="w-4 h-4 shrink-0" />
            <span>Open Secret</span>
          </button>
        )}

        {negotiableEnemyAdjacent && (
          <button
            type="button"
            onClick={onParleyNearest}
            className={`flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-medium bg-[#1C2333] border border-[#D4A359]/60 text-[#D4A359] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
              vertical ? 'w-full justify-start' : ''
            }`}
          >
            <Handshake className="w-4 h-4 shrink-0" />
            <span>Parley</span>
          </button>
        )}

        {phase === 'COMBAT_ACTIVE' && (
          <button
            type="button"
            disabled={!isPlayerTurn}
            onClick={onEndPlayerTurn}
            className={`flex items-center gap-1.5 px-3.5 min-h-[44px] text-xs font-semibold bg-[#2A3346] border border-[#D4A359] text-[#EDE6D6] rounded-xl hover:bg-[#343F56] disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0 tactile-press ${
              vertical ? 'w-full justify-start' : ''
            }`}
          >
            <Flag className="w-4 h-4 text-[#D4A359] shrink-0" />
            <span>
              {isPlayerTurn
                ? `End (${playerMovesLeft}mv)`
                : `${currentActor?.name.split(' ')[0] ?? 'AI'}...`}
            </span>
          </button>
        )}
      </>
    );
  };

  return (
    <div className="w-full h-[100dvh] bg-[#0B0E14] text-[#EDE6D6] flex flex-col overflow-hidden select-none">
      {/* Compact Perimeter Top HUD */}
      <header
        className={`${
          isLandscapeActive ? 'h-11 px-2.5 sm:px-3' : 'h-12 px-2.5 md:px-4'
        } border-b border-[#232A39] bg-[#11151E] flex items-center justify-between gap-2 shrink-0`}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="font-display font-bold text-xs sm:text-sm text-[#D4A359] whitespace-nowrap truncate max-w-[140px] sm:max-w-none">
            {floor.dungeonName ? `${floor.dungeonName.split(' ')[0]} ` : ''}Fl.{floor.floorNumber}
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-[#9E978B] font-mono-num whitespace-nowrap truncate max-w-[340px]">
            {currentRoom?.name && (
              <>
                <span className="text-[#EDE6D6] font-sans font-medium truncate">
                  {currentRoom.name}
                </span>
                <span>·</span>
              </>
            )}
            <span>{exploredPct}%</span>
            <span>·</span>
            <span>
              {env.timeOfDay} · {env.weather}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono-num whitespace-nowrap">
            <span className="text-[#E87A7A]">
              HP {player.hp}/{player.maxHp}
            </span>
            <span className="text-[#6BA4E8]">
              MP {player.mp}/{player.maxMp}
            </span>
            <span className="hidden sm:inline text-[#EDE6D6]">AC {derived.ac}</span>
            <span className="text-[#D4A359]">{player.gold}g</span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {onStairsDown && !inCombat && (
            <button
              type="button"
              onClick={onDescendStairs}
              className="flex items-center gap-1 px-2.5 min-h-[40px] sm:min-h-[44px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Fl.{floor.floorNumber + 1}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCycleLayoutMode}
            title={`Orientation: ${layoutMode}`}
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <MonitorSmartphone className={`w-4 h-4 ${isLandscapeActive ? 'text-[#D4A359]' : 'text-[#8E96A4]'}`} />
          </button>
          <button
            type="button"
            onClick={onOpenFastTravel}
            className="hidden sm:flex items-center px-3 min-h-[44px] text-xs bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
          >
            Waystone
          </button>
          <button
            type="button"
            onClick={onOpenEquipment}
            className="flex items-center gap-1 px-2 sm:px-2.5 min-h-[40px] sm:min-h-[44px] text-xs bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-4 h-4 text-[#D4A359]" />
            <span className="hidden sm:inline">Gear</span>
            {player.statPoints > 0 && <span className="text-[#D4A359]">+{player.statPoints}</span>}
          </button>
          <button
            type="button"
            onClick={onReturnToGuild}
            className="hidden md:flex items-center gap-1 px-3 min-h-[44px] text-xs bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5 text-[#A7A296]" />
            <span>Guild</span>
          </button>
          <button
            type="button"
            onClick={onOpenSoundtrack}
            className="hidden lg:flex min-w-[44px] min-h-[44px] items-center justify-center bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Epic Soundtrack Codex"
          >
            <ListMusic className="w-4 h-4 text-[#D4A359]" />
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            className="hidden lg:flex min-w-[44px] min-h-[44px] items-center justify-center bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Toggle Epic Soundtrack"
          >
            <Music className={`w-4 h-4 ${musicEnabled ? 'text-[#D4A359]' : 'text-[#6E7685]'}`} />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="hidden lg:flex min-w-[44px] min-h-[44px] items-center justify-center bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Toggle SFX"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#6E7685]" /> : <Volume2 className="w-4 h-4 text-[#D4A359]" />}
          </button>
          <button
            type="button"
            onClick={onOpenPauseMenu}
            className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center bg-[#18202D] border border-[#2E384B] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Chronicle Menu (Esc)"
          >
            <Menu className="w-4 h-4 text-[#EDE6D6]" />
          </button>
        </div>
      </header>

      {/* Main Arena + Landscape Rail / Portrait Bottom Bar + Desktop Combat Log */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div className="relative flex-1 flex flex-col min-w-0 bg-[#0B0E14]">
          {/* Roll for Initiative / Active Turn Order Strip */}
          {inCombat && (
            <div className="px-2.5 md:px-4 py-1 bg-[#121722] border-b border-[#283142] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-xs font-display font-bold text-[#D4A359] whitespace-nowrap mr-1">
                  {phase === 'COMBAT_INITIATIVE' ? 'Roll Initiative' : `R${combatRound}`}
                </span>
                {initiativeOrder.map((entry, idx) => {
                  const isActive = phase === 'COMBAT_ACTIVE' && idx === activeTurnIndex;
                  const tone =
                    entry.actorKind === 'player'
                      ? 'border-[#D4A359] text-[#EDE6D6]'
                      : entry.actorKind === 'companion'
                      ? 'border-[#3E9B6F] text-[#A7F3D0]'
                      : 'border-[#C94A4A] text-[#FCA5A5]';
                  return (
                    <div
                      key={entry.actorId}
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-mono-num whitespace-nowrap transition-transform ${
                        isActive
                          ? `bg-[#242C3D] ${tone} scale-105 font-semibold`
                          : 'bg-[#141A24] border-[#262E3E] text-[#9E978B]'
                      }`}
                    >
                      {entry.name.split(' ')[0]} ({entry.total})
                    </div>
                  );
                })}
              </div>

              {phase === 'COMBAT_INITIATIVE' && (
                <button
                  type="button"
                  onClick={onBeginCombatFromInitiative}
                  className="px-3.5 min-h-[40px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Tap to Begin
                </button>
              )}
            </div>
          )}

          <LiveRadioBanner onOpenRadio={onOpenRadio} musicEnabled={musicEnabled} />

          {/* Tap-First Grid Viewport */}
          <div
            ref={viewportRef}
            className="relative flex-1 overflow-hidden flex items-center justify-center p-1.5 bg-[#06080D]"
          >
            {/* Per-Dungeon Distinct Atmospheric Backdrop */}
            <div
              className={`pointer-events-none absolute inset-0 ${
                floorTheme === 'obsidian_keep'
                  ? 'bg-gradient-to-b from-[#170A09] via-[#0B0608] to-[#050304]'
                  : floorTheme === 'sunken_abbey'
                  ? 'bg-gradient-to-b from-[#07111A] via-[#050B12] to-[#03060B]'
                  : 'bg-gradient-to-b from-[#0E0C0A] via-[#070709] to-[#040406]'
              }`}
            >
              <img
                src={DUNGEON_THEME_BG[floorTheme] ?? DUNGEON_CATACOMB_BG}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${
                  floorTheme === 'obsidian_keep'
                    ? 'opacity-34'
                    : floorTheme === 'sunken_abbey'
                    ? 'opacity-32'
                    : 'opacity-28'
                }`}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              {floorTheme === 'obsidian_keep' && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-b from-[#130706]/82 via-[#0B0506]/70 to-[#180805]/88" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(234,88,12,0.16),transparent_68%)]" />
                </>
              )}
              {floorTheme === 'sunken_abbey' && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-b from-[#061018]/80 via-[#050B12]/72 to-[#040910]/90" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.14),transparent_65%)]" />
                </>
              )}
              {floorTheme === 'catacombs' && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-b from-[#090807]/82 via-[#070709]/70 to-[#040406]/92" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,163,89,0.08),transparent_64%)]" />
                </>
              )}
            </div>

            {/* Dynamic Multi-Layer Weather & Subterranean Atmospheric Particles */}
            <WeatherOverlay
              weather={env.weather}
              timeOfDay={env.timeOfDay}
              isDungeon={true}
              dungeonTheme={floorTheme}
            />

            {/* Top-Left Party Member Circular Icons with Wrapping Health Rings */}
            <div className="absolute top-2.5 left-2.5 z-30 flex flex-col gap-1.5 pointer-events-auto">
              <div className="flex items-center gap-1.5 bg-[#0C1018]/85 border border-[#242D3F] rounded-2xl p-1.5 backdrop-blur-sm shadow-lg">
                <button
                  type="button"
                  disabled={!isHealTargeting || !canCastActiveHealNow}
                  onClick={() => {
                    if (isHealTargeting) onCastHealTarget('player');
                  }}
                  title={
                    isHealTargeting
                      ? `Heal ${player.name} (+${activeHealMpBonus} MP bonus)`
                      : `${player.name} · HP ${player.hp}/${player.maxHp} · MP ${player.mp}/${player.maxMp}`
                  }
                  className={`flex flex-col items-center rounded-full transition-all ${
                    isHealTargeting && canCastActiveHealNow
                      ? 'ring-2 ring-[#52B788] cursor-pointer active:scale-95'
                      : 'cursor-default'
                  }`}
                >
                  <PartyAvatarRing
                    name={player.name}
                    hp={player.hp}
                    maxHp={player.maxHp}
                    size={38}
                    strokeWidth={3.25}
                    activeTurn={isPlayerTurn}
                    isPlayer
                    appearance={player.appearance}
                    classId={player.classId}
                  />
                </button>
                {companions
                  .filter((c) => c.inParty)
                  .map((c) => {
                    const healInRange =
                      isHealTargeting &&
                      c.hp > 0 &&
                      tileDistance(player.x, player.y, c.x, c.y) <= activeHealRange;
                    return (
                      <div key={c.id} className="relative flex items-center">
                        <button
                          type="button"
                          onClick={() => {
                            if (healInRange && canCastActiveHealNow) {
                              onCastHealTarget('companion', c.id);
                            } else {
                              onTalkCompanion(c);
                            }
                          }}
                          title={
                            healInRange
                              ? `Heal ${c.name} (${c.hp}/${c.maxHp} HP)`
                              : `${c.name} · HP ${c.hp}/${c.maxHp} · MP ${c.mp}/${c.maxMp} · Tap to talk`
                          }
                          className={`cursor-pointer active:scale-95 transition-transform flex flex-col items-center rounded-full ${
                            healInRange && canCastActiveHealNow ? 'ring-2 ring-[#52B788]' : ''
                          }`}
                        >
                          <PartyAvatarRing
                            name={c.name}
                            hp={c.hp}
                            maxHp={c.maxHp}
                            size={38}
                            strokeWidth={3.25}
                            activeTurn={
                              phase === 'COMBAT_ACTIVE' && currentActor?.actorId === c.id
                            }
                            portraitUrl={c.portrait}
                            enemyArchetype={c.isDungeonAlly ? c.enemyArchetype : undefined}
                          />
                        </button>
                        {c.isDungeonAlly && !isHealTargeting && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDismissCompanion(c.id);
                            }}
                            title={`Dismiss ${c.name}`}
                            aria-label={`Dismiss ${c.name}`}
                            className="ml-0.5 w-6 h-6 rounded-full bg-[#1C1216] border border-[#C94A4A]/70 text-[#FCA5A5] hover:bg-[#3A1720] flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>

              {isHealTargeting && activeHealSkill && (
                <div className="flex flex-wrap items-center gap-1.5 bg-[#0D1E18]/92 border border-[#52B788]/70 rounded-xl px-2.5 py-1.5 shadow-lg text-[11px] text-[#D1FAE5] backdrop-blur-sm">
                  <Heart className="w-3.5 h-3.5 text-[#52B788] shrink-0" />
                  <span className="font-medium">
                    {activeHealSkill.name} (+{activeHealMpBonus} MP bonus): tap target
                  </span>
                  <button
                    type="button"
                    disabled={!canCastActiveHealNow}
                    onClick={() => onCastHealTarget('player')}
                    className="px-2 py-0.5 rounded bg-[#52B788] text-[#081711] font-semibold hover:bg-[#6EE7B7] cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    Heal Self
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSkill(null)}
                    className="px-1.5 py-0.5 rounded border border-[#3E6B58] text-[#A7F3D0] hover:bg-[#173026] cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Functional Interactive Mini-Map HUD (Toggleable) */}
            <div className="absolute top-2.5 right-2.5 z-30">
              {showMiniMap ? (
                <DungeonMiniMap
                  floor={floor}
                  player={player}
                  companions={companions}
                  exploredPct={exploredPct}
                  onNavigateTile={(tx, ty) => onTileClick(tx, ty)}
                  onHide={onToggleMiniMap}
                />
              ) : (
                <button
                  type="button"
                  onClick={onToggleMiniMap}
                  aria-label="Show mini-map"
                  title="Show mini-map"
                  className="flex items-center gap-1.5 px-3 min-h-[40px] bg-[#0B0E14]/90 border border-[#2C3548] hover:border-[#D4A359] rounded-xl text-xs font-medium text-[#D4A359] shadow-xl backdrop-blur-sm cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Map</span>
                </button>
              )}
            </div>

            <div
              className={`relative z-10 rounded-xl overflow-hidden bg-[#05070B] shadow-2xl border ${
                combatVfx.length > 0 ? 'animate-combat-shake' : ''
              } ${
                floorTheme === 'obsidian_keep'
                  ? 'border-[#4B2118]'
                  : floorTheme === 'sunken_abbey'
                  ? 'border-[#1F3A4D]'
                  : 'border-[#2A2930]'
              }`}
              style={{
                width: Math.min(floor.width * TILE_PX, viewCols * TILE_PX),
                height: Math.min(floor.height * TILE_PX, viewRows * TILE_PX),
              }}
            >
              <div
                className={`pointer-events-none absolute inset-0 z-30 ${
                  floorTheme === 'obsidian_keep'
                    ? 'shadow-[inset_0_0_52px_rgba(124,29,19,0.52)]'
                    : floorTheme === 'sunken_abbey'
                    ? 'shadow-[inset_0_0_52px_rgba(12,74,110,0.45)]'
                    : 'shadow-[inset_0_0_54px_rgba(3,4,7,0.9)]'
                }`}
              />
              <div
                className="relative transition-transform duration-200 ease-out"
                style={{
                  width: floor.width * TILE_PX,
                  height: floor.height * TILE_PX,
                  transform: `translate3d(${-cameraOffset.ox * TILE_PX}px, ${-cameraOffset.oy * TILE_PX}px, 0)`,
                }}
              >
                {/* Architectural Tiles (Viewport Culled + Revealed Trap/Secret Overlays) */}
                {floor.tiles.map((row, y) => {
                  if (y < cameraOffset.oy - 1 || y > cameraOffset.oy + viewRows + 1) return null;
                  return row.map((tile, x) => {
                    if (x < cameraOffset.ox - 1 || x > cameraOffset.ox + viewCols + 1) return null;
                    const isExplored = floor.explored[y][x];
                    const isVisible = floor.visible[y][x];
                    if (!isExplored || tile === 'VOID') return null;

                    const isTargetMarker = tapTargetTile?.x === x && tapTargetTile?.y === y;
                    const isPathStep = tapPathSet.has(`${x},${y}`);

                    const tileN = floor.tiles[y - 1]?.[x] ?? 'VOID';
                    const tileS = floor.tiles[y + 1]?.[x] ?? 'VOID';
                    const tileW = floor.tiles[y]?.[x - 1] ?? 'VOID';
                    const tileE = floor.tiles[y]?.[x + 1] ?? 'VOID';

                    const isWallLike = (t: TileKind) => t === 'WALL' || t === 'CONCEALED_DOOR';
                    const trapAtTile = floor.traps?.find(
                      (t) => t.x === x && t.y === y && t.revealed
                    );
                    const renderedTile: TileKind = trapAtTile
                      ? trapAtTile.disarmed
                        ? 'TRAP_DISARMED'
                        : 'TRAP'
                      : tile;
                    const secretAtTile =
                      tile === 'CONCEALED_DOOR'
                        ? floor.secretRooms?.find((sr) => sr.doorX === x && sr.doorY === y)
                        : undefined;

                    let brazierGlow = false;
                    if (isVisible && tile !== 'WALL' && tile !== 'CONCEALED_DOOR') {
                      for (let dy = -2; dy <= 2 && !brazierGlow; dy++) {
                        for (let dx = -2; dx <= 2; dx++) {
                          if (Math.abs(dx) + Math.abs(dy) <= 2 && floor.tiles[y + dy]?.[x + dx] === 'BRAZIER') {
                            brazierGlow = true;
                            break;
                          }
                        }
                      }
                    }

                    return (
                      <button
                        key={`${x}_${y}`}
                        type="button"
                        onClick={() => {
                          if (
                            secretAtTile?.discovered &&
                            !secretAtTile.opened &&
                            onOpenSecretDoor &&
                            tileDistance(player.x, player.y, x, y) <= 1
                          ) {
                            onOpenSecretDoor(x, y);
                            return;
                          }
                          onTileClick(x, y);
                        }}
                        style={{
                          left: x * TILE_PX,
                          top: y * TILE_PX,
                          width: TILE_PX,
                          height: TILE_PX,
                        }}
                        className={`absolute p-0 border-0 flex items-center justify-center transition-opacity cursor-pointer active:scale-95 ${
                          isVisible ? 'opacity-100' : 'opacity-42'
                        } ${isTargetMarker ? 'ring-2 ring-[#D4A359] z-10' : ''} ${
                          secretAtTile?.discovered && !secretAtTile.opened
                            ? 'ring-1 ring-[#C084FC]/85'
                            : ''
                        }`}
                      >
                        <DungeonTileArt
                          tile={renderedTile}
                          x={x}
                          y={y}
                          theme={floorTheme}
                          isVisible={isVisible}
                          wallNorth={isWallLike(tileN) || tileN === 'PILLAR'}
                          wallSouth={isWallLike(tileS)}
                          wallWest={isWallLike(tileW)}
                          wallEast={isWallLike(tileE)}
                          walkableSouth={isWalkableTile(tileS)}
                          carpetNorth={tileN === 'CARPET'}
                          carpetSouth={tileS === 'CARPET'}
                          carpetWest={tileW === 'CARPET'}
                          carpetEast={tileE === 'CARPET'}
                          waterNorth={tileN === 'WATER'}
                          waterSouth={tileS === 'WATER'}
                          waterWest={tileW === 'WATER'}
                          waterEast={tileE === 'WATER'}
                          brazierGlow={brazierGlow}
                          trapKind={trapAtTile?.kind}
                          secretRevealed={Boolean(secretAtTile?.discovered)}
                        />
                        {isPathStep && !isTargetMarker && (
                          <span className="pointer-events-none absolute w-2 h-2 rounded-full bg-[#D4A359]/75 shadow" />
                        )}
                      </button>
                    );
                  });
                })}

                {/* Volumetric Radial Torchlight & Hero Lantern Lighting Overlay */}
                <div className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
                  {/* Visible Braziers Volumetric Warm Glow */}
                  {visibleBraziers.map(({ x, y }) => (
                    <div
                      key={`brazier-volumetric-${x}-${y}`}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full animate-volumetric-torch pointer-events-none"
                      style={{
                        left: x * TILE_PX + TILE_PX / 2,
                        top: y * TILE_PX + TILE_PX / 2,
                        width: TILE_PX * 5.2,
                        height: TILE_PX * 5.2,
                        background:
                          floorTheme === 'sunken_abbey'
                            ? 'radial-gradient(circle, rgba(56,189,248,0.26) 0%, rgba(14,165,233,0.12) 38%, transparent 72%)'
                            : floorTheme === 'obsidian_keep'
                              ? 'radial-gradient(circle, rgba(234,88,12,0.34) 0%, rgba(245,158,11,0.16) 40%, transparent 74%)'
                              : 'radial-gradient(circle, rgba(245,158,11,0.32) 0%, rgba(217,119,6,0.14) 38%, transparent 72%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                  ))}

                  {/* Hero Lantern / Torchlight Halo with subtle flicker */}
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full animate-volumetric-torch pointer-events-none"
                    style={{
                      left: player.x * TILE_PX + TILE_PX / 2,
                      top: player.y * TILE_PX + TILE_PX / 2,
                      width: TILE_PX * 4.6,
                      height: TILE_PX * 4.6,
                      background:
                        'radial-gradient(circle, rgba(253,224,71,0.22) 0%, rgba(245,158,11,0.09) 44%, transparent 72%)',
                      mixBlendMode: 'screen',
                    }}
                  />
                </div>

                {/* Chests */}
                {floor.chests.map((chest) => {
                  if (!floor.explored[chest.y]?.[chest.x] || chest.opened) return null;
                  return (
                    <button
                      key={chest.id}
                      type="button"
                      onClick={() => onTileClick(chest.x, chest.y)}
                      style={{
                        left: chest.x * TILE_PX,
                        top: chest.y * TILE_PX,
                        width: TILE_PX,
                        height: TILE_PX,
                      }}
                      title={
                        chest.discoveredMimic
                          ? 'Suspected Mimic! Probe or Strike'
                          : chest.locked
                            ? 'Tap to Unlock & Open Treasure Chest'
                            : 'Tap to Open Treasure Chest'
                      }
                      className={`absolute z-10 flex items-center justify-center cursor-pointer active:scale-95 ${
                        chest.discoveredMimic
                          ? 'ring-2 ring-[#EF4444] rounded-lg bg-[#991B1B]/30 animate-pulse'
                          : ''
                      }`}
                    >
                      <DungeonChestSvg locked={chest.locked} />
                    </button>
                  );
                })}

                {/* Enemies */}
                {floor.enemies.map((enemy) => {
                  if (enemy.hp <= 0 || !floor.visible[enemy.y]?.[enemy.x]) return null;
                  const dist = tileDistance(player.x, player.y, enemy.x, enemy.y);
                  const inTargetRange = isPlayerTurn && !playerActionUsed && dist <= activeRange;
                  return (
                    <button
                      key={enemy.id}
                      type="button"
                      onClick={() => onTileClick(enemy.x, enemy.y)}
                      style={{
                        left: enemy.x * TILE_PX,
                        top: enemy.y * TILE_PX,
                        width: TILE_PX,
                        height: TILE_PX,
                      }}
                      title={`Tap to attack ${enemy.name} (HP ${enemy.hp}/${enemy.maxHp}, AC ${enemy.ac})`}
                      className={`absolute z-20 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-all duration-500 ease-out ${
                        inTargetRange
                          ? 'ring-2 ring-[#E87A7A] rounded-lg bg-[#C94A4A]/25'
                          : ''
                      }`}
                    >
                      <AnimatedMonsterSprite
                        archetype={enemy.archetype}
                        size={40}
                        facing={enemy.x >= player.x ? 'left' : 'right'}
                        chargingSpecial={enemy.chargingSpecial}
                        isAttacking={
                          phase === 'COMBAT_ACTIVE' && currentActor?.actorId === enemy.id
                        }
                        hp={enemy.hp}
                        maxHp={enemy.maxHp}
                      />
                      {enemy.chargingSpecial && (
                        <span className="absolute -top-1 text-xs font-bold text-[#F59E0B]">!</span>
                      )}
                    </button>
                  );
                })}

                {/* Animated Companions */}
                {companions
                  .filter((c) => c.inParty && c.hp > 0)
                  .map((comp) => {
                    const healTargetEligible =
                      isHealTargeting &&
                      canCastActiveHealNow &&
                      tileDistance(player.x, player.y, comp.x, comp.y) <= activeHealRange;
                    const cMotion = compMotion[comp.id];
                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => {
                          if (healTargetEligible) {
                            onCastHealTarget('companion', comp.id);
                          } else {
                            onTalkCompanion(comp);
                          }
                        }}
                        title={
                          healTargetEligible
                            ? `Tap to heal ${comp.name} (HP ${comp.hp}/${comp.maxHp})`
                            : `Tap to talk with ${comp.name} (HP ${comp.hp}/${comp.maxHp}, MP ${comp.mp}/${comp.maxMp})`
                        }
                        className={`absolute z-20 flex items-center justify-center cursor-pointer active:scale-95 transition-all duration-300 ease-out rounded-lg ${
                          healTargetEligible ? 'ring-2 ring-[#52B788] bg-[#10B981]/20' : ''
                        }`}
                        style={{
                          left: comp.x * TILE_PX,
                          top: comp.y * TILE_PX,
                          width: TILE_PX,
                          height: TILE_PX,
                        }}
                      >
                        <AnimatedActorSprite
                          role="companion"
                          companionId={comp.id}
                          pose={cMotion?.moving ? 'walk' : resolvedPlayerPose === 'crouch' ? 'crouch' : 'idle'}
                          facing={cMotion?.facing ?? (comp.x >= player.x ? 'left' : 'right')}
                          activeTurn={
                            phase === 'COMBAT_ACTIVE' && currentActor?.actorId === comp.id
                          }
                          hp={comp.hp}
                          maxHp={comp.maxHp}
                          size={40}
                        />
                        {healTargetEligible && (
                          <span className="absolute -top-2 px-1 rounded bg-[#52B788] text-[#091510] text-[9px] font-bold whitespace-nowrap shadow">
                            +Heal
                          </span>
                        )}
                      </button>
                    );
                  })}

                {/* Animated Player Hero */}
                <button
                  type="button"
                  disabled={!isHealTargeting}
                  onClick={() => {
                    if (isHealTargeting && canCastActiveHealNow) {
                      onCastHealTarget('player');
                    }
                  }}
                  style={{
                    left: player.x * TILE_PX,
                    top: player.y * TILE_PX,
                    width: TILE_PX,
                    height: TILE_PX,
                  }}
                  className={`absolute z-30 flex items-center justify-center rounded-lg transition-all duration-150 ${
                    isHealTargeting && canCastActiveHealNow
                      ? 'pointer-events-auto cursor-pointer ring-2 ring-[#52B788] bg-[#10B981]/20'
                      : 'pointer-events-none'
                  }`}
                >
                  <AnimatedActorSprite
                    role="player"
                    pose={resolvedPlayerPose}
                    facing={playerFacing}
                    appearance={player.appearance}
                    classId={player.classId}
                    activeTurn={isPlayerTurn}
                    hp={player.hp}
                    maxHp={player.maxHp}
                    size={44}
                    className="drop-shadow-lg"
                  />
                  {isHealTargeting && canCastActiveHealNow && (
                    <span className="absolute -top-2 px-1 rounded bg-[#52B788] text-[#091510] text-[9px] font-bold whitespace-nowrap shadow">
                      Self
                    </span>
                  )}
                </button>

                {/* Exact Caster-to-Target Spell Beams (Full Grid SVG Layer) */}
                {combatVfx.some((v) => v.fromX !== v.toX || v.fromY !== v.toY) && (
                  <svg
                    width={floor.width * TILE_PX}
                    height={floor.height * TILE_PX}
                    className="absolute inset-0 z-35 pointer-events-none"
                  >
                    {combatVfx.map((vfx) => {
                      if (vfx.fromX === vfx.toX && vfx.fromY === vfx.toY) return null;
                      const x1 = vfx.fromX * TILE_PX + TILE_PX / 2;
                      const y1 = vfx.fromY * TILE_PX + TILE_PX / 2;
                      const x2 = vfx.toX * TILE_PX + TILE_PX / 2;
                      const y2 = vfx.toY * TILE_PX + TILE_PX / 2;
                      const outerColor =
                        vfx.kind === 'heal'
                          ? '#34D399'
                          : vfx.kind === 'fire'
                          ? '#F97316'
                          : vfx.kind === 'shadow'
                          ? '#A855F7'
                          : vfx.kind === 'enemy_hit'
                          ? '#EF4444'
                          : vfx.kind === 'slash'
                          ? '#F59E0B'
                          : '#38BDF8';
                      const coreColor =
                        vfx.kind === 'heal'
                          ? '#ECFDF5'
                          : vfx.kind === 'fire'
                          ? '#FEF08A'
                          : vfx.kind === 'shadow'
                          ? '#F5D0FE'
                          : vfx.kind === 'enemy_hit'
                          ? '#FCA5A5'
                          : '#E0F2FE';
                      const beamWidth = vfx.kind === 'slash' || vfx.kind === 'enemy_hit' ? 3 : 6;
                      return (
                        <g key={`beam_${vfx.id}`} className="animate-spell-beam">
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={outerColor}
                            strokeWidth={beamWidth + 4}
                            strokeLinecap="round"
                            strokeOpacity={0.38}
                          />
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={coreColor}
                            strokeWidth={beamWidth - 1}
                            strokeLinecap="round"
                            strokeDasharray="10 4"
                          />
                          <circle cx={x2} cy={y2} r={5} fill={coreColor} opacity={0.9} />
                        </g>
                      );
                    })}
                  </svg>
                )}

                {/* Exact Target Tile Impact Bursts & AoE Splashes */}
                {combatVfx.map((vfx) => {
                  const targets = [
                    { x: vfx.toX, y: vfx.toY, primary: true },
                    ...(vfx.splashCoords?.map((c) => ({ x: c.x, y: c.y, primary: false })) ?? []),
                  ];
                  return targets.map((pt, pIdx) => (
                    <div
                      key={`${vfx.id}_${pIdx}`}
                      style={{
                        left: pt.x * TILE_PX,
                        top: pt.y * TILE_PX,
                        width: TILE_PX,
                        height: TILE_PX,
                      }}
                      className={`absolute z-40 pointer-events-none flex items-center justify-center ${
                        vfx.hit === false ? 'opacity-55' : ''
                      }`}
                    >
                      {vfx.kind === 'heal' ? (
                        <div className="relative w-12 h-12 flex items-center justify-center">
                          <div className="absolute inset-0 rounded-full border-2 border-[#34D399] animate-impact-ring" />
                          <svg
                            viewBox="0 0 40 40"
                            className="w-full h-full animate-heal-pulse drop-shadow-[0_0_12px_rgba(52,211,153,0.95)]"
                          >
                            <circle cx="20" cy="20" r="15" fill="#10B981" fillOpacity="0.22" stroke="#6EE7B7" strokeWidth="1.5" />
                            <path d="M20 9 L20 31 M9 20 L31 20" stroke="#ECFDF5" strokeWidth="3.2" strokeLinecap="round" />
                            <circle cx="20" cy="20" r="4" fill="#A7F3D0" />
                          </svg>
                        </div>
                      ) : vfx.kind === 'slash' || vfx.kind === 'enemy_hit' ? (
                        <div className="relative w-11 h-11 flex items-center justify-center">
                          <div
                            className={`absolute inset-1 rounded-full border-2 animate-impact-ring ${
                              vfx.kind === 'enemy_hit' ? 'border-[#EF4444]' : 'border-[#FDE68A]'
                            }`}
                          />
                          <svg
                            viewBox="0 0 36 36"
                            className="w-full h-full animate-sword-slash drop-shadow-[0_0_10px_rgba(255,255,255,0.9)]"
                          >
                            <path
                              d="M4 32 Q18 18 32 4 M8 30 Q20 18 30 8"
                              stroke={vfx.kind === 'enemy_hit' ? '#FCA5A5' : '#FDE68A'}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              fill="none"
                            />
                            <path d="M12 32 Q20 20 28 12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
                            <circle cx="26" cy="8" r="3" fill={vfx.kind === 'enemy_hit' ? '#EF4444' : '#F59E0B'} className="animate-arcane-burst" />
                          </svg>
                        </div>
                      ) : (
                        <div className="relative w-12 h-12 flex items-center justify-center">
                          <div
                            className={`absolute inset-0 rounded-full border-2 animate-impact-ring ${
                              vfx.kind === 'fire'
                                ? 'border-[#FB923C]'
                                : vfx.kind === 'shadow'
                                ? 'border-[#C084FC]'
                                : 'border-[#38BDF8]'
                            }`}
                          />
                          <svg
                            viewBox="0 0 40 40"
                            className={`w-full h-full animate-magic-rune ${
                              vfx.kind === 'fire'
                                ? 'drop-shadow-[0_0_14px_rgba(249,115,22,0.95)]'
                                : vfx.kind === 'shadow'
                                ? 'drop-shadow-[0_0_14px_rgba(168,85,247,0.95)]'
                                : 'drop-shadow-[0_0_14px_rgba(56,189,248,0.95)]'
                            }`}
                          >
                            <circle
                              cx="20"
                              cy="20"
                              r={pt.primary ? 17 : 13}
                              fill="none"
                              stroke={
                                vfx.kind === 'fire'
                                  ? '#F97316'
                                  : vfx.kind === 'shadow'
                                  ? '#A855F7'
                                  : '#38BDF8'
                              }
                              strokeWidth="1.8"
                              strokeDasharray="4 3"
                            />
                            <polygon
                              points="20,3 34,28 6,28"
                              fill={
                                vfx.kind === 'fire'
                                  ? '#FB923C'
                                  : vfx.kind === 'shadow'
                                  ? '#C084FC'
                                  : '#60A5FA'
                              }
                              fillOpacity="0.38"
                              stroke={
                                vfx.kind === 'fire'
                                  ? '#FDE047'
                                  : vfx.kind === 'shadow'
                                  ? '#E9D5FF'
                                  : '#93C5FD'
                              }
                              strokeWidth="1.5"
                            />
                            <polygon
                              points="20,37 34,12 6,12"
                              fill={
                                vfx.kind === 'fire'
                                  ? '#EA580C'
                                  : vfx.kind === 'shadow'
                                  ? '#9333EA'
                                  : '#3B82F6'
                              }
                              fillOpacity="0.35"
                              stroke={
                                vfx.kind === 'fire'
                                  ? '#FED7AA'
                                  : vfx.kind === 'shadow'
                                  ? '#D8B4FE'
                                  : '#93C5FD'
                              }
                              strokeWidth="1.5"
                            />
                            <circle cx="20" cy="20" r="5" fill="#FFFFFF" className="animate-arcane-burst" />
                          </svg>
                        </div>
                      )}
                    </div>
                  ));
                })}

                {/* Floating Damage / Heal / Crit Texts */}
                {floatingTexts.map((ft) => (
                  <div
                    key={ft.id}
                    style={{
                      left: ft.x * TILE_PX + TILE_PX / 2,
                      top: ft.y * TILE_PX,
                    }}
                    className={`absolute z-40 pointer-events-none text-xs font-mono-num font-bold whitespace-nowrap animate-float-damage ${
                      ft.tone === 'crit'
                        ? 'text-[#FBBF24] text-sm'
                        : ft.tone === 'heal'
                        ? 'text-[#52B788]'
                        : ft.tone === 'miss'
                        ? 'text-[#94A3B8]'
                        : ft.tone === 'gold'
                        ? 'text-[#D4A359]'
                        : 'text-[#F87171]'
                    }`}
                  >
                    {ft.text}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Portrait Mobile Compact Log Tap Trigger */}
          {!isLandscapeActive && latestLog && (
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden mx-2.5 mb-1.5 px-3 py-1.5 bg-[#131823] border border-[#273042] rounded-xl flex items-center justify-between gap-2 text-left cursor-pointer shrink-0"
            >
              <span className={`text-xs truncate ${logBadgeColor(latestLog.kind)}`}>
                {latestLog.summary}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-[#D4A359] shrink-0">
                <ScrollText className="w-3.5 h-3.5" />
                <span>Log</span>
              </span>
            </button>
          )}

          {/* Collapsible Consolidated Command Drawer (Attack & Stance | Spells & Arts | Items & Field) */}
          {commandDrawerOpen && (
            <div className="mx-2.5 md:mx-4 mb-2 bg-[#121722]/96 border border-[#D4A359]/65 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden shrink-0">
              <div className="flex items-center justify-between border-b border-[#252E40] bg-[#0E121B] px-2.5 py-1.5 gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: 'combat' as const, label: 'Attack & Stance' },
                      { id: 'spells' as const, label: `Spells & Arts (${unlockedSkills.length})` },
                      { id: 'items' as const, label: `Items & Field (${potionCount + manaPotionCount})` },
                    ]
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCommandTab(t.id)}
                      className={`px-3 min-h-[40px] text-xs font-semibold rounded-xl border cursor-pointer whitespace-nowrap transition-colors ${
                        commandTab === t.id
                          ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359]'
                          : 'bg-[#171E2C] text-[#B8B2A6] border-[#293347] hover:text-[#EDE6D6]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCommandDrawerOpen(false)}
                  aria-label="Collapse Command Drawer"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#9E978B] hover:text-[#EDE6D6] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 max-h-[210px] overflow-y-auto">
                {commandTab === 'combat' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSkill(null);
                          setCommandDrawerOpen(false);
                        }}
                        className={`flex items-center gap-2.5 px-3.5 min-h-[46px] text-xs font-semibold rounded-xl border cursor-pointer tactile-press ${
                          selectedSkill === null
                            ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359]'
                            : 'bg-[#18202D] text-[#EDE6D6] border-[#2E384B] hover:border-[#D4A359]'
                        }`}
                      >
                        <Swords className="w-4 h-4 shrink-0" />
                        <div className="text-left">
                          <div>
                            Weapon Strike{' '}
                            {equippedWeapon ? `[T${equippedWeaponTier}]` : ''}
                          </div>
                          <div className="text-[10px] font-mono-num opacity-80">
                            {derived.weaponDice} · +{derived.hitBonus} Hit · Rng {derived.attackRange}
                          </div>
                        </div>
                      </button>

                      {negotiableEnemyAdjacent && (
                        <button
                          type="button"
                          onClick={() => {
                            onParleyNearest();
                            setCommandDrawerOpen(false);
                          }}
                          className="flex items-center gap-1.5 px-3.5 min-h-[46px] text-xs font-medium bg-[#1C2333] border border-[#D4A359]/65 text-[#D4A359] rounded-xl hover:border-[#D4A359] cursor-pointer"
                        >
                          <Handshake className="w-4 h-4" />
                          <span>Parley ({formatMod(getMod(derived.totalStats.CHA))})</span>
                        </button>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#202838] flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono-num text-[#9E978B] mr-1">
                        Hero Stance:
                      </span>
                      <button
                        type="button"
                        onClick={() => setManualPose('none')}
                        className={`px-3 min-h-[38px] text-xs rounded-lg border cursor-pointer ${
                          manualPose === 'none'
                            ? 'bg-[#253044] border-[#D4A359] text-[#EDE6D6] font-semibold'
                            : 'bg-[#161B26] border-[#293244] text-[#9E978B]'
                        }`}
                      >
                        Auto / Stand
                      </button>
                      <button
                        type="button"
                        onClick={() => setManualPose((p) => (p === 'crouch' ? 'none' : 'crouch'))}
                        className={`flex items-center gap-1 px-3 min-h-[38px] text-xs rounded-lg border cursor-pointer ${
                          manualPose === 'crouch' || resolvedPlayerPose === 'crouch'
                            ? 'bg-[#1E2F44] border-[#60A5FA] text-[#93C5FD] font-semibold'
                            : 'bg-[#161B26] border-[#293244] text-[#9E978B]'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Crouch</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setManualPose((p) => (p === 'lie_down' ? 'none' : 'lie_down'))}
                        disabled={inCombat}
                        className={`flex items-center gap-1 px-3 min-h-[38px] text-xs rounded-lg border cursor-pointer disabled:opacity-40 ${
                          manualPose === 'lie_down'
                            ? 'bg-[#2C2217] border-[#D4A359] text-[#FDE047] font-semibold'
                            : 'bg-[#161B26] border-[#293244] text-[#9E978B]'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5" />
                        <span>Lie Rest</span>
                      </button>
                    </div>
                  </div>
                )}

                {commandTab === 'spells' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {unlockedSkills.map((skill) => {
                      const active = selectedSkill?.id === skill.id;
                      const canCast = player.mp >= skill.mpCost;
                      const isHeal = skill.effect === 'heal';
                      const rank = getSkillLevel(skill);
                      const mpBonusPreview = isHeal
                        ? computeMpHealBonus(Math.max(0, player.mp - skill.mpCost))
                        : 0;
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          disabled={!canCast}
                          onClick={() => {
                            onSelectSkill(active ? null : skill);
                            setCommandDrawerOpen(false);
                          }}
                          className={`text-left px-3 py-2 min-h-[52px] rounded-xl border cursor-pointer disabled:opacity-40 transition-colors ${
                            active
                              ? isHeal
                                ? 'bg-[#52B788] text-[#091510] border-[#52B788]'
                                : 'bg-[#5B8EC9] text-[#0E1117] border-[#5B8EC9]'
                              : isHeal
                                ? 'bg-[#14231D] text-[#A7F3D0] border-[#2C5B46] hover:border-[#52B788]'
                                : 'bg-[#18202D] text-[#EDE6D6] border-[#2E384B] hover:border-[#5B8EC9]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span className="truncate flex items-center gap-1">
                              {isHeal && <Heart className="w-3.5 h-3.5 shrink-0" />}
                              {skill.name}
                            </span>
                            <span className="font-mono-num text-[11px] shrink-0">
                              Rank {rank} · {skill.mpCost} MP
                            </span>
                          </div>
                          <div className="text-[10px] font-mono-num opacity-80 mt-0.5 truncate">
                            {skill.damageDice} · Rng {skill.range}
                            {isHeal && mpBonusPreview > 0 ? ` · +${mpBonusPreview} Resonance` : ''}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {commandTab === 'items' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={potionCount === 0}
                      onClick={onUseQuickPotion}
                      className="flex items-center gap-2 px-3.5 min-h-[46px] text-xs font-medium bg-[#172620] border border-[#3E9B6F]/60 text-[#A7F3D0] rounded-xl hover:border-[#3E9B6F] disabled:opacity-35 cursor-pointer"
                    >
                      <Shield className="w-4 h-4 shrink-0" />
                      <span>Health Potion ({potionCount})</span>
                    </button>
                    <button
                      type="button"
                      disabled={manaPotionCount === 0}
                      onClick={onUseQuickManaPotion}
                      className="flex items-center gap-2 px-3.5 min-h-[46px] text-xs font-medium bg-[#162033] border border-[#5B8EC9]/60 text-[#93C5FD] rounded-xl hover:border-[#5B8EC9] disabled:opacity-35 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Mana Elixir ({manaPotionCount})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommandDrawerOpen(false);
                        onOpenEquipment();
                      }}
                      className="flex items-center gap-2 px-3.5 min-h-[46px] text-xs font-medium bg-[#18202D] border border-[#2E384B] text-[#EDE6D6] rounded-xl hover:border-[#D4A359] cursor-pointer"
                    >
                      <Backpack className="w-4 h-4 text-[#D4A359]" />
                      <span>Open Pack &amp; Gear</span>
                    </button>
                    {nearbyArmedTrap && onDisarmTrap && (
                      <button
                        type="button"
                        onClick={() => {
                          onDisarmTrap(nearbyArmedTrap.x, nearbyArmedTrap.y);
                          setCommandDrawerOpen(false);
                        }}
                        className="flex items-center gap-1.5 px-3.5 min-h-[46px] text-xs font-medium bg-[#291519] border border-[#E87A7A]/70 text-[#FECACA] rounded-xl cursor-pointer"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Disarm {nearbyArmedTrap.name}</span>
                      </button>
                    )}
                    {nearbyUnopenedChest && onProbeChest && (
                      <button
                        type="button"
                        onClick={() => {
                          onProbeChest(nearbyUnopenedChest.id);
                          setCommandDrawerOpen(false);
                        }}
                        className="flex items-center gap-1.5 px-3.5 min-h-[46px] text-xs font-medium bg-[#221D13] border border-[#D4A359]/70 text-[#FDE68A] rounded-xl cursor-pointer"
                      >
                        <Search className="w-4 h-4" />
                        <span>{nearbyUnopenedChest.discoveredMimic ? 'Strike Mimic' : 'Probe Chest'}</span>
                      </button>
                    )}
                    {nearbySecretDoor && onOpenSecretDoor && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSecretDoor(nearbySecretDoor.doorX, nearbySecretDoor.doorY);
                          setCommandDrawerOpen(false);
                        }}
                        className="flex items-center gap-1.5 px-3.5 min-h-[46px] text-xs font-medium bg-[#221635] border border-[#C084FC]/70 text-[#E9D5FF] rounded-xl cursor-pointer"
                      >
                        <DoorOpen className="w-4 h-4" />
                        <span>Open Secret Door</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Natural Thumb-Zone Compact Command Trigger Bar (Portrait / Desktop) */}
          <div
            className={`${
              isLandscapeActive ? 'hidden lg:flex' : 'flex'
            } px-2.5 md:px-4 py-1.5 sm:py-2 border-t border-[#232A39] bg-[#11151E] flex-wrap items-center justify-between gap-2 shrink-0`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full pb-0.5">
              {renderCommandTriggerBar(false)}
            </div>

            {/* Live Polyhedral Dice Tray */}
            {lastDiceRoll && (
              <div className="flex items-center gap-2.5 sm:gap-3 bg-[#0E1117] border border-[#2C3548] rounded-xl px-2.5 sm:px-3 py-1">
                <PolyhedralDieSvg
                  key={lastDiceRoll.id}
                  rollId={lastDiceRoll.id}
                  dieType={lastDiceRoll.dieType}
                  value={lastDiceRoll.rolls[0]}
                  accent={
                    lastDiceRoll.isCrit
                      ? 'crit'
                      : lastDiceRoll.isFumble
                      ? 'fumble'
                      : lastDiceRoll.hit === false
                      ? 'miss'
                      : 'gold'
                  }
                  size={36}
                  rolling
                />
                <div className="text-xs font-mono-num">
                  <div className="text-[#EDE6D6] font-medium truncate max-w-[140px] sm:max-w-[180px]">
                    {lastDiceRoll.label}
                  </div>
                  <div className="text-[#9E978B]">
                    d20({lastDiceRoll.rolls.join('/')}) {formatMod(lastDiceRoll.modifier)} ={' '}
                    <span className="text-[#D4A359] font-semibold">{lastDiceRoll.total}</span>
                    {lastDiceRoll.targetAc !== undefined && ` vs AC ${lastDiceRoll.targetAc}`}
                    {lastDiceRoll.damageTotal !== undefined && (
                      <span className="text-[#E87A7A] ml-2">
                        · {lastDiceRoll.damageTotal} dmg
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile/Tablet Landscape Right Thumb Action Rail */}
        {isLandscapeActive && (
          <aside className="lg:hidden w-36 sm:w-44 border-l border-[#232A39] bg-[#11151E] p-2 flex flex-col gap-1.5 overflow-y-auto shrink-0">
            {renderCommandTriggerBar(true)}
            <div className="mt-auto pt-1.5 border-t border-[#222A3A] space-y-1.5">
              <button
                type="button"
                onClick={onOpenFastTravel}
                className="w-full flex items-center gap-1.5 px-3 min-h-[44px] text-xs bg-[#18202D] border border-[#2E384B] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#D4A359] shrink-0" />
                <span>Waystone</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="w-full flex items-center justify-between gap-1.5 px-3 min-h-[44px] text-xs bg-[#131823] border border-[#273042] rounded-xl text-[#D4A359] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <ScrollText className="w-4 h-4 shrink-0" />
                  <span>Log &amp; Party</span>
                </span>
              </button>
            </div>
          </aside>
        )}

        {/* Desktop Right Docked Party Strip & Combat Log */}
        <aside className="hidden lg:flex w-80 xl:w-96 border-l border-[#232A39] bg-[#10141D] flex-col shrink-0">
          <div className="p-3.5 border-b border-[#222A3A] space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#A7A296]">
              <span>Expedition Party</span>
              <span className="font-mono-num text-[#D4A359]">
                {1 + companions.filter((c) => c.inParty && !c.isDungeonAlly).length}/4
                {companions.some((c) => c.inParty && c.isDungeonAlly) ? ' + 1 Sworn' : ''}
              </span>
            </div>
            {companions.filter((c) => c.inParty).length === 0 ? (
              <div className="text-xs text-[#737A87]">Delving solo without companions.</div>
            ) : (
              companions
                .filter((c) => c.inParty)
                .map((c) => {
                  const aidSkill = getCompanionHealSkill(c);
                  const canAid =
                    phase === 'DUNGEON_EXPLORE' &&
                    c.hp > 0 &&
                    c.mp >= aidSkill.mpCost &&
                    anyPartyMemberInjured;
                  const aidMpBonus = computeMpHealBonus(
                    Math.max(0, c.mp - aidSkill.mpCost),
                    player.mp
                  );
                  const healCardTarget =
                    isHealTargeting &&
                    canCastActiveHealNow &&
                    c.hp > 0 &&
                    tileDistance(player.x, player.y, c.x, c.y) <= activeHealRange;
                  return (
                    <div
                      key={c.id}
                      className={`flex items-center justify-between gap-2 bg-[#151A25] border rounded-lg p-2 ${
                        healCardTarget ? 'border-[#52B788]' : 'border-[#252D3D]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PartyAvatarRing
                          name={c.name}
                          hp={c.hp}
                          maxHp={c.maxHp}
                          size={40}
                          strokeWidth={3}
                          activeTurn={
                            phase === 'COMBAT_ACTIVE' && currentActor?.actorId === c.id
                          }
                          portraitUrl={c.portrait}
                          enemyArchetype={c.isDungeonAlly ? c.enemyArchetype : undefined}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#EDE6D6] truncate">
                            {c.name}
                          </div>
                          <div className="text-[11px] font-mono-num text-[#9E978B]">
                            HP {c.hp}/{c.maxHp} · MP {c.mp}/{c.maxMp} · AC {c.ac}
                            {c.isDungeonAlly ? ' · Sworn' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {healCardTarget ? (
                          <button
                            type="button"
                            onClick={() => onCastHealTarget('companion', c.id)}
                            className="px-2.5 min-h-[36px] text-xs font-semibold bg-[#52B788] text-[#091510] rounded hover:bg-[#6EE7B7] cursor-pointer whitespace-nowrap"
                          >
                            Heal +{activeHealMpBonus}
                          </button>
                        ) : (
                          canAid && (
                            <button
                              type="button"
                              onClick={() => onCompanionAidHeal(c.id)}
                              title={`${c.name} casts ${aidSkill.name} (+${aidMpBonus} MP bonus)`}
                              className="px-2 min-h-[36px] text-xs border border-[#3E9B6F] rounded text-[#A7F3D0] hover:bg-[#142D22] cursor-pointer whitespace-nowrap"
                            >
                              Mend
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => onTalkCompanion(c)}
                          className="px-2 min-h-[36px] text-xs border border-[#2E384B] rounded text-[#D4A359] hover:border-[#D4A359] cursor-pointer"
                        >
                          Talk
                        </button>
                        <button
                          type="button"
                          onClick={() => onDismissCompanion(c.id)}
                          title={c.isDungeonAlly ? `Dismiss ${c.name}` : `Bench ${c.name}`}
                          className="px-2 min-h-[36px] text-xs border border-[#6E2A2F] rounded text-[#FCA5A5] hover:bg-[#2E161A] cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-3.5 py-2.5 border-b border-[#222A3A] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A7A296]">Combat &amp; Dice Log</span>
              <span className="text-[11px] font-mono-num text-[#6E7685]">
                {combatLogs.length} entries
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
              {combatLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-[#151A25] border border-[#222A3A] rounded-lg p-2.5 space-y-1"
                >
                  <div className={`font-medium leading-snug ${logBadgeColor(entry.kind)}`}>
                    {entry.round ? `[R${entry.round}] ` : ''}
                    {entry.summary}
                  </div>
                  {entry.statDetail && (
                    <div className="text-[11px] font-mono-num text-[#8B93A3] leading-relaxed">
                      {entry.statDetail}
                    </div>
                  )}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Slide-Up Bottom Sheet for Combat Log & Party */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/70 flex flex-col justify-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="bg-[#141923] border-t border-[#2E384B] rounded-t-3xl max-h-[75vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#364054] rounded-full mx-auto my-3" />
            <div className="px-5 pb-3 border-b border-[#242C3B] flex items-center justify-between">
              <span className="text-sm font-display font-bold text-[#EDE6D6]">
                Combat Log &amp; Party
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#9E978B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {lastDiceRoll && (
                <div className="flex items-center gap-3 bg-[#10141D] border border-[#2C3548] rounded-xl p-3">
                  <PolyhedralDieSvg
                    dieType={lastDiceRoll.dieType}
                    value={lastDiceRoll.rolls[0]}
                    accent={lastDiceRoll.isCrit ? 'crit' : lastDiceRoll.hit === false ? 'miss' : 'gold'}
                    size={38}
                  />
                  <div className="text-xs font-mono-num">
                    <div className="text-[#EDE6D6] font-semibold">{lastDiceRoll.label}</div>
                    <div className="text-[#9E978B]">
                      Total {lastDiceRoll.total}
                      {lastDiceRoll.targetAc !== undefined && ` vs AC ${lastDiceRoll.targetAc}`}
                      {lastDiceRoll.damageTotal !== undefined && ` · ${lastDiceRoll.damageTotal} dmg`}
                    </div>
                  </div>
                </div>
              )}
              {companions
                .filter((c) => c.inParty)
                .map((c) => {
                  const aidSkill = getCompanionHealSkill(c);
                  const canAid =
                    phase === 'DUNGEON_EXPLORE' &&
                    c.hp > 0 &&
                    c.mp >= aidSkill.mpCost &&
                    anyPartyMemberInjured;
                  const healCardTarget =
                    isHealTargeting &&
                    canCastActiveHealNow &&
                    c.hp > 0 &&
                    tileDistance(player.x, player.y, c.x, c.y) <= activeHealRange;
                  return (
                    <div
                      key={c.id}
                      className={`flex items-center justify-between bg-[#10141D] border rounded-xl p-3 ${
                        healCardTarget ? 'border-[#52B788]' : 'border-[#252D3D]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PartyAvatarRing
                          name={c.name}
                          hp={c.hp}
                          maxHp={c.maxHp}
                          size={44}
                          strokeWidth={3.25}
                          activeTurn={
                            phase === 'COMBAT_ACTIVE' && currentActor?.actorId === c.id
                          }
                          portraitUrl={c.portrait}
                          enemyArchetype={c.isDungeonAlly ? c.enemyArchetype : undefined}
                        />
                        <div>
                          <div className="text-xs font-semibold">{c.name}</div>
                          <div className="text-[11px] font-mono-num text-[#9E978B]">
                            HP {c.hp}/{c.maxHp} · MP {c.mp}/{c.maxMp} · AC {c.ac}
                            {c.isDungeonAlly ? ' · Sworn' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {healCardTarget ? (
                          <button
                            type="button"
                            onClick={() => {
                              setMobileSheetOpen(false);
                              onCastHealTarget('companion', c.id);
                            }}
                            className="px-3 min-h-[44px] text-xs font-semibold bg-[#52B788] text-[#091510] rounded-xl cursor-pointer"
                          >
                            Heal +{activeHealMpBonus}
                          </button>
                        ) : (
                          canAid && (
                            <button
                              type="button"
                              onClick={() => {
                                setMobileSheetOpen(false);
                                onCompanionAidHeal(c.id);
                              }}
                              className="px-3 min-h-[44px] text-xs font-medium bg-[#14231D] border border-[#3E9B6F] rounded-xl text-[#A7F3D0] cursor-pointer"
                            >
                              Mend
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setMobileSheetOpen(false);
                            onTalkCompanion(c);
                          }}
                          className="px-3 min-h-[44px] text-xs font-medium bg-[#1A2230] border border-[#323D52] rounded-xl text-[#D4A359] cursor-pointer"
                        >
                          Talk
                        </button>
                        <button
                          type="button"
                          onClick={() => onDismissCompanion(c.id)}
                          className="px-3 min-h-[44px] text-xs font-medium bg-[#281519] border border-[#7A3038] rounded-xl text-[#FCA5A5] cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  );
                })}
              <div className="space-y-2 pt-1">
                {combatLogs
                  .slice()
                  .reverse()
                  .slice(0, 20)
                  .map((entry) => (
                    <div
                      key={entry.id}
                      className="bg-[#10141D] border border-[#222A3A] rounded-xl p-3 space-y-1 text-xs"
                    >
                      <div className={`font-medium ${logBadgeColor(entry.kind)}`}>
                        {entry.round ? `[R${entry.round}] ` : ''}
                        {entry.summary}
                      </div>
                      {entry.statDetail && (
                        <div className="text-[11px] font-mono-num text-[#8B93A3]">
                          {entry.statDetail}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
