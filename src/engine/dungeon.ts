import { ENEMY_TEMPLATES, TOWNS } from '../data/gameData';
import {
  Companion,
  DungeonChest,
  DungeonFloor,
  DungeonRoom,
  DungeonTheme,
  DungeonTrap,
  DungeonTrapKind,
  Enemy,
  EnemyArchetype,
  SecretRoomInfo,
  TileKind,
  TownId,
} from '../types/game';
import { createConsumable, generateProceduralItem } from './loot';

const MAP_WIDTH = 38;
const MAP_HEIGHT = 24;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function roomsIntersect(a: DungeonRoom, b: DungeonRoom, pad = 2): boolean {
  return !(
    a.x + a.width + pad <= b.x ||
    b.x + b.width + pad <= a.x ||
    a.y + a.height + pad <= b.y ||
    b.y + b.height + pad <= a.y
  );
}

const ROOM_NAME_POOLS: Record<NonNullable<DungeonRoom['architecture']>, string[]> = {
  gatehouse: ['Waystone Gatehouse', 'Threshold Nave', 'Ascent Guardhouse'],
  colonnade: ['Pillared Basilica', "Warden's Colonnade", 'Vaulted Nave', 'Hall of Ashlar Arches'],
  cistern: ['Sunken Cistern', 'Mirror Cloister', 'Moonlit Basin', 'Aqueduct Chamber'],
  sanctum: ['Astral Sanctuary', 'Runed Chancel', 'Candlelit Oratory', 'Oathkeeper Chapel'],
  treasury: ['Gilded Reliquary', 'Iron Vault', 'Merchant Seal-Room', 'Vault of Embers'],
  crypt: ['Ashen Ossuary', 'Lantern Garrison', 'Barrow Hall', 'Shattered Armory'],
};

