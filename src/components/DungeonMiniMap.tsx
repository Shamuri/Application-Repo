import React, { useEffect, useRef, useState } from 'react';
import { EyeOff, Maximize2, Minimize2 } from 'lucide-react';
import { isWalkableTile } from '../engine/dungeon';
import { Companion, DungeonFloor, PlayerCharacter } from '../types/game';

interface DungeonMiniMapProps {
  floor: DungeonFloor;
  player: PlayerCharacter;
  companions: Companion[];
  exploredPct: number;
  onNavigateTile?: (x: number, y: number) => void;
  onHide?: () => void;
}

export const DungeonMiniMap: React.FC<DungeonMiniMapProps> = ({
  floor,
  player,
  companions,
  exploredPct,
  onNavigateTile,
  onHide,
}) => {
  const [expanded, setExpanded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cellPx = expanded ? 7 : 4;
  const widthPx = floor.width * cellPx;
  const heightPx = floor.height * cellPx;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#07090E';
    ctx.fillRect(0, 0, widthPx, heightPx);

    const themeAccent =
      floor.theme === 'obsidian_keep'
        ? '#312329'
        : floor.theme === 'sunken_abbey'
          ? '#1A2B45'
          : '#232C3E';

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        if (!floor.explored[y][x]) continue;
        const tile = floor.tiles[y][x];
        if (tile === 'VOID') continue;
        const vis = floor.visible[y][x];

        let color = themeAccent;
        if (tile === 'WALL' || tile === 'CONCEALED_DOOR') {
          const isRevealedSecret =
            tile === 'CONCEALED_DOOR' &&
            Boolean(floor.secretRooms?.some((sr) => sr.doorX === x && sr.doorY === y && sr.discovered && !sr.opened));
          color = isRevealedSecret ? '#C084FC' : vis ? '#566480' : '#333C4D';
        }
        else if (tile === 'PILLAR') color = '#64748B';
        else if (tile === 'CORRIDOR' || tile === 'DOOR') color = vis ? '#2A3447' : '#181E2B';
        else if (tile === 'CARPET') color = vis ? '#7C2D36' : '#4A1D23';
        else if (tile === 'WATER') color = '#1D5B73';
        else if (tile === 'BRAZIER') color = '#EA580C';
        else if (tile === 'FLOOR') color = vis ? '#323E54' : themeAccent;
        else if (tile === 'STAIRS_DOWN') color = '#D4A359';
        else if (tile === 'STAIRS_UP') color = '#94A3B8';
        else if (tile === 'SHRINE') color = '#38BDF8';
        else if (tile === 'TRAP') color = vis ? '#E11D48' : themeAccent;

        ctx.fillStyle = color;
        ctx.fillRect(x * cellPx, y * cellPx, cellPx, cellPx);
      }
    }

    // Revealed Traps
    for (const trap of floor.traps ?? []) {
      if (!trap.revealed || !floor.explored[trap.y]?.[trap.x]) continue;
      ctx.fillStyle = trap.disarmed ? '#64748B' : '#F43F5E';
      ctx.fillRect(trap.x * cellPx, trap.y * cellPx, cellPx, cellPx);
    }

    // Unopened Chests (Gold, or Crimson if unmasked as a Mimic)
    for (const chest of floor.chests) {
      if (chest.opened || !floor.explored[chest.y]?.[chest.x]) continue;
      ctx.fillStyle = chest.discoveredMimic ? '#FB7185' : '#FBBF24';
      ctx.fillRect(
        chest.x * cellPx + (expanded ? 1 : 0),
        chest.y * cellPx + (expanded ? 1 : 0),
        Math.max(2, cellPx - (expanded ? 2 : 0)),
        Math.max(2, cellPx - (expanded ? 2 : 0))
      );
    }

    // Visible Enemies (Crimson / Boss Amber)
    for (const enemy of floor.enemies) {
      if (enemy.hp <= 0 || !floor.visible[enemy.y]?.[enemy.x]) continue;
      ctx.fillStyle = enemy.isBoss ? '#F59E0B' : '#EF4444';
      ctx.beginPath();
      ctx.arc(
        enemy.x * cellPx + cellPx / 2,
        enemy.y * cellPx + cellPx / 2,
        expanded ? 3 : 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Active Party Companions (Emerald)
    for (const c of companions) {
      if (!c.inParty || c.hp <= 0) continue;
      ctx.fillStyle = '#34D399';
      ctx.fillRect(c.x * cellPx + 1, c.y * cellPx + 1, Math.max(2, cellPx - 1), Math.max(2, cellPx - 1));
    }

    // Player Hero Marker (Gold Circle with Dark Border)
    const px = player.x * cellPx + cellPx / 2;
    const py = player.y * cellPx + cellPx / 2;
    ctx.fillStyle = '#0B0E14';
    ctx.beginPath();
    ctx.arc(px, py, expanded ? 4.2 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(px, py, expanded ? 3 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }, [cellPx, companions, expanded, floor, heightPx, player.x, player.y, widthPx]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onNavigateTile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = Math.floor(((e.clientX - rect.left) / rect.width) * floor.width);
    const ty = Math.floor(((e.clientY - rect.top) / rect.height) * floor.height);
    if (
      tx >= 0 &&
      ty >= 0 &&
      tx < floor.width &&
      ty < floor.height &&
      floor.explored[ty]?.[tx] &&
      isWalkableTile(floor.tiles[ty][tx])
    ) {
      onNavigateTile(tx, ty);
    }
  };

  return (
    <div
      className={`bg-[#0B0E14]/92 border border-[#2C3548] rounded-xl shadow-2xl backdrop-blur-sm overflow-hidden transition-all ${
        expanded ? 'p-2.5' : 'p-1.5'
      }`}
    >
      <div className="flex items-center justify-between gap-2 pb-1 px-0.5">
        <div className="text-[10px] font-mono-num text-[#D4A359] whitespace-nowrap">
          {floor.dungeonName ? `${floor.dungeonName.split(' ')[0]} · ` : ''}
          Fl.{floor.floorNumber} · {exploredPct}%
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Shrink mini-map' : 'Expand mini-map'}
            title={expanded ? 'Shrink mini-map' : 'Expand mini-map'}
            className="w-6 h-6 flex items-center justify-center rounded bg-[#161C27] border border-[#2B3447] text-[#B8B2A6] hover:text-[#D4A359] cursor-pointer"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          {onHide && (
            <button
              type="button"
              onClick={onHide}
              aria-label="Hide mini-map"
              title="Hide mini-map"
              className="w-6 h-6 flex items-center justify-center rounded bg-[#161C27] border border-[#2B3447] text-[#B8B2A6] hover:text-[#D4A359] cursor-pointer"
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
        title="Tap explored tiles on mini-map to navigate"
        className="block rounded border border-[#1E2534] cursor-pointer"
      />

      {expanded && (
        <div className="flex items-center justify-between gap-2 pt-1.5 text-[10px] font-mono-num text-[#9E978B]">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-[#FDE047]" /> Hero
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-[#EF4444]" /> Foe
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-[#FBBF24]" /> Chest
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-[#D4A359]" /> Stairs
          </span>
        </div>
      )}
    </div>
  );
};
