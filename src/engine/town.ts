import { DungeonTheme, EnemyArchetype, TownId } from '../types/game';

export type TownTileKind =
  | 'WALL'
  | 'STONE'
  | 'SIDEWALK'
  | 'TIMBER'
  | 'CARPET'
  | 'PILLAR'
  | 'HEARTH'
  | 'ANVIL'
  | 'ALCHEMY'
  | 'RELIQUARY'
  | 'STALL_ARMORY'
  | 'BOUNTY_BOARD'
  | 'PORTAL_GATE'
  | 'FOUNTAIN'
  | 'TABLE'
  | 'GARDEN'
  | 'LANTERN'
  | 'CARAVAN'
  | 'FOREST_PATH'
  | 'TREE_DARK'
  | 'PLAINS_GRASS'
  | 'TALL_GRASS'
  | 'GRASS_CUT'
  | 'DIRT_ROAD'
  | 'HIGHLAND_FLOOR'
  | 'CAVERN_WALL'
  | 'CAVERN_FLOOR'
  | 'CRYSTAL'
  | 'WATER'
  | 'PIER'
  | 'RUIN_PILLAR'
  | 'SHRINE'
  | 'SHRINE_USED'
  | 'CAMPFIRE'
  | 'CAMPFIRE_KINDLING'
  | 'BEDROLL'
  | 'SIGNPOST'
  | 'DUNGEON_ENTRANCE'
  | 'ROOF_SLATE'
  | 'ROOF_THATCH'
  | 'DOOR_ENTER'
  | 'DOOR_EXIT'
  | 'BAR_COUNTER'
  | 'KITCHEN_STOVE'
  | 'BED_BUNK'
  | 'SUITE_BED'
  | 'STASH_CHEST'
  | 'BOOKSHELF'
  | 'RUG'
  | 'WEAPON_RACK'
  | 'ALCHEMY_SHELF'
  | 'DISPLAY_CASE'
  | 'DINING_BENCH'
  | 'WARDROBE'
  | 'WORKBENCH'
  | 'STUDY_DESK'
  | 'CANDELABRA'
  | 'BARREL_KEG'
  | 'HERB_DRYER';

export type TownStationId =
  | 'gate'
  | 'bounties'
  | 'armory'
  | 'apothecary'
  | 'reliquary'
  | 'forge'
  | 'tavern'
  | 'caravan';

export type TownBuildingId =
  | 'tavern'
  | 'guild_hall'
  | 'armory'
  | 'apothecary'
  | 'reliquary'
  | 'forge'
  | 'house_1'
  | 'house_2'
  | 'house_3';

export type TownZoneId = 'town' | 'forest' | 'caves' | 'plains' | 'lake' | 'highlands';

export const TOWN_WORLD_WIDTH = 76;
export const TOWN_WORLD_HEIGHT = 54;

export const TOWN_BOUNDS = {
  minX: 25,
  maxX: 50,
  minY: 16,
  maxY: 31,
} as const;

export const TAVERN_COMPANION_SEATS: Array<{ x: number; y: number }> = [
  { x: 40, y: 28 },
  { x: 42, y: 28 },
  { x: 36, y: 23 },
];

export interface TownStation {
  id: TownStationId;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  interactX: number;
  interactY: number;
  npcKind?: 'guildmaster' | 'merchant' | 'smith' | 'alchemist' | 'sage' | 'tavern';
}

export interface TownBuildingPortal {
  buildingId: TownBuildingId;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  exitX: number;
  exitY: number;
}

export interface TownCitizenNpc {
  id: string;
  name: string;
  role: string;
  kind: 'citizen' | 'guard' | 'waitstaff' | 'smith' | 'resident';
  x: number;
  y: number;
  patrol: Array<{ x: number; y: number }>;
  greeting: string;
}

export interface TownInteriorInteractable {
  id: string;
  x: number;
  y: number;
  interactX: number;
  interactY: number;
  kind:
    | 'bounties'
    | 'stash'
    | 'short_rest'
    | 'tavern_roster'
    | 'tavern_suite'
    | 'bartender'
    | 'shop_armory'
    | 'shop_apothecary'
    | 'shop_reliquary'
    | 'forge'
    | 'exit';
  label: string;
  subtitle: string;
}

export interface TownInteriorMap {
  buildingId: TownBuildingId;
  townId: TownId;
  name: string;
  subtitle: string;
  hasHearth: boolean;
  width: number;
  height: number;
  tiles: TownTileKind[][];
  spawnPoint: { x: number; y: number };
  interactables: TownInteriorInteractable[];
  npcs: TownCitizenNpc[];
}

export interface TownOverworldChest {
  id: string;
  x: number;
  y: number;
  zone: TownZoneId;
  opened: boolean;
  gold: number;
  shards: number;
}

export interface TownRoamingMonster {
  id: string;
  name: string;
  archetype: EnemyArchetype;
  zone: TownZoneId;
  zoneLabel: string;
  dangerLevel: number;
  x: number;
  y: number;
  defeated: boolean;
}

export interface TownSignpost {
  x: number;
  y: number;
  title: string;
  message: string;
}

export interface TownOverworldDungeonPortal {
  id: string;
  x: number;
  y: number;
  zone: TownZoneId;
  name: string;
  subtitle: string;
  recommendedFloor: number;
  theme: DungeonTheme;
}

export interface TownMapData {
  townId: TownId;
  width: number;
  height: number;
  tiles: TownTileKind[][];
  explored: boolean[][];
  visible: boolean[][];
  spawnPoint: { x: number; y: number };
  stations: TownStation[];
  buildingPortals: TownBuildingPortal[];
  citizens: TownCitizenNpc[];
  chests: TownOverworldChest[];
  monsters: TownRoamingMonster[];
  signposts: TownSignpost[];
  dungeonEntrances: TownOverworldDungeonPortal[];
}

export function isWalkableTownTile(tile: TownTileKind): boolean {
  return (
    tile === 'STONE' ||
    tile === 'SIDEWALK' ||
    tile === 'TIMBER' ||
    tile === 'CARPET' ||
    tile === 'RUG' ||
    tile === 'DOOR_ENTER' ||
    tile === 'DOOR_EXIT' ||
    tile === 'FOREST_PATH' ||
    tile === 'PLAINS_GRASS' ||
    tile === 'TALL_GRASS' ||
    tile === 'GRASS_CUT' ||
    tile === 'DIRT_ROAD' ||
    tile === 'HIGHLAND_FLOOR' ||
    tile === 'CAVERN_FLOOR' ||
    tile === 'PIER' ||
    tile === 'SHRINE' ||
    tile === 'SHRINE_USED' ||
    tile === 'CAMPFIRE' ||
    tile === 'CAMPFIRE_KINDLING' ||
    tile === 'BEDROLL' ||
    tile === 'SIGNPOST' ||
    tile === 'DUNGEON_ENTRANCE'
  );
}

function isTownVisionBlocking(tile: TownTileKind): boolean {
  return (
    tile === 'WALL' ||
    tile === 'ROOF_SLATE' ||
    tile === 'ROOF_THATCH' ||
    tile === 'CAVERN_WALL' ||
    tile === 'TREE_DARK' ||
    tile === 'PILLAR' ||
    tile === 'RUIN_PILLAR'
  );
}

export function getTownZoneAt(x: number, y: number): { id: TownZoneId; label: string } {
  if (
    x >= TOWN_BOUNDS.minX &&
    x <= TOWN_BOUNDS.maxX &&
    y >= TOWN_BOUNDS.minY &&
    y <= TOWN_BOUNDS.maxY
  ) {
    return { id: 'town', label: 'Haven Citadel & Guild District' };
  }
  if (y <= 15 && x >= 51) {
    return { id: 'highlands', label: 'Frostpeak Highlands' };
  }
  if (y <= 15 && x <= 50) {
    return { id: 'forest', label: 'Whisperwood & Lost Sanctuary' };
  }
  if (x >= 51 && y >= 16) {
    return { id: 'caves', label: 'Obsidian Caverns' };
  }
  if (x >= 25 && x <= 50 && y >= 32) {
    return { id: 'lake', label: 'Starfall Lake Archipelago' };
  }
  return { id: 'plains', label: 'Emerald Meadows & Ruins' };
}

export function computeTownVisibility(map: TownMapData, px: number, py: number, radius = 7) {
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      map.visible[y][x] = false;
    }
  }

  for (let y = Math.max(0, py - radius); y <= Math.min(map.height - 1, py + radius); y++) {
    for (let x = Math.max(0, px - radius); x <= Math.min(map.width - 1, px + radius); x++) {
      const dist = Math.hypot(x - px, y - py);
      if (dist > radius + 0.4) continue;
      const steps = Math.max(Math.abs(x - px), Math.abs(y - py), 1);
      let blocked = false;
      for (let s = 1; s < steps; s++) {
        const rx = Math.round(px + ((x - px) * s) / steps);
        const ry = Math.round(py + ((y - py) * s) / steps);
        if (isTownVisionBlocking(map.tiles[ry][rx])) {
          blocked = true;
          break;
        }
      }
      if (!blocked || dist <= 1.7) {
        map.visible[y][x] = true;
        map.explored[y][x] = true;
      }
    }
  }
}

function paintRect(
  tiles: TownTileKind[][],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  kind: TownTileKind
) {
  const h = tiles.length;
  const w = tiles[0]?.length ?? 0;
  for (let y = Math.max(1, y1); y <= Math.min(h - 2, y2); y++) {
    for (let x = Math.max(1, x1); x <= Math.min(w - 2, x2); x++) {
      tiles[y][x] = kind;
    }
  }
}

