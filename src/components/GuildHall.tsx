import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowUp,
  BedDouble,
  BookOpen,
  Coins,
  Compass,
  DoorOpen,
  Flame,
  FlaskConical,
  Footprints,
  Gem,
  Hammer,
  ListMusic,
  Map as MapIcon,
  MapPin,
  Menu,
  MessageSquare,
  MonitorSmartphone,
  Music,
  RefreshCw,
  ScrollText,
  Shield,
  ShoppingBag,
  Sparkles,
  SunMoon,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GUILD_HALL_BG, GUILD_RANKS, OVERWORLD_VALLEY_BG, TOWN_LANDSCAPE_BG, TOWN_ORDER, TOWNS } from '../data/gameData';
import { soundFx } from '../engine/audio';
import { computeDerivedPlayerStats } from '../engine/combat';
import { formatMod, getMod } from '../engine/dice';
import { tileDistance } from '../engine/dungeon';
import { compareItemToEquipped, RARITY_META } from '../engine/loot';
import {
  buildTownGuildHallMap,
  buildTownInteriorMap,
  computeTownVisibility,
  findInteriorPathBFS,
  findTownPathBFS,
  getTownZoneAt,
  isWalkableTownTile,
  TAVERN_COMPANION_SEATS,
  TOWN_BOUNDS,
  TownBuildingId,
  TownCitizenNpc,
  TownInteriorInteractable,
  TownInteriorMap,
  TownMapData,
  TownOverworldChest,
  TownOverworldDungeonPortal,
  TownRoamingMonster,
  TownStationId,
  TownZoneId,
} from '../engine/town';
import {
  ActorFacing,
  ActorPose,
  BountyQuest,
  Companion,
  DiceRollSnapshot,
  Item,
  LayoutMode,
  PlayerCharacter,
  ShopKind,
  TownId,
  WorldEnvironment,
} from '../types/game';
import { ActorRoleKind, AnimatedActorSprite } from './AnimatedActorSprite';
import { AnimatedMonsterSprite } from './AnimatedMonsterSprite';
import { DialogueTarget } from './DialogueModal';
import { DungeonChestSvg } from './DungeonTileArt';
import { ForgeModal } from './ForgeModal';
import { LiveRadioBanner } from './LiveRadioBanner';
import { PartyAvatarRing } from './PartyAvatarRing';
import { ItemIconSvg, NpcPortraitSvg, PolyhedralDieSvg, ProtagonistAvatarSvg } from './SvgArt';
import { StashModal } from './StashModal';
import { TownMiniMap } from './TownMiniMap';
import { BuildingWallCrestSvg, TownTileArt } from './TownTileArt';
import { WeatherOverlay } from './WeatherOverlay';

interface GuildHallProps {
  player: PlayerCharacter;
  companions: Companion[];
  currentTownId: TownId;
  shopStocks: Record<ShopKind, Item[]>;
  bounties: BountyQuest[];
  env: WorldEnvironment;
  muted: boolean;
  musicEnabled: boolean;
  showMiniMap: boolean;
  layoutMode: LayoutMode;
  isLandscapeActive: boolean;
  lastSkillRoll: DiceRollSnapshot | null;
  clearedOverworldIds: Set<string>;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleMiniMap: () => void;
  onCycleLayoutMode: () => void;
  onSelectTown: (townId: TownId) => void;
  onEnterDungeon: (startFloor: number, townId?: TownId) => void;
  onRestAtTavern: () => void;
  onShortRest: () => void;
  onDepositToStash: (itemId: string) => void;
  onWithdrawFromStash: (itemId: string) => void;
  onReserveTavernSuite: (townId: TownId, cost: number) => boolean;
  onOpenEquipment: () => void;
  onOpenSkillAcademy: () => void;
  onOpenFastTravel: () => void;
  onOpenSoundtrack: () => void;
  onOpenRadio: () => void;
  onOpenPauseMenu: () => void;
  onBuyItem: (item: Item, shopKind: ShopKind) => void;
  onSellItem: (item: Item) => void;
  onSellAllCommon: () => void;
  onRefreshShop: (shopKind: ShopKind) => void;
  onForgeArmor: (forgedItem: Item, goldCost: number, shardCost: number) => void;
  onTemperWeapon: (weaponId: string, goldCost: number, shardCost: number) => void;
  onSalvageItem: (item: Item) => void;
  onClaimBounty: (bountyId: string) => void;
  onRefreshBounties: () => void;
  onRecruitWithGold: (companionId: string) => void;
  onRecruitWithCharisma: (companionId: string) => { success: boolean; message: string };
  onTogglePartyMember: (companionId: string) => void;
  onOpenDialogue: (target: DialogueTarget) => void;
  onOpenJourneyMap: () => void;
  onLootOverworldChest: (chest: TownOverworldChest) => void;
  onUseOverworldShrine: (x: number, y: number) => void;
  onOverworldEncounter: (monster: TownRoamingMonster) => void;
  onEnterOverworldDungeon?: (portal: TownOverworldDungeonPortal) => void;
  onUseOverworldCampfire?: (x: number, y: number) => void;
  onForageTallGrass?: (x: number, y: number) => { rewardText: string } | null;
  onPitchWildernessCamp?: () => { ok: boolean; message: string };
  onBuyTavernRation?: (cost: number) => { ok: boolean; message: string };
}

type GuildPanel =
  | null
  | 'gate'
  | 'bounties'
  | 'shops'
  | 'tavern'
  | 'caravan';

const TILE_PX = 44;

