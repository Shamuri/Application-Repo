import React from 'react';
import { DungeonTheme, DungeonTrapKind, TileKind } from '../types/game';

interface DungeonTileArtProps {
  tile: TileKind;
  x: number;
  y: number;
  theme: DungeonTheme;
  isVisible: boolean;
  /** Bitmask / neighbor hints for auto-tiling */
  wallNorth: boolean;
  wallSouth: boolean;
  wallWest: boolean;
  wallEast: boolean;
  walkableSouth: boolean;
  carpetNorth: boolean;
  carpetSouth: boolean;
  carpetWest: boolean;
  carpetEast: boolean;
  waterNorth: boolean;
  waterSouth: boolean;
  waterWest: boolean;
  waterEast: boolean;
  brazierGlow: boolean;
  trapKind?: DungeonTrapKind;
  secretRevealed?: boolean;
}

const THEME_PALETTES: Record<
  DungeonTheme,
  {
    floorA: string;
    floorB: string;
    grout: string;
    corridor: string;
    wallCap: string;
    wallFace: string;
    wallMortar: string;
    wallRim: string;
    accentDust: string;
    carpetBase: string;
    carpetTrim: string;
    pillarStone: string;
    pillarTop: string;
    waterDeep: string;
    waterRipple: string;
    boneBase: string;
    boneShadow: string;
    webStroke: string;
  }
> = {
  catacombs: {
    floorA: '#11151E',
    floorB: '#141923',
    grout: '#07090D',
    corridor: '#0D1018',
    wallCap: '#1E2432',
    wallFace: '#131823',
    wallMortar: '#080A0F',
    wallRim: '#374359',
    accentDust: '#2A4E3D',
    carpetBase: '#4A1920',
    carpetTrim: '#B58946',
    pillarStone: '#2D3546',
    pillarTop: '#414C63',
    waterDeep: '#0D2230',
    waterRipple: '#4A89A6',
    boneBase: '#B0A694',
    boneShadow: '#5E574B',
    webStroke: '#9BA5B8',
  },
  obsidian_keep: {
    floorA: '#101218',
    floorB: '#14171F',
    grout: '#06070A',
    corridor: '#0C0E14',
    wallCap: '#1E1F28',
    wallFace: '#13141C',
    wallMortar: '#07080C',
    wallRim: '#443F52',
    accentDust: '#7C3A24',
    carpetBase: '#541A20',
    carpetTrim: '#BD8C44',
    pillarStone: '#2A2C38',
    pillarTop: '#3E4152',
    waterDeep: '#102030',
    waterRipple: '#568AC7',
    boneBase: '#A69A87',
    boneShadow: '#544D42',
    webStroke: '#8F96A6',
  },
  sunken_abbey: {
    floorA: '#0E1522',
    floorB: '#121B2B',
    grout: '#060910',
    corridor: '#0B111C',
    wallCap: '#1B2538',
    wallFace: '#111927',
    wallMortar: '#070B13',
    wallRim: '#394E73',
    accentDust: '#2C594F',
    carpetBase: '#1E2A4A',
    carpetTrim: '#B38847',
    pillarStone: '#2A3852',
    pillarTop: '#3E5275',
    waterDeep: '#0D2936',
    waterRipple: '#4FB895',
    boneBase: '#A8A396',
    boneShadow: '#545149',
    webStroke: '#98A8BD',
  },
};

function tileHash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function tileHash2(x: number, y: number): number {
  const n = Math.sin(x * 269.5 + y * 183.3) * 43758.5453123;
  return n - Math.floor(n);
}

/** Delicate radial & concentric spider web SVG motif */
const SpiderWebCorner: React.FC<{ corner: 'nw' | 'ne' | 'sw' | 'se'; stroke: string }> = ({
  corner,
  stroke,
}) => {
  const transform =
    corner === 'ne'
      ? 'translate(44,0) scale(-1,1)'
      : corner === 'sw'
        ? 'translate(0,44) scale(1,-1)'
        : corner === 'se'
          ? 'translate(44,44) scale(-1,-1)'
          : undefined;
  return (
    <g transform={transform} opacity="0.42">
      <path
        d="M0 0 L19 3 M0 0 L17 9 M0 0 L13 14 M0 0 L7 18 M0 0 L2 19"
        stroke={stroke}
        strokeWidth="0.55"
        fill="none"
      />
      <path
        d="M1 7 Q5 5 7 1 M2 12 Q8 9 12 2 M2 17 Q11 12 16 3"
        stroke={stroke}
        strokeWidth="0.5"
        fill="none"
      />
    </g>
  );
};