function pickRoomName(
  arch: NonNullable<DungeonRoom['architecture']>,
  used: Set<string>
): string {
  const pool = ROOM_NAME_POOLS[arch];
  for (const name of pool) {
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

let enemyUid = 1;

export function scaleDiceFormula(dice: string, bonus: number): string {
  if (bonus <= 0) return dice;
  const match = dice.trim().match(/^(\d+)d(\d+)(?:\+(\d+))?$/i);
  if (!match) return dice;
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const existingFlat = match[3] ? Number(match[3]) : 0;
  return `${count}d${sides}+${existingFlat + bonus}`;
}

function spawnEnemy(
  archetype: EnemyArchetype,
  x: number,
  y: number,
  floorNumber: number,
  difficulty: number
): Enemy {
  const tpl = ENEMY_TEMPLATES[archetype];
  enemyUid += 1;
  const maxHp = Math.round(tpl.baseHp * (0.95 + difficulty * 0.48) * (tpl.isBoss ? 1.2 : 1));
  const ac = Math.min(23, tpl.baseAc + Math.floor((difficulty - 1) * 1.35) + (tpl.isBoss ? 1 : 0));
  const hitBonus = tpl.hitBonus + Math.floor((difficulty - 1) * 1.45) + (tpl.isBoss ? 1 : 0);
  const damageScale = Math.floor((difficulty - 1) * 1.45) + (tpl.isBoss ? 2 : 0);
  const damageDice = scaleDiceFormula(tpl.damageDice, damageScale);
  const xpReward = Math.round(tpl.xp * (0.88 + difficulty * 0.22));
  const goldReward = Math.round(tpl.gold * (0.9 + difficulty * 0.22));

  return {
    id: `enemy_${floorNumber}_${enemyUid}`,
    archetype,
    name: tpl.name,
    isBoss: tpl.isBoss,
    level: Math.max(1, Math.round(floorNumber * difficulty)),
    hp: maxHp,
    maxHp,
    ac,
    stats: { ...tpl.stats },
    hitBonus,
    damageDice,
    attackRange: tpl.range,
    xpReward,
    goldReward,
    x,
    y,
    stunnedTurns: 0,
    aggro: false,
  };
}

export function isWalkableTile(tile: TileKind): boolean {
  return (
    tile !== 'VOID' &&
    tile !== 'WALL' &&
    tile !== 'CONCEALED_DOOR' &&
    tile !== 'PILLAR' &&
    tile !== 'BRAZIER' &&
    tile !== 'WATER'
  );
}

function isVisionBlockingTile(tile: TileKind): boolean {
  return (
    tile === 'WALL' ||
    tile === 'CONCEALED_DOOR' ||
    tile === 'VOID' ||
    tile === 'PILLAR'
  );
}

function isRoomInteriorTile(tile: TileKind): boolean {
  return tile === 'FLOOR' || tile === 'CARPET';
}

export function generateDungeonFloor(
  floorNumber: number,
  townId: TownId = 'oakhaven',
  playerLevel = 1
): DungeonFloor {
  const townDef = TOWNS[townId] ?? TOWNS.oakhaven;
  const townDiffBonus = townId === 'emberforge' ? 0.35 : townId === 'silvermist' ? 0.15 : 0;
  const effectiveTier = Math.max(floorNumber, Math.ceil(playerLevel * 0.85));
  const difficulty = Number((1 + (effectiveTier - 1) * 0.42 + townDiffBonus).toFixed(2));
  const theme: DungeonTheme = townDef.dungeonTheme;

  const tiles: TileKind[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array.from({ length: MAP_WIDTH }, () => 'VOID' as TileKind)
  );
  const explored: boolean[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array.from({ length: MAP_WIDTH }, () => false)
  );
  const visible: boolean[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array.from({ length: MAP_WIDTH }, () => false)
  );

  const rooms: DungeonRoom[] = [];
  const targetRooms = Math.min(10, 7 + Math.floor(floorNumber / 2));

  let attempts = 0;
  while (rooms.length < targetRooms && attempts < 200) {
    attempts += 1;
    const isGrandCandidate = rooms.length <= 2 || Math.random() < 0.45;
    const width = isGrandCandidate ? randInt(7, 10) : randInt(5, 7);
    const height = isGrandCandidate ? randInt(6, 8) : randInt(5, 6);
    const x = randInt(2, MAP_WIDTH - width - 3);
    const y = randInt(2, MAP_HEIGHT - height - 3);
    const candidate: DungeonRoom = {
      id: rooms.length,
      x,
      y,
      width,
      height,
      role: 'COMBAT',
      center: { x: x + Math.floor(width / 2), y: y + Math.floor(height / 2) },
    };

    if (!rooms.some((r) => roomsIntersect(candidate, r, 2))) {
      rooms.push(candidate);
      for (let ty = y; ty < y + height; ty++) {
        for (let tx = x; tx < x + width; tx++) {
          tiles[ty][tx] = 'FLOOR';
        }
      }
    }
  }

  // Ensure minimum 2 rooms fallback
  if (rooms.length < 2) {
    const fallbackA: DungeonRoom = {
      id: 0,
      x: 3,
      y: 3,
      width: 7,
      height: 6,
      role: 'ENTRANCE',
      center: { x: 6, y: 6 },
    };
    const fallbackB: DungeonRoom = {
      id: 1,
      x: 24,
      y: 13,
      width: 9,
      height: 7,
      role: 'COMBAT',
      center: { x: 28, y: 16 },
    };
    rooms.push(fallbackA, fallbackB);
    for (const r of [fallbackA, fallbackB]) {
      for (let ty = r.y; ty < r.y + r.height; ty++) {
        for (let tx = r.x; tx < r.x + r.width; tx++) {
          tiles[ty][tx] = 'FLOOR';
        }
      }
    }
  }

  // Track which tiles belong to rooms vs corridors
  const roomMask: boolean[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array.from({ length: MAP_WIDTH }, () => false)
  );
  for (const r of rooms) {
    for (let ty = r.y; ty < r.y + r.height; ty++) {
      for (let tx = r.x; tx < r.x + r.width; tx++) {
        roomMask[ty][tx] = true;
      }
    }
  }

  const carveCorridor = (
    a: { x: number; y: number },
    b: { x: number; y: number },
    wide = false
  ) => {
    const horizFirst = Math.random() < 0.5;
    const carve = (tx: number, ty: number) => {
      if (tx <= 0 || ty <= 0 || tx >= MAP_WIDTH - 1 || ty >= MAP_HEIGHT - 1) return;
      if (tiles[ty][tx] === 'VOID') {
        tiles[ty][tx] = 'CORRIDOR';
      }
      if (wide && ty + 1 < MAP_HEIGHT - 1 && tiles[ty + 1][tx] === 'VOID') {
        tiles[ty + 1][tx] = 'CORRIDOR';
      }
    };
    if (horizFirst) {
      const sx = b.x >= a.x ? 1 : -1;
      for (let x = a.x; x !== b.x + sx; x += sx) carve(x, a.y);
      const sy = b.y >= a.y ? 1 : -1;
      for (let y = a.y; y !== b.y + sy; y += sy) carve(b.x, y);
    } else {
      const sy = b.y >= a.y ? 1 : -1;
      for (let y = a.y; y !== b.y + sy; y += sy) carve(a.x, y);
      const sx = b.x >= a.x ? 1 : -1;
      for (let x = a.x; x !== b.x + sx; x += sx) carve(x, b.y);
    }
  };

  // Prim's MST guarantees 100% room connectivity
  const connected = new Set<number>([0]);
  const unconnected = new Set<number>(rooms.slice(1).map((r) => r.id));
  let mstIndex = 0;
  while (unconnected.size > 0) {
    let bestPair: [number, number] | null = null;
    let bestDist = Infinity;
    for (const u of connected) {
      for (const v of unconnected) {
        const d = Math.hypot(
          rooms[u].center.x - rooms[v].center.x,
          rooms[u].center.y - rooms[v].center.y
        );
        if (d < bestDist) {
          bestDist = d;
          bestPair = [u, v];
        }
      }
    }
    if (!bestPair) break;
    mstIndex += 1;
    carveCorridor(rooms[bestPair[0]].center, rooms[bestPair[1]].center, mstIndex % 3 === 1);
    connected.add(bestPair[1]);
    unconnected.delete(bestPair[1]);
  }

  // Add tactical loop corridors for flanking & exploration
  if (rooms.length >= 4) {
    const a = randInt(0, rooms.length - 1);
    const b = (a + 2) % rooms.length;
    carveCorridor(rooms[a].center, rooms[b].center, false);
  }
  if (rooms.length >= 6) {
    const a = randInt(0, rooms.length - 1);
    const b = (a + 3) % rooms.length;
    carveCorridor(rooms[a].center, rooms[b].center, false);
  }

  // Surround all walkable tiles with masonry walls
  for (let y = 1; y < MAP_HEIGHT - 1; y++) {
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
      if (tiles[y][x] === 'VOID') {
        let touchesFloor = false;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const neighbor = tiles[y + dy][x + dx];
            if (neighbor === 'FLOOR' || neighbor === 'CORRIDOR') {
              touchesFloor = true;
            }
          }
        }
        if (touchesFloor) tiles[y][x] = 'WALL';
      }
    }
  }

  // Place arched DOOR thresholds where 1-tile corridors meet room entrances
  for (let y = 2; y < MAP_HEIGHT - 2; y++) {
    for (let x = 2; x < MAP_WIDTH - 2; x++) {
      if (tiles[y][x] !== 'CORRIDOR') continue;
      const n = tiles[y - 1][x];
      const s = tiles[y + 1][x];
      const w = tiles[y][x - 1];
      const e = tiles[y][x + 1];
      const horizDoor =
        w === 'WALL' &&
        e === 'WALL' &&
        ((roomMask[y - 1][x] && !roomMask[y + 1][x] && s === 'CORRIDOR') ||
          (roomMask[y + 1][x] && !roomMask[y - 1][x] && n === 'CORRIDOR'));
      const vertDoor =
        n === 'WALL' &&
        s === 'WALL' &&
        ((roomMask[y][x - 1] && !roomMask[y][x + 1] && e === 'CORRIDOR') ||
          (roomMask[y][x + 1] && !roomMask[y][x - 1] && w === 'CORRIDOR'));
      if (horizDoor || vertDoor) {
        tiles[y][x] = 'DOOR';
      }
    }
  }

  // Assign room roles & architectural structures
  const usedRoomNames = new Set<string>();
  rooms[0].role = 'ENTRANCE';
  rooms[0].architecture = 'gatehouse';
  rooms[0].name = pickRoomName('gatehouse', usedRoomNames);
  const spawnPoint = { ...rooms[0].center };

  const farthest = rooms.slice(1).reduce((best, r) => {
    const dBest = Math.hypot(best.center.x - spawnPoint.x, best.center.y - spawnPoint.y);
    const dCur = Math.hypot(r.center.x - spawnPoint.x, r.center.y - spawnPoint.y);
    return dCur > dBest ? r : best;
  }, rooms[1]);

  farthest.role = floorNumber % 5 === 0 ? 'BOSS' : 'COMBAT';
  farthest.architecture = farthest.role === 'BOSS' ? 'sanctum' : 'colonnade';
  farthest.name =
    farthest.role === 'BOSS'
      ? floorNumber >= 10
        ? 'Abyssal Throne Sanctum'
        : "Sovereign's Charnel Hall"
      : pickRoomName('colonnade', usedRoomNames);

  const stairsDownPoint = { ...farthest.center };

  const midRooms = rooms.filter((r) => r.id !== 0 && r.id !== farthest.id);
  midRooms.sort(() => Math.random() - 0.5);
  midRooms.forEach((r, idx) => {
    if (idx === 0) {
      r.role = 'TREASURE';
      r.architecture = 'treasury';
      r.name = pickRoomName('treasury', usedRoomNames);
    } else if (idx === 1 && midRooms.length >= 3) {
      r.role = 'SHRINE';
      r.architecture = 'sanctum';
      r.name = pickRoomName('sanctum', usedRoomNames);
    } else {
      r.role = 'COMBAT';
      const canCistern = r.width >= 7 && r.height >= 6;
      const archPool: Array<NonNullable<DungeonRoom['architecture']>> = canCistern
        ? ['colonnade', 'cistern', 'crypt']
        : ['colonnade', 'crypt'];
      r.architecture = archPool[idx % archPool.length];
      r.name = pickRoomName(r.architecture, usedRoomNames);
    }
  });

  // Helper: only place interior architectural props away from doorways/edges
  const isClearOfDoors = (px: number, py: number): boolean => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const t = tiles[py + dy]?.[px + dx];
        if (t === 'DOOR' || t === 'CORRIDOR') return false;
      }
    }
    return true;
  };

  const setTileSafe = (px: number, py: number, kind: TileKind) => {
    if (px === spawnPoint.x && py === spawnPoint.y) return;
    if (px === stairsDownPoint.x && py === stairsDownPoint.y) return;
    if (tiles[py]?.[px] === 'FLOOR' || tiles[py]?.[px] === 'CARPET') {
      if ((kind === 'PILLAR' || kind === 'BRAZIER' || kind === 'WATER') && !isClearOfDoors(px, py)) {
        return;
      }
      tiles[py][px] = kind;
    }
  };

  // Sculpt room architectural floorplans & building features
  for (const room of rooms) {
    const x1 = room.x;
    const y1 = room.y;
    const x2 = room.x + room.width - 1;
    const y2 = room.y + room.height - 1;
    const cx = room.center.x;
    const cy = room.center.y;

    if (room.role === 'ENTRANCE') {
      // Short ceremonial runner + twin gatehouse braziers
      for (let tx = Math.max(x1 + 1, cx - 1); tx <= Math.min(x2 - 1, cx + 1); tx++) {
        setTileSafe(tx, cy, 'CARPET');
      }
      if (room.width >= 6) {
        setTileSafe(x1 + 1, y1 + 1, 'BRAZIER');
        setTileSafe(x2 - 1, y1 + 1, 'BRAZIER');
      }
    } else if (room.role === 'BOSS' || room.architecture === 'colonnade') {
      // Grand central carpet runner + twin symmetric pillar colonnade + braziers
      for (let tx = x1 + 1; tx <= x2 - 1; tx++) {
        setTileSafe(tx, cy, 'CARPET');
      }
      if (room.height >= 6) {
        setTileSafe(cx, y1 + 1, 'CARPET');
        setTileSafe(cx, y2 - 1, 'CARPET');
      }
      if (room.width >= 7 && room.height >= 6) {
        setTileSafe(x1 + 1, y1 + 1, 'PILLAR');
        setTileSafe(x2 - 1, y1 + 1, 'PILLAR');
        setTileSafe(x1 + 1, y2 - 1, 'PILLAR');
        setTileSafe(x2 - 1, y2 - 1, 'PILLAR');
        if (room.width >= 9) {
          setTileSafe(cx - 1, y1 + 1, 'BRAZIER');
          setTileSafe(cx + 1, y2 - 1, 'BRAZIER');
        }
      } else if (room.width >= 6 && room.height >= 5) {
        setTileSafe(x1 + 1, y1 + 1, 'BRAZIER');
        setTileSafe(x2 - 1, y2 - 1, 'PILLAR');
      }
    } else if (room.architecture === 'cistern' && room.width >= 7 && room.height >= 6) {
      // Sunken reflective water basin surrounded by clean perimeter walkway + corner braziers
      setTileSafe(cx, cy, 'WATER');
      if (room.width >= 8) {
        setTileSafe(cx - 1, cy, 'WATER');
      }
      setTileSafe(x1 + 1, y1 + 1, 'BRAZIER');
      setTileSafe(x2 - 1, y2 - 1, 'BRAZIER');
    } else if (room.role === 'SHRINE') {
      // Carpet cross-inlay & sacred braziers around altar
      for (let tx = x1 + 1; tx <= x2 - 1; tx++) setTileSafe(tx, cy, 'CARPET');
      for (let ty = y1 + 1; ty <= y2 - 1; ty++) setTileSafe(cx, ty, 'CARPET');
      if (room.width >= 6 && room.height >= 5) {
        setTileSafe(x1 + 1, y1 + 1, 'BRAZIER');
        setTileSafe(x2 - 1, y1 + 1, 'BRAZIER');
        setTileSafe(x1 + 1, y2 - 1, 'PILLAR');
        setTileSafe(x2 - 1, y2 - 1, 'PILLAR');
      }
    } else if (room.role === 'TREASURE') {
      // Ornate rug square + corner pillars/braziers
      for (let ty = Math.max(y1 + 1, cy - 1); ty <= Math.min(y2 - 1, cy + 1); ty++) {
        for (let tx = Math.max(x1 + 1, cx - 1); tx <= Math.min(x2 - 1, cx + 1); tx++) {
          setTileSafe(tx, ty, 'CARPET');
        }
      }
      if (room.width >= 6 && room.height >= 5) {
        setTileSafe(x1 + 1, y1 + 1, 'BRAZIER');
        setTileSafe(x2 - 1, y2 - 1, 'BRAZIER');
      }
    } else {
      // Crypt / Garrison room
      if (room.width >= 6 && room.height >= 5) {
        setTileSafe(x1 + 1, y1 + 1, 'PILLAR');
        setTileSafe(x2 - 1, y2 - 1, 'BRAZIER');
      }
    }
  }

  // Stamp key landmarks last so they never get overwritten
  tiles[spawnPoint.y][spawnPoint.x] = 'STAIRS_UP';
  tiles[stairsDownPoint.y][stairsDownPoint.x] = 'STAIRS_DOWN';
  for (const room of rooms) {
    if (room.role === 'SHRINE') {
      tiles[room.center.y][room.center.x] = 'SHRINE';
    }
  }

  // Verify 100% reachability from spawnPoint across all room centers; if blocked, clear obstacle
  const findReachable = (): Set<string> => {
    const visited = new Set<string>([`${spawnPoint.x},${spawnPoint.y}`]);
    const queue = [{ x: spawnPoint.x, y: spawnPoint.y }];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const [dx, dy] of [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ]) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= MAP_WIDTH || ny >= MAP_HEIGHT) continue;
        const k = `${nx},${ny}`;
        if (visited.has(k)) continue;
        if (!isWalkableTile(tiles[ny][nx])) continue;
        visited.add(k);
        queue.push({ x: nx, y: ny });
      }
    }
    return visited;
  };

  let reachable = findReachable();
  if (!reachable.has(`${stairsDownPoint.x},${stairsDownPoint.y}`)) {
    // Clear props in farthest room if somehow unreachable
    for (let ty = farthest.y; ty < farthest.y + farthest.height; ty++) {
      for (let tx = farthest.x; tx < farthest.x + farthest.width; tx++) {
        if (!isWalkableTile(tiles[ty][tx]) && tiles[ty][tx] !== 'WALL' && tiles[ty][tx] !== 'VOID') {
          tiles[ty][tx] = 'FLOOR';
        }
      }
    }
    tiles[stairsDownPoint.y][stairsDownPoint.x] = 'STAIRS_DOWN';
    reachable = findReachable();
  }

  // Populate monsters & loot chests strictly on reachable interior floor tiles
  const occupied = new Set<string>([
    `${spawnPoint.x},${spawnPoint.y}`,
    `${stairsDownPoint.x},${stairsDownPoint.y}`,
  ]);

  const pickFreeTile = (room: DungeonRoom): { x: number; y: number } | null => {
    const candidates: Array<{ x: number; y: number }> = [];
    for (let y = room.y + 1; y < room.y + room.height - 1; y++) {
      for (let x = room.x + 1; x < room.x + room.width - 1; x++) {
        const key = `${x},${y}`;
        if (!occupied.has(key) && isRoomInteriorTile(tiles[y][x]) && reachable.has(key)) {
          candidates.push({ x, y });
        }
      }
    }
    if (candidates.length === 0) return null;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    occupied.add(`${chosen.x},${chosen.y}`);
    return chosen;
  };

  const baseEligible = (Object.keys(ENEMY_TEMPLATES) as EnemyArchetype[]).filter(
    (k) =>
      !ENEMY_TEMPLATES[k].isBoss &&
      k !== 'mimic' &&
      ENEMY_TEMPLATES[k].minFloor <=
        floorNumber + (townId === 'emberforge' ? 2 : townId === 'silvermist' ? 1 : 0)
  );
  const regionalBias = townDef.enemyBias.filter((a) => baseEligible.includes(a));
  const pickRegionalMonster = (): EnemyArchetype => {
    if (regionalBias.length > 0 && Math.random() < 0.72) {
      return regionalBias[Math.floor(Math.random() * regionalBias.length)];
    }
    return baseEligible[Math.floor(Math.random() * baseEligible.length)];
  };

  const shardLuck = townId === 'emberforge' ? 2 : 1;
  const relicLuck = townId === 'silvermist' ? 10 : 0;

  const enemies: Enemy[] = [];
  const chests: DungeonChest[] = [];
  const traps: DungeonTrap[] = [];
  const secretRooms: SecretRoomInfo[] = [];

  const TRAP_CATALOG: Array<{
    kind: DungeonTrapKind;
    name: string;
    disarmStat: 'DEX' | 'INT';
    baseDice: string;
  }> = [
    { kind: 'SPIKE_PLATE', name: 'Counterweight Spike Plate', disarmStat: 'DEX', baseDice: '1d8' },
    { kind: 'POISON_DART', name: 'Venom Dart Wall-Vent', disarmStat: 'DEX', baseDice: '1d6' },
    { kind: 'PENDULUM_BLADE', name: 'Scything Pendulum Slot', disarmStat: 'DEX', baseDice: '1d10' },
    { kind: 'ARCANE_RUNE', name: 'Elder Blast Sigil', disarmStat: 'INT', baseDice: '1d8' },
  ];

  const placeTrapAt = (tx: number, ty: number) => {
    const spec = TRAP_CATALOG[Math.floor(Math.random() * TRAP_CATALOG.length)];
    traps.push({
      id: `trap_${floorNumber}_${traps.length + 1}`,
      x: tx,
      y: ty,
      kind: spec.kind,
      name: spec.name,
      dc: Math.min(18, 11 + Math.floor(floorNumber / 2)),
      disarmStat: spec.disarmStat,
      damageDice: scaleDiceFormula(spec.baseDice, Math.floor(floorNumber / 2)),
      revealed: false,
      disarmed: false,
    });
  };

  let mimicCount = 0;
  const maxMimics = floorNumber <= 1 ? 1 : 2;
  const mimicChance = floorNumber <= 1 ? 0.14 : 0.24;

  for (const room of rooms) {
    if (room.role === 'ENTRANCE') continue;

    if (room.role === 'BOSS') {
      const bossType: EnemyArchetype =
        townId === 'emberforge' || floorNumber >= 10 ? 'abyssal_warden' : 'bone_sovereign';
      const bossPos = pickFreeTile(room) ?? {
        x: Math.max(room.x, stairsDownPoint.x - 1),
        y: stairsDownPoint.y,
      };
      const boss = spawnEnemy(bossType, bossPos.x, bossPos.y, floorNumber, difficulty);
      boss.maxHp = Math.round(boss.maxHp * 1.25);
      boss.hp = boss.maxHp;
      boss.ac += 1;
      boss.level = Math.max(boss.level, floorNumber + 1);
      enemies.push(boss);

      // Spawn two elite guard minions in the 5th-floor Boss Sanctum
      for (let g = 0; g < 2; g++) {
        const guardPos = pickFreeTile(room);
        if (guardPos) {
          const arch = pickRegionalMonster();
          const guard = spawnEnemy(arch, guardPos.x, guardPos.y, floorNumber, difficulty);
          guard.maxHp = Math.round(guard.maxHp * 1.15);
          guard.hp = guard.maxHp;
          enemies.push(guard);
        }
      }

      const chestPos = pickFreeTile(room);
      if (chestPos) {
        chests.push({
          id: `chest_${floorNumber}_${room.id}`,
          x: chestPos.x,
          y: chestPos.y,
          opened: false,
          locked: true,
          gold: randInt(55, 95) + floorNumber * 20,
          forgeShards: 2 + shardLuck,
          items: [
            generateProceduralItem(floorNumber, {
              minRarity: floorNumber >= 10 ? 'Epic' : 'Rare',
              luckBonus: 22 + relicLuck,
            }),
            createConsumable('greater_potion'),
            createConsumable('mana_draught'),
          ],
        });
      }
      continue;
    }

    if (room.role === 'TREASURE') {
      const chestPos = pickFreeTile(room) ?? room.center;
      const isMimicChest = mimicCount < maxMimics && Math.random() < mimicChance;
      if (isMimicChest) mimicCount += 1;
      chests.push({
        id: `chest_${floorNumber}_${room.id}`,
        x: chestPos.x,
        y: chestPos.y,
        opened: false,
        locked: Math.random() < 0.5,
        gold: randInt(25, 55) + floorNumber * 12,
        forgeShards: shardLuck,
        isMimic: isMimicChest,
        discoveredMimic: false,
        items: [
          generateProceduralItem(floorNumber, { minRarity: 'Uncommon', luckBonus: 12 + relicLuck }),
          createConsumable(Math.random() < 0.5 ? 'health_potion' : 'mana_draught'),
        ],
      });
      if (Math.random() < 0.78) {
        const trapPos = pickFreeTile(room);
        if (trapPos) placeTrapAt(trapPos.x, trapPos.y);
      }
      continue;
    }

    if (room.role === 'SHRINE') {
      occupied.add(`${room.center.x},${room.center.y}`);
      continue;
    }

    // Standard combat room
    const count = randInt(1, Math.min(3, 1 + Math.floor(floorNumber / 2) + 1));
    for (let i = 0; i < count; i++) {
      const pos = pickFreeTile(room);
      if (!pos) break;
      const arch = pickRegionalMonster();
      enemies.push(spawnEnemy(arch, pos.x, pos.y, floorNumber, difficulty));
    }

    if (Math.random() < 0.48) {
      const chestPos = pickFreeTile(room);
      if (chestPos) {
        const isMimicChest = mimicCount < maxMimics && Math.random() < mimicChance;
        if (isMimicChest) mimicCount += 1;
        chests.push({
          id: `chest_${floorNumber}_${room.id}`,
          x: chestPos.x,
          y: chestPos.y,
          opened: false,
          locked: false,
          gold: randInt(14, 34) + floorNumber * 8,
          forgeShards: Math.random() < 0.65 ? shardLuck : 0,
          isMimic: isMimicChest,
          discoveredMimic: false,
          items: [generateProceduralItem(floorNumber, { luckBonus: relicLuck })],
        });
      }
    }

    if (Math.random() < 0.45 && traps.length < 5) {
      const trapPos = pickFreeTile(room);
      if (trapPos) placeTrapAt(trapPos.x, trapPos.y);
    }
  }

  // Add 1-2 hidden corridor traps away from entrance
  const corridorTrapPool: Array<{ x: number; y: number }> = [];
  for (let y = 2; y < MAP_HEIGHT - 2; y++) {
    for (let x = 2; x < MAP_WIDTH - 2; x++) {
      const key = `${x},${y}`;
      if (
        tiles[y][x] === 'CORRIDOR' &&
        !occupied.has(key) &&
        reachable.has(key) &&
        tileDistance(x, y, spawnPoint.x, spawnPoint.y) >= 4
      ) {
        corridorTrapPool.push({ x, y });
      }
    }
  }
  corridorTrapPool.sort(() => Math.random() - 0.5);
  for (const pt of corridorTrapPool) {
    if (traps.length >= 6) break;
    if (traps.some((t) => tileDistance(t.x, t.y, pt.x, pt.y) < 3)) continue;
    placeTrapAt(pt.x, pt.y);
  }

  // Carve 1-2 Secret Vault Rooms behind CONCEALED_DOOR seams in surrounding VOID
  const targetSecrets = floorNumber >= 3 ? 2 : 1;
  const secretDirs = [
    { dx: 0, dy: -1, perpX: 1, perpY: 0 },
    { dx: 0, dy: 1, perpX: 1, perpY: 0 },
    { dx: -1, dy: 0, perpX: 0, perpY: 1 },
    { dx: 1, dy: 0, perpX: 0, perpY: 1 },
  ];
  const wallCandidates: Array<{
    doorX: number;
    doorY: number;
    dirX: number;
    dirY: number;
  }> = [];
  for (let wy = 3; wy < MAP_HEIGHT - 3; wy++) {
    for (let wx = 3; wx < MAP_WIDTH - 3; wx++) {
      if (tiles[wy][wx] !== 'WALL') continue;
      for (const d of secretDirs) {
        const backX = wx - d.dx;
        const backY = wy - d.dy;
        const fwdX = wx + d.dx;
        const fwdY = wy + d.dy;
        const backTile = tiles[backY]?.[backX];
        const fwdTile = tiles[fwdY]?.[fwdX];
        if (
          (backTile === 'FLOOR' || backTile === 'CARPET') &&
          reachable.has(`${backX},${backY}`) &&
          fwdTile === 'VOID'
        ) {
          wallCandidates.push({ doorX: wx, doorY: wy, dirX: d.dx, dirY: d.dy });
        }
      }
    }
  }
  wallCandidates.sort(() => Math.random() - 0.5);

  for (const cand of wallCandidates) {
    if (secretRooms.length >= targetSecrets) break;
    // Compute 3x3 vault interior bounds extending from door + dir
    let minIx: number;
    let maxIx: number;
    let minIy: number;
    let maxIy: number;
    if (cand.dirX === 1) {
      minIx = cand.doorX + 1;
      maxIx = cand.doorX + 3;
      minIy = cand.doorY - 1;
      maxIy = cand.doorY + 1;
    } else if (cand.dirX === -1) {
      minIx = cand.doorX - 3;
      maxIx = cand.doorX - 1;
      minIy = cand.doorY - 1;
      maxIy = cand.doorY + 1;
    } else if (cand.dirY === 1) {
      minIx = cand.doorX - 1;
      maxIx = cand.doorX + 1;
      minIy = cand.doorY + 1;
      maxIy = cand.doorY + 3;
    } else {
      minIx = cand.doorX - 1;
      maxIx = cand.doorX + 1;
      minIy = cand.doorY - 3;
      maxIy = cand.doorY - 1;
    }

    if (minIx < 2 || maxIx > MAP_WIDTH - 3 || minIy < 2 || maxIy > MAP_HEIGHT - 3) continue;

    // Ensure the 3x3 vault + outer 1-tile wall ring (except door side) is pure VOID
    let spaceClear = true;
    for (let y = minIy - 1; y <= maxIy + 1 && spaceClear; y++) {
      for (let x = minIx - 1; x <= maxIx + 1; x++) {
        if (x === cand.doorX && y === cand.doorY) continue;
        // Cells on the existing wall plane at edge are okay if they are WALL or VOID
        const onDoorWallEdge =
          (cand.dirX !== 0 && x === cand.doorX) || (cand.dirY !== 0 && y === cand.doorY);
        if (onDoorWallEdge) {
          if (tiles[y][x] !== 'WALL' && tiles[y][x] !== 'VOID') {
            spaceClear = false;
            break;
          }
        } else if (tiles[y][x] !== 'VOID') {
          spaceClear = false;
          break;
        }
      }
    }
    if (!spaceClear) continue;

    // Carve secret vault room & concealed doorway
    tiles[cand.doorY][cand.doorX] = 'CONCEALED_DOOR';
    for (let y = minIy - 1; y <= maxIy + 1; y++) {
      for (let x = minIx - 1; x <= maxIx + 1; x++) {
        if (x === cand.doorX && y === cand.doorY) continue;
        if (x >= minIx && x <= maxIx && y >= minIy && y <= maxIy) {
          tiles[y][x] = x === minIx + 1 && y === minIy + 1 ? 'CARPET' : 'FLOOR';
        } else if (tiles[y][x] === 'VOID') {
          tiles[y][x] = 'WALL';
        }
      }
    }

    const cx = minIx + 1;
    const cy = minIy + 1;
    chests.push({
      id: `secret_chest_${floorNumber}_${secretRooms.length + 1}`,
      x: cx,
      y: cy,
      opened: false,
      locked: false,
      isMimic: false,
      gold: randInt(48, 88) + floorNumber * 18,
      forgeShards: shardLuck + 1,
      items: [
        generateProceduralItem(floorNumber + 1, {
          minRarity: floorNumber >= 5 ? 'Epic' : 'Rare',
          luckBonus: 22 + relicLuck,
        }),
        createConsumable('greater_potion'),
      ],
    });

    secretRooms.push({
      id: `secret_${floorNumber}_${secretRooms.length + 1}`,
      doorX: cand.doorX,
      doorY: cand.doorY,
      roomX: minIx,
      roomY: minIy,
      roomWidth: 3,
      roomHeight: 3,
      discovered: false,
      opened: false,
    });
  }

  const floor: DungeonFloor = {
    floorNumber,
    difficulty,
    townId,
    dungeonName: townDef.dungeonName,
    theme,
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tiles,
    explored,
    visible,
    rooms,
    enemies,
    chests,
    traps,
    secretRooms,
    spawnPoint,
    stairsDownPoint,
  };

  computeVisibility(floor, spawnPoint.x, spawnPoint.y, 6);
  return floor;
}