export const GuildHall: React.FC<GuildHallProps> = ({
  player,
  companions,
  currentTownId,
  shopStocks,
  bounties,
  env,
  muted,
  musicEnabled,
  showMiniMap,
  layoutMode,
  isLandscapeActive,
  lastSkillRoll,
  clearedOverworldIds,
  onToggleMute,
  onToggleMusic,
  onToggleMiniMap,
  onCycleLayoutMode,
  onSelectTown,
  onEnterDungeon,
  onRestAtTavern,
  onShortRest,
  onDepositToStash,
  onWithdrawFromStash,
  onReserveTavernSuite,
  onOpenEquipment,
  onOpenSkillAcademy,
  onOpenFastTravel,
  onOpenSoundtrack,
  onOpenRadio,
  onOpenPauseMenu,
  onBuyItem,
  onSellItem,
  onSellAllCommon,
  onRefreshShop,
  onForgeArmor,
  onTemperWeapon,
  onSalvageItem,
  onClaimBounty,
  onRefreshBounties,
  onRecruitWithGold,
  onRecruitWithCharisma,
  onTogglePartyMember,
  onOpenDialogue,
  onOpenJourneyMap,
  onLootOverworldChest,
  onUseOverworldShrine,
  onOverworldEncounter,
  onEnterOverworldDungeon,
  onUseOverworldCampfire,
  onForageTallGrass,
  onPitchWildernessCamp,
  onBuyTavernRation,
}) => {
  const [activePanel, setActivePanel] = useState<GuildPanel>(null);
  const [activeShopKind, setActiveShopKind] = useState<ShopKind>('armory');
  const [showForge, setShowForge] = useState(false);
  const [showStashModal, setShowStashModal] = useState(false);
  const [suitePromptOpen, setSuitePromptOpen] = useState(false);
  const [recruitNotice, setRecruitNotice] = useState<string | null>(null);
  const [selectedDungeonTownId, setSelectedDungeonTownId] = useState<TownId>(currentTownId);
  const [overworldNotice, setOverworldNotice] = useState<{ title: string; body: string } | null>(null);
  const discoveredZonesRef = useRef<Set<TownZoneId>>(new Set(['town']));

  // Walkable Guild Citadel, Multi-District Buildings, & Expansive Open World State
  const [townMap, setTownMap] = useState<TownMapData>(() => buildTownGuildHallMap(currentTownId));
  const [activeBuilding, setActiveBuilding] = useState<TownBuildingId | null>(null);
  const [interiorMap, setInteriorMap] = useState<TownInteriorMap | null>(null);
  const [exteriorReturnPos, setExteriorReturnPos] = useState<{ x: number; y: number } | null>(null);
  const [heroPos, setHeroPos] = useState<{ x: number; y: number }>(() => townMap.spawnPoint);
  const [walkQueue, setWalkQueue] = useState<Array<{ x: number; y: number }>>([]);
  const [pendingStation, setPendingStation] = useState<TownStationId | null>(null);
  const [pendingBuilding, setPendingBuilding] = useState<TownBuildingId | null>(null);
  const [pendingInteriorAction, setPendingInteriorAction] = useState<TownInteriorInteractable | null>(null);
  const [pendingBedTarget, setPendingBedTarget] = useState<{
    x: number;
    y: number;
    isSuite?: boolean;
  } | null>(null);
  const [pendingMonsterId, setPendingMonsterId] = useState<string | null>(null);
  const [liveMonsterPos, setLiveMonsterPos] = useState<Record<string, { x: number; y: number }>>({});
  const [liveNpcPos, setLiveNpcPos] = useState<Record<string, { x: number; y: number }>>({});
  const [liveCitizenPos, setLiveCitizenPos] = useState<Record<string, { x: number; y: number; stepIdx: number }>>({});
  const [heroFacing, setHeroFacing] = useState<ActorFacing>('right');
  const [manualPose, setManualPose] = useState<'none' | 'crouch' | 'lie_down'>('none');
  const [recentWalkStep, setRecentWalkStep] = useState(false);
  const walkTimerRef = useRef<number | null>(null);
  const campSparkTimerRef = useRef<number | null>(null);
  const [npcMotion, setNpcMotion] = useState<Record<string, { facing: ActorFacing; moving: boolean }>>({});
  const [viewportSize, setViewportSize] = useState({ width: 352, height: 360 });
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fresh = buildTownGuildHallMap(currentTownId);
    setTownMap(fresh);
    setSelectedDungeonTownId(currentTownId);
    setActiveBuilding(null);
    setInteriorMap(null);
    setExteriorReturnPos(null);
    setShowStashModal(false);
    setSuitePromptOpen(false);
    setHeroPos(fresh.spawnPoint);
    setWalkQueue([]);
    setPendingStation(null);
    setPendingBuilding(null);
    setPendingInteriorAction(null);
    setPendingBedTarget(null);
    setPendingMonsterId(null);
    setLiveMonsterPos({});
    setLiveNpcPos({});
    setLiveCitizenPos({});
    setManualPose('none');
    setRecentWalkStep(false);
    setNpcMotion({});
    setOverworldNotice(null);
    soundFx.setIndoorState(false, false);
    discoveredZonesRef.current = new Set(['town']);
  }, [currentTownId]);

  useEffect(() => {
    return () => {
      soundFx.setIndoorState(false, false);
      if (campSparkTimerRef.current) window.clearTimeout(campSparkTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!overworldNotice) return;
    const timer = window.setTimeout(() => setOverworldNotice(null), 5500);
    return () => window.clearTimeout(timer);
  }, [overworldNotice]);

  const townMapWithLiveMonsters = useMemo<TownMapData>(
    () => ({
      ...townMap,
      monsters: townMap.monsters.map((m) => {
        const lp = liveMonsterPos[m.id];
        return lp ? { ...m, x: lp.x, y: lp.y } : m;
      }),
    }),
    [liveMonsterPos, townMap]
  );

  // Live patrolling wilds monsters, Tavern companions & Multi-District Town NPCs / Waitstaff
  useEffect(() => {
    if (activePanel || showForge || showStashModal || suitePromptOpen) return;
    const interval = window.setInterval(() => {
      const stationCoords = new Set(townMap.stations.map((s) => `${s.x},${s.y}`));
      const chestCoords = new Set(
        townMap.chests
          .filter((c) => !c.opened && !clearedOverworldIds.has(c.id))
          .map((c) => `${c.x},${c.y}`)
      );

      if (!interiorMap) {
        setLiveMonsterPos((prev) => {
          const next: Record<string, { x: number; y: number }> = { ...prev };
          for (const m of townMap.monsters) {
            if (m.defeated || clearedOverworldIds.has(m.id)) continue;
            const cur = prev[m.id] ?? { x: m.x, y: m.y };
            const dirs = [
              { dx: 1, dy: 0 },
              { dx: -1, dy: 0 },
              { dx: 0, dy: 1 },
              { dx: 0, dy: -1 },
              { dx: 0, dy: 0 },
            ];
            const candidates = dirs
              .map((d) => ({ x: cur.x + d.dx, y: cur.y + d.dy }))
              .filter((pos) => {
                if (pos.x < 1 || pos.y < 1 || pos.x >= townMap.width - 1 || pos.y >= townMap.height - 1) {
                  return false;
                }
                if (!isWalkableTownTile(townMap.tiles[pos.y][pos.x])) return false;
                if (Math.abs(pos.x - m.x) + Math.abs(pos.y - m.y) > 2) return false;
                if (getTownZoneAt(pos.x, pos.y).id !== m.zone) return false;
                if (pos.x === heroPos.x && pos.y === heroPos.y) return false;
                if (stationCoords.has(`${pos.x},${pos.y}`)) return false;
                if (chestCoords.has(`${pos.x},${pos.y}`)) return false;
                return true;
              });
            if (candidates.length > 0 && Math.random() < 0.72) {
              next[m.id] = candidates[Math.floor(Math.random() * candidates.length)];
            }
          }
          return next;
        });

        setLiveNpcPos((prev) => {
          const next: Record<string, { x: number; y: number }> = { ...prev };
          const guildComps = companions.filter((c) => !c.isDungeonAlly).slice(0, 3);
          guildComps.forEach((comp, idx) => {
            const home = TAVERN_COMPANION_SEATS[idx % TAVERN_COMPANION_SEATS.length];
            const cur = prev[comp.id] ?? home;
            const dirs = [
              { dx: 1, dy: 0 },
              { dx: -1, dy: 0 },
              { dx: 0, dy: 1 },
              { dx: 0, dy: -1 },
              { dx: 0, dy: 0 },
            ];
            const candidates = dirs
              .map((d) => ({ x: cur.x + d.dx, y: cur.y + d.dy }))
              .filter((pos) => {
                if (
                  pos.x < TOWN_BOUNDS.minX + 1 ||
                  pos.x > TOWN_BOUNDS.maxX - 1 ||
                  pos.y < TOWN_BOUNDS.minY + 1 ||
                  pos.y > TOWN_BOUNDS.maxY - 1
                ) {
                  return false;
                }
                if (!isWalkableTownTile(townMap.tiles[pos.y][pos.x])) return false;
                if (Math.abs(pos.x - home.x) + Math.abs(pos.y - home.y) > 1) return false;
                if (pos.x === heroPos.x && pos.y === heroPos.y) return false;
                if (stationCoords.has(`${pos.x},${pos.y}`)) return false;
                return true;
              });
            if (candidates.length > 0 && Math.random() < 0.55) {
              next[comp.id] = candidates[Math.floor(Math.random() * candidates.length)];
            }
          });
          return next;
        });
      }

      const activeNpcs = interiorMap ? interiorMap.npcs : townMap.citizens;
      setLiveCitizenPos((prev) => {
        const next: Record<string, { x: number; y: number; stepIdx: number }> = { ...prev };
        for (const npc of activeNpcs) {
          if (npc.patrol.length <= 1) continue;
          const prevState = prev[npc.id] ?? { x: npc.x, y: npc.y, stepIdx: 0 };
          if (Math.random() < 0.72) {
            const nextIdx = (prevState.stepIdx + 1) % npc.patrol.length;
            const pt = npc.patrol[nextIdx];
            if (pt.x !== heroPos.x || pt.y !== heroPos.y) {
              next[npc.id] = { x: pt.x, y: pt.y, stepIdx: nextIdx };
            }
          }
        }
        return next;
      });
    }, 2200);

    return () => window.clearInterval(interval);
  }, [
    activePanel,
    clearedOverworldIds,
    companions,
    heroPos.x,
    heroPos.y,
    interiorMap,
    showForge,
    showStashModal,
    suitePromptOpen,
    townMap,
  ]);

  const prevActorPosRef = useRef<Record<string, { x: number; y: number }>>({});
  useEffect(() => {
    const changes: Record<string, { facing: ActorFacing; moving: boolean }> = {};
    for (const [id, pt] of Object.entries(liveCitizenPos)) {
      const prev = prevActorPosRef.current[id];
      if (prev && (prev.x !== pt.x || prev.y !== pt.y)) {
        changes[id] = {
          facing: pt.x < prev.x ? 'left' : pt.x > prev.x ? 'right' : npcMotion[id]?.facing ?? 'right',
          moving: true,
        };
      }
      prevActorPosRef.current[id] = { x: pt.x, y: pt.y };
    }
    for (const [id, pt] of Object.entries(liveNpcPos)) {
      const prev = prevActorPosRef.current[id];
      if (prev && (prev.x !== pt.x || prev.y !== pt.y)) {
        changes[id] = {
          facing: pt.x < prev.x ? 'left' : pt.x > prev.x ? 'right' : npcMotion[id]?.facing ?? 'right',
          moving: true,
        };
      }
      prevActorPosRef.current[id] = { x: pt.x, y: pt.y };
    }
    if (Object.keys(changes).length === 0) return;
    setNpcMotion((prev) => ({ ...prev, ...changes }));
    const settleTimer = window.setTimeout(() => {
      setNpcMotion((prev) => {
        const next = { ...prev };
        for (const id of Object.keys(changes)) {
          if (next[id]) next[id] = { ...next[id], moving: false };
        }
        return next;
      });
    }, 680);
    return () => window.clearTimeout(settleTimer);
  }, [liveCitizenPos, liveNpcPos]);

  // Measure available map viewport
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

  const enterBuilding = (buildingId: TownBuildingId, exitX?: number, exitY?: number) => {
    const portal = townMap.buildingPortals.find((b) => b.buildingId === buildingId);
    const returnSpot = {
      x: exitX ?? portal?.exitX ?? townMap.spawnPoint.x,
      y: exitY ?? portal?.exitY ?? townMap.spawnPoint.y,
    };
    const nextInterior = buildTownInteriorMap(buildingId, currentTownId);
    setExteriorReturnPos(returnSpot);
    setActiveBuilding(buildingId);
    setInteriorMap(nextInterior);
    setHeroPos(nextInterior.spawnPoint);
    setWalkQueue([]);
    setPendingStation(null);
    setPendingBuilding(null);
    setPendingInteriorAction(null);
    setPendingBedTarget(null);
    setPendingMonsterId(null);
    setLiveCitizenPos({});
    setManualPose('none');
    soundFx.playStep();
    soundFx.setIndoorState(true, nextInterior.hasHearth);
    setOverworldNotice({
      title: nextInterior.name,
      body: nextInterior.subtitle,
    });
  };

  const exitBuilding = () => {
    const returnPos = exteriorReturnPos ?? townMap.spawnPoint;
    setActiveBuilding(null);
    setInteriorMap(null);
    setHeroPos(returnPos);
    setWalkQueue([]);
    setPendingInteriorAction(null);
    setPendingBedTarget(null);
    setSuitePromptOpen(false);
    setLiveCitizenPos({});
    setManualPose('none');
    soundFx.playStep();
    soundFx.setIndoorState(false, false);
    setOverworldNotice(null);
  };

  const openStationPanel = (stationId: TownStationId) => {
    if (stationId === 'forge') {
      setShowForge(true);
      return;
    }
    if (stationId === 'armory' || stationId === 'apothecary' || stationId === 'reliquary') {
      setActiveShopKind(stationId);
      setActivePanel('shops');
      return;
    }
    if (stationId === 'gate') {
      setSelectedDungeonTownId(currentTownId);
      setActivePanel('gate');
      return;
    }
    setActivePanel(stationId);
  };

  const triggerInteriorAction = (action: TownInteriorInteractable) => {
    if (action.kind === 'exit') {
      exitBuilding();
      return;
    }
    if (action.kind === 'bounties') {
      setActivePanel('bounties');
      return;
    }
    if (action.kind === 'stash' || action.kind === 'short_rest') {
      setShowStashModal(true);
      return;
    }
    if (action.kind === 'tavern_roster') {
      setActivePanel('tavern');
      return;
    }
    if (action.kind === 'tavern_suite' || action.kind === 'bartender') {
      if (action.kind === 'tavern_suite' && player.tavernSuiteReserved?.[currentTownId]) {
        onRestAtTavern();
        setOverworldNotice({
          title: 'Private Inn Suite Rest',
          body: 'You slumber peacefully in your reserved suite—100% HP & MP restored!',
        });
      } else {
        setSuitePromptOpen(true);
      }
      return;
    }
    if (action.kind === 'shop_armory') {
      setActiveShopKind('armory');
      setActivePanel('shops');
      return;
    }
    if (action.kind === 'shop_apothecary') {
      setActiveShopKind('apothecary');
      setActivePanel('shops');
      return;
    }
    if (action.kind === 'shop_reliquary') {
      setActiveShopKind('reliquary');
      setActivePanel('shops');
      return;
    }
    if (action.kind === 'forge') {
      setShowForge(true);
    }
  };

  const openCitizenDialogue = (npc: TownCitizenNpc) => {
    const npcPortrait =
      npc.kind === 'smith'
        ? 'smith'
        : npc.kind === 'waitstaff'
          ? 'tavern'
          : npc.kind === 'guard'
            ? 'guildmaster'
            : 'merchant';
    onOpenDialogue({
      id: `${currentTownId}_${npc.id}`,
      name: npc.name,
      role: `${npc.role} · ${town.name}`,
      personality: `Local resident and ${npc.role.toLowerCase()} in ${town.name}.`,
      npcKind: npcPortrait,
      affinity: 54,
      initialGreeting: npc.greeting,
      initialChoices: [
        `Tell me about life in ${town.name}.`,
        'Heard any rumors from recent delves?',
        'Stay safe out there.',
      ],
    });
  };

  const stepHeroAndReveal = (nx: number, ny: number) => {
    soundFx.playStep();
    if (nx < heroPos.x) setHeroFacing('left');
    else if (nx > heroPos.x) setHeroFacing('right');
    setManualPose((prev) => (prev === 'lie_down' ? 'none' : prev));
    setRecentWalkStep(true);
    if (walkTimerRef.current) window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setRecentWalkStep(false), 300);
    setHeroPos({ x: nx, y: ny });

    if (interiorMap) {
      if (interiorMap.tiles[ny]?.[nx] === 'DOOR_EXIT') {
        exitBuilding();
      }
      return;
    }

    const portalHere = townMap.buildingPortals.find((bp) => bp.x === nx && bp.y === ny);
    if (portalHere) {
      enterBuilding(portalHere.buildingId, portalHere.exitX, portalHere.exitY);
      return;
    }

    const tileAtHero = townMap.tiles[ny]?.[nx];
    const shouldCutGrass = tileAtHero === 'TALL_GRASS';

    setTownMap((prev) => {
      const nextTiles = shouldCutGrass
        ? prev.tiles.map((r, ry) => (ry === ny ? r.map((c, cx) => (cx === nx ? 'GRASS_CUT' : c)) : r))
        : prev.tiles;
      const next: TownMapData = {
        ...prev,
        tiles: nextTiles,
        explored: prev.explored.map((r) => [...r]),
        visible: prev.visible.map((r) => [...r]),
      };
      computeTownVisibility(next, nx, ny, 7);
      for (let ty = TOWN_BOUNDS.minY; ty <= TOWN_BOUNDS.maxY; ty++) {
        for (let tx = TOWN_BOUNDS.minX; tx <= TOWN_BOUNDS.maxX; tx++) {
          next.explored[ty][tx] = true;
          next.visible[ty][tx] = true;
        }
      }
      return next;
    });

    const enteredZone = getTownZoneAt(nx, ny);
    if (!discoveredZonesRef.current.has(enteredZone.id)) {
      discoveredZonesRef.current.add(enteredZone.id);
      setOverworldNotice({
        title: `Entered ${enteredZone.label}`,
        body: 'Explore ruins, cut tall grass, read waymarkers, and seek hidden shrines.',
      });
    }

    if (shouldCutGrass) {
      const forageResult = onForageTallGrass?.(nx, ny);
      if (forageResult) {
        setOverworldNotice({
          title: 'Tall Grass Treasure',
          body: forageResult.rewardText,
        });
      }
    }

    const signpost = townMap.signposts.find((sp) => sp.x === nx && sp.y === ny);
    if (signpost) {
      setWalkQueue([]);
      setOverworldNotice({
        title: signpost.title,
        body: signpost.message,
      });
      return;
    }

    if (tileAtHero === 'CAMPFIRE' && !clearedOverworldIds.has(`campfire_${nx}_${ny}`)) {
      setWalkQueue([]);
      onUseOverworldCampfire?.(nx, ny);
      setOverworldNotice({
        title: 'Wilderness Campfire',
        body: 'The crackling blaze warms your party — 40% HP & MP restored!',
      });
      return;
    }

    const portal = townMap.dungeonEntrances.find((ent) => ent.x === nx && ent.y === ny);
    if (portal && onEnterOverworldDungeon) {
      setWalkQueue([]);
      onEnterOverworldDungeon(portal);
      return;
    }

    const chestHere = townMap.chests.find(
      (c) => c.x === nx && c.y === ny && !c.opened && !clearedOverworldIds.has(c.id)
    );
    if (chestHere) {
      setWalkQueue([]);
      onLootOverworldChest(chestHere);
      setOverworldNotice({
        title: 'Wilds Treasure Chest',
        body: `Found +${chestHere.gold} Gold, +${chestHere.shards} Shards & gear!`,
      });
      return;
    }

    if (
      tileAtHero === 'SHRINE' &&
      !clearedOverworldIds.has(`shrine_${nx}_${ny}`)
    ) {
      setWalkQueue([]);
      onUseOverworldShrine(nx, ny);
      setOverworldNotice({
        title: 'Vitality Sanctuary Shrine',
        body: 'Ancient astral light restored 50% HP & MP!',
      });
      return;
    }

    const monsterHere = townMapWithLiveMonsters.monsters.find(
      (m) =>
        m.x === nx &&
        m.y === ny &&
        !m.defeated &&
        !clearedOverworldIds.has(m.id)
    );
    if (monsterHere) {
      setWalkQueue([]);
      setPendingMonsterId(null);
      onOverworldEncounter(monsterHere);
    }
  };

  const climbOntoBed = (bedX: number, bedY: number, isSuite?: boolean) => {
    if (isSuite && !player.tavernSuiteReserved?.[currentTownId]) {
      setSuitePromptOpen(true);
      return;
    }
    setWalkQueue([]);
    setHeroPos({ x: bedX, y: bedY });
    setHeroFacing('right');
    setManualPose('lie_down');
    if (isSuite) {
      onRestAtTavern();
      setOverworldNotice({
        title: 'Private Inn Suite Rest',
        body: 'Climbed into your velvet suite bed — 100% HP & MP restored!',
      });
    } else {
      onShortRest();
      setOverworldNotice({
        title: 'Rested in Bed',
        body: 'Climbed onto the bunk to catch your breath — 50% HP & MP restored!',
      });
    }
  };

  // Step through Guild Hall, Building Interiors & Overworld walk queue smoothly
  useEffect(() => {
    if (walkQueue.length === 0) {
      if (pendingBedTarget) {
        const bed = pendingBedTarget;
        setPendingBedTarget(null);
        climbOntoBed(bed.x, bed.y, bed.isSuite);
      } else if (pendingInteriorAction) {
        const act = pendingInteriorAction;
        setPendingInteriorAction(null);
        triggerInteriorAction(act);
      } else if (pendingBuilding) {
        const bId = pendingBuilding;
        setPendingBuilding(null);
        enterBuilding(bId);
      } else if (pendingStation) {
        const st = pendingStation;
        setPendingStation(null);
        openStationPanel(st);
      } else if (pendingMonsterId) {
        const mon = townMapWithLiveMonsters.monsters.find(
          (m) => m.id === pendingMonsterId && !m.defeated && !clearedOverworldIds.has(m.id)
        );
        setPendingMonsterId(null);
        if (mon) onOverworldEncounter(mon);
      }
      return;
    }
    const timer = window.setTimeout(() => {
      const [nextStep, ...rest] = walkQueue;
      setWalkQueue(rest);
      stepHeroAndReveal(nextStep.x, nextStep.y);
    }, 88);
    return () => window.clearTimeout(timer);
  }, [
    clearedOverworldIds,
    onOverworldEncounter,
    pendingBedTarget,
    pendingBuilding,
    pendingInteriorAction,
    pendingMonsterId,
    pendingStation,
    townMapWithLiveMonsters.monsters,
    walkQueue,
  ]);

  // Keyboard WASD inside Citadel, Building Interiors & Outer Zones
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activePanel || showForge || showStashModal || suitePromptOpen) return;
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      let dx = 0;
      let dy = 0;
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') dy = -1;
      else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') dy = 1;
      else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') dx = -1;
      else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') dx = 1;
      else return;
      e.preventDefault();
      const nx = heroPos.x + dx;
      const ny = heroPos.y + dy;

      if (interiorMap) {
        if (nx < 0 || ny < 0 || nx >= interiorMap.width || ny >= interiorMap.height) return;
        const interAction = interiorMap.interactables.find((it) => it.x === nx && it.y === ny);
        if (interAction && !isWalkableTownTile(interiorMap.tiles[ny][nx])) {
          setWalkQueue([]);
          triggerInteriorAction(interAction);
          return;
        }
        if (isWalkableTownTile(interiorMap.tiles[ny][nx])) {
          setWalkQueue([]);
          setPendingInteriorAction(null);
          stepHeroAndReveal(nx, ny);
        }
        return;
      }

      if (nx < 0 || ny < 0 || nx >= townMap.width || ny >= townMap.height) return;
      const stationHere = townMap.stations.find((s) => s.x === nx && s.y === ny);
      if (stationHere) {
        setWalkQueue([]);
        setPendingMonsterId(null);
        openStationPanel(stationHere.id);
        return;
      }
      const monsterHere = townMapWithLiveMonsters.monsters.find(
        (m) => m.x === nx && m.y === ny && !m.defeated && !clearedOverworldIds.has(m.id)
      );
      if (monsterHere) {
        setWalkQueue([]);
        setPendingStation(null);
        onOverworldEncounter(monsterHere);
        return;
      }
      if (isWalkableTownTile(townMap.tiles[ny][nx])) {
        setWalkQueue([]);
        setPendingStation(null);
        setPendingBuilding(null);
        setPendingMonsterId(null);
        stepHeroAndReveal(nx, ny);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activePanel,
    clearedOverworldIds,
    heroPos.x,
    heroPos.y,
    interiorMap,
    onOverworldEncounter,
    showForge,
    showStashModal,
    suitePromptOpen,
    townMap,
    townMapWithLiveMonsters,
  ]);

  const town = TOWNS[currentTownId];
  const derived = computeDerivedPlayerStats(player);
  const chaMod = getMod(derived.totalStats.CHA);
  const rankInfo = GUILD_RANKS[player.guildRankIndex] ?? GUILD_RANKS[0];
  const nextRank = GUILD_RANKS[player.guildRankIndex + 1];

  const totalShopDiscount = Math.min(
    0.4,
    Math.max(0, chaMod * 0.04) + rankInfo.shopDiscountPct / 100
  );

  const activeParty = companions.filter((c) => c.inParty && !c.isDungeonAlly);
  const currentShopItems = shopStocks[activeShopKind] ?? [];
  const currentShopMeta = town.shops[activeShopKind];

  const activeMapWidth = interiorMap ? interiorMap.width : townMap.width;
  const activeMapHeight = interiorMap ? interiorMap.height : townMap.height;
  const viewCols = Math.max(5, Math.floor(viewportSize.width / TILE_PX));
  const viewRows = Math.max(5, Math.floor(viewportSize.height / TILE_PX));

  const cameraOffset = useMemo(() => {
    const maxOx = Math.max(0, activeMapWidth - viewCols);
    const maxOy = Math.max(0, activeMapHeight - viewRows);
    const ox = Math.max(0, Math.min(maxOx, heroPos.x - Math.floor(viewCols / 2)));
    const oy = Math.max(0, Math.min(maxOy, heroPos.y - Math.floor(viewRows / 2)));
    return { ox, oy };
  }, [activeMapHeight, activeMapWidth, heroPos.x, heroPos.y, viewCols, viewRows]);

  const walkPathSet = useMemo(() => {
    const s = new Set<string>();
    walkQueue.forEach((p) => s.add(`${p.x},${p.y}`));
    return s;
  }, [walkQueue]);

  const currentZone = interiorMap
    ? { id: 'town' as TownZoneId, label: interiorMap.name }
    : getTownZoneAt(heroPos.x, heroPos.y);

  const heroTileUnderfoot = interiorMap
    ? interiorMap.tiles[heroPos.y]?.[heroPos.x]
    : townMap.tiles[heroPos.y]?.[heroPos.x];

  const isHeroOnBed =
    heroTileUnderfoot === 'BED_BUNK' ||
    heroTileUnderfoot === 'SUITE_BED' ||
    heroTileUnderfoot === 'BEDROLL';

  const isNearRestFixture = useMemo(() => {
    if (interiorMap) return false;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const t = townMap.tiles[heroPos.y + dy]?.[heroPos.x + dx];
        if (t === 'CAMPFIRE') return true;
      }
    }
    return false;
  }, [heroPos.x, heroPos.y, interiorMap, townMap.tiles]);

  const resolvedHeroPose: ActorPose = useMemo(() => {
    if (walkQueue.length > 0 || recentWalkStep) return 'walk';
    if (isHeroOnBed) return 'lie_down';
    if (manualPose !== 'none') return manualPose;
    if (isNearRestFixture) return 'lie_down';
    if (heroTileUnderfoot === 'TALL_GRASS' || heroTileUnderfoot === 'GRASS_CUT') return 'crouch';
    return 'idle';
  }, [heroTileUnderfoot, isHeroOnBed, isNearRestFixture, manualPose, recentWalkStep, walkQueue.length]);

  const rationCount = useMemo(
    () =>
      player.inventory.filter(
        (i) => i.isRation || i.name.toLowerCase().includes('ration')
      ).length,
    [player.inventory]
  );

  const handlePitchCampClick = () => {
    if (interiorMap || currentZone.id === 'town') return;
    // Pick an adjacent outdoor ground tile for the campfire (prefer right/below so hero pillow aligns naturally)
    const offsets = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: 1 },
    ];
    const fireSpot = offsets
      .map((o) => ({ x: heroPos.x + o.dx, y: heroPos.y + o.dy }))
      .find((pt) => {
        const t = townMap.tiles[pt.y]?.[pt.x];
        return (
          t === 'FOREST_PATH' ||
          t === 'PLAINS_GRASS' ||
          t === 'TALL_GRASS' ||
          t === 'GRASS_CUT' ||
          t === 'DIRT_ROAD' ||
          t === 'HIGHLAND_FLOOR' ||
          t === 'CAVERN_FLOOR'
        );
      });

    if (!fireSpot) {
      setOverworldNotice({
        title: 'Cannot Pitch Camp Here',
        body: 'Step onto open ground with room beside you to light a wilderness campfire.',
      });
      return;
    }

    const res = onPitchWildernessCamp?.();
    if (!res?.ok) {
      setOverworldNotice({
        title: 'Out of Traveler Rations',
        body:
          res?.message ??
          "No Traveler's Rations left in pack. Buy rations in the Tavern or forage tall grass.",
      });
      return;
    }

    const bedX = heroPos.x;
    const bedY = heroPos.y;
    setWalkQueue([]);
    setPendingStation(null);
    setPendingBuilding(null);
    setPendingMonsterId(null);
    setPendingBedTarget(null);
    setHeroFacing(fireSpot.x < bedX ? 'left' : 'right');
    setManualPose('lie_down');

    setTownMap((prev) => ({
      ...prev,
      tiles: prev.tiles.map((r, ry) =>
        r.map((c, cx) => {
          if (cx === bedX && ry === bedY) return 'BEDROLL';
          if (cx === fireSpot.x && ry === fireSpot.y) return 'CAMPFIRE_KINDLING';
          return c;
        })
      ),
    }));

    setOverworldNotice({
      title: 'Kindling Wilderness Camp...',
      body: 'Striking flint & sparks before unrolling your bedroll for rest.',
    });

    if (campSparkTimerRef.current) window.clearTimeout(campSparkTimerRef.current);
    campSparkTimerRef.current = window.setTimeout(() => {
      setTownMap((prev) => ({
        ...prev,
        tiles: prev.tiles.map((r, ry) =>
          ry === fireSpot.y
            ? r.map((c, cx) => (cx === fireSpot.x ? 'CAMPFIRE' : c))
            : r
        ),
      }));
      setOverworldNotice({
        title: 'Wilderness Camp Pitched',
        body: res.message,
      });
    }, 950);
  };

  const navigateToZone = (zoneId: TownZoneId) => {
    if (interiorMap) {
      exitBuilding();
    }
    const destinations: Record<TownZoneId, { x: number; y: number }> = {
      town: { x: 37, y: 22 },
      forest: { x: 38, y: 11 },
      plains: { x: 20, y: 22 },
      lake: { x: 37, y: 34 },
      caves: { x: 54, y: 22 },
      highlands: { x: 57, y: 11 },
    };
    const dest = destinations[zoneId];
    setPendingStation(null);
    setPendingBuilding(null);
    setPendingMonsterId(null);
    setPendingBedTarget(null);
    const path = findTownPathBFS(townMap, heroPos.x, heroPos.y, dest.x, dest.y);
    if (path.length > 0) setWalkQueue(path);
  };

  const handleTownTileTap = (tx: number, ty: number) => {
    if (interiorMap) {
      const tileAt = interiorMap.tiles[ty]?.[tx];
      if (!tileAt) return;
      if (tileAt === 'DOOR_EXIT') {
        if (tileDistance(heroPos.x, heroPos.y, tx, ty) <= 1) {
          exitBuilding();
          return;
        }
        const exitPath = findInteriorPathBFS(interiorMap, heroPos.x, heroPos.y, tx, ty);
        if (exitPath.length > 0) {
          setPendingInteriorAction(null);
          setPendingBedTarget(null);
          setWalkQueue(exitPath);
        }
        return;
      }

      // Direct Bed / Suite climb-onto-bed interaction across Guild Hall, Tavern Suite & Residential Houses
      if (tileAt === 'BED_BUNK' || tileAt === 'SUITE_BED') {
        const isSuite = tileAt === 'SUITE_BED';
        if (tileDistance(heroPos.x, heroPos.y, tx, ty) <= 1) {
          setWalkQueue([]);
          setPendingInteriorAction(null);
          setPendingBedTarget(null);
          climbOntoBed(tx, ty, isSuite);
          return;
        }
        const adjacentSpot = [
          { x: tx, y: ty + 1 },
          { x: tx + 1, y: ty },
          { x: tx - 1, y: ty },
          { x: tx, y: ty - 1 },
        ].find((pt) => isWalkableTownTile(interiorMap.tiles[pt.y]?.[pt.x] ?? 'WALL'));
        if (adjacentSpot) {
          const path = findInteriorPathBFS(
            interiorMap,
            heroPos.x,
            heroPos.y,
            adjacentSpot.x,
            adjacentSpot.y
          );
          if (path.length > 0) {
            setPendingInteriorAction(null);
            setPendingBedTarget({ x: tx, y: ty, isSuite });
            setWalkQueue(path);
            return;
          }
        }
        climbOntoBed(tx, ty, isSuite);
        return;
      }

      // Check direct stash / counter / shop tiles
      let action = interiorMap.interactables.find((it) => it.x === tx && it.y === ty);
      if (!action && tileAt === 'STASH_CHEST') {
        action = interiorMap.interactables.find((it) => it.kind === 'stash');
      }
      if (!action && tileAt === 'BAR_COUNTER' && interiorMap.buildingId === 'tavern') {
        action = interiorMap.interactables.find((it) => it.kind === 'bartender');
      }
      if (action) {
        if (tileDistance(heroPos.x, heroPos.y, tx, ty) <= 1) {
          setWalkQueue([]);
          setPendingInteriorAction(null);
          setPendingBedTarget(null);
          triggerInteriorAction(action);
          return;
        }
        const path = findInteriorPathBFS(
          interiorMap,
          heroPos.x,
          heroPos.y,
          action.interactX,
          action.interactY
        );
        if (path.length > 0) {
          setPendingBedTarget(null);
          setPendingInteriorAction(action);
          setWalkQueue(path);
        } else {
          triggerInteriorAction(action);
        }
        return;
      }

      if (isWalkableTownTile(tileAt)) {
        setPendingInteriorAction(null);
        setPendingBedTarget(null);
        const path = findInteriorPathBFS(interiorMap, heroPos.x, heroPos.y, tx, ty);
        if (path.length > 0) setWalkQueue(path);
      }
      return;
    }

    const portalDoor = townMap.buildingPortals.find((bp) => bp.x === tx && bp.y === ty);
    if (portalDoor) {
      if (tileDistance(heroPos.x, heroPos.y, portalDoor.x, portalDoor.y) <= 1) {
        setWalkQueue([]);
        setPendingBuilding(null);
        enterBuilding(portalDoor.buildingId, portalDoor.exitX, portalDoor.exitY);
        return;
      }
      const path = findTownPathBFS(
        townMap,
        heroPos.x,
        heroPos.y,
        portalDoor.exitX,
        portalDoor.exitY
      );
      if (path.length > 0) {
        setPendingStation(null);
        setPendingMonsterId(null);
        setPendingBuilding(portalDoor.buildingId);
        setWalkQueue(path);
      } else {
        enterBuilding(portalDoor.buildingId, portalDoor.exitX, portalDoor.exitY);
      }
      return;
    }

    const monster = townMapWithLiveMonsters.monsters.find(
      (m) => m.x === tx && m.y === ty && !m.defeated && !clearedOverworldIds.has(m.id)
    );
    if (monster) {
      if (tileDistance(heroPos.x, heroPos.y, monster.x, monster.y) <= 1) {
        setWalkQueue([]);
        setPendingStation(null);
        setPendingBuilding(null);
        setPendingMonsterId(null);
        onOverworldEncounter(monster);
        return;
      }
      const path = findTownPathBFS(townMap, heroPos.x, heroPos.y, monster.x, monster.y);
      if (path.length > 0) {
        setPendingStation(null);
        setPendingBuilding(null);
        setPendingMonsterId(monster.id);
        setWalkQueue(path);
      }
      return;
    }

    const station = townMap.stations.find(
      (s) => s.x === tx && s.y === ty
    );
    if (station) {
      if (tileDistance(heroPos.x, heroPos.y, station.x, station.y) <= 1) {
        setWalkQueue([]);
        setPendingStation(null);
        setPendingBuilding(null);
        setPendingMonsterId(null);
        openStationPanel(station.id);
        return;
      }
      const path = findTownPathBFS(townMap, heroPos.x, heroPos.y, station.interactX, station.interactY);
      if (path.length > 0) {
        setPendingMonsterId(null);
        setPendingBuilding(null);
        setPendingStation(station.id);
        setWalkQueue(path);
      } else {
        openStationPanel(station.id);
      }
      return;
    }

    if (isWalkableTownTile(townMap.tiles[ty][tx])) {
      setPendingStation(null);
      setPendingBuilding(null);
      setPendingMonsterId(null);
      const path = findTownPathBFS(townMap, heroPos.x, heroPos.y, tx, ty);
      if (path.length > 0) setWalkQueue(path);
    }
  };

  const openVanceDialogue = () => {
    onOpenDialogue({
      id: `guildmaster_${currentTownId}`,
      name: town.guildmasterName,
      role: `${town.name} · ${town.guildmasterTitle}`,
      personality:
        'Seasoned guild commander who tracks Astral Rifts, promotes rising adventurers, and oversees regional bounties.',
      npcKind: 'guildmaster',
      affinity: 62,
      initialGreeting: `Welcome to ${town.guildName}, ${player.name}. Rank ${rankInfo.rank} suits you—and no, Guild insurance still doesn’t cover enchanted cloaks eaten by mimics.`,
      initialChoices: [
        `What lurks in ${town.dungeonName}?`,
        'How do Guild Ranks and perks work?',
        'Any advice before our next delve?',
      ],
    });
  };

  const shopNpcKind =
    activeShopKind === 'apothecary'
      ? ('alchemist' as const)
      : activeShopKind === 'reliquary'
        ? ('sage' as const)
        : ('merchant' as const);

  const openShopkeeperDialogue = () => {
    onOpenDialogue({
      id: `merchant_${currentTownId}_${activeShopKind}`,
      name: currentShopMeta.keeper,
      role: `${currentShopMeta.name} · ${town.name}`,
      personality:
        'Astute guild merchant who respects Rank discounts, Silver-tongued Charisma, and rare relics.',
      npcKind: shopNpcKind,
      affinity: 56,
      initialGreeting: `${currentShopMeta.tagline} With your Guild Rank & CHA poise, you enjoy ${Math.round(totalShopDiscount * 100)}% off here!`,
      initialChoices: [
        `What specialties does ${town.name} carry?`,
        'Tell me about custom-forged armor.',
        'Any rare stock arriving soon?',
      ],
    });
  };

  const unclaimedBounties = bounties.filter((b) => b.completed && !b.claimed).length;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#0E1117] text-[#EDE6D6] flex flex-col">
      {/* Top Guild Header */}
      <header className="relative z-20 flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5 border-b border-[#262E3E] bg-[#0E1117]/95 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <ProtagonistAvatarSvg
            appearance={player.appearance}
            classId={player.classId}
            variant="portrait"
            className="w-10 h-11 md:w-11 md:h-12 rounded-xl shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-display font-bold text-[#EDE6D6] truncate">
                {town.guildName}
              </h1>
              <span className="hidden sm:inline text-xs font-mono-num whitespace-nowrap" style={{ color: town.accentHex }}>
                Rank {rankInfo.rank} · {rankInfo.title}
              </span>
            </div>
            <div className="text-[11px] md:text-xs text-[#A7A296] font-mono-num truncate">
              {town.name} · HP {player.hp}/{player.maxHp} · {player.gold}g · {player.forgeShards ?? 0} Shards
            </div>
          </div>
        </div>

        {/* Desktop & Landscape Station Shortcuts */}
        <nav
          className={`${
            isLandscapeActive ? 'flex' : 'hidden lg:flex'
          } items-center gap-1 bg-[#141A24] border border-[#283142] rounded-xl p-1 shrink-0 overflow-x-auto`}
        >
          {[
            { id: null, label: 'Hall', icon: Footprints },
            { id: 'gate' as const, label: 'Dungeon', icon: Compass },
            { id: 'shops' as const, label: 'Shops', icon: ShoppingBag },
            { id: 'forge' as const, label: 'Forge', icon: Hammer },
            { id: 'bounties' as const, label: `Guild${unclaimedBounties > 0 ? ` (${unclaimedBounties})` : ''}`, icon: ScrollText },
            { id: 'tavern' as const, label: 'Party', icon: Users },
            { id: 'caravan' as const, label: 'Towns', icon: MapPin },
          ].map(({ id, label, icon: Icon }) => {
            const isActive =
              id === 'forge'
                ? showForge
                : activePanel === id && !showForge;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (id === 'forge') setShowForge(true);
                  else {
                    setShowForge(false);
                    setActivePanel(id);
                  }
                }}
                className={`flex items-center gap-1.5 px-2.5 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'bg-[#D4A359] text-[#0E1117]' : 'text-[#B8B2A6] hover:text-[#EDE6D6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenSkillAcademy}
            className="flex items-center gap-1.5 px-2.5 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer text-[#D4A359] hover:bg-[#1E2638]"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Skills</span>
          </button>
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden xl:flex items-center gap-1.5 text-xs text-[#B8B2A6] font-mono-num mr-1">
            <SunMoon className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>
              Day {env.dayNumber} · {env.timeOfDay}
            </span>
          </div>
          <button
            type="button"
            onClick={onCycleLayoutMode}
            title={`Screen Layout: ${layoutMode}`}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <MonitorSmartphone className={`w-4 h-4 ${isLandscapeActive ? 'text-[#D4A359]' : 'text-[#A7A296]'}`} />
          </button>
          <button
            type="button"
            onClick={onOpenFastTravel}
            className="hidden sm:flex items-center gap-1.5 px-2.5 min-h-[42px] text-xs font-medium bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 text-[#D4A359]" />
            <span className="hidden md:inline">Waystone</span>
          </button>
          <button
            type="button"
            onClick={onOpenJourneyMap}
            className="flex items-center gap-1.5 px-2.5 min-h-[42px] text-xs font-medium bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
            title="Overworld Journey Expedition"
          >
            <Footprints className="w-4 h-4 text-[#D4A359]" />
            <span className="hidden md:inline">Expedition</span>
          </button>
          <button
            type="button"
            onClick={onOpenSkillAcademy}
            className="flex items-center gap-1 px-2.5 min-h-[42px] text-xs font-medium bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
            title="Guild Skill Academy (5-Tier Martial & Arcane Arts)"
          >
            <BookOpen className="w-4 h-4 text-[#D4A359]" />
            <span className="hidden sm:inline">Skills</span>
          </button>
          <button
            type="button"
            onClick={onOpenEquipment}
            className="flex items-center gap-1 px-2.5 min-h-[42px] text-xs font-medium bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shield className="w-4 h-4 text-[#D4A359]" />
            <span className="hidden sm:inline">Gear</span>
            {player.statPoints > 0 && <span className="text-[#D4A359]">+{player.statPoints}</span>}
          </button>
          <button
            type="button"
            onClick={onOpenSoundtrack}
            className="hidden sm:flex min-w-[42px] min-h-[42px] items-center justify-center bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Soundtrack Codex"
          >
            <ListMusic className="w-4 h-4 text-[#D4A359]" />
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            className="hidden md:flex min-w-[42px] min-h-[42px] items-center justify-center bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Toggle Music"
          >
            <Music className={`w-4 h-4 ${musicEnabled ? 'text-[#D4A359]' : 'text-[#7F8796]'}`} />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="hidden xl:flex min-w-[42px] min-h-[42px] items-center justify-center bg-[#181F2C] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Toggle SFX"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#7F8796]" /> : <Volume2 className="w-4 h-4 text-[#D4A359]" />}
          </button>
          <button
            type="button"
            onClick={onOpenPauseMenu}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center bg-[#18202D] border border-[#303B4F] rounded-xl hover:border-[#D4A359] cursor-pointer"
            title="Chronicle Menu"
          >
            <Menu className="w-4 h-4 text-[#EDE6D6]" />
          </button>
        </div>
      </header>

      {/* Main Walkable Guild Hall Stage */}
      <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden bg-[#0A0D13]">
        {/* Interactive Guidance & Biome Compass Bar */}
        <div className="px-3 sm:px-5 py-1.5 bg-[#121722] border-b border-[#242C3B] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display font-semibold text-[#D4A359] whitespace-nowrap">
              {currentZone.label}
            </span>
            <span className="text-[#5C6474] hidden sm:inline">·</span>
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'town', label: 'Citadel' },
                  { id: 'forest', label: 'Forest' },
                  { id: 'plains', label: 'Meadows' },
                  { id: 'lake', label: 'Lake' },
                  { id: 'caves', label: 'Caverns' },
                  { id: 'highlands', label: 'Highlands' },
                ] as Array<{ id: TownZoneId; label: string }>
              ).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => navigateToZone(z.id)}
                  className={`px-2 py-1 text-[11px] rounded-md border cursor-pointer whitespace-nowrap transition-colors ${
                    currentZone.id === z.id
                      ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                      : 'bg-[#171E2C] border-[#293347] text-[#B8B2A6] hover:text-[#EDE6D6] hover:border-[#D4A359]/60'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {interiorMap && (
              <button
                type="button"
                onClick={exitBuilding}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-[#2A1D12] border border-[#D4A359] text-[#FDE047] rounded-lg hover:bg-[#3A2819] cursor-pointer whitespace-nowrap"
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>Exit {activeBuilding?.replace('_', ' ')}</span>
              </button>
            )}
            {!interiorMap && currentZone.id !== 'town' && (
              <button
                type="button"
                onClick={handlePitchCampClick}
                title="Pitch campfire & bedroll in the wilds (uses 1 Traveler's Ration)"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer whitespace-nowrap bg-[#2A1912] border-[#EA580C]/80 text-[#FED7AA] hover:border-[#F59E0B] hover:bg-[#3A2217]"
              >
                <Flame className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Camp ({rationCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setManualPose((p) => (p === 'crouch' ? 'none' : 'crouch'))}
              title="Toggle stealth crouch pose"
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
                manualPose === 'crouch' || resolvedHeroPose === 'crouch'
                  ? 'bg-[#2B374B] border-[#60A5FA] text-[#93C5FD]'
                  : 'bg-[#171E2C] border-[#303B4F] text-[#B8B2A6] hover:border-[#D4A359]'
              }`}
            >
              Crouch
            </button>
            <button
              type="button"
              onClick={() => setManualPose((p) => (p === 'lie_down' ? 'none' : 'lie_down'))}
              title="Lie down & rest in place"
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
                manualPose === 'lie_down' || resolvedHeroPose === 'lie_down'
                  ? 'bg-[#2C2217] border-[#D4A359] text-[#FDE047]'
                  : 'bg-[#171E2C] border-[#303B4F] text-[#B8B2A6] hover:border-[#D4A359]'
              }`}
            >
              Lie Rest
            </button>
            <button
              type="button"
              onClick={() => setShowStashModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#182030] border border-[#32405A] text-[#D4A359] rounded-lg hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
            >
              <Archive className="w-3 h-3" />
              <span>Vault ({(player.stashItems ?? []).length})</span>
            </button>
            <button
              type="button"
              onClick={onRestAtTavern}
              className="px-2.5 py-1 text-[11px] font-medium bg-[#182420] border border-[#3E9B6F]/60 text-[#A7F3D0] rounded-lg hover:border-[#3E9B6F] cursor-pointer whitespace-nowrap"
            >
              Inn Heal{rankInfo.restStipendGold > 0 ? ` (+${rankInfo.restStipendGold}g)` : ''}
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('caravan')}
              className="px-2.5 py-1 text-[11px] font-medium bg-[#1A2232] border border-[#36425A] text-[#D4A359] rounded-lg hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
            >
              Switch Town
            </button>
          </div>
        </div>

        <LiveRadioBanner onOpenRadio={onOpenRadio} musicEnabled={musicEnabled} />

        {/* Walkable Map Canvas */}
        <div
          ref={viewportRef}
          className="relative flex-1 overflow-hidden flex items-center justify-center p-1.5 bg-[#080B10]"
        >
          {/* Illustrated Overworld Frontier Backdrop */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E131D] via-[#090C12] to-[#06080C]">
            <img
              src={TOWN_LANDSCAPE_BG[currentTownId] ?? OVERWORLD_VALLEY_BG}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-45"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#090C12]/60 via-[#080B10]/45 to-[#06080C]/80" />
          </div>

          {/* Dynamic Layered Weather Particle & Atmospheric System */}
          <WeatherOverlay
            weather={env.weather}
            timeOfDay={env.timeOfDay}
            isIndoors={Boolean(interiorMap)}
          />

          {/* Interactive Town & Wilds Mini-Map or Restore Toggle */}
          <div className="absolute top-2.5 right-2.5 z-30">
            {showMiniMap ? (
              <TownMiniMap
                townMap={townMapWithLiveMonsters}
                interiorMap={interiorMap}
                heroPos={heroPos}
                player={player}
                clearedOverworldIds={clearedOverworldIds}
                viewRect={{
                  ox: cameraOffset.ox,
                  oy: cameraOffset.oy,
                  cols: viewCols,
                  rows: viewRows,
                }}
                onNavigateTile={(tx, ty) => handleTownTileTap(tx, ty)}
                onHide={onToggleMiniMap}
              />
            ) : (
              <button
                type="button"
                onClick={onToggleMiniMap}
                className="flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold bg-[#0B0E14]/90 border border-[#2D374B] rounded-xl text-[#D4A359] hover:border-[#D4A359] shadow-xl backdrop-blur-sm cursor-pointer"
                title="Show mini-map"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Map</span>
              </button>
            )}
          </div>

          <div
            className="relative z-10 border border-[#283246] rounded-2xl overflow-hidden bg-[#080A0F] shadow-2xl"
            style={{
              width: Math.min(activeMapWidth * TILE_PX, viewCols * TILE_PX),
              height: Math.min(activeMapHeight * TILE_PX, viewRows * TILE_PX),
            }}
          >
            <div
              className="relative transition-transform duration-150 ease-out"
              style={{
                width: activeMapWidth * TILE_PX,
                height: activeMapHeight * TILE_PX,
                transform: `translate3d(${-cameraOffset.ox * TILE_PX}px, ${-cameraOffset.oy * TILE_PX}px, 0)`,
              }}
            >
              {(interiorMap ? interiorMap.tiles : townMap.tiles).map((row, y) => {
                if (y < cameraOffset.oy - 1 || y > cameraOffset.oy + viewRows + 1) return null;
                return row.map((rawTile, x) => {
                  if (x < cameraOffset.ox - 1 || x > cameraOffset.ox + viewCols + 1) return null;
                  const isExplored = interiorMap ? true : townMap.explored[y]?.[x];
                  const isVisible = interiorMap ? true : townMap.visible[y]?.[x];
                  if (!isExplored) return null;

                  const tilesGrid = interiorMap ? interiorMap.tiles : townMap.tiles;
                  const shrineCleared = !interiorMap && clearedOverworldIds.has(`shrine_${x}_${y}`);
                  const campfireCleared = !interiorMap && clearedOverworldIds.has(`campfire_${x}_${y}`);
                  const tile = rawTile === 'SHRINE' && shrineCleared ? 'SHRINE_USED' : rawTile;

                  const n = tilesGrid[y - 1]?.[x] ?? 'WALL';
                  const s = tilesGrid[y + 1]?.[x] ?? 'WALL';
                  const w = tilesGrid[y]?.[x - 1] ?? 'WALL';
                  const e = tilesGrid[y]?.[x + 1] ?? 'WALL';
                  const station = !interiorMap
                    ? townMap.stations.find((st) => st.x === x && st.y === y)
                    : undefined;
                  const buildingDoor = !interiorMap
                    ? townMap.buildingPortals.find((bp) => bp.x === x && bp.y === y)
                    : undefined;
                  const interiorInteract = interiorMap
                    ? interiorMap.interactables.find((it) => it.x === x && it.y === y)
                    : undefined;
                  const portal = !interiorMap
                    ? townMap.dungeonEntrances.find((ent) => ent.x === x && ent.y === y)
                    : undefined;
                  const signpost = !interiorMap
                    ? townMap.signposts.find((sp) => sp.x === x && sp.y === y)
                    : undefined;
                  const isStep = walkPathSet.has(`${x},${y}`);
                  const bridgeHoriz =
                    n === 'WATER' || s === 'WATER'
                      ? true
                      : w === 'WATER' || e === 'WATER'
                        ? false
                        : w === 'PIER' || e === 'PIER';

                  return (
                    <button
                      key={`${x}_${y}`}
                      type="button"
                      onClick={() => handleTownTileTap(x, y)}
                      title={
                        buildingDoor
                          ? `Enter ${buildingDoor.label} — ${buildingDoor.subtitle}`
                          : interiorInteract
                            ? `${interiorInteract.label} — ${interiorInteract.subtitle}`
                            : station
                              ? `${station.label} — ${station.subtitle}`
                              : portal
                                ? `${portal.name} — ${portal.subtitle}`
                                : signpost
                                  ? `${signpost.title}`
                                  : undefined
                      }
                      style={{
                        left: x * TILE_PX,
                        top: y * TILE_PX,
                        width: TILE_PX,
                        height: TILE_PX,
                      }}
                      className={`absolute p-0 border-0 flex items-center justify-center cursor-pointer active:scale-95 transition-opacity ${
                        isVisible ? 'opacity-100' : 'opacity-45'
                      } ${station || portal || buildingDoor || interiorInteract ? 'ring-1 ring-[#D4A359]/65 z-10' : ''}`}
                    >
                      <TownTileArt
                        tile={tile}
                        x={x}
                        y={y}
                        townId={currentTownId}
                        isVisible={isVisible}
                        carpetNorth={n === 'CARPET'}
                        carpetSouth={s === 'CARPET'}
                        carpetWest={w === 'CARPET'}
                        carpetEast={e === 'CARPET'}
                        walkableSouth={isWalkableTownTile(s)}
                        waterNorth={n === 'WATER'}
                        waterSouth={s === 'WATER'}
                        waterWest={w === 'WATER'}
                        waterEast={e === 'WATER'}
                        bridgeHoriz={bridgeHoriz}
                        usedMarker={campfireCleared}
                      />
                      {isStep && (
                        <span className="pointer-events-none absolute w-2 h-2 rounded-full bg-[#D4A359]/85" />
                      )}
                      {station?.npcKind && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center -translate-y-1">
                          <AnimatedActorSprite
                            role={
                              station.npcKind === 'tavern'
                                ? 'waitstaff'
                                : (station.npcKind as ActorRoleKind)
                            }
                            pose="idle"
                            facing={station.x >= 35 ? 'left' : 'right'}
                            size={36}
                          />
                        </span>
                      )}
                      {interiorInteract && (
                        <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#0B0E14]/95 border border-[#D4A359]/75 text-[8.5px] font-semibold text-[#EDE6D6] whitespace-nowrap shadow">
                          {interiorInteract.kind === 'exit'
                            ? 'Exit'
                            : interiorInteract.kind === 'stash'
                              ? 'Stash'
                              : interiorInteract.kind === 'short_rest'
                                ? 'Bunks'
                                : interiorInteract.kind === 'tavern_suite'
                                  ? 'Suite'
                                  : interiorInteract.kind === 'bartender'
                                    ? 'Bar'
                                    : interiorInteract.kind === 'forge'
                                      ? 'Anvil'
                                      : 'Use'}
                        </span>
                      )}
                      {station && !buildingDoor && (
                        <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#0B0E14]/95 border border-[#D4A359]/55 text-[9px] font-semibold text-[#EDE6D6] whitespace-nowrap shadow">
                          {station.id === 'gate'
                            ? 'Gate'
                            : station.id === 'bounties'
                              ? 'Bounties'
                              : station.id === 'armory'
                                ? 'Arms'
                                : station.id === 'apothecary'
                                  ? 'Herbs'
                                  : station.id === 'reliquary'
                                    ? 'Curios'
                                    : station.id === 'forge'
                                      ? 'Anvil'
                                      : station.id === 'tavern'
                                        ? 'Patio'
                                        : 'Caravan'}
                        </span>
                      )}
                      {portal && (
                        <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#160D22]/95 border border-[#C084FC]/70 text-[9px] font-semibold text-[#E9D5FF] whitespace-nowrap shadow">
                          {portal.zone === 'forest'
                            ? 'Ruins'
                            : portal.zone === 'plains'
                              ? 'Abbey'
                              : portal.zone === 'lake'
                                ? 'Vault'
                                : portal.zone === 'caves'
                                  ? 'Depths'
                                  : 'Sanctum'}
                        </span>
                      )}
                    </button>
                  );
                });
              })}

              {/* Enlarged Painted Stone Crests Embedded Directly on Building Walls (Outdoors) */}
              {!interiorMap &&
                [
                  { buildingId: 'reliquary' as TownBuildingId, doorX: 27, doorY: 19, leftTile: 26, topTile: 17.4, w: 96, h: 48, label: 'Enter Arcane Reliquary' },
                  { buildingId: 'house_1' as TownBuildingId, doorX: 31, doorY: 19, leftTile: 30, topTile: 18, w: 68, h: 40, label: "Enter Elder's Residence" },
                  { buildingId: 'guild_hall' as TownBuildingId, doorX: 41, doorY: 19, leftTile: 40.3, topTile: 17.4, w: 110, h: 52, label: 'Enter Guild Hall & Vault' },
                  { buildingId: 'house_3' as TownBuildingId, doorX: 47, doorY: 19, leftTile: 46, topTile: 18, w: 68, h: 40, label: 'Enter Watch Garrison Home' },
                  { buildingId: 'armory' as TownBuildingId, doorX: 27, doorY: 27, leftTile: 26, topTile: 25.4, w: 96, h: 48, label: 'Enter Outfitter Armory' },
                  { buildingId: 'apothecary' as TownBuildingId, doorX: 31, doorY: 27, leftTile: 30, topTile: 25.4, w: 96, h: 48, label: 'Enter Botanical Apothecary' },
                  { buildingId: 'house_2' as TownBuildingId, doorX: 34, doorY: 27, leftTile: 33.9, topTile: 26, w: 66, h: 38, label: "Enter Weaver's Cottage" },
                  { buildingId: 'tavern' as TownBuildingId, doorX: 41, doorY: 27, leftTile: 39.8, topTile: 25.2, w: 132, h: 56, label: 'Enter Inn & Great Tavern' },
                  { buildingId: 'forge' as TownBuildingId, doorX: 47, doorY: 27, leftTile: 45.7, topTile: 24.4, w: 144, h: 60, label: 'Enter Grand Smithy & Forge' },
                ].map((crest) => (
                  <button
                    key={crest.buildingId}
                    type="button"
                    onClick={() => handleTownTileTap(crest.doorX, crest.doorY)}
                    title={crest.label}
                    style={{
                      left: crest.leftTile * TILE_PX + 4,
                      top: crest.topTile * TILE_PX - 4,
                      width: crest.w,
                      height: crest.h,
                    }}
                    className="absolute z-20 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                  >
                    <BuildingWallCrestSvg buildingId={crest.buildingId} townId={currentTownId} />
                  </button>
                ))}

              {/* Overworld Wilds Treasure Chests (Outdoors only) */}
              {!interiorMap &&
                townMap.chests.map((chest) => {
                  if (
                    chest.opened ||
                    clearedOverworldIds.has(chest.id) ||
                    !townMap.explored[chest.y]?.[chest.x]
                  ) {
                    return null;
                  }
                  return (
                    <button
                      key={chest.id}
                      type="button"
                      onClick={() => handleTownTileTap(chest.x, chest.y)}
                      title="Tap to Open Wilds Treasure Chest"
                      style={{
                        left: chest.x * TILE_PX,
                        top: chest.y * TILE_PX,
                        width: TILE_PX,
                        height: TILE_PX,
                      }}
                      className="absolute z-10 flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <DungeonChestSvg locked={false} />
                    </button>
                  );
                })}

              {/* Roaming Wilds Monsters (Outdoors only) */}
              {!interiorMap &&
                townMapWithLiveMonsters.monsters.map((monster) => {
                  if (
                    monster.defeated ||
                    clearedOverworldIds.has(monster.id) ||
                    !townMap.visible[monster.y]?.[monster.x]
                  ) {
                    return null;
                  }
                  return (
                    <button
                      key={monster.id}
                      type="button"
                      onClick={() => handleTownTileTap(monster.x, monster.y)}
                      title={`${monster.name} (${monster.zoneLabel}) — Tap to Engage`}
                      style={{
                        left: monster.x * TILE_PX,
                        top: monster.y * TILE_PX,
                        width: TILE_PX,
                        height: TILE_PX,
                      }}
                      className="absolute z-20 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-all duration-700 ease-in-out"
                    >
                      <AnimatedMonsterSprite
                        archetype={monster.archetype}
                        size={40}
                        facing={monster.x >= heroPos.x ? 'left' : 'right'}
                      />
                    </button>
                  );
                })}

              {/* Animated Town Citizens, Guards, Smiths, Residents & Tavern Waitstaff */}
              {(interiorMap ? interiorMap.npcs : townMap.citizens).map((npc, idx) => {
                const pos = liveCitizenPos[npc.id] ?? { x: npc.x, y: npc.y };
                const motion = npcMotion[npc.id];
                const actorRole: ActorRoleKind =
                  npc.kind === 'smith'
                    ? 'smith'
                    : npc.kind === 'waitstaff'
                      ? 'waitstaff'
                      : npc.kind === 'guard'
                        ? 'guard'
                        : npc.kind === 'resident'
                          ? 'resident'
                          : 'citizen';
                return (
                  <button
                    key={npc.id}
                    type="button"
                    onClick={() => openCitizenDialogue(npc)}
                    title={`${npc.name} (${npc.role}) — Tap to Talk`}
                    style={{
                      left: pos.x * TILE_PX,
                      top: pos.y * TILE_PX,
                      width: TILE_PX,
                      height: TILE_PX,
                    }}
                    className="absolute z-20 flex items-center justify-center cursor-pointer active:scale-95 transition-all duration-700 ease-in-out"
                  >
                    <AnimatedActorSprite
                      role={actorRole}
                      pose={
                        motion?.moving
                          ? 'walk'
                          : idx % 4 === 0
                            ? 'bow'
                            : idx % 4 === 1
                              ? 'converse'
                              : 'idle'
                      }
                      facing={motion?.facing ?? (idx % 2 === 0 ? 'right' : 'left')}
                      variantSeed={idx}
                      size={38}
                    />
                  </button>
                );
              })}

              {/* Companions Strolling Around Citadel Square & Tavern */}
              {(!interiorMap || activeBuilding === 'tavern') &&
                companions
                  .filter((c) => !c.isDungeonAlly)
                  .slice(0, 3)
                  .map((comp, idx) => {
                    const interiorTavernSeats = [
                      { x: 7, y: 7 },
                      { x: 10, y: 7 },
                      { x: 7, y: 8 },
                    ];
                    const pos = interiorMap
                      ? interiorTavernSeats[idx % interiorTavernSeats.length]
                      : liveNpcPos[comp.id] ??
                        TAVERN_COMPANION_SEATS[idx % TAVERN_COMPANION_SEATS.length];
                    const cMotion = npcMotion[comp.id];
                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() =>
                          onOpenDialogue({
                            id: comp.id,
                            name: comp.name,
                            role: comp.role,
                            personality: comp.personality,
                            portraitUrl: comp.portrait,
                            affinity: comp.affinity,
                            initialGreeting: `Pull up a stool by the hearth in ${town.name}, ${player.name}! Someone claims the Dragonborn ale tastes better right after rolling a Nat 1.`,
                            initialChoices: [
                              `How do you rate ${town.dungeonName}?`,
                              'Discuss combat tactics.',
                              'Check party readiness.',
                            ],
                          })
                        }
                        title={`Tap to speak with ${comp.name} (HP ${comp.hp}/${comp.maxHp})`}
                        style={{
                          left: pos.x * TILE_PX,
                          top: pos.y * TILE_PX,
                          width: TILE_PX,
                          height: TILE_PX,
                        }}
                        className="absolute z-20 flex items-center justify-center cursor-pointer active:scale-95 transition-all duration-700 ease-in-out"
                      >
                        <AnimatedActorSprite
                          role="companion"
                          companionId={comp.id}
                          pose={cMotion?.moving ? 'walk' : 'idle'}
                          facing={cMotion?.facing ?? (idx % 2 === 0 ? 'right' : 'left')}
                          hp={comp.hp}
                          maxHp={comp.maxHp}
                          size={40}
                        />
                      </button>
                    );
                  })}

              {/* Animated Player Hero Sprite */}
              <div
                style={{
                  left: heroPos.x * TILE_PX,
                  top: heroPos.y * TILE_PX,
                  width: TILE_PX,
                  height: TILE_PX,
                }}
                className="absolute z-30 flex items-center justify-center pointer-events-none transition-all duration-100"
              >
                <AnimatedActorSprite
                  role="player"
                  pose={resolvedHeroPose}
                  facing={heroFacing}
                  appearance={player.appearance}
                  classId={player.classId}
                  onBed={isHeroOnBed}
                  hp={player.hp}
                  maxHp={player.maxHp}
                  size={44}
                  className="drop-shadow-xl"
                />
              </div>
            </div>

            {/* Zelda-Style Overworld Discovery / Signpost Plaque Banner */}
            {overworldNotice && (
              <div className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-md bg-[#0E131D]/95 border border-[#D4A359]/75 rounded-xl px-4 py-2.5 shadow-2xl flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-display font-bold text-[#D4A359]">
                    {overworldNotice.title}
                  </div>
                  <div className="text-xs text-[#EDE6D6] leading-snug mt-0.5">
                    {overworldNotice.body}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOverworldNotice(null)}
                  aria-label="Dismiss notice"
                  className="text-[#9E978B] hover:text-[#EDE6D6] cursor-pointer p-1 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Bottom Thumb-Zone Station Navigation */}
        {!isLandscapeActive && (
          <nav className="lg:hidden bg-[#0E1117]/95 border-t border-[#262E3E] grid grid-cols-6 h-16 shrink-0">
            {[
              { id: 'gate' as const, label: 'Gate', icon: Compass },
              { id: 'shops' as const, label: 'Shops', icon: ShoppingBag },
              { id: 'forge' as const, label: 'Forge', icon: Hammer },
              { id: 'bounties' as const, label: 'Guild', icon: ScrollText },
              { id: 'tavern' as const, label: 'Party', icon: Users },
              { id: 'caravan' as const, label: 'Towns', icon: MapPin },
            ].map(({ id, label, icon: Icon }) => {
              const active = id === 'forge' ? showForge : activePanel === id;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (id === 'forge') setShowForge(true);
                    else {
                      setShowForge(false);
                      setActivePanel(activePanel === id ? null : id);
                    }
                  }}
                  className={`flex flex-col items-center justify-center min-h-[44px] cursor-pointer tactile-press ${
                    active ? 'text-[#D4A359]' : 'text-[#9E978B]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-medium mt-1">{label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* STATION PANEL MODAL OVERLAY */}
      {activePanel && (
        <div
          className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-2.5 sm:p-4 md:p-6"
          onClick={() => setActivePanel(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[90dvh] bg-[#141923] border border-[#2E384B] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Panel Header */}
            <div className="relative overflow-hidden flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-[#252D3D] bg-[#10141D] shrink-0">
              <div className="pointer-events-none absolute inset-0">
                <img
                  src={TOWN_LANDSCAPE_BG[currentTownId] ?? GUILD_HALL_BG}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-25"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#10141D] via-[#10141D]/85 to-[#10141D]/70" />
              </div>
              <div className="relative z-10 min-w-0 pr-2">
                <div className="text-[11px] font-mono-num" style={{ color: town.accentHex }}>
                  {town.name} · {town.guildName}
                </div>
                <h2 className="text-base sm:text-xl font-display font-bold text-[#EDE6D6] truncate">
                  {activePanel === 'gate' && 'Astral Labyrinth & Regional Dungeons'}
                  {activePanel === 'bounties' && 'Guild Hall Ranks & Bounty Board'}
                  {activePanel === 'shops' && `${town.name} Market District`}
                  {activePanel === 'tavern' && 'Tavern Hearth & Party Roster'}
                  {activePanel === 'caravan' && 'Realm Caravan · Travel Between Towns'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Close panel"
                className="relative z-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* DUNGEON GATE PANEL (Town-tailored dungeons!) */}
              {activePanel === 'gate' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {TOWN_ORDER.map((tid) => {
                      const t = TOWNS[tid];
                      const selected = selectedDungeonTownId === tid;
                      const deepestHere = Math.max(
                        1,
                        player.deepestFloorByTown?.[tid] ?? (tid === currentTownId ? player.deepestFloor : 1)
                      );
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => setSelectedDungeonTownId(tid)}
                          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#1B2231] border-[#D4A359]'
                              : 'bg-[#10141D] border-[#262F40] hover:border-[#3D4A64]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono-num" style={{ color: t.accentHex }}>
                              {t.name}
                            </span>
                            <span className="text-[11px] font-mono-num text-[#9E978B]">
                              Best Fl.{deepestHere}
                            </span>
                          </div>
                          <div className="text-base font-display font-bold text-[#EDE6D6] mt-1">
                            {t.dungeonName}
                          </div>
                          <div className="text-xs text-[#A7A296] mt-1">{t.dungeonSubtitle}</div>
                          <div className="text-[11px] text-[#D4A359] mt-2">
                            Specialty: {t.lootSpecialty}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const chosen = TOWNS[selectedDungeonTownId];
                    const deepestForChosen = Math.max(
                      1,
                      player.deepestFloorByTown?.[selectedDungeonTownId] ??
                        (selectedDungeonTownId === currentTownId ? player.deepestFloor : 1)
                    );
                    return (
                      <div className="bg-[#10141D] border border-[#2B3446] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="text-xs font-mono-num" style={{ color: chosen.accentHex }}>
                            Selected Expedition · Rec. Lv.{chosen.recommendedLevel}+ · {env.weather}
                          </div>
                          <h3 className="text-xl font-display font-bold text-[#EDE6D6]">
                            {chosen.dungeonName}
                          </h3>
                          <p className="text-xs text-[#B8B2A6] max-w-xl leading-relaxed">
                            {chosen.biomeNote} Boss Sanctum guardians await every 5th floor.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setActivePanel(null);
                              onEnterDungeon(1, selectedDungeonTownId);
                            }}
                            className="px-5 min-h-[44px] text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap"
                          >
                            Enter Floor 1
                          </button>
                          {deepestForChosen > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setActivePanel(null);
                                onEnterDungeon(deepestForChosen, selectedDungeonTownId);
                              }}
                              className="px-4 min-h-[44px] text-sm font-medium bg-[#1C2331] border border-[#384359] text-[#EDE6D6] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
                            >
                              Resume Fl.{deepestForChosen}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* SHOPS PANEL (3 Specialized Shops per Town + Green Upgrade Arrows!) */}
              {activePanel === 'shops' && (
                <div className="space-y-5">
                  {/* Shop District Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { kind: 'armory' as const, icon: Shield },
                        { kind: 'apothecary' as const, icon: FlaskConical },
                        { kind: 'reliquary' as const, icon: Gem },
                      ]
                    ).map(({ kind, icon: Icon }) => {
                      const meta = town.shops[kind];
                      const active = activeShopKind === kind;
                      return (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => setActiveShopKind(kind)}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#1D2434] border-[#D4A359]'
                              : 'bg-[#10141D] border-[#252D3D] hover:border-[#3E4B66]'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-lg bg-[#0E1117] border border-[#2C3548] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-[#D4A359]" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#EDE6D6] truncate">
                              {meta.name}
                            </div>
                            <div className="text-[11px] text-[#9E978B] truncate">{meta.keeper}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Shop Stock */}
                    <div className="lg:col-span-7 bg-[#10141D] border border-[#283142] rounded-xl p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222A3A] pb-3">
                        <div className="flex items-center gap-3">
                          <NpcPortraitSvg who={shopNpcKind} className="w-10 h-10" />
                          <div>
                            <h3 className="text-sm font-display font-bold text-[#EDE6D6]">
                              {currentShopMeta.name}
                            </h3>
                            <div className="text-[11px] font-mono-num text-[#9E978B]">
                              Discount {Math.round(totalShopDiscount * 100)}% (Rank + CHA) · Gold {player.gold}g
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={openShopkeeperDialogue}
                            className="px-3 min-h-[38px] text-xs bg-[#18202E] border border-[#323C52] rounded-lg hover:border-[#D4A359] cursor-pointer"
                          >
                            Talk
                          </button>
                          <button
                            type="button"
                            onClick={() => onRefreshShop(activeShopKind)}
                            className="flex items-center gap-1.5 px-3 min-h-[38px] text-xs bg-[#18202E] border border-[#323C52] rounded-lg hover:border-[#D4A359] cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[#D4A359]" />
                            <span>Restock (20g)</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                        {currentShopItems.map((item) => {
                          const meta = RARITY_META[item.rarity];
                          const buyPrice = Math.max(
                            5,
                            Math.round(item.value * 1.45 * (1 - totalShopDiscount))
                          );
                          const canAfford = player.gold >= buyPrice && player.inventory.length < 24;
                          const equipped = item.slot ? player.equipment[item.slot] : undefined;
                          const cmp = compareItemToEquipped(item, equipped, derived.scalingStat);

                          return (
                            <div
                              key={item.id}
                              className={`p-3.5 rounded-xl border ${meta.bg} ${
                                cmp.isUpgrade ? 'border-[#52B788]/80' : meta.border
                              } flex flex-col justify-between gap-2.5`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`text-xs font-semibold ${meta.color} truncate`}>
                                    {item.name}
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {cmp.isUpgrade && (
                                      <span
                                        title={`Upgrade: ${cmp.summaryBadge}`}
                                        className="flex items-center gap-0.5 text-[11px] font-mono-num font-semibold text-[#52B788]"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5 stroke-[2.6]" />
                                        <span>{cmp.summaryBadge}</span>
                                      </span>
                                    )}
                                    <span className="text-[11px] font-mono-num text-[#D4A359]">
                                      {buyPrice}g
                                    </span>
                                  </div>
                                </div>
                                <div className="text-[11px] text-[#9E978B] mt-0.5">
                                  {item.rarity} · {item.slot ?? item.category}
                                </div>
                                <div className="text-[11px] text-[#C8C1B2] mt-1.5">
                                  {item.damageDice ? `${item.damageDice} (${item.scalingStat}) · ` : ''}
                                  {item.acBonus ? `+${item.acBonus} AC · ` : ''}
                                  {item.healAmount ? `+${item.healAmount} HP · ` : ''}
                                  {item.manaAmount ? `+${item.manaAmount} MP · ` : ''}
                                  {item.statBonuses
                                    ? Object.entries(item.statBonuses)
                                        .map(([k, v]) => `+${v} ${k}`)
                                        .join(', ')
                                    : item.description}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => onBuyItem(item, activeShopKind)}
                                className="w-full min-h-[42px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-40 cursor-pointer"
                              >
                                Buy ({buyPrice}g)
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sell Loot & Custom Forge Shortcut */}
                    <div className="lg:col-span-5 bg-[#10141D] border border-[#283142] rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between border-b border-[#222A3A] pb-3">
                        <div>
                          <h3 className="text-sm font-display font-bold">Sell Backpack Loot</h3>
                          <div className="text-[11px] text-[#9E978B]">
                            Pack {player.inventory.length}/24 · {player.forgeShards ?? 0} Shards
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={onSellAllCommon}
                          className="px-3 min-h-[38px] text-xs bg-[#18202E] border border-[#323C52] rounded-lg hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
                        >
                          Sell Common
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 flex-1">
                        {player.inventory.length === 0 ? (
                          <div className="text-xs text-[#8E887D] text-center py-8">
                            No items in backpack.
                          </div>
                        ) : (
                          player.inventory.map((item) => {
                            const meta = RARITY_META[item.rarity];
                            const sellVal = Math.max(4, Math.round(item.value * 0.72));
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-2 p-2.5 bg-[#141923] border border-[#242C3B] rounded-lg"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <ItemIconSvg category={item.category} className={`w-4 h-4 shrink-0 ${meta.color}`} />
                                  <div className="min-w-0">
                                    <div className={`text-xs font-semibold truncate ${meta.color}`}>
                                      {item.name}
                                    </div>
                                    <div className="text-[11px] text-[#8E887D] font-mono-num">
                                      {item.rarity} · {sellVal}g
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onSellItem(item)}
                                  className="flex items-center gap-1 px-2.5 min-h-[38px] text-xs bg-[#1B2432] border border-[#344057] rounded-lg text-[#D4A359] hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <Coins className="w-3 h-3" />
                                  <span>{sellVal}g</span>
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setActivePanel(null);
                          setShowForge(true);
                        }}
                        className="w-full min-h-[44px] text-xs font-semibold bg-[#1E2534] border border-[#D4A359]/70 text-[#D4A359] rounded-xl hover:bg-[#273044] cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Hammer className="w-4 h-4" />
                        <span>Visit Custom Armor Forge</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* GUILD RANKS, PERKS & BOUNTIES PANEL */}
              {activePanel === 'bounties' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7 bg-[#10141D] border border-[#2B3446] rounded-xl p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <NpcPortraitSvg who="guildmaster" className="w-12 h-12 shrink-0" />
                          <div>
                            <div className="text-xs font-mono-num text-[#D4A359]">
                              Guild Rank {rankInfo.rank} · {rankInfo.title}
                            </div>
                            <h3 className="text-lg font-display font-bold text-[#EDE6D6]">
                              {town.guildmasterName}
                            </h3>
                            <div className="text-xs text-[#9E978B] font-mono-num">
                              Guild XP {player.guildXp}
                              {nextRank ? ` / ${nextRank.minXp} (${nextRank.rank} ${nextRank.title})` : ' (Max Rank)'}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setActivePanel(null);
                              setShowStashModal(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold bg-[#18202E] border border-[#32405A] text-[#D4A359] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>Stash ({(player.stashItems ?? []).length})</span>
                          </button>
                          <button
                            type="button"
                            onClick={onOpenSkillAcademy}
                            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-semibold bg-[#1B2231] border border-[#D4A359]/70 text-[#D4A359] rounded-xl hover:bg-[#263046] cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Skill Academy</span>
                          </button>
                          <button
                            type="button"
                            onClick={openVanceDialogue}
                            className="px-3.5 min-h-[40px] text-xs bg-[#1C2331] border border-[#343F54] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
                          >
                            Parley
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="h-2 bg-[#161C27] rounded-full overflow-hidden border border-[#242C3C]">
                          <div
                            className="h-full bg-[#D4A359]"
                            style={{
                              width: nextRank
                                ? `${Math.min(100, Math.round((player.guildXp / nextRank.minXp) * 100))}%`
                                : '100%',
                            }}
                          />
                        </div>
                        <div className="text-xs text-[#C4BDB0]">{rankInfo.perkSummary}</div>
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-[#10141D] border border-[#2B3446] rounded-xl p-5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#A7A296]">Active Rank Privileges</span>
                        <button
                          type="button"
                          onClick={onRefreshBounties}
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] bg-[#1A2130] border border-[#333E54] rounded-lg text-[#D4A359] hover:border-[#D4A359] cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>New Contracts</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
                        <div className="bg-[#151A25] rounded-lg p-2.5 border border-[#232B3A]">
                          <div className="text-[11px] text-[#8E96A4]">Shop Discount</div>
                          <div className="text-sm font-semibold text-[#52B788]">-{rankInfo.shopDiscountPct}%</div>
                        </div>
                        <div className="bg-[#151A25] rounded-lg p-2.5 border border-[#232B3A]">
                          <div className="text-[11px] text-[#8E96A4]">Bounty Gold Bonus</div>
                          <div className="text-sm font-semibold text-[#D4A359]">+{rankInfo.bountyBonusPct}%</div>
                        </div>
                        <div className="bg-[#151A25] rounded-lg p-2.5 border border-[#232B3A]">
                          <div className="text-[11px] text-[#8E96A4]">Forge Masterwork</div>
                          <div className="text-sm font-semibold text-[#6BA4E8]">+{rankInfo.forgeBonusAc} AC</div>
                        </div>
                        <div className="bg-[#151A25] rounded-lg p-2.5 border border-[#232B3A]">
                          <div className="text-[11px] text-[#8E96A4]">Rest Stipend</div>
                          <div className="text-sm font-semibold text-[#EDE6D6]">+{rankInfo.restStipendGold}g</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {bounties.map((b) => {
                      const bonusGold = Math.round(b.rewardGold * (1 + rankInfo.bountyBonusPct / 100));
                      return (
                        <div
                          key={b.id}
                          className="bg-[#10141D] border border-[#2B3446] rounded-xl p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2">
                            <div className="text-xs font-mono-num text-[#D4A359]">
                              {bonusGold}g · {b.rewardGuildXp} Guild XP
                              {b.rewardShards ? ` · ${b.rewardShards} Shards` : ''}
                            </div>
                            <h3 className="text-base font-display font-bold text-[#EDE6D6]">{b.title}</h3>
                            <p className="text-xs text-[#B8B2A6] leading-relaxed">{b.description}</p>
                          </div>
                          <div className="space-y-2.5">
                            <div className="flex justify-between text-xs font-mono-num text-[#9E978B]">
                              <span>Progress</span>
                              <span>
                                {Math.min(b.progress, b.target)} / {b.target}
                              </span>
                            </div>
                            <div className="h-2 bg-[#161C27] rounded-full overflow-hidden border border-[#242C3C]">
                              <div
                                className="h-full bg-[#D4A359]"
                                style={{ width: `${Math.min(100, (b.progress / b.target) * 100)}%` }}
                              />
                            </div>
                            <button
                              type="button"
                              disabled={!b.completed || b.claimed}
                              onClick={() => onClaimBounty(b.id)}
                              className="w-full min-h-[44px] text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-45 bg-[#D4A359] text-[#0E1117] hover:bg-[#E2B46D]"
                            >
                              {b.claimed ? 'Claimed' : b.completed ? 'Claim Reward' : 'In Progress'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAVERN & PARTY PANEL */}
              {activePanel === 'tavern' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#10141D] border border-[#2B3446] rounded-xl p-4">
                    <div>
                      <h3 className="text-base font-display font-bold">
                        Party Roster · {1 + activeParty.length}/4 Members
                      </h3>
                      <div className="text-xs text-[#9E978B] mt-0.5">
                        Recruit up to 3 companions (CHA {formatMod(chaMod)} + Prof +{derived.proficiency}) or rest for full recovery.
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (player.tavernSuiteReserved?.[currentTownId]) {
                            onRestAtTavern();
                            setOverworldNotice({
                              title: 'Private Suite Rest',
                              body: 'Full 100% HP & MP restored in your reserved room!',
                            });
                          } else {
                            setSuitePromptOpen(true);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] text-xs font-semibold bg-[#241B14] border border-[#D4A359]/75 text-[#FDE047] rounded-xl hover:bg-[#2F231A] cursor-pointer"
                      >
                        <BedDouble className="w-3.5 h-3.5" />
                        <span>
                          {player.tavernSuiteReserved?.[currentTownId]
                            ? 'Private Suite (Reserved)'
                            : 'Reserve Private Suite (35g)'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={onRestAtTavern}
                        className="px-4 min-h-[42px] text-xs font-semibold bg-[#182420] border border-[#3E9B6F] text-[#A7F3D0] rounded-xl hover:bg-[#1E2E29] cursor-pointer"
                      >
                        Rest &amp; Collect Stipend ({rankInfo.restStipendGold}g)
                      </button>
                    </div>
                  </div>

                  {lastSkillRoll && (
                    <div className="flex items-center gap-3 bg-[#10141D] border border-[#2E384B] rounded-lg px-3 py-2">
                      <PolyhedralDieSvg
                        dieType="d20"
                        value={lastSkillRoll.rolls[0]}
                        accent={lastSkillRoll.hit ? 'gold' : 'miss'}
                        size={34}
                        rolling
                        rollId={lastSkillRoll.id}
                      />
                      <div className="text-xs font-mono-num">
                        <span className="text-[#EDE6D6] mr-2">{lastSkillRoll.label}</span>
                        <span className={lastSkillRoll.hit ? 'text-[#52B788]' : 'text-[#C94A4A]'}>
                          {lastSkillRoll.total} vs DC {lastSkillRoll.targetAc}
                        </span>
                      </div>
                    </div>
                  )}

                  {recruitNotice && (
                    <div className="text-xs bg-[#18202E] border border-[#D4A359]/60 rounded-lg px-4 py-2.5 text-[#EDE6D6]">
                      {recruitNotice}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {companions
                      .filter((c) => !c.isDungeonAlly)
                      .map((comp) => (
                        <div
                          key={comp.id}
                          className="bg-[#10141D] border border-[#2B3446] rounded-xl p-4 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-3">
                              <PartyAvatarRing
                                name={comp.name}
                                hp={comp.hp}
                                maxHp={comp.maxHp}
                                size={56}
                                strokeWidth={3.5}
                                portraitUrl={comp.portrait}
                                dimWhenKo={false}
                              />
                              <div>
                                <h4 className="text-sm font-display font-bold text-[#EDE6D6]">
                                  {comp.name}
                                </h4>
                                <div className="text-xs text-[#D4A359]">{comp.role}</div>
                                <div className="text-[11px] font-mono-num text-[#9E978B]">
                                  Lv.{comp.level} · HP {comp.hp}/{comp.maxHp} · AC {comp.ac}
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-[#C4BDB0] leading-relaxed">{comp.backstory}</p>
                            <div className="text-[11px] font-mono-num text-[#9E978B] bg-[#141923] border border-[#232B3A] rounded-lg p-2">
                              {comp.weaponDice} ({comp.scalingStat}) · Affinity {comp.affinity}/100
                            </div>
                          </div>

                          <div className="space-y-2">
                            {comp.recruited ? (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => onTogglePartyMember(comp.id)}
                                  className={`flex-1 min-h-[42px] text-xs font-semibold rounded-xl cursor-pointer ${
                                    comp.inParty
                                      ? 'bg-[#3E9B6F] text-[#0E1117]'
                                      : 'bg-[#1D2432] border border-[#3B465C] text-[#EDE6D6] hover:border-[#D4A359]'
                                  }`}
                                >
                                  {comp.inParty ? 'In Party' : 'Assign'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenDialogue({
                                      id: comp.id,
                                      name: comp.name,
                                      role: comp.role,
                                      personality: comp.personality,
                                      portraitUrl: comp.portrait,
                                      affinity: comp.affinity,
                                      initialGreeting: `Ready for ${town.dungeonName}, ${player.name}?`,
                                      initialChoices: [
                                        'Discuss dungeon tactics.',
                                        `Ask about ${town.name}.`,
                                        'Share a story from my world.',
                                      ],
                                    })
                                  }
                                  className="px-3.5 min-h-[42px] text-xs bg-[#1C2331] border border-[#343F54] rounded-xl hover:border-[#D4A359] cursor-pointer flex items-center gap-1"
                                >
                                  <MessageSquare className="w-3.5 h-3.5 text-[#D4A359]" />
                                  <span>Talk</span>
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onRecruitWithCharisma(comp.id);
                                    setRecruitNotice(res.message);
                                  }}
                                  className="w-full min-h-[42px] px-3 text-xs font-semibold bg-[#222B3D] border border-[#D4A359] text-[#D4A359] rounded-xl hover:bg-[#2B364C] flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Persuade (CHA DC {comp.recruitDc})</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={player.gold < comp.recruitCost}
                                  onClick={() => onRecruitWithGold(comp.id)}
                                  className="w-full min-h-[42px] px-3 text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-40 cursor-pointer"
                                >
                                  Hire Retainer ({comp.recruitCost}g)
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* CARAVAN / SWITCH TOWN PANEL */}
              {activePanel === 'caravan' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {TOWN_ORDER.map((tid) => {
                    const t = TOWNS[tid];
                    const isHere = tid === currentTownId;
                    return (
                      <div
                        key={tid}
                        className={`p-4 rounded-xl border flex flex-col justify-between gap-3.5 ${
                          isHere
                            ? 'bg-[#19202F] border-[#D4A359]'
                            : 'bg-[#10141D] border-[#283142]'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="relative w-full h-28 rounded-lg overflow-hidden border border-[#2B3548]">
                            <img
                              src={TOWN_LANDSCAPE_BG[tid]}
                              alt={t.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#10141D] via-transparent to-black/20" />
                            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                              <span
                                className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm"
                                style={{ color: t.accentHex }}
                              >
                                {t.name}
                              </span>
                              <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-black/70 text-[#C8C1B4]">
                                Rec. Lv.{t.recommendedLevel}+
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="text-base font-display font-bold text-[#EDE6D6]">
                              {t.name} · {t.subtitle}
                            </h3>
                            <p className="text-xs text-[#B8B2A6] leading-relaxed">{t.biomeNote}</p>
                            <div className="text-[11px] bg-[#141923] border border-[#232B3A] rounded-lg p-2.5 space-y-1 text-[#A7A296]">
                              <div>
                                <span className="text-[#EDE6D6] font-medium">Dungeon:</span> {t.dungeonName}
                              </div>
                              <div>
                                <span className="text-[#EDE6D6] font-medium">Shops:</span> {t.shops.armory.name}, {t.shops.apothecary.name}
                              </div>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isHere}
                          onClick={() => {
                            onSelectTown(tid);
                            setActivePanel(null);
                          }}
                          className="w-full min-h-[44px] text-xs font-semibold rounded-xl bg-[#D4A359] text-[#0E1117] hover:bg-[#E2B46D] disabled:opacity-45 cursor-pointer tactile-press"
                        >
                          {isHere ? 'Current Guildhall' : `Travel to ${t.name}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Armor Forge & Weapon Tempering Modal */}
      {showForge && (
        <ForgeModal
          player={player}
          townId={currentTownId}
          onClose={() => setShowForge(false)}
          onForgeArmor={onForgeArmor}
          onTemperWeapon={onTemperWeapon}
          onSalvageItem={onSalvageItem}
        />
      )}

      {/* Guild Hall Vault & Rest Chamber Modal */}
      {showStashModal && (
        <StashModal
          player={player}
          restStipendGold={rankInfo.restStipendGold}
          onDepositToStash={onDepositToStash}
          onWithdrawFromStash={onWithdrawFromStash}
          onShortRest={onShortRest}
          onLongRest={onRestAtTavern}
          onClose={() => setShowStashModal(false)}
        />
      )}

      {/* Tavern Private Suite Reservation Prompt */}
      {suitePromptOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSuitePromptOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#141923] border border-[#D4A359]/60 rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#241A13] border border-[#D4A359] flex items-center justify-center">
                  <BedDouble className="w-5 h-5 text-[#D4A359]" />
                </div>
                <div>
                  <div className="text-[11px] font-mono-num text-[#D4A359]">
                    {town.name} Innkeeper
                  </div>
                  <h3 className="text-base font-display font-bold text-[#EDE6D6]">
                    Reserve Private East Suite
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSuitePromptOpen(false)}
                className="p-1.5 text-[#9E978B] hover:text-[#EDE6D6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#C8C1B2] leading-relaxed">
              Pay a one-time <span className="text-[#D4A359] font-semibold">35 gold</span> key fee to
              reserve this private timber-and-velvet room in {town.name}. Once reserved, sleep at
              the suite bed anytime for free full HP &amp; MP recovery.
            </p>
            <div className="flex items-center justify-between text-xs font-mono-num bg-[#10141D] border border-[#252D3D] rounded-lg px-3 py-2">
              <span className="text-[#9E978B]">Your Purse</span>
              <span className="text-[#D4A359] font-semibold">{player.gold} Gold</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {onBuyTavernRation && (
                <button
                  type="button"
                  disabled={player.gold < 14 || player.inventory.length >= 24}
                  onClick={() => {
                    const res = onBuyTavernRation(14);
                    setOverworldNotice({
                      title: 'Tavern Trail Provisions',
                      body: res.message,
                    });
                  }}
                  className="px-3.5 min-h-[42px] text-xs font-semibold bg-[#221A13] border border-[#D4A359]/70 text-[#FED7AA] rounded-xl hover:bg-[#2E2319] disabled:opacity-40 cursor-pointer"
                >
                  Buy Ration (14g)
                </button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setSuitePromptOpen(false)}
                  className="px-4 min-h-[42px] text-xs bg-[#1C2331] border border-[#343F54] rounded-xl hover:border-[#D4A359] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={player.gold < 35}
                  onClick={() => {
                    const ok = onReserveTavernSuite(currentTownId, 35);
                    setSuitePromptOpen(false);
                    if (ok) {
                      setOverworldNotice({
                        title: 'Private Suite Reserved',
                        body: `Your room key in ${town.name} is active—100% HP & MP restored!`,
                      });
                    }
                  }}
                  className="px-4 min-h-[42px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-40 cursor-pointer"
                >
                  Pay 35g &amp; Rest
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
