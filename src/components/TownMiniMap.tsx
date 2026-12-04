import React, { useEffect, useRef, useState } from 'react';
import { EyeOff, Maximize2, Minimize2 } from 'lucide-react';
import {
  getTownZoneAt,
  isWalkableTownTile,
  TownInteriorMap,
  TownMapData,
} from '../engine/town';
import { PlayerCharacter } from '../types/game';

interface TownMiniMapProps {
  townMap: TownMapData;
  interiorMap?: TownInteriorMap | null;
  heroPos: { x: number; y: number };
  player: PlayerCharacter;
  clearedOverworldIds: Set<string>;
  viewRect?: { ox: number; oy: number; cols: number; rows: number };
  onNavigateTile?: (x: number, y: number) => void;
  onHide?: () => void;
}

export const TownMiniMap: React.FC<TownMiniMapProps> = ({
  townMap,
  interiorMap,
  heroPos,
  clearedOverworldIds,
  viewRect,
  onNavigateTile,
  onHide,
}) => {
  const [expanded, setExpanded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeMapWidth = interiorMap ? interiorMap.width : townMap.width;
  const activeMapHeight = interiorMap ? interiorMap.height : townMap.height;
  const cellPx = interiorMap ? (expanded ? 11 : 8) : expanded ? 5 : 3;
  const widthPx = activeMapWidth * cellPx;
  const heightPx = activeMapHeight * cellPx;
  const currentZone = interiorMap
    ? { id: 'town', label: interiorMap.name }
    : getTownZoneAt(heroPos.x, heroPos.y);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#07090E';
    ctx.fillRect(0, 0, widthPx, heightPx);

    const tilesGrid = interiorMap ? interiorMap.tiles : townMap.tiles;

    for (let y = 0; y < activeMapHeight; y++) {
      for (let x = 0; x < activeMapWidth; x++) {
        if (!interiorMap && !townMap.explored[y]?.[x]) continue;
        const tile = tilesGrid[y][x];
        const vis = interiorMap ? true : townMap.visible[y]?.[x];

        let color = '#1D2534';
        if (tile === 'WALL') color = '#566480';
        else if (tile === 'ROOF_SLATE') color = '#334155';
        else if (tile === 'ROOF_THATCH') color = '#855E34';
        else if (tile === 'DOOR_ENTER' || tile === 'DOOR_EXIT') color = '#FBBF24';
        else if (tile === 'BAR_COUNTER' || tile === 'TABLE' || tile === 'DINING_BENCH' || tile === 'WORKBENCH' || tile === 'STUDY_DESK') color = '#78350F';
        else if (tile === 'KITCHEN_STOVE' || tile === 'HEARTH' || tile === 'ANVIL' || tile === 'CANDELABRA') color = '#F97316';
        else if (tile === 'BED_BUNK') color = '#3B82F6';
        else if (tile === 'SUITE_BED') color = '#DC2626';
        else if (tile === 'STASH_CHEST' || tile === 'DISPLAY_CASE') color = '#EAB308';
        else if (tile === 'BOOKSHELF' || tile === 'WARDROBE' || tile === 'BARREL_KEG') color = '#92400E';
        else if (tile === 'WEAPON_RACK') color = '#64748B';
        else if (tile === 'ALCHEMY_SHELF' || tile === 'HERB_DRYER') color = '#10B981';
        else if (tile === 'RUG' || tile === 'CARPET') color = '#7C2D36';
        else if (tile === 'CAVERN_WALL') color = vis ? '#383047' : '#231E2E';
        else if (tile === 'TREE_DARK') color = vis ? '#1D4431' : '#12291E';
        else if (tile === 'FOREST_PATH') color = vis ? '#3C392E' : '#25231C';
        else if (tile === 'PLAINS_GRASS' || tile === 'GRASS_CUT') color = vis ? '#243C2E' : '#17261D';
        else if (tile === 'TALL_GRASS') color = vis ? '#2E6A44' : '#1C412A';
        else if (tile === 'HIGHLAND_FLOOR') color = vis ? '#475569' : '#2C3644';
        else if (tile === 'DIRT_ROAD') color = vis ? '#524232' : '#33281E';
        else if (tile === 'CAVERN_FLOOR') color = vis ? '#2B293D' : '#1B1A26';
        else if (tile === 'CRYSTAL') color = '#38BDF8';
        else if (tile === 'WATER') color = '#18546E';
        else if (tile === 'PIER') color = '#8C6239';
        else if (tile === 'RUIN_PILLAR') color = '#64748B';
        else if (tile === 'TIMBER') color = '#4D3422';
        else if (tile === 'SIDEWALK') color = '#475569';
        else if (tile === 'STONE') color = '#303A4F';
        else if (tile === 'PORTAL_GATE' || tile === 'DUNGEON_ENTRANCE') color = '#A855F7';
        else if (tile === 'CARAVAN') color = '#EAB354';
        else if (tile === 'CAMPFIRE' || tile === 'CAMPFIRE_KINDLING') {
          color = clearedOverworldIds.has(`campfire_${x}_${y}`) ? '#78350F' : '#F97316';
        } else if (tile === 'BEDROLL') color = '#3E9B6F';
        else if (tile === 'SIGNPOST') {
          color = '#D4A359';
        } else if (tile === 'SHRINE') {
          color = clearedOverworldIds.has(`shrine_${x}_${y}`) ? '#475569' : '#38BDF8';
        } else if (tile === 'SHRINE_USED') {
          color = '#475569';
        }

        ctx.fillStyle = color;
        ctx.fillRect(x * cellPx, y * cellPx, cellPx, cellPx);
      }
    }

    if (!interiorMap) {
      // Town Stations (Gold pins)
      for (const st of townMap.stations) {
        if (!townMap.explored[st.y]?.[st.x]) continue;
        ctx.fillStyle = st.id === 'gate' ? '#A855F7' : '#D4A359';
        ctx.fillRect(st.x * cellPx, st.y * cellPx, cellPx, cellPx);
      }

      // Overworld Regional Dungeon Entrances (Bright Violet)
      for (const ent of townMap.dungeonEntrances) {
        if (!townMap.explored[ent.y]?.[ent.x]) continue;
        ctx.fillStyle = '#C084FC';
        ctx.fillRect(ent.x * cellPx, ent.y * cellPx, cellPx, cellPx);
      }

      // Overworld Chests (Bright Gold)
      for (const ch of townMap.chests) {
        if (ch.opened || clearedOverworldIds.has(ch.id)) continue;
        if (!townMap.explored[ch.y]?.[ch.x]) continue;
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(ch.x * cellPx, ch.y * cellPx, cellPx, cellPx);
      }

      // Living Roaming Monsters (Crimson Dots)
      for (const m of townMap.monsters) {
        if (m.defeated || clearedOverworldIds.has(m.id)) continue;
        if (!townMap.visible[m.y]?.[m.x]) continue;
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(m.x * cellPx + cellPx / 2, m.y * cellPx + cellPx / 2, expanded ? 2.8 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Current Camera Viewport Frame
    if (viewRect) {
      ctx.strokeStyle = 'rgba(212, 163, 89, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        viewRect.ox * cellPx + 0.5,
        viewRect.oy * cellPx + 0.5,
        viewRect.cols * cellPx - 1,
        viewRect.rows * cellPx - 1
      );
    }

    // Hero Marker
    const px = heroPos.x * cellPx + cellPx / 2;
    const py = heroPos.y * cellPx + cellPx / 2;
    ctx.fillStyle = '#0B0E14';
    ctx.beginPath();
    ctx.arc(px, py, expanded ? 4.2 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(px, py, expanded ? 3 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }, [
    activeMapHeight,
    activeMapWidth,
    cellPx,
    clearedOverworldIds,
    expanded,
    heightPx,
    heroPos.x,
    heroPos.y,
    interiorMap,
    townMap,
    viewRect,
    widthPx,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onNavigateTile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = Math.floor(((e.clientX - rect.left) / rect.width) * activeMapWidth);
    const ty = Math.floor(((e.clientY - rect.top) / rect.height) * activeMapHeight);
    const grid = interiorMap ? interiorMap.tiles : townMap.tiles;
    const isExplored = interiorMap ? true : townMap.explored[ty]?.[tx];
    if (
      tx >= 0 &&
      ty >= 0 &&
      tx < activeMapWidth &&
      ty < activeMapHeight &&
      isExplored &&
      isWalkableTownTile(grid[ty][tx])
    ) {
      onNavigateTile(tx, ty);
    }
  };

  return (
    <div className="bg-[#0B0E14]/90 border border-[#2D374B] rounded-xl p-1.5 shadow-xl backdrop-blur-sm select-none">
      <div className="flex items-center justify-between gap-2 px-1 pb-1">
        <span className="text-[10px] font-mono-num text-[#D4A359] tracking-wide truncate max-w-[155px]">
          {currentZone.label}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Shrink mini-map' : 'Expand mini-map'}
            title={expanded ? 'Shrink mini-map' : 'Expand mini-map'}
            className="text-[#9E978B] hover:text-[#EDE6D6] cursor-pointer p-0.5"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          {onHide && (
            <button
              type="button"
              onClick={onHide}
              aria-label="Hide mini-map"
              title="Hide mini-map"
              className="text-[#9E978B] hover:text-[#D4A359] cursor-pointer p-0.5"
            >
              <EyeOff className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={widthPx}
        height={heightPx}
        onClick={handleCanvasClick}
        title="Tap any explored area to auto-walk"
        className="block rounded border border-[#1E2534] cursor-pointer"
        style={{ width: widthPx, height: heightPx }}
      />
    </div>
  );
};