export function computeVisibility(
  floor: DungeonFloor,
  originX: number,
  originY: number,
  radius = 6
): void {
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      floor.visible[y][x] = false;
    }
  }

  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    let cx = originX + 0.5;
    let cy = originY + 0.5;

    for (let step = 0; step <= radius; step++) {
      const tx = Math.floor(cx);
      const ty = Math.floor(cy);
      if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) break;
      floor.visible[ty][tx] = true;
      floor.explored[ty][tx] = true;
      if (isVisionBlockingTile(floor.tiles[ty][tx])) break;
      cx += dx * 0.65;
      cy += dy * 0.65;
    }
  }
}

export function tileDistance(ax: number, ay: number, bx: number, by: number): number {
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

export function manhattanDistance(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function findNextStepBFS(
  floor: DungeonFloor,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  blockedCoords: Set<string>
): { x: number; y: number } | null {
  if (startX === goalX && startY === goalY) return null;
  const queue: Array<{ x: number; y: number; firstStep?: { x: number; y: number } }> = [
    { x: startX, y: startY },
  ];
  const visited = new Set<string>([`${startX},${startY}`]);
  const dirs = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const { dx, dy } of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      if (!isWalkableTile(floor.tiles[ny][nx])) continue;
      if (blockedCoords.has(key) && !(nx === goalX && ny === goalY)) continue;

      const firstStep = cur.firstStep ?? { x: nx, y: ny };
      if (nx === goalX && ny === goalY) {
        return firstStep;
      }
      visited.add(key);
      queue.push({ x: nx, y: ny, firstStep });
    }
  }
  return null;
}