export function buildTownGuildHallMap(townId: TownId): TownMapData {
  const width = TOWN_WORLD_WIDTH;
  const height = TOWN_WORLD_HEIGHT;

  // 1. Base Biome Canvas across all 6 Regions (76 x 54)
  const tiles: TownTileKind[][] = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
        if (x >= 51) return 'CAVERN_WALL';
        return 'TREE_DARK';
      }
      if (y <= 15 && x >= 51) return 'CAVERN_WALL';
      if (y <= 15) return 'TREE_DARK';
      if (x >= 51) return 'CAVERN_WALL';
      return 'PLAINS_GRASS';
    })
  );

  // ── 2. WHISPERWOOD FOREST & LOST SANCTUARY (North: x 1..50, y 1..15) ──
  // Main North Road from Citadel North Gate (37..38, 16) up into Whisperwood Crossroads
  paintRect(tiles, 37, 3, 39, 16, 'FOREST_PATH');
  // East-West Northern Woods Trails (connecting Meadows NW road & Frostpeak East pass)
  paintRect(tiles, 12, 10, 50, 11, 'FOREST_PATH');
  paintRect(tiles, 12, 4, 46, 5, 'FOREST_PATH');
  // Western Woodland Clearing & Lost Woods Grove
  paintRect(tiles, 22, 6, 31, 9, 'FOREST_PATH');
  paintRect(tiles, 24, 7, 29, 8, 'TALL_GRASS');
  // East Forest Pine Glade leading cleanly into Frostpeak Highlands
  paintRect(tiles, 40, 3, 50, 8, 'FOREST_PATH');
  tiles[4][43] = 'TALL_GRASS';
  tiles[4][44] = 'TALL_GRASS';
  tiles[7][46] = 'GARDEN';
  tiles[9][41] = 'LANTERN';
  tiles[13][36] = 'LANTERN';
  tiles[13][40] = 'LANTERN';

  // Woodland Brook flowing North-South along x: 18..19, y: 1..14
  paintRect(tiles, 18, 1, 19, 14, 'WATER');
  // Bridges spanning the brook at y=4..5 and y=10..11
  tiles[4][18] = 'PIER';
  tiles[4][19] = 'PIER';
  tiles[5][18] = 'PIER';
  tiles[5][19] = 'PIER';
  tiles[10][18] = 'PIER';
  tiles[10][19] = 'PIER';
  tiles[11][18] = 'PIER';
  tiles[11][19] = 'PIER';

  // Sacred Grove Clearing (Northwest: x 4..15, y 2..14)
  paintRect(tiles, 4, 2, 15, 9, 'FOREST_PATH');
  paintRect(tiles, 3, 10, 12, 15, 'FOREST_PATH');
  paintRect(tiles, 8, 10, 11, 13, 'TALL_GRASS');
  tiles[3][6] = 'RUIN_PILLAR';
  tiles[3][8] = 'RUIN_PILLAR';
  tiles[5][6] = 'RUIN_PILLAR';
  tiles[5][8] = 'RUIN_PILLAR';
  tiles[4][7] = 'SHRINE';
  tiles[7][29] = 'CAMPFIRE';
  tiles[3][13] = 'DUNGEON_ENTRANCE';
  tiles[2][12] = 'RUIN_PILLAR';
  tiles[2][14] = 'RUIN_PILLAR';
  tiles[13][5] = 'WATER';
  tiles[13][6] = 'WATER';
  tiles[14][5] = 'WATER';

  // ── 3. FROSTPEAK HIGHLANDS & ANCIENT WATCH (Northeast: x 51..74, y 1..16) ──
  paintRect(tiles, 50, 5, 65, 7, 'HIGHLAND_FLOOR'); // Connects Whisperwood East <-> Highlands
  paintRect(tiles, 50, 10, 56, 12, 'HIGHLAND_FLOOR');
  paintRect(tiles, 51, 11, 70, 14, 'HIGHLAND_FLOOR');
  paintRect(tiles, 54, 2, 72, 4, 'HIGHLAND_FLOOR');
  paintRect(tiles, 65, 3, 71, 14, 'HIGHLAND_FLOOR');
  paintRect(tiles, 56, 7, 59, 17, 'HIGHLAND_FLOOR'); // South pass down into Obsidian Caverns
  // Highland Mountain Spring + Bridge
  paintRect(tiles, 61, 8, 63, 10, 'WATER');
  tiles[9][61] = 'PIER';
  tiles[9][62] = 'PIER';
  tiles[9][63] = 'PIER';
  // Alpine Pines & Ruins
  tiles[2][62] = 'TREE_DARK';
  tiles[3][63] = 'TREE_DARK';
  tiles[13][67] = 'RUIN_PILLAR';
  tiles[13][71] = 'RUIN_PILLAR';
  tiles[11][66] = 'CAMPFIRE';
  tiles[3][70] = 'SHRINE';
  tiles[3][56] = 'DUNGEON_ENTRANCE';
  tiles[2][55] = 'LANTERN';
  tiles[2][57] = 'LANTERN';

  // ── 4. HYRULE EMERALD MEADOWS & SUNKEN ABBEY (West & Southwest: x 1..24, y 16..52) ──
  paintRect(tiles, 2, 16, 24, 51, 'PLAINS_GRASS');
  // Main West Dirt Highway from Citadel West Gate (25, 22..23)
  paintRect(tiles, 4, 22, 25, 23, 'DIRT_ROAD');
  // North-South Meadow Road connecting Sacred Grove / Whisperwood South <-> Grand South Shore Highway
  paintRect(tiles, 14, 14, 15, 50, 'DIRT_ROAD');
  // Grand South Shore Highway
  paintRect(tiles, 4, 49, 53, 50, 'DIRT_ROAD');
  // Cuttable Tall Grass Clusters
  paintRect(tiles, 18, 18, 22, 20, 'TALL_GRASS');
  paintRect(tiles, 6, 26, 11, 28, 'TALL_GRASS');
  paintRect(tiles, 18, 34, 22, 37, 'TALL_GRASS');
  paintRect(tiles, 3, 43, 8, 46, 'TALL_GRASS');
  // Western Groves
  tiles[18][3] = 'TREE_DARK';
  tiles[18][4] = 'TREE_DARK';
  tiles[19][3] = 'TREE_DARK';
  tiles[25][2] = 'TREE_DARK';
  tiles[26][2] = 'TREE_DARK';
  tiles[31][21] = 'TREE_DARK';
  tiles[32][22] = 'TREE_DARK';
  tiles[39][2] = 'TREE_DARK';
  tiles[40][2] = 'TREE_DARK';
  tiles[46][20] = 'TREE_DARK';
  // Meadow Oasis Pond & Bridge across y=27
  paintRect(tiles, 16, 26, 19, 28, 'WATER');
  tiles[27][16] = 'PIER';
  tiles[27][17] = 'PIER';
  tiles[27][18] = 'PIER';
  tiles[27][19] = 'PIER';
  // Ancient Sunken Colonnade & Abbey Ring (x: 6..13, y: 33..41)
  tiles[33][6] = 'RUIN_PILLAR';
  tiles[33][13] = 'RUIN_PILLAR';
  tiles[37][5] = 'RUIN_PILLAR';
  tiles[37][13] = 'RUIN_PILLAR';
  tiles[41][6] = 'RUIN_PILLAR';
  tiles[41][13] = 'RUIN_PILLAR';
  paintRect(tiles, 8, 35, 12, 39, 'STONE');
  tiles[37][10] = 'SHRINE';
  tiles[33][10] = 'DUNGEON_ENTRANCE';
  tiles[41][19] = 'CAMPFIRE';

  // ── 5. STARFALL LAKE ARCHIPELAGO (South: x 25..50, y 32..52) ──
  // Wide South Promenade right outside Citadel South Wall
  paintRect(tiles, 24, 32, 51, 32, 'DIRT_ROAD');
  tiles[32][29] = 'LANTERN';
  tiles[32][46] = 'LANTERN';
  // Lake Water Basin (x: 25..50, y: 33..48)
  paintRect(tiles, 25, 33, 50, 48, 'WATER');
  // Island 1: Central Sanctuary Isle (x: 34..41, y: 38..43)
  paintRect(tiles, 34, 38, 41, 43, 'PLAINS_GRASS');
  paintRect(tiles, 36, 39, 39, 41, 'STONE');
  tiles[38][34] = 'LANTERN';
  tiles[38][41] = 'LANTERN';
  tiles[40][37] = 'SHRINE';
  // Island 2: West Angler's Isle (x: 26..30, y: 43..46)
  paintRect(tiles, 26, 43, 30, 46, 'PLAINS_GRASS');
  tiles[45][28] = 'CAMPFIRE';
  // Island 3: East Hermit's Reef (x: 44..49, y: 35..39)
  paintRect(tiles, 44, 35, 49, 39, 'PLAINS_GRASS');
  paintRect(tiles, 45, 36, 47, 38, 'STONE');
  tiles[36][46] = 'DUNGEON_ENTRANCE';

  // Bridges connecting all 3 islands & shores seamlessly
  paintRect(tiles, 37, 33, 38, 37, 'PIER'); // Promenade (y=32) -> Central Isle (y=38)
  paintRect(tiles, 37, 44, 38, 48, 'PIER'); // Central Isle (y=43) -> South Shore Highway (y=49)
  tiles[44][24] = 'DIRT_ROAD';
  tiles[44][25] = 'PIER'; // Plains Shore -> West Isle
  tiles[43][31] = 'PIER';
  tiles[43][32] = 'PIER';
  tiles[43][33] = 'PIER'; // West Isle (30,43) -> Central Isle (34,43)
  tiles[38][42] = 'PIER';
  tiles[38][43] = 'PIER'; // Central Isle (41,38) -> East Reef (44,38)
  tiles[38][50] = 'PIER';
  tiles[38][51] = 'DIRT_ROAD'; // East Reef (49,38) -> Obsidian Caverns (52,38)

  // ── 6. OBSIDIAN CAVERNS & DEEP MAW (East & Southeast: x 51..74, y 17..52) ──
  // Entrance tunnel from Citadel East Gate (50, 21..22)
  paintRect(tiles, 50, 21, 59, 23, 'CAVERN_FLOOR');
  // North Cavern Crystal Grotto (x: 54..72, y: 17..28)
  paintRect(tiles, 54, 17, 72, 28, 'CAVERN_FLOOR');
  paintRect(tiles, 59, 21, 61, 23, 'CAVERN_WALL'); // Central basalt pillar formation
  tiles[19][66] = 'CRYSTAL';
  tiles[26][70] = 'CRYSTAL';
  tiles[26][69] = 'SHRINE';
  tiles[27][55] = 'CAMPFIRE';

  // Central Subterranean Chasm & Bridge (x: 52..72, y: 29..41)
  paintRect(tiles, 52, 29, 72, 41, 'CAVERN_FLOOR');
  paintRect(tiles, 58, 32, 64, 38, 'WATER');
  for (let bx = 58; bx <= 64; bx++) tiles[35][bx] = 'PIER';
  tiles[31][70] = 'CRYSTAL';
  tiles[39][68] = 'DUNGEON_ENTRANCE';
  tiles[38][67] = 'LANTERN';
  tiles[38][69] = 'LANTERN';

  // Deep Southern Vault (x: 52..72, y: 42..50)
  paintRect(tiles, 52, 42, 72, 50, 'CAVERN_FLOOR');
  paintRect(tiles, 58, 44, 61, 46, 'CAVERN_WALL');
  tiles[48][70] = 'CRYSTAL';
  tiles[44][55] = 'CRYSTAL';
  tiles[49][52] = 'CAVERN_FLOOR';
  tiles[50][52] = 'CAVERN_FLOOR';

  // ── 7. EXPANDED MULTI-DISTRICT WALLED CITADEL (x: 25..50, y: 16..31) ──
  // Varied architectural footprints + dedicated pedestrian SIDEWALK lanes!
  for (let y = TOWN_BOUNDS.minY; y <= TOWN_BOUNDS.maxY; y++) {
    for (let x = TOWN_BOUNDS.minX; x <= TOWN_BOUNDS.maxX; x++) {
      if (
        y === TOWN_BOUNDS.minY ||
        y === TOWN_BOUNDS.maxY ||
        x === TOWN_BOUNDS.minX ||
        x === TOWN_BOUNDS.maxX
      ) {
        tiles[y][x] = 'WALL';
      } else if (x >= 37 && x <= 38 && y >= 17 && y <= 30) {
        tiles[y][x] = 'CARPET';
      } else if (y === 21 || y === 22) {
        tiles[y][x] = 'STONE';
      } else {
        tiles[y][x] = 'STONE';
      }
    }
  }

  // Open Arched Citadel Gates (N, S, W, E)
  tiles[16][37] = 'STONE';
  tiles[16][38] = 'STONE';
  tiles[31][37] = 'STONE';
  tiles[31][38] = 'STONE';
  tiles[21][25] = 'STONE';
  tiles[22][25] = 'STONE';
  tiles[21][50] = 'STONE';
  tiles[22][50] = 'STONE';

  // Gate Lanterns
  tiles[16][36] = 'LANTERN';
  tiles[16][39] = 'LANTERN';
  tiles[31][36] = 'LANTERN';
  tiles[31][39] = 'LANTERN';
  tiles[20][25] = 'LANTERN';
  tiles[23][25] = 'LANTERN';
  tiles[20][50] = 'LANTERN';
  tiles[23][50] = 'LANTERN';

  // Dedicated NPC Sidewalk Boulevards separating buildings from the stone carriage avenues
  // North District Sidewalk Promenade (y=20)
  paintRect(tiles, 26, 20, 36, 20, 'SIDEWALK');
  paintRect(tiles, 39, 20, 49, 20, 'SIDEWALK');
  // Central Avenue Sidewalk Shoulders (y=23) & South Promenade (y=28..29)
  paintRect(tiles, 26, 23, 36, 23, 'SIDEWALK');
  paintRect(tiles, 39, 23, 49, 23, 'SIDEWALK');
  paintRect(tiles, 26, 28, 36, 29, 'SIDEWALK');
  paintRect(tiles, 39, 28, 49, 29, 'SIDEWALK');
  // Vertical Cross-District Sidewalk Alleys
  paintRect(tiles, 29, 17, 29, 30, 'SIDEWALK'); // West District Pedestrian Alley
  paintRect(tiles, 44, 23, 44, 29, 'SIDEWALK'); // East Plaza Alley between Tavern & Grand Forge
  paintRect(tiles, 45, 17, 45, 20, 'SIDEWALK'); // Northeast Garrison Courtyard Lane

  // Central Plaza Royal Carpet Spine & Courtyard Fountain (x=35, y=21 leaves carriage lane y=22 clear)
  tiles[17][37] = 'PORTAL_GATE';
  tiles[17][38] = 'CARPET';
  tiles[21][35] = 'FOUNTAIN';
  tiles[21][36] = 'CARPET';
  tiles[22][36] = 'CARPET';
  tiles[21][39] = 'CARPET';
  tiles[22][39] = 'CARPET';
  tiles[24][36] = 'SIDEWALK';
  tiles[24][39] = 'SIDEWALK';

  // ── NORTH WARD ARCHITECTURE (Varied Sizes!) ──
  // 1) Arcane Reliquary (Medium Shop, 3 tiles wide: x 26..28, y 17..19)
  paintRect(tiles, 26, 17, 28, 18, 'ROOF_SLATE');
  tiles[19][26] = 'RELIQUARY';
  tiles[19][27] = 'DOOR_ENTER';
  tiles[19][28] = 'DISPLAY_CASE';

  // 2) Elder's Residence (Compact Cottage, 2 tiles wide & shorter single-tier thatch roof: x 30..31, y 18..19)
  tiles[17][30] = 'GARDEN';
  tiles[17][31] = 'HERB_DRYER';
  tiles[18][30] = 'ROOF_THATCH';
  tiles[18][31] = 'ROOF_THATCH';
  tiles[19][30] = 'TIMBER';
  tiles[19][31] = 'DOOR_ENTER';
  tiles[19][32] = 'GARDEN';
  tiles[18][33] = 'LANTERN';
  tiles[19][34] = 'WEAPON_RACK'; // North Gate sentry stand

  // 3) Guild Hall & Vault (Medium-Large Hall, 4 tiles wide: x 40..43, y 17..19)
  paintRect(tiles, 40, 17, 43, 18, 'ROOF_SLATE');
  tiles[19][40] = 'BOUNTY_BOARD';
  tiles[19][41] = 'DOOR_ENTER';
  tiles[19][42] = 'WEAPON_RACK';
  tiles[19][43] = 'CANDELABRA';
  tiles[19][44] = 'GARDEN';

  // 4) Citadel Watch Cottage (Compact Cottage, 2 tiles wide & shorter roof: x 46..47, y 18..19)
  tiles[17][46] = 'GARDEN';
  tiles[17][47] = 'WEAPON_RACK';
  tiles[18][46] = 'ROOF_THATCH';
  tiles[18][47] = 'ROOF_THATCH';
  tiles[19][46] = 'TIMBER';
  tiles[19][47] = 'DOOR_ENTER';
  tiles[19][48] = 'LANTERN';

  // ── SOUTH WARD ARCHITECTURE (Varied Sizes!) ──
  // 5) Outfitter Armory (Medium Shop, 3 tiles wide: x 26..28, y 25..27)
  paintRect(tiles, 26, 25, 28, 26, 'ROOF_SLATE');
  tiles[27][26] = 'STALL_ARMORY';
  tiles[27][27] = 'DOOR_ENTER';
  tiles[27][28] = 'WEAPON_RACK';

  // 6) Botanical Apothecary (Medium Shop, 3 tiles wide: x 30..32, y 25..27)
  paintRect(tiles, 30, 25, 32, 26, 'ROOF_THATCH');
  tiles[24][30] = 'GARDEN';
  tiles[24][31] = 'GARDEN';
  tiles[27][30] = 'ALCHEMY';
  tiles[27][31] = 'DOOR_ENTER';
  tiles[27][32] = 'HERB_DRYER';
  tiles[27][33] = 'GARDEN';

  // 7) Weaver's Cottage (Smallest Residential Home, 2 tiles wide & low roof: x 34..35, y 26..27)
  tiles[25][34] = 'GARDEN';
  tiles[25][35] = 'HERB_DRYER';
  tiles[26][34] = 'ROOF_THATCH';
  tiles[26][35] = 'ROOF_THATCH';
  tiles[27][34] = 'DOOR_ENTER';
  tiles[27][35] = 'TIMBER';

  // 8) Inn & Great Tavern (Grand Social Venue, 5 tiles wide: x 39..43, y 25..27)
  paintRect(tiles, 39, 25, 43, 26, 'ROOF_THATCH');
  tiles[25][40] = 'ROOF_SLATE';
  tiles[25][41] = 'ROOF_SLATE';
  tiles[25][42] = 'ROOF_SLATE';
  tiles[27][39] = 'BARREL_KEG';
  tiles[27][40] = 'TABLE';
  tiles[27][41] = 'DOOR_ENTER';
  tiles[27][42] = 'TABLE';
  tiles[27][43] = 'CANDELABRA';

  // 9) Grand Smithy & Forge (Largest Shop in Town, 5 tiles wide x 4 tall: x 45..49, y 24..27)
  paintRect(tiles, 45, 24, 49, 26, 'ROOF_SLATE');
  tiles[27][45] = 'WATER'; // Exterior quench trough
  tiles[27][46] = 'ANVIL';
  tiles[27][47] = 'DOOR_ENTER';
  tiles[27][48] = 'HEARTH';
  tiles[27][49] = 'WEAPON_RACK';

  // South Promenade Realm Caravan Waystone
  tiles[32][42] = 'CARAVAN';

  // Zelda-Style Roadside Signposts across the Open World
  const signposts: TownSignpost[] = [
    {
      x: 36,
      y: 13,
      title: 'Whisperwood Crossroads',
      message:
        'NORTH: Whisperwood Ruins & Campfire · WEST: Cross Brook Bridges to the Sacred Grove Shrine.',
    },
    {
      x: 22,
      y: 9,
      title: 'Brook Crossing Sign',
      message:
        'Beware Goblin Raiders hiding in the tall grass—slash through grass tufts for hidden coins, herbs, and Traveler’s Rations!',
    },
    {
      x: 21,
      y: 21,
      title: 'Emerald Meadow Waymarker',
      message:
        'WEST: Rolling Hyrule Meadows · SOUTH: Ancient Colonnade & Sunken Abbey Portal.',
    },
    {
      x: 14,
      y: 27,
      title: 'Ruined Abbey Tablet',
      message:
        'The stone ring holds an Emerald Vitality Shrine and a stairwell down to the Sunken Abbey.',
    },
    {
      x: 45,
      y: 38,
      title: 'Hermit Reef Driftwood Sign',
      message:
        'EAST Bridge leads to Obsidian Caverns · North steps descend into the Tidewater Vault.',
    },
    {
      x: 52,
      y: 23,
      title: 'Miner Warning Post',
      message:
        'EAST: Obsidian Caverns & Crystal Shrine · NORTH PASS: Frostpeak Highlands & Dragonspine Sanctum!',
    },
    {
      x: 54,
      y: 12,
      title: 'Highland Summit Marker',
      message:
        'Treacherous summits ahead! Pitch camp with a ration or warm up at the watch campfire before challenging the Dragonspine Sanctum.',
    },
  ];
  signposts.forEach((sp) => {
    tiles[sp.y][sp.x] = 'SIGNPOST';
  });

  const dungeonEntrances: TownOverworldDungeonPortal[] = [
    {
      id: 'ow_dungeon_forest',
      x: 13,
      y: 3,
      zone: 'forest',
      name: 'Whisperwood Overgrown Ruins',
      subtitle: 'Ancient vine-choked catacombs beneath the Sacred Grove',
      recommendedFloor: 2,
      theme: 'catacombs',
    },
    {
      id: 'ow_dungeon_plains',
      x: 10,
      y: 33,
      zone: 'plains',
      name: 'Sunken Meadow Abbey',
      subtitle: 'Flooded temple halls beneath the broken stone colonnade',
      recommendedFloor: 3,
      theme: 'sunken_abbey',
    },
    {
      id: 'ow_dungeon_lake',
      x: 46,
      y: 36,
      zone: 'lake',
      name: 'Tidewater Vault',
      subtitle: 'Submerged crystal chambers beneath Starfall Archipelago',
      recommendedFloor: 4,
      theme: 'sunken_abbey',
    },
    {
      id: 'ow_dungeon_caves',
      x: 68,
      y: 39,
      zone: 'caves',
      name: 'Obsidian Depths Maw',
      subtitle: 'Volcanic basalt halls guarded by gargoyles & bone sentinels',
      recommendedFloor: 5,
      theme: 'obsidian_keep',
    },
    {
      id: 'ow_dungeon_highlands',
      x: 56,
      y: 3,
      zone: 'highlands',
      name: 'Dragonspine Sanctum',
      subtitle: 'High-altitude apex citadel teeming with elite guardians',
      recommendedFloor: 6,
      theme: 'obsidian_keep',
    },
  ];

  const stations: TownStation[] = [
    {
      id: 'gate',
      label: 'Dungeon Gate',
      subtitle: 'Enter Regional Labyrinth',
      x: 37,
      y: 17,
      interactX: 37,
      interactY: 18,
    },
    {
      id: 'bounties',
      label: 'Guildmaster & Bounties',
      subtitle: 'Contracts & Rank Perks',
      x: 40,
      y: 19,
      interactX: 40,
      interactY: 20,
      npcKind: 'guildmaster',
    },
    {
      id: 'armory',
      label: 'Armory Outfitter',
      subtitle: 'Weapons & Armor Shop',
      x: 26,
      y: 27,
      interactX: 26,
      interactY: 28,
      npcKind: 'merchant',
    },
    {
      id: 'apothecary',
      label: 'Apothecary Bench',
      subtitle: 'Potions, Rations & Elixirs',
      x: 30,
      y: 27,
      interactX: 30,
      interactY: 28,
      npcKind: 'alchemist',
    },
    {
      id: 'reliquary',
      label: 'Arcane Reliquary',
      subtitle: 'Rare Rings & Relics',
      x: 26,
      y: 19,
      interactX: 26,
      interactY: 20,
      npcKind: 'sage',
    },
    {
      id: 'forge',
      label: 'Grand Forge Anvil',
      subtitle: 'Craft & Temper Weapons/Armor',
      x: 46,
      y: 27,
      interactX: 46,
      interactY: 28,
      npcKind: 'smith',
    },
    {
      id: 'tavern',
      label: 'Tavern Patio & Companions',
      subtitle: 'Rest, Rations & Party Roster',
      x: 40,
      y: 27,
      interactX: 40,
      interactY: 28,
      npcKind: 'tavern',
    },
    {
      id: 'caravan',
      label: 'Realm Caravan Gate',
      subtitle: 'Travel to Other Towns',
      x: 42,
      y: 32,
      interactX: 41,
      interactY: 32,
    },
  ];

  const buildingPortals: TownBuildingPortal[] = [
    {
      buildingId: 'reliquary',
      label: 'Arcane Reliquary',
      subtitle: 'Step inside curio gallery',
      x: 27,
      y: 19,
      exitX: 27,
      exitY: 20,
    },
    {
      buildingId: 'house_1',
      label: "Elder's Cottage",
      subtitle: 'Enter compact stone & thatch home',
      x: 31,
      y: 19,
      exitX: 31,
      exitY: 20,
    },
    {
      buildingId: 'guild_hall',
      label: 'Guild Hall & Vault',
      subtitle: 'Bounties, Equipment Stash & Rest Bunks',
      x: 41,
      y: 19,
      exitX: 41,
      exitY: 20,
    },
    {
      buildingId: 'house_3',
      label: 'Watch Garrison Cottage',
      subtitle: 'Enter compact guard quarters',
      x: 47,
      y: 19,
      exitX: 47,
      exitY: 20,
    },
    {
      buildingId: 'armory',
      label: 'Outfitter Armory',
      subtitle: 'Enter steel & mail showroom',
      x: 27,
      y: 27,
      exitX: 27,
      exitY: 28,
    },
    {
      buildingId: 'apothecary',
      label: 'Botanical Apothecary',
      subtitle: 'Enter alchemy lab',
      x: 31,
      y: 27,
      exitX: 31,
      exitY: 28,
    },
    {
      buildingId: 'house_2',
      label: "Weaver's Cottage",
      subtitle: 'Enter compact artisan cottage',
      x: 34,
      y: 27,
      exitX: 34,
      exitY: 28,
    },
    {
      buildingId: 'tavern',
      label: 'Great Tavern & Inn',
      subtitle: 'Hearth, Galley, Bar & Private Suite',
      x: 41,
      y: 27,
      exitX: 41,
      exitY: 28,
    },
    {
      buildingId: 'forge',
      label: 'Grand Smithy & Forge',
      subtitle: 'Largest foundry hall & weapon tempering',
      x: 47,
      y: 27,
      exitX: 47,
      exitY: 28,
    },
  ];

  const citizens = buildTownCitizenNpcs(townId);

  const chests: TownOverworldChest[] = [
    { id: 'chest_forest_grove', x: 5, y: 3, zone: 'forest', opened: false, gold: 55, shards: 1 },
    { id: 'chest_forest_east', x: 46, y: 4, zone: 'forest', opened: false, gold: 65, shards: 1 },
    { id: 'chest_forest_nw', x: 4, y: 12, zone: 'forest', opened: false, gold: 48, shards: 1 },
    { id: 'chest_plains_nw', x: 4, y: 21, zone: 'plains', opened: false, gold: 50, shards: 1 },
    { id: 'chest_plains_abbey', x: 7, y: 39, zone: 'plains', opened: false, gold: 75, shards: 2 },
    { id: 'chest_lake_center', x: 39, y: 40, zone: 'lake', opened: false, gold: 85, shards: 2 },
    { id: 'chest_lake_west', x: 28, y: 44, zone: 'lake', opened: false, gold: 60, shards: 1 },
    { id: 'chest_caves_north', x: 70, y: 19, zone: 'caves', opened: false, gold: 95, shards: 2 },
    { id: 'chest_caves_south', x: 70, y: 48, zone: 'caves', opened: false, gold: 110, shards: 2 },
    { id: 'chest_highlands_east', x: 69, y: 13, zone: 'highlands', opened: false, gold: 130, shards: 3 },
    { id: 'chest_highlands_apex', x: 60, y: 3, zone: 'highlands', opened: false, gold: 145, shards: 3 },
  ];

  const monsters: TownRoamingMonster[] = [
    {
      id: 'roam_forest_goblin_a',
      name: 'Whisperwood Goblin Scout',
      archetype: 'goblin_skirmisher',
      zone: 'forest',
      zoneLabel: 'Whisperwood Forest',
      dangerLevel: 1,
      x: 25,
      y: 10,
      defeated: false,
    },
    {
      id: 'roam_forest_goblin_b',
      name: 'Lost Woods Marauder',
      archetype: 'goblin_skirmisher',
      zone: 'forest',
      zoneLabel: 'Whisperwood Forest',
      dangerLevel: 2,
      x: 11,
      y: 7,
      defeated: false,
    },
    {
      id: 'roam_forest_stalker',
      name: 'Canopy Shadow Prowler',
      archetype: 'shadow_stalker',
      zone: 'forest',
      zoneLabel: 'Whisperwood Forest',
      dangerLevel: 2,
      x: 43,
      y: 6,
      defeated: false,
    },
    {
      id: 'roam_plains_slime_a',
      name: 'Emerald Meadow Slime',
      archetype: 'mire_slime',
      zone: 'plains',
      zoneLabel: 'Emerald Meadows',
      dangerLevel: 1,
      x: 20,
      y: 23,
      defeated: false,
    },
    {
      id: 'roam_plains_skeleton',
      name: 'Sunken Colonnade Guard',
      archetype: 'crypt_skeleton',
      zone: 'plains',
      zoneLabel: 'Emerald Meadows',
      dangerLevel: 2,
      x: 11,
      y: 35,
      defeated: false,
    },
    {
      id: 'roam_plains_stalker',
      name: 'Meadow Ruins Stalker',
      archetype: 'shadow_stalker',
      zone: 'plains',
      zoneLabel: 'Emerald Meadows',
      dangerLevel: 3,
      x: 7,
      y: 45,
      defeated: false,
    },
    {
      id: 'roam_lake_acolyte',
      name: 'Starfall Isle Acolyte',
      archetype: 'cult_acolyte',
      zone: 'lake',
      zoneLabel: 'Starfall Lake Archipelago',
      dangerLevel: 2,
      x: 47,
      y: 38,
      defeated: false,
    },
    {
      id: 'roam_lake_slime',
      name: 'Tidewater Brackish Ooze',
      archetype: 'mire_slime',
      zone: 'lake',
      zoneLabel: 'Starfall Lake Archipelago',
      dangerLevel: 2,
      x: 29,
      y: 43,
      defeated: false,
    },
    {
      id: 'roam_caves_gargoyle',
      name: 'Obsidian Vault Gargoyle',
      archetype: 'stone_gargoyle',
      zone: 'caves',
      zoneLabel: 'Obsidian Caverns',
      dangerLevel: 3,
      x: 64,
      y: 22,
      defeated: false,
    },
    {
      id: 'roam_caves_skeleton',
      name: 'Abyssal Bone Sentinel',
      archetype: 'crypt_skeleton',
      zone: 'caves',
      zoneLabel: 'Obsidian Caverns',
      dangerLevel: 3,
      x: 66,
      y: 46,
      defeated: false,
    },
    {
      id: 'roam_caves_acolyte',
      name: 'Crystal Chasm Ritualist',
      archetype: 'cult_acolyte',
      zone: 'caves',
      zoneLabel: 'Obsidian Caverns',
      dangerLevel: 4,
      x: 54,
      y: 35,
      defeated: false,
    },
    {
      id: 'roam_highlands_gargoyle',
      name: 'Frostpeak Watch Gargoyle',
      archetype: 'stone_gargoyle',
      zone: 'highlands',
      zoneLabel: 'Frostpeak Highlands',
      dangerLevel: 4,
      x: 67,
      y: 5,
      defeated: false,
    },
    {
      id: 'roam_highlands_warden',
      name: 'Dragonspine Crest Stalker',
      archetype: 'shadow_stalker',
      zone: 'highlands',
      zoneLabel: 'Frostpeak Highlands',
      dangerLevel: 4,
      x: 59,
      y: 12,
      defeated: false,
    },
  ];

  const isInsideTown = (x: number, y: number) =>
    x >= TOWN_BOUNDS.minX &&
    x <= TOWN_BOUNDS.maxX &&
    y >= TOWN_BOUNDS.minY &&
    y <= TOWN_BOUNDS.maxY;

  const explored: boolean[][] = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => isInsideTown(x, y))
  );
  const visible: boolean[][] = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => isInsideTown(x, y))
  );

  const spawnPoint = { x: 37, y: 22 };
  const map: TownMapData = {
    townId,
    width,
    height,
    tiles,
    explored,
    visible,
    spawnPoint,
    stations,
    buildingPortals,
    citizens,
    chests,
    monsters,
    signposts,
    dungeonEntrances,
  };

  computeTownVisibility(map, spawnPoint.x, spawnPoint.y, 7);
  for (let y = TOWN_BOUNDS.minY; y <= TOWN_BOUNDS.maxY; y++) {
    for (let x = TOWN_BOUNDS.minX; x <= TOWN_BOUNDS.maxX; x++) {
      map.explored[y][x] = true;
      map.visible[y][x] = true;
    }
  }

  return map;
}

