import React from 'react';
import { Compass, MapPin, Sparkles, X } from 'lucide-react';
import { TOWN_ORDER, TOWNS } from '../data/gameData';
import { DungeonFloor, TownId } from '../types/game';

interface FastTravelModalProps {
  currentLocation: 'guild' | 'dungeon';
  currentTownId: TownId;
  floor: DungeonFloor | null;
  deepestFloor: number;
  deepestFloorByTown?: Partial<Record<TownId, number>>;
  inCombat: boolean;
  onTravelToTown: (townId: TownId) => void;
  onTravelToFloor: (floorNum: number, townId?: TownId) => void;
  onWarpToTile: (x: number, y: number, label: string) => void;
  onClose: () => void;
}

export const FastTravelModal: React.FC<FastTravelModalProps> = ({
  currentLocation,
  currentTownId,
  floor,
  deepestFloor,
  deepestFloorByTown,
  inCombat,
  onTravelToTown,
  onTravelToFloor,
  onWarpToTile,
  onClose,
}) => {
  const discoveredShrines = floor
    ? floor.rooms.filter(
        (r) =>
          r.role === 'SHRINE' &&
          floor.explored[r.center.y]?.[r.center.x] &&
          floor.tiles[r.center.y][r.center.x] === 'SHRINE'
      )
    : [];

  const discoveredChests = floor
    ? floor.chests.filter((c) => !c.opened && floor.explored[c.y]?.[c.x])
    : [];

  const stairsDownDiscovered = floor
    ? floor.explored[floor.stairsDownPoint.y]?.[floor.stairsDownPoint.x]
    : false;

  const activeTownId = floor?.townId ?? currentTownId;
  const activeTown = TOWNS[activeTownId];
  const townDeepest = Math.max(1, deepestFloorByTown?.[activeTownId] ?? deepestFloor);
  const unlockedFloors = Array.from({ length: townDeepest }, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#141923] border border-[#2F394D] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <Compass className="w-5 h-5 text-[#D4A359] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-display font-bold text-[#EDE6D6] truncate">
                Astral Waystone Fast Travel
              </h2>
              <div className="text-[11px] sm:text-xs text-[#9E978B] truncate">
                Warp between Realm Towns, regional Guildhalls, and unlocked dungeon depths.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fast travel"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto">
          {inCombat && (
            <div className="text-xs text-[#F87171] bg-[#2B161A] border border-[#7F1D1D] rounded-lg px-4 py-2.5">
              Waystone travel is sealed while engaged in active combat.
            </div>
          )}

          {/* Realm Towns & Guildhalls */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#A7A296]">Realm Towns &amp; Guildhalls</div>
            <div className="grid grid-cols-1 gap-2.5">
              {TOWN_ORDER.map((tid) => {
                const t = TOWNS[tid];
                const isHere = currentLocation === 'guild' && currentTownId === tid;
                return (
                  <div
                    key={tid}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#10141D] border border-[#2A3346]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#EDE6D6]">{t.name}</span>
                        <span className="text-[11px] font-mono-num" style={{ color: t.accentHex }}>
                          Lv.{t.recommendedLevel}+ · {t.dungeonName}
                        </span>
                      </div>
                      <div className="text-xs text-[#9E978B] mt-0.5">{t.lootSpecialty}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={inCombat || isHere}
                        onClick={() => onTravelToTown(tid)}
                        className="px-3.5 min-h-[40px] text-xs font-medium bg-[#18202D] border border-[#343F54] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                      >
                        {isHere ? 'Here' : 'Visit Town'}
                      </button>
                      <button
                        type="button"
                        disabled={inCombat}
                        onClick={() => onTravelToFloor(1, tid)}
                        className="px-3.5 min-h-[40px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                      >
                        Delve Fl.1
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Unlocked Floors for Current / Active Town Dungeon */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#A7A296]">
              {activeTown.dungeonName} · Unlocked Floors
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unlockedFloors.map((fNum) => {
                const isHere =
                  currentLocation === 'dungeon' &&
                  floor?.floorNumber === fNum &&
                  (floor?.townId ?? 'oakhaven') === activeTownId;
                return (
                  <button
                    key={fNum}
                    type="button"
                    disabled={inCombat || isHere}
                    onClick={() => onTravelToFloor(fNum, activeTownId)}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#10141D] border border-[#2A3346] hover:border-[#D4A359] disabled:opacity-45 cursor-pointer text-left"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#EDE6D6]">
                        {activeTown.dungeonName.split(' ')[0]} Floor {fNum}
                      </div>
                      <div className="text-xs text-[#9E978B]">
                        {fNum % 5 === 0 ? 'Boss Sanctum · High Rarity' : activeTown.dungeonSubtitle}
                      </div>
                    </div>
                    <span className="text-xs font-mono-num text-[#D4A359]">
                      {isHere ? 'Active' : 'Warp'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Floor Discovered Landmarks */}
          {currentLocation === 'dungeon' && floor && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#A7A296]">
                Floor {floor.floorNumber} Surveyed Landmarks
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={inCombat}
                  onClick={() =>
                    onWarpToTile(floor.spawnPoint.x, floor.spawnPoint.y, 'Entrance Waystone')
                  }
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#10141D] border border-[#2A3346] hover:border-[#D4A359] disabled:opacity-45 cursor-pointer text-left"
                >
                  <MapPin className="w-4 h-4 text-[#D4A359] shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-[#EDE6D6]">Entrance Arch</div>
                    <div className="text-[11px] font-mono-num text-[#8E96A4]">
                      ({floor.spawnPoint.x}, {floor.spawnPoint.y})
                    </div>
                  </div>
                </button>

                {stairsDownDiscovered && (
                  <button
                    type="button"
                    disabled={inCombat}
                    onClick={() =>
                      onWarpToTile(
                        floor.stairsDownPoint.x,
                        floor.stairsDownPoint.y,
                        'Descent Stairs'
                      )
                    }
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#10141D] border border-[#2A3346] hover:border-[#D4A359] disabled:opacity-45 cursor-pointer text-left"
                  >
                    <MapPin className="w-4 h-4 text-[#D4A359] shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#EDE6D6]">
                        Stairs to Floor {floor.floorNumber + 1}
                      </div>
                      <div className="text-[11px] font-mono-num text-[#8E96A4]">
                        ({floor.stairsDownPoint.x}, {floor.stairsDownPoint.y})
                      </div>
                    </div>
                  </button>
                )}

                {discoveredShrines.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    disabled={inCombat}
                    onClick={() => onWarpToTile(r.center.x, r.center.y, 'Astral Shrine')}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#10141D] border border-[#2A3346] hover:border-[#5B8EC9] disabled:opacity-45 cursor-pointer text-left"
                  >
                    <Sparkles className="w-4 h-4 text-[#6BA4E8] shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#EDE6D6]">Unclaimed Shrine</div>
                      <div className="text-[11px] font-mono-num text-[#8E96A4]">
                        ({r.center.x}, {r.center.y})
                      </div>
                    </div>
                  </button>
                ))}

                {discoveredChests.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    disabled={inCombat}
                    onClick={() => onWarpToTile(c.x, c.y, 'Unopened Chest')}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#10141D] border border-[#2A3346] hover:border-[#D4A359] disabled:opacity-45 cursor-pointer text-left"
                  >
                    <MapPin className="w-4 h-4 text-[#EAB354] shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#EDE6D6]">Unopened Chest</div>
                      <div className="text-[11px] font-mono-num text-[#8E96A4]">
                        ({c.x}, {c.y})
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