/** Scattered skull & crossed femur bones in deep dungeon shadows */
const SkullAndBonesCluster: React.FC<{
  boneBase: string;
  boneShadow: string;
  variant: number;
}> = ({ boneBase, boneShadow, variant }) => {
  if (variant === 0) {
    // Cracked skull + single femur along upper/corner stonework
    return (
      <g opacity="0.86">
        <ellipse cx="14" cy="14" rx="5.5" ry="2.6" fill="#05070B" fillOpacity="0.65" />
        {/* Femur */}
        <path
          d="M19 11 L29 14"
          stroke="#0A0C10"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M19 11 L29 14"
          stroke={boneBase}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="18.6" cy="10.4" r="1.2" fill={boneBase} />
        <circle cx="18.8" cy="12" r="1.1" fill={boneShadow} />
        <circle cx="29.4" cy="13.5" r="1.2" fill={boneBase} />
        <circle cx="29.1" cy="15" r="1.1" fill={boneShadow} />
        {/* Skull */}
        <path
          d="M9.5 11.5 C9.5 8 15.5 8 15.5 11.5 C15.5 13 14.7 13.8 14.3 15 H10.7 C10.3 13.8 9.5 13 9.5 11.5 Z"
          fill={boneBase}
          stroke="#0B0D12"
          strokeWidth="0.9"
        />
        <circle cx="11.3" cy="11.6" r="1" fill="#0A0C10" />
        <circle cx="13.7" cy="11.6" r="1" fill="#0A0C10" />
        <path d="M12.5 12.6 L12 13.7 H13 Z" fill="#0A0C10" />
        <path d="M11.6 15 V14.2 M12.5 15 V14.2 M13.4 15 V14.2" stroke={boneShadow} strokeWidth="0.6" />
      </g>
    );
  }
  if (variant === 1) {
    // Rib fragments & small bones scattered across dark flagstones
    return (
      <g opacity="0.78">
        <path d="M26 28 Q30 25 34 28" stroke="#090B0F" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M26 28 Q30 25 34 28" stroke={boneBase} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M27 31 Q31 28.5 35 31.5" stroke="#090B0F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M27 31 Q31 28.5 35 31.5" stroke={boneShadow} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M24 33 L32 36" stroke="#090B0F" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M24 33 L32 36" stroke={boneBase} strokeWidth="1.4" strokeLinecap="round" />
      </g>
    );
  }
  // Crossed bones & weathered skull in bottom-left rubble
  return (
    <g opacity="0.82">
      <path d="M8 31 L18 36 M17 30 L9 37" stroke="#090B0F" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M8 31 L18 36 M17 30 L9 37" stroke={boneShadow} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="13" cy="31" r="2.7" fill={boneBase} stroke="#090B0F" strokeWidth="0.8" />
      <circle cx="12.1" cy="31.2" r="0.75" fill="#090B0F" />
      <circle cx="13.9" cy="31.2" r="0.75" fill="#090B0F" />
    </g>
  );
};