export function findPathBFS(
  floor: DungeonFloor,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  blockedCoords: Set<string>,
  requireExplored = true
): Array<{ x: number; y: number }> {
  if (startX === goalX && startY === goalY) return [];
  if (goalX < 0 || goalY < 0 || goalX >= floor.width || goalY >= floor.height) return [];
  if (!isWalkableTile(floor.tiles[goalY][goalX])) return [];
  if (requireExplored && !floor.explored[goalY][goalX]) return [];

  const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
  const parent = new Map<string, string | null>();
  parent.set(`${startX},${startY}`, null);

  const dirs = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const { dx, dy } of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
      const key = `${nx},${ny}`;
      if (parent.has(key)) continue;
      if (!isWalkableTile(floor.tiles[ny][nx])) continue;
      if (requireExplored && !floor.explored[ny][nx]) continue;
      if (blockedCoords.has(key) && !(nx === goalX && ny === goalY)) continue;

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

export function getStairTileCoords(floor: DungeonFloor): Set<string> {
  const coords = new Set<string>();
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      const tile = floor.tiles[y]?.[x];
      if (tile === 'STAIRS_UP' || tile === 'STAIRS_DOWN') {
        coords.add(`${x},${y}`);
      }
    }
  }
  return coords;
}

export function findNearestFreeCompanionTile(
  floor: DungeonFloor,
  anchorX: number,
  anchorY: number,
  occupiedCoords: Set<string>,
  avoidStairs = true
): { x: number; y: number } {
  const searchPass = (avoidHazards: boolean): { x: number; y: number } | null => {
    const queue: Array<{ x: number; y: number }> = [{ x: anchorX, y: anchorY }];
    const visited = new Set<string>([`${anchorX},${anchorY}`]);
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: 1 },
      { dx: 1, dy: -1 },
      { dx: -1, dy: -1 },
    ];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const tile = floor.tiles[cur.y]?.[cur.x] ?? 'VOID';
      const key = `${cur.x},${cur.y}`;
      const isStair = tile === 'STAIRS_UP' || tile === 'STAIRS_DOWN';
      const hasArmedTrap = Boolean(
        floor.traps?.some((t) => t.x === cur.x && t.y === cur.y && !t.disarmed)
      );
      const isHazard = tile === 'TRAP' || tile === 'SHRINE' || hasArmedTrap;

      if (
        isWalkableTile(tile) &&
        !occupiedCoords.has(key) &&
        (!avoidStairs || !isStair) &&
        (!avoidHazards || !isHazard)
      ) {
        return { x: cur.x, y: cur.y };
      }

      for (const { dx, dy } of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
        const nKey = `${nx},${ny}`;
        if (visited.has(nKey)) continue;
        const nTile = floor.tiles[ny]?.[nx] ?? 'VOID';
        if (!isWalkableTile(nTile)) continue;
        visited.add(nKey);
        queue.push({ x: nx, y: ny });
      }
    }
    return null;
  };

  return (
    searchPass(true) ??
    searchPass(false) ?? {
      x: anchorX,
      y: anchorY,
    }
  );
}