export function findTownPathBFS(
  map: TownMapData,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number
): Array<{ x: number; y: number }> {
  if (startX === goalX && startY === goalY) return [];
  if (goalX < 0 || goalY < 0 || goalX >= map.width || goalY >= map.height) return [];
  if (!isWalkableTownTile(map.tiles[goalY][goalX])) return [];

  const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
  const parent = new Map<string, string | null>();
  parent.set(`${startX},${startY}`, null);

  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) continue;
      const key = `${nx},${ny}`;
      if (parent.has(key)) continue;
      if (!isWalkableTownTile(map.tiles[ny][nx])) continue;
      parent.set(key, `${cur.x},${cur.y}`);
      if (nx === goalX && ny === goalY) {
        const path: Array<{ x: number; y: number }> = [];
        let trace: string | null = key;
        while (trace && trace !== `${startX},${startY}`) {
          const [px, py] = trace.split(',').map(Number);
          path.push({ x: px, y: py });
          trace = parent.get(trace) ?? null;
        }
        return path.reverse();
      }
      queue.push({ x: nx, y: ny });
    }
  }
  return [];
}

function buildTownCitizenNpcs(townId: TownId): TownCitizenNpc[] {
  // All town NPCs walk along the dedicated SIDEWALK promenades (y=20, y=23, y=28..29, x=29, x=44)!
  const silvermistSet: TownCitizenNpc[] = [
    {
      id: 'npc_gate_guard_s',
      name: 'Warden Lyra',
      role: 'Harbor Watch',
      kind: 'guard',
      x: 34,
      y: 28,
      patrol: [{ x: 34, y: 28 }, { x: 40, y: 28 }, { x: 40, y: 29 }, { x: 33, y: 29 }],
      greeting: 'Mist rolls heavy off Starfall Lake today. Keep to the flagstones along the docks.',
    },
    {
      id: 'npc_harbor_fisher',
      name: 'Old Marl',
      role: 'Starfall Angler',
      kind: 'citizen',
      x: 27,
      y: 28,
      patrol: [{ x: 27, y: 28 }, { x: 32, y: 28 }, { x: 29, y: 28 }, { x: 29, y: 23 }],
      greeting: 'Pulling silver carp near the archipelago reefs, though the Tidewater Vault hums at night.',
    },
    {
      id: 'npc_tide_scribe',
      name: 'Scholar Seris',
      role: 'Astral Archivist',
      kind: 'citizen',
      x: 28,
      y: 20,
      patrol: [{ x: 28, y: 20 }, { x: 33, y: 20 }, { x: 31, y: 20 }],
      greeting: 'Our Reliquary keeps salt-sealed wards against Sunken Abbey phantoms.',
    },
    {
      id: 'npc_smithy_apprentice',
      name: 'Perrin',
      role: 'Forge Apprentice',
      kind: 'smith',
      x: 47,
      y: 28,
      patrol: [{ x: 47, y: 28 }, { x: 45, y: 28 }, { x: 44, y: 28 }, { x: 49, y: 28 }],
      greeting: 'Master Torin’s Grand Forge is the largest shop in town—listen to those twin anvils ring!',
    },
    {
      id: 'npc_lantern_keeper',
      name: 'Talia',
      role: 'Lantern Lighter',
      kind: 'citizen',
      x: 41,
      y: 20,
      patrol: [{ x: 41, y: 20 }, { x: 46, y: 20 }, { x: 44, y: 20 }],
      greeting: 'The Great Tavern has a spare room upstairs if you are weary of dungeon damp.',
    },
  ];

  if (townId === 'silvermist') return silvermistSet;

  const emberforgeSet: TownCitizenNpc[] = [
    ...silvermistSet.map((c) => ({ ...c })),
    {
      id: 'npc_ash_mason',
      name: 'Brak Ironhand',
      role: 'Foundry Mason',
      kind: 'smith',
      x: 44,
      y: 25,
      patrol: [{ x: 44, y: 25 }, { x: 44, y: 28 }, { x: 48, y: 28 }, { x: 44, y: 23 }],
      greeting: 'Obsidian sparks fly out of the east gate! Our Guild Hall vault keeps steel dry and safe.',
    },
    {
      id: 'npc_citadel_halberd',
      name: 'Captain Orlov',
      role: 'Bastion Captain',
      kind: 'guard',
      x: 31,
      y: 23,
      patrol: [{ x: 31, y: 23 }, { x: 27, y: 23 }, { x: 29, y: 23 }, { x: 35, y: 23 }],
      greeting: 'Do not step onto loose dungeon flagstones without checking them first.',
    },
  ];

  if (townId === 'emberforge') {
    emberforgeSet[0].name = 'Vanguard Dren';
    emberforgeSet[0].role = 'Basalt Guard';
    emberforgeSet[0].greeting = 'Ash storms sweep from the Obsidian Maw—take shelter in the Guild Hall or Tavern.';
    return emberforgeSet;
  }

  // Oakhaven ('dense' population density: 9 vibrant townsfolk patrolling sidewalks & alleys)
  return [
    {
      id: 'npc_oak_captain',
      name: 'Captain Aldric',
      role: 'Citadel Warden',
      kind: 'guard',
      x: 35,
      y: 28,
      patrol: [{ x: 35, y: 28 }, { x: 41, y: 28 }, { x: 41, y: 29 }, { x: 34, y: 29 }],
      greeting: 'Oakhaven stands tall! Keep to the sidewalks when trading—Whisperwood goblins prowl beyond the gates.',
    },
    {
      id: 'npc_oak_guard_north',
      name: 'Sentinel Vance',
      role: 'North Gate Watch',
      kind: 'guard',
      x: 43,
      y: 20,
      patrol: [{ x: 43, y: 20 }, { x: 39, y: 20 }, { x: 37, y: 20 }, { x: 46, y: 20 }],
      greeting: 'The Dungeon Gate holds steady. Guild members may rest on the bunks inside the Guild Hall.',
    },
    {
      id: 'npc_oak_crier',
      name: 'Bramwell',
      role: 'Market Crier',
      kind: 'citizen',
      x: 27,
      y: 28,
      patrol: [{ x: 27, y: 28 }, { x: 32, y: 28 }, { x: 32, y: 29 }, { x: 26, y: 29 }],
      greeting: 'Fresh steel in the Armory, Traveler’s Rations in the Tavern & Apothecary—step inside any shop!',
    },
    {
      id: 'npc_oak_herbalist',
      name: 'Elowen',
      role: 'Herb Gatherer',
      kind: 'citizen',
      x: 29,
      y: 25,
      patrol: [{ x: 29, y: 25 }, { x: 29, y: 28 }, { x: 31, y: 28 }, { x: 29, y: 23 }],
      greeting: 'Kingsfoil grows sweet after misty rains. Our Apothecary packs Traveler’s Rations for wilderness camps.',
    },
    {
      id: 'npc_oak_smith_boy',
      name: 'Kaelen',
      role: 'Forge Apprentice',
      kind: 'smith',
      x: 46,
      y: 28,
      patrol: [{ x: 46, y: 28 }, { x: 49, y: 28 }, { x: 47, y: 29 }],
      greeting: 'Hear that hammer ring? Our Grand Forge is the largest smithy workshop in the citadel!',
    },
    {
      id: 'npc_oak_tavern_runner',
      name: 'Pip',
      role: 'Tavern Errand Boy',
      kind: 'waitstaff',
      x: 40,
      y: 29,
      patrol: [{ x: 40, y: 29 }, { x: 43, y: 29 }, { x: 44, y: 26 }, { x: 43, y: 23 }],
      greeting: 'Hot mutton stew, Traveler’s Rations, and spiced ale inside the Tavern—private rooms are 35 gold!',
    },
    {
      id: 'npc_oak_baker',
      name: 'Martha',
      role: 'Town Baker',
      kind: 'citizen',
      x: 28,
      y: 20,
      patrol: [{ x: 28, y: 20 }, { x: 34, y: 20 }, { x: 31, y: 20 }, { x: 26, y: 20 }],
      greeting: 'Notice how every home and shop fits its craft? Even Elder Aldous’s little cottage stays cozy beside the park.',
    },
    {
      id: 'npc_oak_courier',
      name: 'Dorian',
      role: 'Realm Courier',
      kind: 'citizen',
      x: 41,
      y: 23,
      patrol: [{ x: 41, y: 23 }, { x: 48, y: 23 }, { x: 45, y: 23 }, { x: 39, y: 23 }],
      greeting: 'Packing rations lets you pitch a warm campfire and bedroll anywhere in the wilds beyond town walls!',
    },
    {
      id: 'npc_oak_weaver',
      name: 'Clara',
      role: 'Loom Weaver',
      kind: 'citizen',
      x: 34,
      y: 29,
      patrol: [{ x: 34, y: 29 }, { x: 35, y: 29 }, { x: 35, y: 28 }, { x: 33, y: 28 }],
      greeting: 'My humble cottage sits beside the Great Tavern—cozy and small compared to the big inn hall next door!',
    },
  ];
}