export const DungeonTileArt: React.FC<DungeonTileArtProps> = React.memo(({
  tile,
  x,
  y,
  theme,
  isVisible,
  wallNorth,
  wallSouth,
  wallWest,
  wallEast,
  walkableSouth,
  carpetNorth,
  carpetSouth,
  carpetWest,
  carpetEast,
  waterNorth,
  waterSouth,
  waterWest,
  waterEast,
  brazierGlow,
  trapKind,
  secretRevealed = false,
}) => {
  const pal = THEME_PALETTES[theme];
  const h = tileHash(x, y);
  const h2 = tileHash2(x, y);
  const alt = (x + y) % 2 === 0;

  if (tile === 'WALL' || tile === 'CONCEALED_DOOR') {
    const showSeam = tile === 'CONCEALED_DOOR' && secretRevealed;
    return (
      <div className="relative w-full h-full overflow-hidden" style={{ backgroundColor: pal.wallCap }}>
        <svg viewBox="0 0 44 44" className="w-full h-full block">
          <rect width="44" height="44" fill={pal.wallCap} />
          {/* Weathered crumbling ashlar stonework with beveled block edges */}
          <path
            d="M0 14 H44 M0 28 H44 M15 0 V14 M31 14 V28 M11 28 V44"
            stroke={pal.wallMortar}
            strokeWidth="1.4"
            strokeOpacity="0.88"
          />
          {/* Ashlar block top highlight rims */}
          <path
            d="M0 1.2 H14.5 M16.5 1.2 H44 M0 15.2 H30.5 M32.5 15.2 H44 M0 29.2 H10.5 M12.5 29.2 H44"
            stroke={pal.wallRim}
            strokeWidth="0.8"
            strokeOpacity="0.45"
          />
          {/* Fine masonry fissure cracks & chipped stone fractures */}
          {h > 0.48 && (
            <path
              d="M5 7 L12 11 L9 17 L14 21 M33 4 L29 10 L35 14"
              stroke={pal.wallMortar}
              strokeWidth="1.2"
              fill="none"
              strokeOpacity="0.88"
            />
          )}
          {/* Chiseled stone pits and hammer marks */}
          {h2 > 0.55 && (
            <g opacity="0.65">
              <circle cx="6" cy="10" r="0.8" fill={pal.wallMortar} />
              <circle cx="24" cy="7" r="0.7" fill={pal.wallMortar} />
              <circle cx="39" cy="22" r="0.8" fill={pal.wallMortar} />
              <circle cx="18" cy="38" r="0.75" fill={pal.wallMortar} />
            </g>
          )}
          {h2 > 0.68 && (
            <polygon points="15,12 20,14 17,17" fill={pal.wallMortar} fillOpacity="0.8" />
          )}
          {/* Creeping moss & decay on upper masonry */}
          {h < 0.24 && (
            <g opacity="0.5">
              <circle cx="8" cy="14" r="3" fill={pal.accentDust} />
              <circle cx="12" cy="15.5" r="2" fill={pal.accentDust} />
            </g>
          )}
          {/* Draped corner spider webs on wall cap corners */}
          {!wallNorth && !wallWest && h2 > 0.45 && <SpiderWebCorner corner="nw" stroke={pal.webStroke} />}
          {!wallNorth && !wallEast && h > 0.52 && <SpiderWebCorner corner="ne" stroke={pal.webStroke} />}

          {/* Beveled rims facing adjacent corridors/rooms */}
          {!wallNorth && (
            <rect x="0" y="0" width="44" height="2.2" fill={pal.wallRim} fillOpacity="0.55" />
          )}
          {!wallWest && (
            <rect x="0" y="0" width="2.2" height="44" fill={pal.wallRim} fillOpacity="0.4" />
          )}
          {!wallEast && (
            <rect x="41.8" y="0" width="2.2" height="44" fill={pal.wallMortar} fillOpacity="0.9" />
          )}

          {/* 2.5D Front Vertical Masonry Face when a walkable floor is directly south */}
          {walkableSouth ? (
            <g>
              <rect x="0" y="29" width="44" height="15" fill={pal.wallFace} />
              <rect x="0" y="28.5" width="44" height="2" fill={pal.wallRim} fillOpacity="0.52" />
              <path
                d="M0 36.5 H44 M14 29 V36.5 M30 29 V36.5 M7 36.5 V44 M23 36.5 V44 M37 36.5 V44"
                stroke={pal.wallMortar}
                strokeWidth="1.3"
              />
              {/* Catacombs: recessed ossuary skull alcove & tallow candle stub */}
              {theme === 'catacombs' && h > 0.36 && h < 0.64 && (
                <g opacity="0.9">
                  <path d="M16 44 V35 Q22 30 28 35 V44 Z" fill="#090B10" stroke={pal.wallRim} strokeWidth="0.7" />
                  <circle cx="22" cy="37.5" r="2.3" fill={pal.boneBase} />
                  <circle cx="21.2" cy="37.5" r="0.65" fill="#090B10" />
                  <circle cx="22.8" cy="37.5" r="0.65" fill="#090B10" />
                  <rect x="27" y="39" width="2.2" height="4" fill="#E7E0CF" />
                  <circle cx="28.1" cy="38.2" r="1.2" fill="#F59E0B" fillOpacity={isVisible ? 0.9 : 0.2} />
                </g>
              )}
              {/* Obsidian Keep: glowing magma fracture seams & riveted iron plates */}
              {theme === 'obsidian_keep' && h > 0.35 && h < 0.68 && (
                <g>
                  <path d="M6 31 L13 36 L10 43 M33 30 L37 36 L34 42" stroke="#EA580C" strokeWidth="1.3" strokeOpacity="0.78" fill="none" />
                  <rect x="18" y="32" width="8" height="9" rx="1" fill="#1E2028" stroke="#57534E" strokeWidth="0.9" />
                  <circle cx="20" cy="34" r="0.8" fill="#A8A29E" />
                  <circle cx="24" cy="34" r="0.8" fill="#A8A29E" />
                </g>
              )}
              {/* Sunken Abbey: carved gothic arch tracery & damp waterline tide mark */}
              {theme === 'sunken_abbey' && (
                <g>
                  <rect x="0" y="40.5" width="44" height="3.5" fill="#0E3A4C" fillOpacity="0.48" />
                  {h > 0.35 && h < 0.68 && (
                    <path d="M15 44 V35 Q22 29 29 35 V44 M22 31 V44" stroke="#4F8DB8" strokeWidth="0.95" strokeOpacity="0.48" fill="none" />
                  )}
                </g>
              )}
              {/* Rusted iron shackles & hanging chains on grimdark dungeon walls */}
              {h > 0.72 && h <= 0.88 && (
                <g opacity="0.88">
                  <circle cx="14" cy="32.5" r="1.4" fill="#1E2026" stroke="#6B5344" strokeWidth="0.8" />
                  <path
                    d="M14 33.8 V41.5 M29 33 V39.5"
                    stroke="#6B5344"
                    strokeWidth="1.2"
                    strokeDasharray="1.6 1"
                  />
                  <circle cx="29" cy="32.5" r="1.3" fill="#1E2026" stroke="#6B5344" strokeWidth="0.8" />
                </g>
              )}
              {/* Tattered weathered banner */}
              {h > 0.88 && (
                <g opacity="0.85">
                  <polygon
                    points="17,29 27,29 27,41 24,37 22,40 19,36 17,40"
                    fill={pal.carpetBase}
                    stroke={pal.carpetTrim}
                    strokeWidth="0.7"
                  />
                  <line x1="22" y1="31" x2="22" y2="36" stroke={pal.carpetTrim} strokeWidth="0.9" strokeOpacity="0.6" />
                </g>
              )}
              {/* Flickering wall torch sconce */}
              {h < 0.13 && (
                <g>
                  <rect x="20" y="32" width="4" height="6" rx="1" fill="#1F242D" stroke="#080A0F" strokeWidth="0.8" />
                  <circle cx="22" cy="31.5" r="2.2" fill={theme === 'sunken_abbey' ? '#38BDF8' : '#F59E0B'} fillOpacity={isVisible ? 0.85 : 0.25} />
                </g>
              )}
              {/* Hanging cobwebs under wall cornice */}
              {h2 > 0.62 && (
                <path
                  d="M0 29 Q8 36 16 29 M4 29 L9 34 M12 29 L9 34"
                  stroke={pal.webStroke}
                  strokeOpacity="0.34"
                  strokeWidth="0.55"
                  fill="none"
                />
              )}
              {/* Moss / algae creeping at wall base */}
              {h >= 0.13 && h < 0.34 && (
                <g opacity="0.58">
                  <ellipse cx="10" cy="42" rx="4.2" ry="2" fill={pal.accentDust} />
                  <ellipse cx="34" cy="41.5" rx="3.2" ry="1.8" fill={pal.accentDust} />
                </g>
              )}
            </g>
          ) : (
            !wallSouth && <rect x="0" y="41.5" width="44" height="2.5" fill={pal.wallMortar} />
          )}

          {/* Subtle golden/violet hairline masonry outline when Perception detects a CONCEALED_DOOR */}
          {showSeam && (
            <g>
              <path
                d="M11 43 V17 Q22 8 33 17 V43"
                fill="none"
                stroke="#D4A359"
                strokeWidth="1.7"
                strokeDasharray="3 2"
                strokeOpacity="0.92"
              />
              <circle cx="28" cy="28" r="1.9" fill="#C084FC" stroke="#080A0F" strokeWidth="0.7" />
              <circle cx="22" cy="14" r="1.4" fill="#FDE047" fillOpacity="0.85" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  // Base stone paver background for all floor-like tiles
  const isCorridor = tile === 'CORRIDOR';
  const baseFloor = isCorridor ? pal.corridor : alt ? pal.floorA : pal.floorB;

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ backgroundColor: baseFloor }}>
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        {/* Flagstone joints and beveled stone edges */}
        {isCorridor ? (
          <>
            <path
              d="M0 22 H44 M22 0 V22 M11 22 V44 M33 22 V44"
              stroke={pal.grout}
              strokeWidth="1.3"
              strokeOpacity="0.88"
            />
            {/* Subtle stone paver bevel highlights */}
            <path
              d="M1 1 H21 M23 1 H43 M1 23 H10 M12 23 H32 M34 23 H43"
              stroke={pal.wallRim}
              strokeWidth="0.6"
              strokeOpacity="0.25"
            />
          </>
        ) : (
          <>
            <path
              d="M0 22 H44 M22 0 V44"
              stroke={pal.grout}
              strokeWidth="1.25"
              strokeOpacity="0.82"
            />
            <path
              d="M1 1 H21 M23 1 H43 M1 23 H21 M23 23 H43"
              stroke={pal.wallRim}
              strokeWidth="0.6"
              strokeOpacity="0.28"
            />
          </>
        )}

        {/* Decaying Ancient Ruins: cracked tiles, sunken sunken rubble & eroded corners */}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && h > 0.68 && (
          <path
            d="M7 8 L14 14 L11 21 M14 14 L21 16 M28 29 L33 34 L38 32"
            stroke={theme === 'obsidian_keep' ? '#EA580C' : pal.grout}
            strokeWidth={theme === 'obsidian_keep' ? '1.1' : '1.15'}
            fill="none"
            strokeOpacity={theme === 'obsidian_keep' ? '0.38' : '0.9'}
          />
        )}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && h2 < 0.22 && (
          <g opacity="0.65">
            <polygon points="31,29 35,28 36,32 32,33" fill={pal.wallCap} stroke={pal.grout} strokeWidth="0.7" />
            <polygon points="27,33 30,32 30,35 27,35" fill={pal.wallFace} />
          </g>
        )}

        {/* Creeping subterranean moss & theme-specific flagstone inlays */}
        {tile === 'FLOOR' && h < 0.21 && (
          <g opacity="0.55">
            <circle cx="32" cy="11" r="2.6" fill={pal.accentDust} />
            <circle cx="35.8" cy="13.5" r="1.6" fill={pal.accentDust} />
            <circle cx="29.5" cy="14" r="1.2" fill={pal.accentDust} />
          </g>
        )}
        {/* Sunken Abbey: specular rainwater puddles & cracked gothic stained-glass rose inlays */}
        {tile === 'FLOOR' && theme === 'sunken_abbey' && h > 0.36 && h < 0.62 && (
          <g opacity="0.38">
            <ellipse cx="22" cy="24" rx="11" ry="6" fill="#0E3B52" stroke="#38BDF8" strokeWidth="0.7" strokeOpacity="0.55" />
            <path d="M16 23 Q22 21 28 24" stroke="#BAE6FD" strokeWidth="0.8" fill="none" strokeLinecap="round" />
            {h > 0.5 && (
              <g opacity="0.75">
                <rect x="15" y="15" width="14" height="14" fill="none" stroke="#5D8FCA" strokeWidth="1" />
                <circle cx="22" cy="22" r="3.5" fill="none" stroke="#B38847" strokeWidth="0.9" />
              </g>
            )}
          </g>
        )}
        {/* Catacombs: funerary diamond glyphs & shattered clay urn shards */}
        {tile === 'FLOOR' && theme === 'catacombs' && h > 0.44 && h < 0.64 && (
          <g>
            <path
              d="M16 22 L22 16 L28 22 L22 28 Z"
              fill="none"
              stroke={pal.wallRim}
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            {h > 0.55 && (
              <g opacity="0.75">
                <path d="M10 30 Q14 27 16 32 L11 35 Z" fill="#6E4730" stroke="#0B0D12" strokeWidth="0.7" />
                <polygon points="17,33 20,31 21,35" fill="#593825" />
              </g>
            )}
          </g>
        )}
        {/* Obsidian Keep: glowing magma veins, iron furnace grates & volcanic ash */}
        {tile === 'FLOOR' && theme === 'obsidian_keep' && h > 0.34 && h < 0.66 && (
          <g>
            <path
              d="M10 31 Q18 25 25 30 T36 27"
              fill="none"
              stroke="#EA580C"
              strokeOpacity="0.58"
              strokeWidth="1.4"
            />
            <path
              d="M12 31 Q18 26 24 30"
              fill="none"
              stroke="#FACC15"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            {h > 0.5 && (
              <g opacity="0.65">
                <rect x="15" y="13" width="14" height="10" rx="1" fill="#090A0E" stroke="#3F3F46" strokeWidth="0.9" />
                <path d="M18 13 V23 M22 13 V23 M26 13 V23" stroke="#52525B" strokeWidth="1" />
              </g>
            )}
          </g>
        )}

        {/* Scattered Bones & Cracked Skulls near crypt walls & shadowed floor edges */}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && (wallNorth || wallWest || wallEast) && h2 > 0.72 && (
          <SkullAndBonesCluster
            boneBase={pal.boneBase}
            boneShadow={pal.boneShadow}
            variant={h > 0.65 ? 0 : h > 0.32 ? 1 : 2}
          />
        )}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && !wallNorth && !wallWest && h > 0.91 && (
          <SkullAndBonesCluster boneBase={pal.boneBase} boneShadow={pal.boneShadow} variant={1} />
        )}

        {/* Intricate Corner Spider Webs in wall intersections */}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && wallNorth && wallWest && h > 0.32 && (
          <SpiderWebCorner corner="nw" stroke={pal.webStroke} />
        )}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && wallNorth && wallEast && h2 > 0.35 && (
          <SpiderWebCorner corner="ne" stroke={pal.webStroke} />
        )}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && wallSouth && wallWest && h > 0.48 && (
          <SpiderWebCorner corner="sw" stroke={pal.webStroke} />
        )}
        {(tile === 'FLOOR' || tile === 'CORRIDOR') && wallSouth && wallEast && h2 > 0.52 && (
          <SpiderWebCorner corner="se" stroke={pal.webStroke} />
        )}

        {/* Woven Tapestry Carpet Runner (weathered & frayed edges) */}
        {tile === 'CARPET' && (
          <g>
            <rect
              x={carpetWest ? 0 : 4}
              y={carpetNorth ? 0 : 4}
              width={(carpetWest ? 4 : 0) + 36 + (carpetEast ? 4 : 0)}
              height={(carpetNorth ? 4 : 0) + 36 + (carpetSouth ? 4 : 0)}
              fill={pal.carpetBase}
            />
            {!carpetNorth && (
              <line x1={carpetWest ? 0 : 4} y1="5.5" x2={carpetEast ? 44 : 40} y2="5.5" stroke={pal.carpetTrim} strokeWidth="1.5" />
            )}
            {!carpetSouth && (
              <line x1={carpetWest ? 0 : 4} y1="38.5" x2={carpetEast ? 44 : 40} y2="38.5" stroke={pal.carpetTrim} strokeWidth="1.5" />
            )}
            {!carpetWest && (
              <line x1="5.5" y1={carpetNorth ? 0 : 4} x2="5.5" y2={carpetSouth ? 44 : 40} stroke={pal.carpetTrim} strokeWidth="1.5" />
            )}
            {!carpetEast && (
              <line x1="38.5" y1={carpetNorth ? 0 : 4} x2="38.5" y2={carpetSouth ? 44 : 40} stroke={pal.carpetTrim} strokeWidth="1.5" />
            )}
            <polygon
              points="22,15 28,22 22,29 16,22"
              fill="none"
              stroke={pal.carpetTrim}
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            {h > 0.72 && (
              <path d="M12 18 L18 24" stroke={pal.grout} strokeOpacity="0.45" strokeWidth="1.2" />
            )}
          </g>
        )}

        {/* Arched Stone Doorway Threshold */}
        {tile === 'DOOR' && (
          <g>
            <rect x="2" y="16" width="40" height="12" fill="#1C212C" stroke="#080A0F" strokeWidth="1" />
            {wallWest && wallEast ? (
              <>
                <rect x="0" y="12" width="8" height="20" rx="1.5" fill={pal.pillarStone} stroke="#090B0F" strokeWidth="1.3" />
                <rect x="36" y="12" width="8" height="20" rx="1.5" fill={pal.pillarStone} stroke="#090B0F" strokeWidth="1.3" />
                <rect x="8" y="4" width="4.5" height="14" fill="#52351F" stroke="#140D08" strokeWidth="1" />
                <rect x="31.5" y="4" width="4.5" height="14" fill="#52351F" stroke="#140D08" strokeWidth="1" />
                <circle cx="10.2" cy="14" r="1" fill="#B58946" />
                <circle cx="33.8" cy="14" r="1" fill="#B58946" />
                {h > 0.5 && <SpiderWebCorner corner="nw" stroke={pal.webStroke} />}
              </>
            ) : (
              <>
                <rect x="12" y="0" width="20" height="8" rx="1.5" fill={pal.pillarStone} stroke="#090B0F" strokeWidth="1.3" />
                <rect x="12" y="36" width="20" height="8" rx="1.5" fill={pal.pillarStone} stroke="#090B0F" strokeWidth="1.3" />
                <rect x="4" y="8" width="14" height="4.5" fill="#52351F" stroke="#140D08" strokeWidth="1" />
                <rect x="4" y="31.5" width="14" height="4.5" fill="#52351F" stroke="#140D08" strokeWidth="1" />
                <circle cx="14" cy="10.2" r="1" fill="#B58946" />
                <circle cx="14" cy="33.8" r="1" fill="#B58946" />
                {h > 0.5 && <SpiderWebCorner corner="ne" stroke={pal.webStroke} />}
              </>
            )}
          </g>
        )}

        {/* Carved & Crumbling Ruined Stone Pillar */}
        {tile === 'PILLAR' && (
          <g>
            <ellipse cx="22" cy="34" rx="14" ry="7" fill="#040508" fillOpacity="0.72" />
            <rect x="7" y="9" width="30" height="28" rx="4" fill={pal.wallFace} stroke="#090B0F" strokeWidth="1.5" />
            {h > 0.48 ? (
              // Fractured crumbling ancient ruin column + fallen stone chunks & cobweb
              <g>
                <polygon
                  points="14,10 27,8 34,15 33,27 28,31 15,31 9,25 10,14"
                  fill={pal.pillarStone}
                  stroke="#090B0F"
                  strokeWidth="1.5"
                />
                <polygon
                  points="16,13 26,12 29,18 25,25 16,24 13,18"
                  fill={pal.pillarTop}
                  stroke={pal.wallRim}
                  strokeWidth="0.8"
                />
                <path d="M16 14 L22 20 L19 26 M26 15 L23 20" stroke="#080A0F" strokeWidth="1.2" fill="none" />
                <polygon points="31,32 36,30 37,35 32,36" fill={pal.pillarStone} stroke="#080A0F" strokeWidth="0.9" />
                <ellipse cx="12" cy="31" rx="3" ry="1.6" fill={pal.accentDust} fillOpacity="0.6" />
                <SpiderWebCorner corner="ne" stroke={pal.webStroke} />
              </g>
            ) : (
              <g>
                <polygon
                  points="15,6 29,6 35,12 35,26 29,32 15,32 9,26 9,12"
                  fill={pal.pillarStone}
                  stroke="#090B0F"
                  strokeWidth="1.5"
                />
                <polygon
                  points="17,10 27,10 31,14 31,22 27,26 17,26 13,22 13,14"
                  fill={pal.pillarTop}
                  stroke={pal.wallRim}
                  strokeWidth="0.9"
                />
                <circle cx="22" cy="18" r="3" fill={pal.pillarStone} fillOpacity="0.7" />
              </g>
            )}
            {/* Theme-specific pillar ornaments: riveted bronze collar in Obsidian Keep, wet algae in Abbey */}
            {theme === 'obsidian_keep' && (
              <rect x="10" y="25" width="24" height="3.2" rx="1" fill="#78350F" stroke="#090B0F" strokeWidth="0.8" />
            )}
            {theme === 'sunken_abbey' && (
              <path d="M12 27 Q18 32 24 26" stroke="#2D6A5B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            )}
          </g>
        )}

        {/* Sunken Cistern Water Basin OR Molten Magma Chasm (Obsidian Keep) */}
        {tile === 'WATER' && (
          <g>
            <rect
              x="0"
              y="0"
              width="44"
              height="44"
              fill={theme === 'obsidian_keep' ? '#7C2D12' : pal.waterDeep}
            />
            {!waterNorth && <rect x="0" y="0" width="44" height="4" fill={pal.pillarStone} />}
            {!waterSouth && <rect x="0" y="40" width="44" height="4" fill={pal.pillarStone} />}
            {!waterWest && <rect x="0" y="0" width="4" height="44" fill={pal.pillarStone} />}
            {!waterEast && <rect x="40" y="0" width="4" height="44" fill={pal.pillarStone} />}
            {theme === 'obsidian_keep' ? (
              <g className={isVisible ? 'animate-water-ripple' : ''}>
                <polygon points="8,11 18,9 21,17 10,19" fill="#2A1614" stroke="#EA580C" strokeWidth="0.9" />
                <polygon points="24,25 35,22 37,31 27,33" fill="#2A1614" stroke="#EA580C" strokeWidth="0.9" />
                <path
                  d="M7 24 Q15 20 23 24 T38 22"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="1.4"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g className={isVisible ? 'animate-water-ripple' : ''}>
                <path
                  d="M11 17 Q17 14 23 17 T34 17"
                  fill="none"
                  stroke={pal.waterRipple}
                  strokeWidth="1.2"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
                <path
                  d="M9 28 Q16 25 22 28 T33 28"
                  fill="none"
                  stroke={pal.waterRipple}
                  strokeWidth="1"
                  strokeOpacity="0.34"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        )}

        {/* Wrought-Iron Torch Brazier */}
        {tile === 'BRAZIER' && (
          <g>
            <circle
              cx="22"
              cy="23"
              r="20"
              fill="#F97316"
              fillOpacity={isVisible ? 0.2 : 0.04}
              className={isVisible ? 'animate-lantern-pulse' : ''}
            />
            <circle cx="22" cy="23" r="12" fill="#171B24" stroke="#080A0F" strokeWidth="1.6" />
            <circle cx="22" cy="23" r="8.5" fill="#3D1910" stroke="#575E6B" strokeWidth="1.2" />
            {isVisible ? (
              <g>
                <g className="animate-brazier-flicker">
                  <path d="M22 8 C28 15 29 23 22 27 C15 23 16 15 22 8 Z" fill="#EA580C" />
                  <path d="M22 11 C26 16 27 22 22 26 C17 22 18 16 22 11 Z" fill="#F97316" />
                  <path d="M22 15 C25 18 25 22 22 25 C19 22 19 18 22 15 Z" fill="#FDE047" />
                </g>
                <circle cx="19" cy="14" r="0.9" fill="#FDBA74" className="animate-ember-rise" />
                <circle
                  cx="25"
                  cy="16"
                  r="0.85"
                  fill="#FDE047"
                  className="animate-ember-rise"
                  style={{ animationDelay: '0.6s' }}
                />
              </g>
            ) : (
              <circle cx="22" cy="23" r="4" fill="#7C2D12" fillOpacity="0.55" />
            )}
          </g>
        )}

        {/* Ascending Entrance Stairwell */}
        {tile === 'STAIRS_UP' && (
          <g>
            <rect x="6" y="6" width="32" height="32" rx="4" fill="#0D1119" stroke="#4D576E" strokeWidth="1.5" />
            <rect x="9" y="10" width="26" height="5" fill="#30384A" />
            <rect x="9" y="17" width="26" height="5" fill="#242B3A" />
            <rect x="9" y="24" width="26" height="5" fill="#181D29" />
            <path d="M22 12 L27 18 H17 Z" fill="#94A3B8" />
          </g>
        )}

        {/* Descending Stairwell */}
        {tile === 'STAIRS_DOWN' && (
          <g>
            <rect x="4" y="4" width="36" height="36" rx="5" fill="#080A0F" stroke="#B58946" strokeWidth="1.6" />
            <rect x="9" y="9" width="26" height="5" fill="#4A3821" />
            <rect x="9" y="16" width="26" height="5" fill="#352817" />
            <rect x="9" y="23" width="26" height="5" fill="#21180E" />
            <rect x="9" y="30" width="26" height="5" fill="#0D0A06" />
            <circle cx="7" cy="7" r="1.4" fill="#F59E0B" />
            <circle cx="37" cy="7" r="1.4" fill="#F59E0B" />
            <path d="M22 33 L27.5 25.5 H16.5 Z" fill="#D4A359" />
          </g>
        )}

        {/* Astral Waystone Shrine */}
        {(tile === 'SHRINE' || tile === 'SHRINE_USED') && (
          <g>
            <circle
              cx="22"
              cy="22"
              r="18"
              fill={tile === 'SHRINE' ? '#3B82F6' : '#475569'}
              fillOpacity={tile === 'SHRINE' ? 0.14 : 0.06}
            />
            {tile === 'SHRINE' && (
              <circle
                cx="22"
                cy="22"
                r="15.5"
                fill="none"
                stroke="#7FB3F0"
                strokeDasharray="3 3"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            )}
            <polygon points="13,34 31,34 35,28 9,28" fill={pal.pillarStone} stroke="#080A0F" strokeWidth="1.2" />
            <polygon
              points="22,6 28,22 25,29 19,29 16,22"
              fill={tile === 'SHRINE' ? '#6BA4E8' : '#455163'}
              stroke="#080A0F"
              strokeWidth="1.4"
            />
            {tile === 'SHRINE' && (
              <polygon points="22,10 25,20 22,25 19,20" fill="#DBEAFE" fillOpacity="0.85" />
            )}
          </g>
        )}

        {/* Intricate Dungeon Traps (4 variants: Spike Plate, Poison Dart, Pendulum Blade, Arcane Rune) */}
        {(tile === 'TRAP' || tile === 'TRAP_DISARMED') && (
          <g>
            {trapKind === 'ARCANE_RUNE' ? (
              <g opacity={tile === 'TRAP' ? 1 : 0.42}>
                <circle
                  cx="22"
                  cy="22"
                  r="13"
                  fill={tile === 'TRAP' ? '#241438' : '#181C24'}
                  stroke={tile === 'TRAP' ? '#A855F7' : '#4B5563'}
                  strokeWidth="1.4"
                  strokeDasharray={tile === 'TRAP' ? '3 2' : undefined}
                />
                {tile === 'TRAP' && (
                  <>
                    <polygon points="22,12 30,27 14,27" fill="none" stroke="#E9D5FF" strokeWidth="1.2" />
                    <circle cx="22" cy="22" r="2.6" fill="#C084FC" />
                  </>
                )}
              </g>
            ) : trapKind === 'PENDULUM_BLADE' ? (
              <g opacity={tile === 'TRAP' ? 1 : 0.45}>
                <rect x="6" y="19" width="32" height="6" rx="2" fill="#090B10" stroke="#475569" strokeWidth="1" />
                {tile === 'TRAP' && (
                  <path
                    d="M12 13 Q22 25 32 13 L29 19 Q22 26 15 19 Z"
                    fill="#CBD5E1"
                    stroke="#E11D48"
                    strokeWidth="0.9"
                  />
                )}
              </g>
            ) : trapKind === 'POISON_DART' ? (
              <g opacity={tile === 'TRAP' ? 1 : 0.45}>
                <rect
                  x="11"
                  y="11"
                  width="22"
                  height="22"
                  rx="3"
                  fill={tile === 'TRAP' ? '#10241D' : '#181C24'}
                  stroke={tile === 'TRAP' ? '#10B981' : '#3E4654'}
                  strokeWidth="1.2"
                />
                {tile === 'TRAP' && (
                  <g fill="#34D399">
                    <circle cx="16" cy="16" r="1.7" />
                    <circle cx="28" cy="16" r="1.7" />
                    <circle cx="16" cy="28" r="1.7" />
                    <circle cx="28" cy="28" r="1.7" />
                    <path d="M22 16 L24 22 L22 28 L20 22 Z" fill="#6EE7B7" />
                  </g>
                )}
              </g>
            ) : (
              <g opacity={tile === 'TRAP' ? 1 : 0.45}>
                <rect
                  x="10"
                  y="10"
                  width="24"
                  height="24"
                  rx="2"
                  fill={tile === 'TRAP' ? '#241218' : '#181C24'}
                  stroke={tile === 'TRAP' ? '#99333C' : '#3E4654'}
                  strokeWidth="1.2"
                />
                {tile === 'TRAP' && isVisible && (
                  <g fill="#E87A7A">
                    <polygon points="15,15 18,18 14,19" />
                    <polygon points="29,15 26,18 30,19" />
                    <polygon points="15,29 18,26 14,25" />
                    <polygon points="29,29 26,26 30,25" />
                    <circle cx="22" cy="22" r="2.2" />
                  </g>
                )}
              </g>
            )}
          </g>
        )}

        {/* Deep Ambient Occlusion contact shadows from surrounding walls */}
        {wallNorth && <rect x="0" y="0" width="44" height="8" fill="#030407" fillOpacity="0.64" />}
        {wallWest && <rect x="0" y="0" width="5" height="44" fill="#030407" fillOpacity="0.38" />}
        {wallEast && <rect x="40" y="0" width="4" height="44" fill="#030407" fillOpacity="0.3" />}
        {wallSouth && <rect x="0" y="39" width="44" height="5" fill="#030407" fillOpacity="0.35" />}

        {/* Warm torchlight tint near active braziers */}
        {brazierGlow && isVisible && (
          <rect
            x="0"
            y="0"
            width="44"
            height="44"
            fill={theme === 'sunken_abbey' ? '#38BDF8' : theme === 'obsidian_keep' ? '#EA580C' : '#F59E0B'}
            fillOpacity="0.14"
            className="animate-volumetric-torch"
          />
        )}
      </svg>
    </div>
  );
});

export const DungeonChestSvg: React.FC<{ locked: boolean }> = React.memo(({ locked }) => (
  <svg viewBox="0 0 32 32" className="w-7 h-7 drop-shadow-md">
    <ellipse cx="16" cy="26" rx="11" ry="3.5" fill="#05070B" fillOpacity="0.72" />
    <rect x="5" y="11" width="22" height="14" rx="2.5" fill="#6E401E" stroke="#120C08" strokeWidth="1.5" />
    <path d="M5 13 C5 8 27 8 27 13 Z" fill="#8C5328" stroke="#120C08" strokeWidth="1.4" />
    <rect x="9" y="9.5" width="3" height="15.5" fill="#C4954D" />
    <rect x="20" y="9.5" width="3" height="15.5" fill="#C4954D" />
    <line x1="5" y1="15.5" x2="27" y2="15.5" stroke="#120C08" strokeWidth="1.3" />
    <rect
      x="13.5"
      y="14"
      width="5"
      height="5.5"
      rx="1"
      fill={locked ? '#FBBF24' : '#CBD5E1'}
      stroke="#120C08"
      strokeWidth="1"
    />
    <circle cx="16" cy="16.8" r="1" fill="#120C08" />
  </svg>
));