export function resolvePartyPositions(
  floor: DungeonFloor,
  playerPos: { x: number; y: number },
  companions: Companion[],
  enemies: Enemy[],
  options?: { repositionAllNearPlayer?: boolean }
): Companion[] {
  const occupied = new Set<string>();
  occupied.add(`${playerPos.x},${playerPos.y}`);
  for (const e of enemies) {
    if (e.hp > 0) {
      occupied.add(`${e.x},${e.y}`);
    }
  }
  const stairs = getStairTileCoords(floor);

  return companions.map((c) => {
    if (!c.inParty) return c;
    const currentKey = `${c.x},${c.y}`;
    const currentTile = floor.tiles[c.y]?.[c.x] ?? 'VOID';
    const currentIsInvalid =
      !isWalkableTile(currentTile) ||
      occupied.has(currentKey) ||
      stairs.has(currentKey) ||
      Boolean(options?.repositionAllNearPlayer);

    if (!currentIsInvalid) {
      occupied.add(currentKey);
      return c;
    }

    const free = findNearestFreeCompanionTile(
      floor,
      options?.repositionAllNearPlayer ? playerPos.x : c.x,
      options?.repositionAllNearPlayer ? playerPos.y : c.y,
      occupied,
      true
    );
    occupied.add(`${free.x},${free.y}`);
    return {
      ...c,
      x: free.x,
      y: free.y,
    };
  });
}