export function buildTownInteriorMap(buildingId: TownBuildingId, townId: TownId): TownInteriorMap {
  const makeGrid = (w: number, h: number, floor: TownTileKind = 'TIMBER'): TownTileKind[][] =>
    Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) =>
        y === 0 || y === h - 1 || x === 0 || x === w - 1 ? 'WALL' : floor
      )
    );

  const townTitle =
    townId === 'silvermist' ? 'Silvermist' : townId === 'emberforge' ? 'Emberforge' : 'Oakhaven';

  // ── 1) GREAT TAVERN & INN (Largest Social Building: 20 x 14) ──
  if (buildingId === 'tavern') {
    const width = 20;
    const height = 14;
    const tiles = makeGrid(width, height, 'TIMBER');
    for (let y = 5; y <= 10; y++) {
      for (let x = 7; x <= 11; x++) tiles[y][x] = 'RUG';
    }
    // Galley Kitchen divider (NW)
    tiles[1][6] = 'WALL';
    tiles[2][6] = 'WALL';
    tiles[3][6] = 'WALL';
    tiles[1][1] = 'BARREL_KEG';
    tiles[1][2] = 'KITCHEN_STOVE';
    tiles[1][3] = 'KITCHEN_STOVE';
    tiles[1][4] = 'WORKBENCH';
    tiles[1][5] = 'BARREL_KEG';
    tiles[2][1] = 'TABLE';
    tiles[3][1] = 'HERB_DRYER';
    // Long Oak Bar Counter along y=5
    for (let x = 1; x <= 5; x++) tiles[5][x] = 'BAR_COUNTER';
    tiles[4][1] = 'BARREL_KEG';
    tiles[4][5] = 'CANDELABRA';
    // Grand Hearth & Multiple Dining Booths
    tiles[1][7] = 'CANDELABRA';
    tiles[1][8] = 'HEARTH';
    tiles[1][9] = 'HEARTH';
    tiles[1][10] = 'CANDELABRA';
    tiles[1][11] = 'LANTERN';
    tiles[1][12] = 'BOOKSHELF';
    tiles[6][7] = 'TABLE';
    tiles[6][8] = 'DINING_BENCH';
    tiles[6][10] = 'TABLE';
    tiles[6][11] = 'DINING_BENCH';
    tiles[9][7] = 'TABLE';
    tiles[9][8] = 'DINING_BENCH';
    tiles[9][10] = 'TABLE';
    tiles[9][11] = 'DINING_BENCH';
    tiles[11][11] = 'BARREL_KEG';
    tiles[12][10] = 'CANDELABRA';
    tiles[8][1] = 'DINING_BENCH';
    tiles[9][1] = 'TABLE';
    tiles[9][2] = 'DINING_BENCH';
    tiles[11][1] = 'DINING_BENCH';
    tiles[11][2] = 'TABLE';
    tiles[12][1] = 'CANDELABRA';
    tiles[3][12] = 'LANTERN';
    // Private Reservable Luxury Suite (East Wing x=14..18)
    for (let y = 1; y <= 12; y++) tiles[y][13] = 'WALL';
    tiles[6][13] = 'RUG'; // open suite doorway
    for (let y = 3; y <= 10; y++) {
      for (let x = 14; x <= 18; x++) tiles[y][x] = 'RUG';
    }
    tiles[1][14] = 'BOOKSHELF';
    tiles[1][15] = 'WARDROBE';
    tiles[1][16] = 'HEARTH';
    tiles[1][17] = 'CANDELABRA';
    tiles[1][18] = 'LANTERN';
    tiles[3][17] = 'SUITE_BED';
    tiles[3][18] = 'LANTERN';
    tiles[9][14] = 'STUDY_DESK';
    tiles[9][16] = 'TABLE';
    tiles[9][18] = 'CANDELABRA';
    tiles[11][15] = 'DINING_BENCH';
    tiles[11][17] = 'STASH_CHEST';
    // Exit doors
    tiles[13][8] = 'DOOR_EXIT';
    tiles[13][9] = 'DOOR_EXIT';

    return {
      buildingId,
      townId,
      name: `${townTitle} Great Tavern & Inn`,
      subtitle: 'Hearth, Galley Kitchen, Ration Bar & Private Suite',
      hasHearth: true,
      width,
      height,
      tiles,
      spawnPoint: { x: 8, y: 12 },
      interactables: [
        {
          id: 'tavern_bartender',
          x: 3,
          y: 5,
          interactX: 3,
          interactY: 6,
          kind: 'bartender',
          label: 'Tavern Keeper · Rooms & Rations',
          subtitle: 'Buy Traveler’s Rations (14g) or Reserve Private Suite (35g)',
        },
        {
          id: 'tavern_hearth_roster',
          x: 8,
          y: 1,
          interactX: 8,
          interactY: 2,
          kind: 'tavern_roster',
          label: 'Tavern Hearth & Companions',
          subtitle: 'Rest & Manage Mercenary Roster',
        },
        {
          id: 'tavern_private_suite',
          x: 17,
          y: 3,
          interactX: 16,
          interactY: 3,
          kind: 'tavern_suite',
          label: 'Reserved Private Suite Bed',
          subtitle: 'Climb into Bed for 100% Full Recovery',
        },
        {
          id: 'tavern_exit_a',
          x: 8,
          y: 13,
          interactX: 8,
          interactY: 12,
          kind: 'exit',
          label: 'Step Outside',
          subtitle: `Return to ${townTitle} Citadel`,
        },
      ],
      npcs: [
        {
          id: 'inn_bartender',
          name: 'Barkeep Garrick',
          role: 'Innkeeper',
          kind: 'resident',
          x: 3,
          y: 4,
          patrol: [{ x: 3, y: 4 }, { x: 4, y: 4 }, { x: 2, y: 4 }],
          greeting: 'Step up to the bar for Traveler’s Rations, a hot mug, or the key to our private East Suite.',
        },
        {
          id: 'inn_chef',
          name: 'Cook Hilda',
          role: 'Hearth Chef',
          kind: 'resident',
          x: 2,
          y: 2,
          patrol: [{ x: 2, y: 2 }, { x: 4, y: 2 }],
          greeting: 'Venison roast and trail biscuits hot off the stove—best rations on this side of the ridge!',
        },
        {
          id: 'inn_waitstaff_1',
          name: 'Seraphina',
          role: 'Ale Server',
          kind: 'waitstaff',
          x: 6,
          y: 7,
          patrol: [
            { x: 6, y: 7 },
            { x: 9, y: 7 },
            { x: 9, y: 10 },
            { x: 6, y: 10 },
          ],
          greeting: 'Carrying spiced honey-ale to the booths! Ask Garrick anytime if you need a private bed or rations.',
        },
        {
          id: 'inn_waitstaff_2',
          name: 'Tomas',
          role: 'Stew Server',
          kind: 'waitstaff',
          x: 11,
          y: 8,
          patrol: [
            { x: 11, y: 8 },
            { x: 11, y: 10 },
            { x: 5, y: 8 },
            { x: 3, y: 6 },
          ],
          greeting: 'Fresh baked loaves and roast platters straight from the galley!',
        },
      ],
    };
  }

  // ── 2) GRAND SMITHY & FORGE (LARGEST SHOP: 20 x 13) ──
  if (buildingId === 'forge') {
    const width = 20;
    const height = 13;
    const tiles = makeGrid(width, height, 'STONE');
    // Great Industrial Stone Forge Layout
    tiles[1][2] = 'LANTERN';
    tiles[1][3] = 'WORKBENCH';
    tiles[1][4] = 'WORKBENCH';
    tiles[1][6] = 'HEARTH';
    tiles[1][7] = 'HEARTH';
    tiles[1][12] = 'HEARTH';
    tiles[1][13] = 'HEARTH';
    tiles[1][15] = 'WORKBENCH';
    tiles[1][16] = 'WORKBENCH';
    tiles[1][17] = 'LANTERN';
    // Twin Master Anvils & Cooling Quench Basin
    tiles[4][5] = 'ANVIL';
    tiles[4][14] = 'ANVIL';
    tiles[4][9] = 'WATER';
    tiles[4][10] = 'WATER';
    // Forged Arms & Plate Rows along Side Walls
    tiles[3][1] = 'WEAPON_RACK';
    tiles[5][1] = 'STALL_ARMORY';
    tiles[7][1] = 'STALL_ARMORY';
    tiles[9][1] = 'BARREL_KEG';
    tiles[3][18] = 'WEAPON_RACK';
    tiles[5][18] = 'STALL_ARMORY';
    tiles[7][18] = 'DISPLAY_CASE';
    tiles[9][18] = 'BARREL_KEG';
    // Blueprint & Inspection Gallery (Center-South)
    tiles[7][6] = 'RUG';
    tiles[7][7] = 'RUG';
    tiles[8][6] = 'RUG';
    tiles[8][7] = 'RUG';
    tiles[7][12] = 'RUG';
    tiles[7][13] = 'RUG';
    tiles[8][12] = 'RUG';
    tiles[8][13] = 'RUG';
    tiles[10][3] = 'STUDY_DESK';
    tiles[10][4] = 'DINING_BENCH';
    tiles[10][15] = 'DISPLAY_CASE';
    tiles[10][16] = 'CANDELABRA';
    tiles[12][9] = 'DOOR_EXIT';
    tiles[12][10] = 'DOOR_EXIT';

    return {
      buildingId,
      townId,
      name: `${townTitle} Grand Forge`,
      subtitle: 'Largest Foundry Hall · Twin Furnaces, Temper Anvils & Quench Pool',
      hasHearth: true,
      width,
      height,
      tiles,
      spawnPoint: { x: 9, y: 11 },
      interactables: [
        {
          id: 'forge_main',
          x: 5,
          y: 4,
          interactX: 6,
          interactY: 4,
          kind: 'forge',
          label: 'Master Forge Anvil',
          subtitle: 'Craft Custom Runed Armor & Weapon Tiers',
        },
        {
          id: 'forge_main_r',
          x: 14,
          y: 4,
          interactX: 13,
          interactY: 4,
          kind: 'forge',
          label: 'Quench & Temper Anvil',
          subtitle: 'Temper Blades & Salvage Gear for Shards',
        },
        {
          id: 'forge_exit',
          x: 9,
          y: 12,
          interactX: 9,
          interactY: 11,
          kind: 'exit',
          label: 'Step Outside',
          subtitle: `Return to ${townTitle} Citadel`,
        },
      ],
      npcs: [
        {
          id: 'forge_master_torin',
          name: 'Master Smith Torin',
          role: 'Chief Armorer',
          kind: 'smith',
          x: 6,
          y: 3,
          patrol: [{ x: 6, y: 3 }, { x: 9, y: 3 }, { x: 13, y: 3 }],
          greeting: 'Strike while the ingot sings! Step to either anvil to forge runed armor or temper higher weapon tiers.',
        },
        {
          id: 'forge_bellows_hand',
          name: 'Orin Sparks',
          role: 'Foundry Striker',
          kind: 'smith',
          x: 15,
          y: 6,
          patrol: [{ x: 15, y: 6 }, { x: 15, y: 8 }, { x: 11, y: 8 }],
          greeting: 'Keeping the coal beds white-hot across all four hearths!',
        },
      ],
    };
  }

  // ── 3) GUILD HALL & VAULT (Medium-Large Civic Hall: 18 x 13) ──
  if (buildingId === 'guild_hall') {
    const width = 18;
    const height = 13;
    const tiles = makeGrid(width, height, 'STONE');
    for (let y = 3; y <= 11; y++) {
      tiles[y][7] = 'CARPET';
      tiles[y][8] = 'CARPET';
    }
    tiles[1][2] = 'BOOKSHELF';
    tiles[1][3] = 'WEAPON_RACK';
    tiles[1][4] = 'BOUNTY_BOARD';
    tiles[1][5] = 'BOUNTY_BOARD';
    tiles[1][7] = 'HEARTH';
    tiles[1][8] = 'HEARTH';
    tiles[1][10] = 'CANDELABRA';
    tiles[4][5] = 'PILLAR';
    tiles[4][9] = 'PILLAR';
    tiles[8][5] = 'PILLAR';
    tiles[8][9] = 'PILLAR';
    tiles[3][2] = 'BAR_COUNTER';
    tiles[3][3] = 'BAR_COUNTER';
    tiles[5][1] = 'WEAPON_RACK';
    tiles[7][1] = 'STUDY_DESK';
    tiles[9][1] = 'DINING_BENCH';
    tiles[9][2] = 'TABLE';
    tiles[9][3] = 'DINING_BENCH';
    tiles[11][3] = 'CANDELABRA';
    tiles[5][3] = 'LANTERN';

    // East Adventurer Vault & Rest Dormitory (x=12..16)
    for (let y = 1; y <= 11; y++) tiles[y][11] = 'WALL';
    tiles[6][11] = 'CARPET'; // doorway
    for (let y = 2; y <= 10; y++) {
      for (let x = 12; x <= 16; x++) tiles[y][x] = 'TIMBER';
    }
    for (let y = 4; y <= 8; y++) {
      for (let x = 13; x <= 15; x++) tiles[y][x] = 'RUG';
    }
    tiles[1][12] = 'BOOKSHELF';
    tiles[1][13] = 'WARDROBE';
    tiles[1][14] = 'LANTERN';
    tiles[1][15] = 'WEAPON_RACK';
    tiles[2][15] = 'STASH_CHEST';
    tiles[2][16] = 'STASH_CHEST';
    tiles[4][16] = 'STUDY_DESK';
    tiles[9][13] = 'BED_BUNK';
    tiles[9][15] = 'BED_BUNK';
    tiles[10][14] = 'CANDELABRA';

    tiles[12][7] = 'DOOR_EXIT';
    tiles[12][8] = 'DOOR_EXIT';

    return {
      buildingId,
      townId,
      name: `${townTitle} Guild Hall & Vault`,
      subtitle: 'Bounty Registry, Equipment Vault & Rest Bunks',
      hasHearth: true,
      width,
      height,
      tiles,
      spawnPoint: { x: 7, y: 11 },
      interactables: [
        {
          id: 'gh_bounties',
          x: 4,
          y: 1,
          interactX: 4,
          interactY: 2,
          kind: 'bounties',
          label: 'Guild Bounty Registry',
          subtitle: 'Accept Contracts & Claim Rank Stipends',
        },
        {
          id: 'gh_stash',
          x: 15,
          y: 2,
          interactX: 15,
          interactY: 3,
          kind: 'stash',
          label: 'Guild Equipment Vault',
          subtitle: 'Deposit & Withdraw Stored Gear Safely',
        },
        {
          id: 'gh_rest_bunk',
          x: 13,
          y: 9,
          interactX: 13,
          interactY: 8,
          kind: 'short_rest',
          label: 'Adventurer Bunk Bed',
          subtitle: 'Climb into Bunk to Rest & Recover',
        },
        {
          id: 'gh_rest_bunk_2',
          x: 15,
          y: 9,
          interactX: 15,
          interactY: 8,
          kind: 'short_rest',
          label: 'Adventurer Bunk Bed',
          subtitle: 'Climb into Bunk to Rest & Recover',
        },
        {
          id: 'gh_exit',
          x: 7,
          y: 12,
          interactX: 7,
          interactY: 11,
          kind: 'exit',
          label: 'Step Outside',
          subtitle: `Return to ${townTitle} Citadel`,
        },
      ],
      npcs: [
        {
          id: 'gh_archivist',
          name: 'Guildmaster Rowan',
          role: 'Chamber Steward',
          kind: 'resident',
          x: 2,
          y: 2,
          patrol: [{ x: 2, y: 2 }, { x: 3, y: 2 }],
          greeting: 'Our East Chamber holds ironbound Guild Vaults for spare gear and bunks where you can climb in to rest.',
        },
        {
          id: 'gh_quartermaster',
          name: 'Quartermaster Bren',
          role: 'Vault Keeper',
          kind: 'guard',
          x: 14,
          y: 6,
          patrol: [{ x: 14, y: 6 }, { x: 13, y: 7 }, { x: 15, y: 7 }],
          greeting: 'Every sword and relic you lock inside the Guild Chest stays safe across your journeys.',
        },
      ],
    };
  }

  // ── 4) MEDIUM SHOPS (Distinct sizes: Armory 15x11, Apothecary 14x11, Reliquary 13x10) ──
  if (buildingId === 'armory' || buildingId === 'apothecary' || buildingId === 'reliquary') {
    const isArmory = buildingId === 'armory';
    const isApoth = buildingId === 'apothecary';
    const width = isArmory ? 15 : isApoth ? 14 : 13;
    const height = isArmory || isApoth ? 11 : 10;
    const tiles = makeGrid(width, height, isArmory ? 'STONE' : 'TIMBER');

    const midX = Math.floor(width / 2);
    for (let y = 5; y <= height - 4; y++) {
      for (let x = midX - 2; x <= midX + 2; x++) tiles[y][x] = 'RUG';
    }
    tiles[1][1] = 'HEARTH';
    tiles[1][width - 2] = 'LANTERN';
    tiles[3][midX - 1] = 'BAR_COUNTER';
    tiles[3][midX] = 'BAR_COUNTER';

    if (isArmory) {
      tiles[1][3] = 'WEAPON_RACK';
      tiles[1][5] = 'WEAPON_RACK';
      tiles[1][11] = 'BOOKSHELF';
      tiles[2][2] = 'STALL_ARMORY';
      tiles[2][4] = 'STALL_ARMORY';
      tiles[2][10] = 'STALL_ARMORY';
      tiles[2][12] = 'STALL_ARMORY';
      tiles[5][1] = 'WEAPON_RACK';
      tiles[6][1] = 'WORKBENCH';
      tiles[8][1] = 'CANDELABRA';
      tiles[5][13] = 'DISPLAY_CASE';
      tiles[7][13] = 'WEAPON_RACK';
      tiles[9][3] = 'DINING_BENCH';
      tiles[9][11] = 'BARREL_KEG';
    } else if (isApoth) {
      tiles[1][3] = 'ALCHEMY_SHELF';
      tiles[1][5] = 'ALCHEMY_SHELF';
      tiles[1][9] = 'HERB_DRYER';
      tiles[1][11] = 'BOOKSHELF';
      tiles[2][2] = 'ALCHEMY';
      tiles[2][4] = 'ALCHEMY';
      tiles[2][9] = 'ALCHEMY';
      tiles[2][11] = 'WORKBENCH';
      tiles[5][1] = 'GARDEN';
      tiles[6][1] = 'HERB_DRYER';
      tiles[8][1] = 'GARDEN';
      tiles[5][12] = 'GARDEN';
      tiles[6][12] = 'ALCHEMY_SHELF';
      tiles[8][12] = 'GARDEN';
      tiles[9][2] = 'CANDELABRA';
      tiles[9][11] = 'STUDY_DESK';
    } else {
      tiles[1][3] = 'BOOKSHELF';
      tiles[1][4] = 'DISPLAY_CASE';
      tiles[1][8] = 'DISPLAY_CASE';
      tiles[1][9] = 'BOOKSHELF';
      tiles[2][2] = 'RELIQUARY';
      tiles[2][4] = 'DISPLAY_CASE';
      tiles[2][8] = 'DISPLAY_CASE';
      tiles[2][10] = 'RELIQUARY';
      tiles[4][2] = 'RELIQUARY';
      tiles[4][10] = 'RELIQUARY';
      tiles[5][1] = 'CRYSTAL';
      tiles[7][1] = 'STUDY_DESK';
      tiles[5][11] = 'CRYSTAL';
      tiles[7][11] = 'DISPLAY_CASE';
      tiles[8][3] = 'CANDELABRA';
      tiles[8][9] = 'CANDELABRA';
    }
    tiles[height - 1][midX - 1] = 'DOOR_EXIT';
    tiles[height - 1][midX] = 'DOOR_EXIT';

    const shopKind: TownInteriorInteractable['kind'] = isArmory
      ? 'shop_armory'
      : isApoth
        ? 'shop_apothecary'
        : 'shop_reliquary';

    return {
      buildingId,
      townId,
      name: isArmory
        ? `${townTitle} Armory Outfitter`
        : isApoth
          ? `${townTitle} Botanical Apothecary`
          : `${townTitle} Arcane Reliquary`,
      subtitle: isArmory
        ? 'Blades, Shields & Tempered Mail'
        : isApoth
          ? 'Distilled Tonics, Rations & Herb Planters'
          : 'Ancient Rings, Tomes & Astral Curios',
      hasHearth: true,
      width,
      height,
      tiles,
      spawnPoint: { x: midX - 1, y: height - 2 },
      interactables: [
        {
          id: `${buildingId}_counter`,
          x: midX - 1,
          y: 3,
          interactX: midX - 1,
          interactY: 4,
          kind: shopKind,
          label: isArmory ? 'Browse Armory Stock' : isApoth ? 'Browse Elixirs & Rations' : 'Inspect Relics',
          subtitle: 'Buy & Sell Equipment',
        },
        {
          id: `${buildingId}_exit`,
          x: midX - 1,
          y: height - 1,
          interactX: midX - 1,
          interactY: height - 2,
          kind: 'exit',
          label: 'Step Outside',
          subtitle: `Return to ${townTitle} Citadel`,
        },
      ],
      npcs: [
        {
          id: `${buildingId}_owner`,
          name: isArmory ? 'Outfitter Hal' : isApoth ? 'Alchemist Mirabel' : 'Sage Vesper',
          role: isArmory ? 'Arms Dealer' : isApoth ? 'Master Herbalist' : 'Curio Scholar',
          kind: 'resident',
          x: midX - 1,
          y: 2,
          patrol: [{ x: midX - 1, y: 2 }, { x: midX, y: 2 }],
          greeting: isArmory
            ? 'Every blade on the rack is balanced for dungeon work. Inspect what catches your eye!'
            : isApoth
              ? 'Breathe deep—moonpetal oil and trail rations keep explorers alive through long wilds marches.'
              : 'Touch nothing without wards! Step to the counter if you seek rings of older ages.',
        },
      ],
    };
  }

  // ── 5) COMPACT RESIDENTIAL COTTAGES (Noticeably smaller than shops & Tavern!) ──
  const isWeaver = buildingId === 'house_2';
  const width = isWeaver ? 9 : 10;
  const height = 8;
  const tiles = makeGrid(width, height, 'TIMBER');
  for (let y = 3; y <= 5; y++) {
    for (let x = 4; x <= width - 4; x++) tiles[y][x] = 'RUG';
  }
  tiles[1][4] = 'HEARTH';
  tiles[1][width - 3] = 'KITCHEN_STOVE';
  tiles[1][width - 2] = 'WARDROBE';
  tiles[2][width - 2] = 'LANTERN';

  if (buildingId === 'house_1') {
    tiles[1][1] = 'BOOKSHELF';
    tiles[1][2] = 'BOOKSHELF';
    tiles[1][6] = 'STUDY_DESK';
    tiles[3][8] = 'TABLE';
    tiles[4][8] = 'DINING_BENCH';
    tiles[5][8] = 'CANDELABRA';
    tiles[2][1] = 'BED_BUNK';
    tiles[5][1] = 'STASH_CHEST';
    tiles[6][7] = 'BARREL_KEG';
  } else if (buildingId === 'house_2') {
    tiles[1][1] = 'BOOKSHELF';
    tiles[1][2] = 'DISPLAY_CASE';
    tiles[2][1] = 'WORKBENCH';
    tiles[4][1] = 'BED_BUNK';
    tiles[6][1] = 'STASH_CHEST';
    tiles[3][7] = 'TABLE';
    tiles[4][7] = 'DINING_BENCH';
    tiles[5][7] = 'HERB_DRYER';
    tiles[6][6] = 'CANDELABRA';
  } else {
    tiles[1][1] = 'WEAPON_RACK';
    tiles[1][2] = 'WEAPON_RACK';
    tiles[2][8] = 'STUDY_DESK';
    tiles[3][8] = 'DINING_BENCH';
    tiles[2][1] = 'BED_BUNK';
    tiles[4][1] = 'BED_BUNK';
    tiles[6][1] = 'BARREL_KEG';
    tiles[5][8] = 'CANDELABRA';
  }
  const exitCol = Math.floor(width / 2);
  tiles[height - 1][exitCol - 1] = 'DOOR_EXIT';
  tiles[height - 1][exitCol] = 'DOOR_EXIT';

  const houseMeta: Record<
    'house_1' | 'house_2' | 'house_3',
    { name: string; sub: string; resName: string; resRole: string; greet: string }
  > = {
    house_1: {
      name: `${townTitle} Elder's Cottage`,
      sub: 'Compact cottage · Warm hearth, oak bookshelves & rest bed',
      resName: townId === 'silvermist' ? 'Elder Corwin' : 'Elder Aldous',
      resRole: 'Town Chronicler',
      greet: 'Welcome under our humble thatch roof! You are welcome to climb onto the bunk if you need a breather.',
    },
    house_2: {
      name: `${townTitle} Weaver's Cottage`,
      sub: 'Cozy artisan home · Woven tapestries & hearth stove',
      resName: 'Clara the Weaver',
      resRole: 'Artisan Resident',
      greet: 'Forgive the wool spools! With the Grand Forge roaring nearby, this snug cottage stays toasty all night.',
    },
    house_3: {
      name: `${townTitle} Watch Cottage`,
      sub: 'Compact garrison quarters & map table',
      resName: 'Sergeant Thorne',
      resRole: 'Citadel Watch',
      greet: 'Off shift for an hour of broth and warmth. Remember: high Perception spots Mimics before their teeth snap!',
    },
  };

  const meta = houseMeta[buildingId];
  return {
    buildingId,
    townId,
    name: meta.name,
    subtitle: meta.sub,
    hasHearth: true,
    width,
    height,
    tiles,
    spawnPoint: { x: exitCol - 1, y: height - 2 },
    interactables: [
      {
        id: `${buildingId}_exit`,
        x: exitCol - 1,
        y: height - 1,
        interactX: exitCol - 1,
        interactY: height - 2,
        kind: 'exit',
        label: 'Step Outside',
        subtitle: `Return to ${townTitle} Citadel`,
      },
    ],
    npcs: [
      {
        id: `${buildingId}_resident`,
        name: meta.resName,
        role: meta.resRole,
        kind: 'resident',
        x: 4,
        y: 3,
        patrol: [{ x: 4, y: 3 }, { x: width - 4, y: 3 }, { x: width - 4, y: 5 }, { x: 4, y: 5 }],
        greeting: meta.greet,
      },
    ],
  };
}

export function findInteriorPathBFS(
  map: TownInteriorMap,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number
): Array<{ x: number; y: number }> {
  if (startX === goalX && startY === goalY) return [];
  if (goalX < 0 || goalY < 0 || goalX >= map.width || goalY >= map.height) return [];
  if (!isWalkableTownTile(map.tiles[goalY][goalX])) return [];

  const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
  const parent = new Map<string, string | null>();
  parent.set(`${startX},${startY}`, null);

  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) continue;
      const key = `${nx},${ny}`;
      if (parent.has(key)) continue;
      if (!isWalkableTownTile(map.tiles[ny][nx])) continue;
      parent.set(key, `${cur.x},${cur.y}`);
      if (nx === goalX && ny === goalY) {
        const path: Array<{ x: number; y: number }> = [];
        let trace: string | null = key;
        while (trace && trace !== `${startX},${startY}`) {
          const [px, py] = trace.split(',').map(Number);
          path.push({ x: px, y: py });
          trace = parent.get(trace) ?? null;
        }
        return path.reverse();
      }
      queue.push({ x: nx, y: ny });
    }
  }
  return [];
}
