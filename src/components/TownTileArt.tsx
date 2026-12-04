import React from 'react';
import { getTownZoneAt, TownBuildingId, TownTileKind } from '../engine/town';
import { TownId } from '../types/game';

interface TownTileArtProps {
  tile: TownTileKind;
  x: number;
  y: number;
  townId: TownId;
  isVisible?: boolean;
  carpetNorth: boolean;
  carpetSouth: boolean;
  carpetWest: boolean;
  carpetEast: boolean;
  walkableSouth: boolean;
  waterNorth?: boolean;
  waterSouth?: boolean;
  waterWest?: boolean;
  waterEast?: boolean;
  bridgeHoriz?: boolean;
  usedMarker?: boolean;
}

const TOWN_PALETTES: Record<
  TownId,
  {
    wallTop: string;
    wallFace: string;
    mortar: string;
    stoneA: string;
    stoneB: string;
    timberA: string;
    timberB: string;
    timberGrain: string;
    carpet: string;
    carpetTrim: string;
    water: string;
    waterRipple: string;
    portalGlow: string;
  }
> = {
  oakhaven: {
    wallTop: '#333C4F',
    wallFace: '#222836',
    mortar: '#111520',
    stoneA: '#232B3A',
    stoneB: '#1E2533',
    timberA: '#4D3422',
    timberB: '#442E1D',
    timberGrain: '#2A1A10',
    carpet: '#6E252D',
    carpetTrim: '#D4A359',
    water: '#19455B',
    waterRipple: '#7DD3FC',
    portalGlow: '#D4A359',
  },
  silvermist: {
    wallTop: '#293954',
    wallFace: '#1B273C',
    mortar: '#0E1524',
    stoneA: '#1D293E',
    stoneB: '#192336',
    timberA: '#353C4E',
    timberB: '#2E3546',
    timberGrain: '#19202D',
    carpet: '#243B66',
    carpetTrim: '#93C5FD',
    water: '#155064',
    waterRipple: '#6EE7B7',
    portalGlow: '#6BA4E8',
  },
  emberforge: {
    wallTop: '#362D32',
    wallFace: '#241D21',
    mortar: '#110D10',
    stoneA: '#231F25',
    stoneB: '#1D191F',
    timberA: '#3C2823',
    timberB: '#33211D',
    timberGrain: '#1A100E',
    carpet: '#7C291E',
    carpetTrim: '#F59E0B',
    water: '#7C2D12',
    waterRipple: '#FDBA74',
    portalGlow: '#F97316',
  },
};

function tileHash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function resolveBiomeGround(x: number, y: number, defaultGround = '#1B2A21'): string {
  const zoneId = getTownZoneAt(x, y).id;
  if (zoneId === 'caves') return '#16151E';
  if (zoneId === 'highlands') return '#262F3B';
  if (zoneId === 'forest') return '#26241D';
  return defaultGround;
}

export const TownTileArt: React.FC<TownTileArtProps> = React.memo(({
  tile,
  x,
  y,
  townId,
  isVisible = true,
  carpetNorth,
  carpetSouth,
  carpetWest,
  carpetEast,
  walkableSouth,
  waterNorth = false,
  waterSouth = false,
  waterWest = false,
  waterEast = false,
  bridgeHoriz = true,
  usedMarker = false,
}) => {
  const pal = TOWN_PALETTES[townId];
  const alt = (x + y) % 2 === 0;
  const h = tileHash(x, y);

  if (tile === 'WALL') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={pal.wallTop} />
        <path
          d="M0 14 H44 M0 28 H44 M15 0 V14 M30 14 V28 M12 28 V44"
          stroke={pal.mortar}
          strokeWidth="1.2"
        />
        {walkableSouth && (
          <g>
            <rect x="0" y="29" width="44" height="15" fill={pal.wallFace} />
            <rect x="0" y="28.5" width="44" height="2" fill={pal.carpetTrim} fillOpacity="0.28" />
            <path d="M0 36 H44 M16 29 V36 M31 36 V44" stroke={pal.mortar} strokeWidth="1" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'ROOF_SLATE') {
    const slateA = townId === 'silvermist' ? '#24344D' : townId === 'emberforge' ? '#362A30' : '#2B3648';
    const slateB = townId === 'silvermist' ? '#1C283B' : townId === 'emberforge' ? '#291F24' : '#202938';
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={slateB} />
        {/* Layered Shingle Courses */}
        <path d="M0 10 H44 M0 20 H44 M0 30 H44" stroke="#0D111A" strokeWidth="1.3" />
        <rect x="0" y="0" width="44" height="10" fill={slateA} />
        <rect x="0" y="20" width="44" height="10" fill={slateA} />
        <path d="M11 0 V10 M29 0 V10 M20 10 V20 M38 10 V20 M9 20 V30 M26 20 V30 M16 30 V38 M34 30 V38" stroke="#0D111A" strokeWidth="1" />
        {/* Ridge Beam & Timber Eave Trim */}
        <rect x="0" y="2" width="44" height="3" fill={pal.wallFace} stroke="#0B0E14" strokeWidth="0.9" />
        <rect x="0" y="36" width="44" height="8" fill={pal.timberA} stroke="#140C07" strokeWidth="1" />
        <rect x="0" y="34" width="44" height="2.5" fill={pal.carpetTrim} fillOpacity="0.35" />
        {h > 0.62 && (
          <g>
            <rect x="28" y="4" width="9" height="9" rx="1" fill="#3B312E" stroke="#0C0A09" strokeWidth="1" />
            <rect x="30" y="6" width="5" height="5" fill="#181210" />
            <circle cx="32.5" cy="6" r="1.4" fill="#94A3B8" fillOpacity="0.45" className="animate-ember-rise" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'ROOF_THATCH') {
    const strawA = townId === 'emberforge' ? '#5C3D28' : '#7A5B32';
    const strawB = townId === 'emberforge' ? '#492E1D' : '#634824';
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={strawB} />
        <path d="M0 14 Q22 11 44 14 L44 26 Q22 23 0 26 Z" fill={strawA} />
        <path d="M4 5 V13 M11 4 V13 M18 6 V14 M25 4 V13 M33 5 V14 M40 4 V13" stroke="#3E2B14" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M7 16 V25 M15 15 V25 M23 16 V26 M31 15 V25 M38 17 V25" stroke="#4D371B" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M5 27 V36 M13 26 V36 M21 27 V36 M29 26 V36 M37 27 V36" stroke="#362511" strokeWidth="1.2" strokeLinecap="round" />
        {/* Ridge Ties & Eaves Timber Beam */}
        <rect x="0" y="2" width="44" height="3.2" fill="#4D3422" stroke="#180F09" strokeWidth="0.9" />
        <rect x="0" y="36" width="44" height="8" fill={pal.timberB} stroke="#140C07" strokeWidth="1" />
        <path d="M0 37.5 H44" stroke="#A67C46" strokeOpacity="0.45" strokeWidth="1.2" />
      </svg>
    );
  }

  if (tile === 'CAVERN_WALL') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill="#1C1924" />
        <polygon points="0,0 24,0 18,16 0,20" fill="#262231" />
        <polygon points="24,0 44,0 44,24 22,18" fill="#211D2B" />
        <path d="M4 12 L18 16 L32 10 L40 22" stroke="#0C0A11" strokeWidth="1.4" fill="none" />
        {walkableSouth && (
          <g>
            <rect x="0" y="28" width="44" height="16" fill="#14111B" />
            <rect x="0" y="27.5" width="44" height="2" fill="#4C4363" fillOpacity="0.45" />
            <path d="M8 28 L12 44 M29 28 L25 44" stroke="#09080E" strokeWidth="1.2" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'TREE_DARK') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        {/* Deep forest loamy peat underlayer */}
        <rect width="44" height="44" fill={alt ? '#111914' : '#0D140F'} />
        {/* Soft atmospheric ground shadow */}
        <ellipse cx="22" cy="38" rx="17" ry="4.8" fill="#040705" fillOpacity="0.88" />

        {/* Mossy loamy root clusters & ancient earth */}
        <path d="M12 39 Q17 37 21 38 M23 38 Q27 37 32 39" stroke="#080E0A" strokeWidth="1.2" fill="none" />
        <ellipse cx="14" cy="38" rx="3.5" ry="1.6" fill="#1C2E22" fillOpacity="0.75" />
        <ellipse cx="30" cy="38.5" rx="3.8" ry="1.7" fill="#18271D" fillOpacity="0.7" />

        <g className="animate-tree-sway">
          {/* Hand-Drawn Gnarled Ancient Oak Trunk & Roots */}
          <path
            d="M13 39 Q16 35 18 27 L18 20 Q16 16 14 15 L17 14 Q20 17 21 19 Q23 16 26 14 L28 15 Q26 17 24 20 L24 27 Q26 35 31 39 Q27 40 22 39.5 Q17 40 13 39 Z"
            fill="#23160D"
            stroke="#0A0603"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Deep Bark Furrows & Inked Wood Grain */}
          <path d="M18 28 Q19 33 16 38 M21 24 L21 38 M24 28 Q23 33 27 38" stroke="#120A06" strokeWidth="0.9" fill="none" />
          <path d="M19 23 Q20 30 18 36 M23 23 Q22 30 24 36" stroke="#3D2718" strokeWidth="0.8" fill="none" opacity="0.65" />

          {/* Ancient Shelf Fungi / Lichen on Bark */}
          {h > 0.4 && (
            <path d="M16.5 32 Q14 31 15 33.5 Z M25.5 34 Q28 33 27 35.5 Z" fill="#6A5137" stroke="#0D0A07" strokeWidth="0.7" />
          )}

          {/* Deep Dark Canopy Shadow Layer (Silhouette of dark branches) */}
          <path
            d="M9 25 C6 22 6 16 11 13 C12 10 16 7 22 7 C28 7 32 10 33 13 C38 16 38 22 35 25 C31 29 27 28 22 29 C17 28 13 29 9 25 Z"
            fill="#09140E"
            stroke="#040906"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          {/* Dense Hand-Drawn Foliage Masses with Jagged Leaf Contours */}
          {/* Left Canopy Bough */}
          <path
            d="M10 24 C7 21 8 16 13 14 C15 12 17 13 18 16 C16 19 14 23 10 24 Z"
            fill="#12261B"
            stroke="#050C07"
            strokeWidth="0.9"
          />
          {/* Right Canopy Bough */}
          <path
            d="M34 24 C37 21 36 16 31 14 C29 12 27 13 26 16 C28 19 30 23 34 24 Z"
            fill="#102319"
            stroke="#050C07"
            strokeWidth="0.9"
          />
          {/* Center Dense Crown */}
          <path
            d="M13 15 C14 10 18 8 22 8 C26 8 30 10 31 15 C33 19 30 23 22 23 C14 23 11 19 13 15 Z"
            fill="#173324"
            stroke="#060F09"
            strokeWidth="1.0"
          />

          {/* Hand-Drawn Inked Leaf Clusters & Cross-Hatching Detail */}
          <path
            d="M15 18 C16 15 19 14 21 16 C20 18 18 20 15 18 Z M23 16 C25 14 28 15 29 18 C26 20 24 18 23 16 Z M18 12 C20 10 24 10 26 12 C24 14 20 14 18 12 Z"
            fill="#234732"
            stroke="#0B1A11"
            strokeWidth="0.8"
          />

          {/* Top-Lit Needle/Leaf Highlights (Natural muted botanical) */}
          <path
            d="M18 10 Q22 7.5 26 10 M14 14 Q18 12 21 13 M23 13 Q26 12 30 14"
            stroke="#3C6E4E"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M19 15 Q22 13.5 25 15 M15 19 Q18 17 21 18"
            stroke="#4D8562"
            strokeWidth="0.8"
            fill="none"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* Subtle Druidic Rune Carve on ancient trunk if high seed */}
          {h > 0.65 && (
            <path d="M21 29 L23 31 L21 33 M23 29 L21 31 L23 33" stroke="#4C785C" strokeWidth="0.8" fill="none" opacity="0.6" />
          )}
        </g>
      </svg>
    );
  }

  if (tile === 'FOREST_PATH') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={alt ? '#24211A' : '#1F1C16'} />
        <rect x="0" y="0" width="44" height="4.5" fill="#132418" fillOpacity="0.5" />
        <rect x="0" y="39.5" width="44" height="4.5" fill="#132418" fillOpacity="0.5" />
        {/* Mossy encroaching roots */}
        <path d="M2 4 Q10 8 18 3 M26 41 Q34 36 42 42" stroke="#2B1D12" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M5 5 Q11 7 15 4" stroke="#23462E" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        {/* Stepping stones */}
        <ellipse cx="14" cy="18" rx="5.5" ry="3.5" fill="#332E25" stroke="#14120D" strokeWidth="0.9" />
        <ellipse cx="30" cy="27" rx="4.5" ry="3" fill="#302B22" stroke="#14120D" strokeWidth="0.9" />
        {/* Fallen autumn leaf litter & moss flecks */}
        {h > 0.45 && (
          <g>
            <ellipse cx="25" cy="12" rx="2" ry="1.1" transform="rotate(-22 25 12)" fill="#78470E" fillOpacity="0.82" />
            <ellipse cx="33" cy="15" rx="1.6" ry="0.9" transform="rotate(18 33 15)" fill="#6E2812" fillOpacity="0.78" />
          </g>
        )}
        {h < 0.5 && (
          <g>
            <ellipse cx="10" cy="31" rx="1.9" ry="1" transform="rotate(28 10 31)" fill="#853D0A" fillOpacity="0.78" />
            <circle cx="21" cy="33" r="1.4" fill="#2E5437" fillOpacity="0.65" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'PLAINS_GRASS' || tile === 'GRASS_CUT') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        {/* Rich dark peat and woodland loam ground */}
        <rect width="44" height="44" fill={alt ? '#141D17' : '#101712'} />
        {/* Natural organic soil mottling */}
        <ellipse cx="12" cy="18" rx="8" ry="4" fill="#18241C" fillOpacity="0.45" />
        <ellipse cx="32" cy="28" rx="9" ry="5" fill="#19261E" fillOpacity="0.4" />
        <ellipse cx="22" cy="38" rx="14" ry="4" fill="#0A100C" fillOpacity="0.35" />

        <g className="animate-grass-sway">
          {tile === 'GRASS_CUT' ? (
            /* Natural scythed wild turf with cut stems & scattered mulch */
            <g>
              {/* Exposed cut stubble */}
              <path d="M7 36 L9 31 M14 37 L15 32 M21 35 L22 30 M28 36 L30 31 M35 37 L37 32" stroke="#2B4634" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M8 35 L10 32 M22 34 L24 31 M29 35 L31 32" stroke="#3D634B" strokeWidth="0.9" strokeLinecap="round" />
              {/* Clipped thatch blades resting on peat */}
              <path d="M11 26 Q17 24 22 27 M19 32 Q25 29 30 33 M4 33 Q10 30 15 34 M27 24 Q33 21 38 25" stroke="#375540" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.8" />
              <path d="M12 27 L18 25 M28 25 L34 23" stroke="#4C7357" strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.65" />
            </g>
          ) : (
            /* Hand-drawn wild moorland fescue & heath grass tufts */
            <g>
              {/* Shadowed base blades */}
              <path
                d="M6 39 Q8 26 12 18 M13 39 Q15 28 17 21 M20 39 Q21 25 24 16 M27 39 Q29 27 32 19 M34 39 Q36 28 39 20"
                stroke="#1B3123"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
              />
              {/* Primary organic tapered blades */}
              <path
                d="M5 39 Q8 24 14 17 M11 39 Q13 25 18 19 M19 39 Q22 23 26 15 M26 39 Q28 25 33 17 M33 39 Q35 26 40 18"
                stroke="#294A35"
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
              {/* Fine windswept tip fronds with subtle highlight */}
              <path
                d="M7 38 Q10 25 15 18 M18 38 Q22 24 27 16 M25 38 Q28 26 34 18 M32 38 Q35 27 39 19"
                stroke="#3E6B4E"
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M12 28 Q15 20 19 17 M23 27 Q27 18 31 15"
                stroke="#538965"
                strokeWidth="0.7"
                fill="none"
                strokeLinecap="round"
                opacity="0.7"
              />

              {/* Natural Dark-Fantasy Moorland Flora (Muted heather & yarrow, ZERO candy dots) */}
              {h > 0.65 && (
                /* Wild mountain heather sprig */
                <g opacity="0.85">
                  <path d="M28 21 L30 15 M29 18 L27 17 M29 16 L31 15 M30 14 L28 13" stroke="#483F52" strokeWidth="0.9" fill="none" strokeLinecap="round" />
                  <ellipse cx="29" cy="15" rx="1.2" ry="0.9" fill="#665975" />
                  <ellipse cx="28" cy="13" rx="1.0" ry="0.8" fill="#584C66" />
                </g>
              )}
              {h > 0.35 && h <= 0.65 && (
                /* Dried moorland yarrow seed head */
                <g opacity="0.8">
                  <path d="M15 24 L16 18" stroke="#3A342B" strokeWidth="0.9" fill="none" strokeLinecap="round" />
                  <circle cx="16" cy="17" r="1.1" fill="#7D7566" />
                  <circle cx="14.5" cy="18" r="0.9" fill="#6B6456" />
                  <circle cx="17.5" cy="18" r="0.9" fill="#6B6456" />
                </g>
              )}
              {h <= 0.35 && (
                /* Forest wood-sorrel sprig */
                <g opacity="0.75">
                  <path d="M21 32 L22 28" stroke="#233E2C" strokeWidth="0.8" fill="none" strokeLinecap="round" />
                  <ellipse cx="20.5" cy="27" rx="1.2" ry="0.8" transform="rotate(-25 20.5 27)" fill="#335A40" />
                  <ellipse cx="23.5" cy="27" rx="1.2" ry="0.8" transform="rotate(25 23.5 27)" fill="#335A40" />
                </g>
              )}
            </g>
          )}
        </g>
      </svg>
    );
  }

  if (tile === 'TALL_GRASS') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        {/* Deep, shadowed forest marsh peat */}
        <rect width="44" height="44" fill={alt ? '#121A14' : '#0E1610'} />
        {/* Heavy ground shadow cast by dense reed thicket */}
        <ellipse cx="22" cy="38" rx="18" ry="4.5" fill="#040805" fillOpacity="0.8" />

        <g className="animate-grass-sway">
          {/* Deep Shadowed Undergrowth Mass */}
          <path
            d="M4 40 Q7 27 10 14 L14 39 Q17 24 20 11 L23 40 Q25 22 28 10 L31 40 Q34 25 37 13 L40 40 Z"
            fill="#0F2116"
            stroke="#060E09"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />

          {/* Overlapping Arched Wild Switchgrass & Sword-Reeds */}
          <path
            d="M5 40 Q8 22 13 12 Q15 18 16 39 M12 40 Q16 20 22 9 Q23 18 24 39 M20 40 Q24 18 29 8 Q31 17 32 39 M28 40 Q32 21 37 11 Q38 20 39 40"
            fill="#183323"
            stroke="#09140D"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Detailed Inked Ribbing on Individual Blades */}
          <path
            d="M7 39 Q10 24 14 13 M14 38 Q18 21 23 10 M22 38 Q26 19 30 9 M29 38 Q33 22 38 12"
            stroke="#2B573B"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M9 39 Q12 25 15 15 M16 38 Q20 22 24 12 M24 38 Q28 21 32 11 M31 38 Q35 23 39 14"
            stroke="#3E7552"
            strokeWidth="0.9"
            fill="none"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Feathery Wild Reed Plumes / Cattail Heads at tips */}
          <path d="M13.5 12 L14.5 7 M22.5 9 L23.5 4 M29.5 8 L30.5 3 M37.5 11 L38.5 6" stroke="#483B28" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="14.5" cy="8" rx="1.4" ry="2.2" fill="#3B2F1F" />
          <ellipse cx="23.5" cy="5.5" rx="1.5" ry="2.4" fill="#362B1C" />
          <ellipse cx="30.5" cy="4.5" rx="1.5" ry="2.4" fill="#362B1C" />
          <ellipse cx="38.5" cy="7.5" rx="1.4" ry="2.2" fill="#3B2F1F" />

          {/* Wild Dark Thistle / Moorland Brambles (Muted dark fantasy palette) */}
          {h > 0.45 && (
            <g opacity="0.8">
              <path d="M19 21 L23 17" stroke="#251F2A" strokeWidth="1.0" fill="none" strokeLinecap="round" />
              <circle cx="23.5" cy="16.5" r="1.6" fill="#4B3F54" />
              <circle cx="23.5" cy="15.5" r="1.1" fill="#63546F" />
            </g>
          )}
          {h <= 0.45 && (
            <g opacity="0.8">
              <path d="M9 25 L12 22" stroke="#2A2218" strokeWidth="1.0" fill="none" strokeLinecap="round" />
              <circle cx="12.5" cy="21.5" r="1.5" fill="#584530" />
            </g>
          )}
        </g>
      </svg>
    );
  }

  if (tile === 'HIGHLAND_FLOOR') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={alt ? '#29323E' : '#242D38'} />
        {/* Layered slate strata & quartz fractures */}
        <path
          d="M4 13 L18 10 L26 16 M12 31 L27 29 L38 35"
          stroke="#151B23"
          strokeWidth="1.25"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M5 14 L18 11 L25 16.5"
          stroke="#475569"
          strokeWidth="0.7"
          strokeOpacity="0.45"
          fill="none"
        />
        {/* Alpine moss lichen & scree pebbles */}
        {h > 0.55 && (
          <g>
            <polygon points="31,12 36,15 32,19 27,16" fill="#475569" fillOpacity="0.62" stroke="#18202A" strokeWidth="0.7" />
            <circle cx="29" cy="14" r="1.3" fill="#4D7C5F" fillOpacity="0.65" />
          </g>
        )}
        {h < 0.45 && (
          <g>
            <circle cx="11" cy="22" r="1.6" fill="#94A3B8" fillOpacity="0.48" />
            <circle cx="14.5" cy="24" r="1.1" fill="#64748B" fillOpacity="0.55" />
            <circle cx="33" cy="26" r="1.5" fill="#4D7C5F" fillOpacity="0.52" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'DIRT_ROAD') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={alt ? '#382D22' : '#33281E'} />
        {/* Dual wagon ruts & tread shadows */}
        <line x1="0" y1="12" x2="44" y2="12" stroke="#221912" strokeWidth="2" strokeOpacity="0.65" />
        <line x1="0" y1="13.5" x2="44" y2="13.5" stroke="#4D3D2E" strokeWidth="0.9" strokeOpacity="0.45" />
        <line x1="0" y1="31.5" x2="44" y2="31.5" stroke="#221912" strokeWidth="2" strokeOpacity="0.65" />
        <line x1="0" y1="33" x2="44" y2="33" stroke="#4D3D2E" strokeWidth="0.9" strokeOpacity="0.45" />
        {/* Road cobbles & verge grass tufts */}
        <circle cx="12" cy="21" r="1.7" fill="#524234" />
        <circle cx="29" cy="19" r="1.3" fill="#5E4C3B" />
        <circle cx="22" cy="26" r="1.5" fill="#4A3C2E" />
        {h > 0.5 && (
          <path d="M5 5 L6.5 2 M7.5 5 L8.5 2.5 M36 40 L37.5 37" stroke="#3D6B4A" strokeWidth="1.2" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  if (tile === 'CAVERN_FLOOR' || tile === 'CRYSTAL') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={alt ? '#171620' : '#14131C'} />
        <path
          d="M0 22 H44 M22 0 V44 M7 9 L14 15 L10 21 M27 29 L33 34"
          stroke="#0A0910"
          strokeWidth="1.15"
          fill="none"
          strokeOpacity="0.78"
        />
        {/* Subterranean mineral ore seams */}
        {h > 0.58 && (
          <g>
            <path d="M29 10 L35 14 L32 18" stroke="#38BDF8" strokeWidth="1.1" strokeOpacity="0.48" fill="none" />
            <circle cx="33" cy="12" r="1.3" fill="#7DD3FC" fillOpacity="0.65" />
          </g>
        )}
        {h < 0.28 && (
          <circle cx="12" cy="31" r="1.4" fill="#F59E0B" fillOpacity="0.45" />
        )}
        {tile === 'CRYSTAL' && (
          <g>
            <circle
              cx="22"
              cy="23"
              r="18"
              fill="#38BDF8"
              fillOpacity={isVisible ? 0.22 : 0.06}
              className={isVisible ? 'animate-lantern-pulse' : ''}
            />
            <polygon points="15,32 18,14 23,19 20,33" fill="#0284C7" stroke="#082F49" strokeWidth="1.1" />
            <polygon points="21,33 26,9 31,19 27,33" fill="#38BDF8" stroke="#082F49" strokeWidth="1.1" />
            <polygon points="11,31 14,20 18,24 16,32" fill="#7DD3FC" stroke="#082F49" strokeWidth="1" />
            <path d="M25.5 12 L27.5 18" stroke="#E0F2FE" strokeWidth="1" strokeOpacity="0.75" strokeLinecap="round" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'WATER') {
    const isVolcanic = townId === 'emberforge';
    const isCoastal = townId === 'silvermist';
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={pal.water} />
        {!waterNorth && (
          <rect
            x="0"
            y="0"
            width="44"
            height="4"
            fill={isVolcanic ? '#271411' : '#243331'}
            fillOpacity="0.82"
          />
        )}
        {!waterSouth && (
          <rect
            x="0"
            y="40"
            width="44"
            height="4"
            fill={isVolcanic ? '#271411' : '#243331'}
            fillOpacity="0.82"
          />
        )}
        {!waterWest && (
          <rect
            x="0"
            y="0"
            width="4"
            height="44"
            fill={isVolcanic ? '#271411' : '#243331'}
            fillOpacity="0.82"
          />
        )}
        {!waterEast && (
          <rect
            x="40"
            y="0"
            width="4"
            height="44"
            fill={isVolcanic ? '#271411' : '#243331'}
            fillOpacity="0.82"
          />
        )}

        {isVolcanic ? (
          <g className={isVisible ? 'animate-water-ripple' : ''}>
            {/* Cooled basalt crust islands + glowing magma fissures */}
            <polygon points="7,12 16,9 19,17 10,19" fill="#2A1715" stroke="#EA580C" strokeWidth="0.8" />
            <polygon points="26,25 36,23 38,31 28,33" fill="#2A1715" stroke="#EA580C" strokeWidth="0.8" />
            <path
              d="M6 26 Q15 21 24 25 T40 21 M14 34 Q22 31 31 35"
              fill="none"
              stroke="#FACC15"
              strokeWidth="1.4"
              strokeOpacity="0.68"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g className={isVisible ? 'animate-water-ripple' : ''}>
            <path
              d="M10 17 Q17 14 23 17 T35 17"
              fill="none"
              stroke={pal.waterRipple}
              strokeWidth="1.3"
              strokeOpacity="0.52"
              strokeLinecap="round"
            />
            <path
              d="M8 28 Q15 25 22 28 T34 28"
              fill="none"
              stroke={pal.waterRipple}
              strokeWidth="1.1"
              strokeOpacity="0.38"
              strokeLinecap="round"
            />
            {/* Oakhaven lily pads & reeds */}
            {!isCoastal && h > 0.56 && (
              <g>
                <path d="M15 22 A4.5 4.5 0 1 1 18 26 L15 22 Z" fill="#2D6A4F" stroke="#0F2D1F" strokeWidth="0.7" />
                {h > 0.78 && <circle cx="15" cy="21.5" r="1.4" fill="#F9A8D4" />}
              </g>
            )}
            {/* Silvermist seafoam shoreline highlights */}
            {isCoastal && (!waterNorth || !waterSouth || !waterWest || !waterEast) && (
              <path
                d="M6 6 Q14 9 22 6 T38 6"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="1.1"
                strokeOpacity="0.55"
                strokeLinecap="round"
              />
            )}
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'PIER') {
    const horizontal = bridgeHoriz;
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={pal.water} />
        <path
          d="M6 8 Q14 5 22 8 T38 8 M6 36 Q14 33 22 36 T38 36"
          fill="none"
          stroke={pal.waterRipple}
          strokeWidth="1.1"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        {horizontal ? (
          <g>
            <rect x="0" y="7" width="44" height="30" fill="#5B3D24" stroke="#180F08" strokeWidth="1.2" />
            <path d="M9 7 V37 M18 7 V37 M27 7 V37 M36 7 V37" stroke="#2D1D10" strokeWidth="1.3" />
            <rect x="0" y="8.5" width="44" height="2.5" fill="#7D5535" />
            <rect x="0" y="33" width="44" height="2.5" fill="#7D5535" />
            <circle cx="4" cy="9" r="2.2" fill="#3B2616" stroke="#120B05" strokeWidth="1" />
            <circle cx="4" cy="35" r="2.2" fill="#3B2616" stroke="#120B05" strokeWidth="1" />
          </g>
        ) : (
          <g>
            <rect x="7" y="0" width="30" height="44" fill="#5B3D24" stroke="#180F08" strokeWidth="1.2" />
            <path d="M7 9 H37 M7 18 H37 M7 27 H37 M7 36 H37" stroke="#2D1D10" strokeWidth="1.3" />
            <rect x="8.5" y="0" width="2.5" height="44" fill="#7D5535" />
            <rect x="33" y="0" width="2.5" height="44" fill="#7D5535" />
            <circle cx="9" cy="4" r="2.2" fill="#3B2616" stroke="#120B05" strokeWidth="1" />
            <circle cx="35" cy="4" r="2.2" fill="#3B2616" stroke="#120B05" strokeWidth="1" />
          </g>
        )}
      </svg>
    );
  }

  if (tile === 'RUIN_PILLAR') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={alt ? '#19271F' : '#16221B'} />
        <ellipse cx="22" cy="34.5" rx="14" ry="6.5" fill="#040706" fillOpacity="0.7" />
        <rect x="9" y="11" width="26" height="24" rx="4" fill="#29313B" stroke="#0A0D12" strokeWidth="1.3" />
        <polygon points="14,8 27,7 33,13 33,24 27,28 16,28 11,23 11,13" fill="#3E4958" stroke="#0A0D12" strokeWidth="1.2" />
        <path d="M17 11 L22 18 L18 25 M27 12 L23 18" stroke="#0D1117" strokeWidth="1.1" fill="none" />
        {/* Engraved astral sigil + creeping ivy vines */}
        <path d="M19 15 L22 12 L25 15 L22 18 Z" fill="none" stroke="#93C5FD" strokeWidth="0.9" strokeOpacity="0.6" />
        <path d="M13 18 Q19 22 25 15 M11 24 Q16 28 24 24" stroke="#2D6A4F" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        <polygon points="31,32 36,30 37,35 32,36" fill="#3E4958" stroke="#0A0D12" strokeWidth="0.9" />
      </svg>
    );
  }

  if (tile === 'SHRINE' || tile === 'SHRINE_USED') {
    const bgGround = resolveBiomeGround(x, y, '#1C2B22');
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={bgGround} />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill={tile === 'SHRINE' ? '#3B82F6' : '#475569'}
          fillOpacity={tile === 'SHRINE' ? 0.2 : 0.08}
        />
        {tile === 'SHRINE' && (
          <circle
            cx="22"
            cy="22"
            r="15.5"
            fill="none"
            stroke="#93C5FD"
            strokeDasharray="3 3"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        )}
        <polygon points="13,34 31,34 35,28 9,28" fill="#475569" stroke="#0D1017" strokeWidth="1.2" />
        <polygon
          points="22,6 28,22 25,29 19,29 16,22"
          fill={tile === 'SHRINE' ? '#6BA4E8' : '#526073'}
          stroke="#0D1017"
          strokeWidth="1.4"
        />
        {tile === 'SHRINE' && (
          <polygon points="22,10 25,20 22,25 19,20" fill="#DBEAFE" fillOpacity="0.9" />
        )}
      </svg>
    );
  }

  if (tile === 'SIGNPOST') {
    const bgGround = resolveBiomeGround(x, y);
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={bgGround} />
        <ellipse cx="22" cy="36" rx="10" ry="3.5" fill="#090C0A" fillOpacity="0.6" />
        <rect x="20" y="21" width="4" height="15" rx="1" fill="#4D2F18" stroke="#160D06" strokeWidth="1.1" />
        <rect x="10" y="10" width="24" height="14" rx="2.5" fill="#7D4E2B" stroke="#160D06" strokeWidth="1.3" />
        <line x1="14" y1="15" x2="30" y2="15" stroke="#EADBC0" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="14" y1="19.5" x2="26" y2="19.5" stroke="#D4A359" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (tile === 'CAMPFIRE' || tile === 'CAMPFIRE_KINDLING') {
    const bgGround = resolveBiomeGround(x, y);
    const isKindling = tile === 'CAMPFIRE_KINDLING';
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={bgGround} />
        <circle
          cx="22"
          cy="22"
          r={isKindling ? 15 : 20}
          fill="#F97316"
          fillOpacity={usedMarker ? 0.08 : isKindling ? 0.16 : 0.25}
          className={!usedMarker && isVisible ? 'animate-lantern-pulse' : ''}
        />
        <circle cx="22" cy="29" r="10.5" fill="#2A2420" stroke="#110E0C" strokeWidth="1.2" />
        {/* Stone fire-ring cobbles */}
        <circle cx="13" cy="29" r="2.2" fill="#525B6B" stroke="#110E0C" strokeWidth="0.7" />
        <circle cx="31" cy="29" r="2.2" fill="#525B6B" stroke="#110E0C" strokeWidth="0.7" />
        <circle cx="17" cy="36" r="2.1" fill="#475569" stroke="#110E0C" strokeWidth="0.7" />
        <circle cx="27" cy="36" r="2.1" fill="#475569" stroke="#110E0C" strokeWidth="0.7" />
        <rect x="12" y="27" width="20" height="4.5" rx="1.5" fill="#5B3820" stroke="#140C07" strokeWidth="1" transform="rotate(-14 22 29)" />
        <rect x="12" y="27" width="20" height="4.5" rx="1.5" fill="#4B2D18" stroke="#140C07" strokeWidth="1" transform="rotate(14 22 29)" />
        {isKindling ? (
          <g>
            {/* Flint Strike Sparks & Glowing Kindling Bed */}
            <ellipse cx="22" cy="27" rx="5.5" ry="2.5" fill="#EA580C" fillOpacity="0.82" />
            <circle cx="19" cy="21" r="1.4" fill="#FDE047" className="animate-camp-spark" />
            <circle cx="25" cy="19" r="1.2" fill="#FB923C" className="animate-camp-spark" style={{ animationDelay: '0.2s' }} />
            <circle cx="22" cy="17" r="1.5" fill="#FEF08A" className="animate-camp-spark" style={{ animationDelay: '0.4s' }} />
          </g>
        ) : !usedMarker ? (
          <g>
            <g className="animate-brazier-flicker">
              <path d="M15 29 C13 20 19 13 22 9 C26 14 31 20 29 29 Z" fill="#EA580C" />
              <path d="M18 29 C17 21 20 16 22 13 C25 16 27 21 26 29 Z" fill="#FDE047" />
            </g>
            <circle cx="19" cy="15" r="1" fill="#FDBA74" className="animate-camp-spark" />
            <circle cx="25" cy="13" r="0.9" fill="#FEF08A" className="animate-camp-spark" style={{ animationDelay: '0.45s' }} />
          </g>
        ) : (
          <circle cx="22" cy="27" r="3.5" fill="#9A3412" fillOpacity="0.6" />
        )}
      </svg>
    );
  }

  if (tile === 'BEDROLL') {
    const bgGround = resolveBiomeGround(x, y);
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={bgGround} />
        {/* Warm camp turf pad under leather bedroll */}
        <ellipse cx="22" cy="30" rx="18" ry="8" fill="#060907" fillOpacity="0.58" />
        {/* Leather outer waterproof mat */}
        <rect x="4" y="14" width="36" height="20" rx="4" fill="#4B311D" stroke="#160E07" strokeWidth="1.4" />
        {/* Quilted wool blanket + stitched diamond seams */}
        <rect x="13" y="16" width="25" height="16" rx="2.5" fill="#2F5241" stroke="#12221A" strokeWidth="1" />
        <path d="M18 16 V32 M26 16 V32 M13 24 H38" stroke="#4D7C5F" strokeOpacity="0.6" strokeWidth="0.9" />
        <line x1="15" y1="16" x2="15" y2="32" stroke="#D4A359" strokeWidth="1.4" />
        {/* Stuffed Traveler's Pillow & Rolled Edge */}
        <rect x="6" y="17" width="7.5" height="14" rx="2.5" fill="#EADEC4" stroke="#786A54" strokeWidth="0.9" />
        <circle cx="36.5" cy="18.5" r="1.2" fill="#D4A359" />
        <circle cx="36.5" cy="29.5" r="1.2" fill="#D4A359" />
      </svg>
    );
  }

  if (tile === 'DUNGEON_ENTRANCE') {
    const bgGround = resolveBiomeGround(x, y, '#1A2820');
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <rect width="44" height="44" fill={bgGround} />
        <circle
          cx="22"
          cy="23"
          r="19"
          fill="#9333EA"
          fillOpacity={isVisible ? 0.18 : 0.06}
          className={isVisible ? 'animate-lantern-pulse' : ''}
        />
        <path d="M7 39 V16 C7 6 37 6 37 16 V39 Z" fill="#2B3242" stroke="#080A0E" strokeWidth="1.5" />
        <path d="M12 39 V19 C12 12 32 12 32 19 V39 Z" fill="#06080D" stroke="#B58946" strokeWidth="1.4" />
        <path d="M14 28 H30 M13 33 H31 M12 38 H32" stroke="#394356" strokeWidth="1.5" />
        <path d="M12 18 Q17 22 21 15 M27 16 L31 21" stroke="#9BA5B8" strokeOpacity="0.35" strokeWidth="0.6" fill="none" />
        <circle cx="22" cy="19" r="3.2" fill="#A855F7" fillOpacity="0.85" />
      </svg>
    );
  }

  const sidewalkA = townId === 'silvermist' ? '#2A3950' : townId === 'emberforge' ? '#362C30' : '#313B4D';
  const sidewalkB = townId === 'silvermist' ? '#253347' : townId === 'emberforge' ? '#2E2529' : '#2B3445';

  const baseBg =
    tile === 'TIMBER'
      ? alt
        ? pal.timberA
        : pal.timberB
      : tile === 'SIDEWALK'
        ? alt
          ? sidewalkA
          : sidewalkB
        : alt
          ? pal.stoneA
          : pal.stoneB;

  return (
    <svg viewBox="0 0 44 44" className="w-full h-full block">
      <rect width="44" height="44" fill={baseBg} />

      {/* Floor Texture */}
      {tile === 'TIMBER' ? (
        <g>
          <path
            d="M0 11 H44 M0 22 H44 M0 33 H44 M18 0 V11 M31 11 V22 M12 22 V33 M27 33 V44"
            stroke={pal.timberGrain}
            strokeWidth="1.2"
          />
          <circle cx="6" cy="5.5" r="0.8" fill={pal.timberGrain} />
          <circle cx="38" cy="27.5" r="0.8" fill={pal.timberGrain} />
        </g>
      ) : tile === 'SIDEWALK' ? (
        <g>
          {/* Chiseled Pedestrian Limestone Flagstone Slabs & Curb Seam */}
          <rect x="1.5" y="1.5" width="41" height="41" rx="2" fill="none" stroke="#4D5A73" strokeOpacity="0.35" strokeWidth="1" />
          <path
            d="M0 15 H44 M0 30 H44 M14 0 V15 M30 15 V30 M18 30 V44"
            stroke="#141923"
            strokeWidth="1.15"
            strokeOpacity="0.72"
          />
          <line x1="2" y1="3.5" x2="42" y2="3.5" stroke="#D4A359" strokeOpacity="0.16" strokeWidth="1.2" />
          <line x1="2" y1="40.5" x2="42" y2="40.5" stroke="#0B0E14" strokeOpacity="0.55" strokeWidth="1.5" />
        </g>
      ) : (
        <path
          d="M0 22 H44 M22 0 V44"
          stroke={pal.mortar}
          strokeWidth="1"
          strokeOpacity="0.55"
        />
      )}

      {/* Royal Guild Carpet */}
      {tile === 'CARPET' && (
        <g>
          <rect
            x={carpetWest ? 0 : 4}
            y={carpetNorth ? 0 : 4}
            width={(carpetWest ? 4 : 0) + 36 + (carpetEast ? 4 : 0)}
            height={(carpetNorth ? 4 : 0) + 36 + (carpetSouth ? 4 : 0)}
            fill={pal.carpet}
          />
          {!carpetNorth && (
            <line x1={carpetWest ? 0 : 4} y1="5.5" x2={carpetEast ? 44 : 40} y2="5.5" stroke={pal.carpetTrim} strokeWidth="1.6" />
          )}
          {!carpetSouth && (
            <line x1={carpetWest ? 0 : 4} y1="38.5" x2={carpetEast ? 44 : 40} y2="38.5" stroke={pal.carpetTrim} strokeWidth="1.6" />
          )}
          {!carpetWest && (
            <line x1="5.5" y1={carpetNorth ? 0 : 4} x2="5.5" y2={carpetSouth ? 44 : 40} stroke={pal.carpetTrim} strokeWidth="1.6" />
          )}
          {!carpetEast && (
            <line x1="38.5" y1={carpetNorth ? 0 : 4} x2="38.5" y2={carpetSouth ? 44 : 40} stroke={pal.carpetTrim} strokeWidth="1.6" />
          )}
          <polygon points="22,16 27,22 22,28 17,22" fill="none" stroke={pal.carpetTrim} strokeOpacity="0.38" strokeWidth="1" />
        </g>
      )}

      {/* Carved Guild Colonnade Pillar */}
      {tile === 'PILLAR' && (
        <g>
          <ellipse cx="22" cy="34" rx="14" ry="7" fill="#05070B" fillOpacity="0.55" />
          <rect x="8" y="10" width="28" height="26" rx="4" fill={pal.wallFace} stroke="#0B0E14" strokeWidth="1.4" />
          <polygon points="15,7 29,7 34,12 34,26 29,31 15,31 10,26 10,12" fill={pal.wallTop} stroke="#0B0E14" strokeWidth="1.4" />
          <circle cx="22" cy="19" r="4" fill={pal.carpetTrim} fillOpacity="0.45" />
        </g>
      )}

      {/* Indoor Atrium Shrubs / Apothecary Planter */}
      {tile === 'GARDEN' && (
        <g>
          {/* Hand-Hewn Dark Oak & Iron-Bound Planter Box */}
          <rect x="4" y="6" width="36" height="32" rx="3" fill="#1C140E" stroke="#0A0704" strokeWidth="1.4" />
          {/* Iron corner braces & rivets */}
          <rect x="4" y="6" width="4" height="6" fill="#2D333F" stroke="#101318" strokeWidth="0.8" />
          <rect x="36" y="6" width="4" height="6" fill="#2D333F" stroke="#101318" strokeWidth="0.8" />
          <rect x="4" y="32" width="4" height="6" fill="#2D333F" stroke="#101318" strokeWidth="0.8" />
          <rect x="36" y="32" width="4" height="6" fill="#2D333F" stroke="#101318" strokeWidth="0.8" />
          <circle cx="6" cy="9" r="0.8" fill="#5A6478" />
          <circle cx="38" cy="9" r="0.8" fill="#5A6478" />

          {/* Loamy peat interior */}
          <rect x="8" y="10" width="28" height="24" rx="2" fill="#100C08" />

          {/* Intricately Inked Botanical Apothecary Herbs (Silverleaf / Kingsfoil) */}
          {/* Herb Sprig 1 */}
          <path d="M14 28 Q15 21 17 16" stroke="#1B3E2A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <ellipse cx="14.5" cy="19" rx="2.5" ry="1.4" transform="rotate(-30 14.5 19)" fill={townId === 'silvermist' ? '#255750' : '#234C34'} stroke="#0A1810" strokeWidth="0.7" />
          <ellipse cx="19.5" cy="18" rx="2.5" ry="1.4" transform="rotate(30 19.5 18)" fill={townId === 'silvermist' ? '#2F6B62' : '#2B5E41'} stroke="#0A1810" strokeWidth="0.7" />
          <ellipse cx="17" cy="15" rx="2.2" ry="1.3" fill={townId === 'silvermist' ? '#3B8277' : '#367552'} stroke="#0A1810" strokeWidth="0.7" />

          {/* Herb Sprig 2 */}
          <path d="M28 29 Q27 22 25 17" stroke="#1B3E2A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <ellipse cx="23.5" cy="20" rx="2.5" ry="1.4" transform="rotate(-30 23.5 20)" fill={townId === 'silvermist' ? '#255750' : '#234C34'} stroke="#0A1810" strokeWidth="0.7" />
          <ellipse cx="28.5" cy="19" rx="2.5" ry="1.4" transform="rotate(30 28.5 19)" fill={townId === 'silvermist' ? '#2F6B62' : '#2B5E41'} stroke="#0A1810" strokeWidth="0.7" />
          <ellipse cx="25" cy="16" rx="2.2" ry="1.3" fill={townId === 'silvermist' ? '#3B8277' : '#367552'} stroke="#0A1810" strokeWidth="0.7" />

          {/* Center Cluster */}
          <ellipse cx="21" cy="23" rx="3.5" ry="2.0" fill={townId === 'silvermist' ? '#357269' : '#31694A'} stroke="#0A1810" strokeWidth="0.7" />
          <path d="M19 22 L23 24" stroke="#4C8A67" strokeWidth="0.8" fill="none" />
        </g>
      )}

      {/* Torch Lantern */}
      {tile === 'LANTERN' && (
        <g>
          <circle
            cx="22"
            cy="22"
            r="20"
            fill="#F59E0B"
            fillOpacity={isVisible ? 0.25 : 0.08}
            className={isVisible ? 'animate-lantern-pulse' : ''}
          />
          <rect x="16" y="16" width="12" height="14" rx="2" fill="#1F242E" stroke="#0C0F14" strokeWidth="1.3" />
          <rect x="18.5" y="18.5" width="7" height="9" rx="1" fill="#FBBF24" className="animate-brazier-flicker" />
          <circle cx="22" cy="22" r="2.2" fill="#FEF08A" />
          <polygon points="14,16 30,16 22,9" fill="#3B4254" stroke="#0C0F14" strokeWidth="1.2" />
        </g>
      )}

      {/* Grand Town Courtyard Fountain / Molten Basin */}
      {tile === 'FOUNTAIN' && (
        <g>
          <circle cx="22" cy="22" r="19" fill={pal.wallTop} stroke="#0D1017" strokeWidth="1.5" />
          <circle cx="22" cy="22" r="14.5" fill={pal.water} />
          <circle cx="22" cy="22" r="6" fill={pal.wallFace} stroke={pal.carpetTrim} strokeWidth="1" />
          <path d="M13 21 Q18 17 22 21 T31 21" fill="none" stroke={pal.waterRipple} strokeWidth="1.4" strokeOpacity="0.7" />
          <circle cx="22" cy="22" r="2.2" fill={pal.waterRipple} />
        </g>
      )}

      {/* Roaring Fireplace Hearth */}
      {tile === 'HEARTH' && (
        <g>
          <circle
            cx="22"
            cy="22"
            r="21"
            fill="#F97316"
            fillOpacity="0.22"
            className="animate-lantern-pulse"
          />
          <rect x="4" y="6" width="36" height="32" rx="4" fill="#2A2F3B" stroke="#0C0F14" strokeWidth="1.5" />
          <rect x="9" y="12" width="26" height="22" rx="3" fill="#1A0F0D" />
          <g className="animate-brazier-flicker">
            <path d="M14 31 C12 21 19 14 22 10 C26 14 31 21 29 31 Z" fill="#EA580C" />
            <path d="M17 31 C15 22 20 15 22 13 C25 16 29 22 27 31 Z" fill="#F97316" />
            <path d="M19 31 C18 24 21 20 22 18 C24 21 26 24 25 31 Z" fill="#FDE047" />
          </g>
          <circle cx="16" cy="17" r="1" fill="#FDBA74" className="animate-ember-rise" />
          <circle
            cx="26"
            cy="18"
            r="0.9"
            fill="#FDE047"
            className="animate-ember-rise"
            style={{ animationDelay: '0.55s' }}
          />
          <circle
            cx="22"
            cy="14"
            r="0.85"
            fill="#FB923C"
            className="animate-ember-rise"
            style={{ animationDelay: '1.1s' }}
          />
        </g>
      )}

      {/* Active Blacksmith Forge Anvil & Hammering Smith */}
      {tile === 'ANVIL' && (
        <g>
          <circle cx="22" cy="22" r="20" fill="#EA580C" fillOpacity="0.24" className="animate-lantern-pulse" />
          {/* Stone forge hearth base & glowing coals */}
          <rect x="5" y="28" width="34" height="9" rx="2" fill="#2D2420" stroke="#0E0A07" strokeWidth="1.2" />
          <rect x="10" y="31" width="24" height="4" rx="1.5" fill="#F97316" />
          <path d="M13 32 Q18 29 22 32 Q26 29 31 32" stroke="#FEF08A" strokeWidth="1.2" fill="none" />
          {/* Heavy Iron Anvil */}
          <path d="M10 19 H29 L25 27 H14 Z" fill="#334155" stroke="#090D14" strokeWidth="1.3" />
          <polygon points="10,19 5,21 10,23" fill="#475569" stroke="#090D14" strokeWidth="1.1" />
          {/* White-hot iron ingot on anvil face */}
          <rect x="14" y="16.5" width="9" height="2.6" rx="0.8" fill="#FDBA74" stroke="#C2410C" strokeWidth="0.7" />
          {/* Active Blacksmith Silhouette beside Anvil */}
          <g>
            <circle cx="31" cy="10" r="3.4" fill="#D9A077" stroke="#0B0E14" strokeWidth="1" />
            <path d="M27.5 9.5 Q31 6 34.5 9.5" fill="#4B2E1E" />
            <path d="M25 22 L27 13 H35 L36 22 Z" fill="#3B2316" stroke="#0B0E14" strokeWidth="1" />
            {/* Leather Apron */}
            <rect x="27.5" y="14" width="6" height="8" rx="1" fill="#5C3A21" />
            {/* Tongs holding ingot */}
            <line x1="27" y1="17" x2="18" y2="17.5" stroke="#94A3B8" strokeWidth="1.3" />
          </g>
          {/* Animated Swinging Hammer Arm */}
          <g className="animate-hammer-swing">
            <line x1="27" y1="14" x2="17" y2="12" stroke="#92400E" strokeWidth="2.1" strokeLinecap="round" />
            <rect x="14" y="9" width="6" height="4.5" rx="1" fill="#64748B" stroke="#0B0E14" strokeWidth="1" />
          </g>
          {/* Animated Forged Sparks */}
          <circle cx="19" cy="13" r="1.4" fill="#FDE047" className="animate-ember-rise" />
          <circle cx="15" cy="11" r="1.1" fill="#F97316" className="animate-ember-rise" style={{ animationDelay: '0.35s' }} />
          <circle cx="22" cy="12" r="1.15" fill="#FEF08A" className="animate-ember-rise" style={{ animationDelay: '0.7s' }} />
        </g>
      )}

      {/* Enterable Building Oak Doorway */}
      {tile === 'DOOR_ENTER' && (
        <g>
          <rect x="3" y="4" width="38" height="38" rx="3" fill={pal.wallFace} stroke="#0B0E14" strokeWidth="1.3" />
          {/* Warm threshold spill */}
          <ellipse cx="22" cy="40" rx="14" ry="3.5" fill="#F59E0B" fillOpacity="0.28" className="animate-lantern-pulse" />
          {/* Arched Oak Double Door */}
          <path d="M10 38 V15 C10 8 34 8 34 15 V38 Z" fill="#6D4427" stroke="#180F08" strokeWidth="1.4" />
          <line x1="22" y1="10" x2="22" y2="38" stroke="#2D1B0E" strokeWidth="1.3" />
          {/* Iron Straps & Brass Latch */}
          <path d="M11 20 H33 M11 30 H33" stroke="#334155" strokeWidth="1.6" />
          <circle cx="19" cy="25" r="1.6" fill="#D4A359" />
          <circle cx="25" cy="25" r="1.6" fill="#D4A359" />
          {/* Warm Door Threshold */}
          <rect x="8" y="37" width="28" height="5" rx="1" fill="#94A3B8" stroke="#1E293B" strokeWidth="0.9" />
        </g>
      )}

      {/* Building Interior Exit Mat */}
      {tile === 'DOOR_EXIT' && (
        <g>
          <rect x="4" y="6" width="36" height="34" rx="3" fill="#475569" stroke="#0F172A" strokeWidth="1.2" />
          <rect x="8" y="10" width="28" height="24" rx="2" fill="#8B5E34" stroke="#2D1B0E" strokeWidth="1.1" />
          <path d="M22 15 L15 22 H19 V29 H25 V22 H29 Z" fill="#FDE047" fillOpacity="0.88" />
        </g>
      )}

      {/* Tavern Mahogany Bar Counter */}
      {tile === 'BAR_COUNTER' && (
        <g>
          <rect x="0" y="8" width="44" height="28" fill="#5C361D" stroke="#1A0F08" strokeWidth="1.4" />
          <rect x="0" y="10" width="44" height="6" fill="#7D4C2B" />
          <circle cx="11" cy="18" r="3.4" fill="#D4A359" stroke="#1A0F08" strokeWidth="0.9" />
          <circle cx="23" cy="19" r="3.2" fill="#94A3B8" stroke="#1A0F08" strokeWidth="0.9" />
          <rect x="31" y="14" width="8" height="9" rx="2" fill="#4A2A15" stroke="#D4A359" strokeWidth="0.8" />
        </g>
      )}

      {/* Tavern / Cottage Kitchen Cookstove */}
      {tile === 'KITCHEN_STOVE' && (
        <g>
          <rect x="4" y="5" width="36" height="34" rx="3" fill="#2A2F3B" stroke="#0C0F14" strokeWidth="1.4" />
          <rect x="9" y="25" width="26" height="10" rx="2" fill="#180D0A" />
          <path d="M13 33 Q18 25 22 30 Q26 25 31 33 Z" fill="#F97316" className="animate-brazier-flicker" />
          {/* Iron Simmering Cauldron */}
          <circle cx="16" cy="15" r="7.5" fill="#1E293B" stroke="#0B0E14" strokeWidth="1.2" />
          <circle cx="16" cy="15" r="4.8" fill="#B45309" />
          <circle cx="31" cy="15" r="5" fill="#334155" stroke="#0B0E14" strokeWidth="1.1" />
          <circle cx="31" cy="15" r="2.5" fill="#D4A359" />
        </g>
      )}

      {/* Guild / Cottage Timber Bed Bunk (Horizontal layout matching sleeping sprite!) */}
      {tile === 'BED_BUNK' && (
        <g>
          <rect x="4" y="8" width="36" height="28" rx="3" fill="#4E2F1A" stroke="#140C06" strokeWidth="1.4" />
          {/* Slatted Headboard on Left */}
          <rect x="5" y="10" width="4" height="24" rx="1" fill="#3B2212" />
          {/* Crisp Feather Pillow */}
          <rect x="9.5" y="12" width="7.5" height="20" rx="2.5" fill="#EDE6D6" stroke="#94A3B8" strokeWidth="0.9" />
          {/* Folded Quilted Wool Blanket */}
          <rect x="17" y="10.5" width="20" height="23" rx="2" fill="#2D4F6C" stroke="#152636" strokeWidth="1" />
          <line x1="20" y1="10.5" x2="20" y2="33.5" stroke="#D4A359" strokeOpacity="0.7" strokeWidth="1.6" />
          <path d="M23 15 H34 M23 22 H34 M23 29 H34" stroke="#3F6B91" strokeWidth="1" />
        </g>
      )}

      {/* Luxury Tavern Reserved Suite Bed (Rich Canopy Bed matching on-bed rest!) */}
      {tile === 'SUITE_BED' && (
        <g>
          <rect x="3" y="6" width="38" height="32" rx="4" fill="#3B2112" stroke="#140C06" strokeWidth="1.5" />
          {/* Gold Canopy Corner Posts */}
          <circle cx="6" cy="9" r="2.5" fill="#D4A359" />
          <circle cx="38" cy="9" r="2.5" fill="#D4A359" />
          <circle cx="6" cy="35" r="2.5" fill="#D4A359" />
          <circle cx="38" cy="35" r="2.5" fill="#D4A359" />
          {/* Twin Plump Pillows on Left */}
          <rect x="8" y="10" width="8" height="10.5" rx="2.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.8" />
          <rect x="8" y="23.5" width="8" height="10.5" rx="2.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.8" />
          {/* Crimson Velvet Blanket with Heraldic Trim */}
          <rect x="16" y="9" width="22" height="26" rx="2.5" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1" />
          <line x1="19" y1="9" x2="19" y2="35" stroke="#FBBF24" strokeWidth="1.5" />
          <polygon points="29,17 34,22 29,27 24,22" fill="none" stroke="#FBBF24" strokeWidth="1.2" />
        </g>
      )}

      {/* Ironbound Guild Equipment Stash Chest */}
      {tile === 'STASH_CHEST' && (
        <g>
          <rect x="6" y="10" width="32" height="25" rx="3" fill="#5C3A21" stroke="#140C07" strokeWidth="1.5" />
          <rect x="6" y="10" width="32" height="9" rx="2.5" fill="#734828" stroke="#140C07" strokeWidth="1.2" />
          {/* Iron Reinforcement Straps */}
          <rect x="11" y="10" width="4" height="25" fill="#334155" stroke="#0F172A" strokeWidth="0.9" />
          <rect x="29" y="10" width="4" height="25" fill="#334155" stroke="#0F172A" strokeWidth="0.9" />
          {/* Gold Padlock */}
          <rect x="19" y="17" width="6" height="7" rx="1.2" fill="#D4A359" stroke="#140C07" strokeWidth="1" />
        </g>
      )}

      {/* Oak Bookshelf */}
      {tile === 'BOOKSHELF' && (
        <g>
          <rect x="3" y="4" width="38" height="36" rx="2.5" fill="#4A2E19" stroke="#120A05" strokeWidth="1.4" />
          <rect x="6" y="8" width="32" height="11" fill="#2A190E" />
          <rect x="6" y="23" width="32" height="12" fill="#2A190E" />
          {/* Book Spines */}
          <rect x="8" y="9" width="4" height="10" fill="#991B1B" />
          <rect x="13" y="10" width="4" height="9" fill="#1E40AF" />
          <rect x="18" y="9" width="5" height="10" fill="#D4A359" />
          <rect x="24" y="10" width="4" height="9" fill="#166534" />
          <rect x="29" y="9" width="6" height="10" fill="#6B21A8" />
          <rect x="8" y="24" width="5" height="11" fill="#B45309" />
          <rect x="15" y="25" width="4" height="10" fill="#334155" />
          <rect x="21" y="24" width="6" height="11" fill="#7F1D1D" />
          <rect x="29" y="25" width="6" height="10" fill="#0F766E" />
        </g>
      )}

      {/* Woven Heraldic Rug Floor */}
      {tile === 'RUG' && (
        <g>
          <rect x="2" y="2" width="40" height="40" rx="2" fill={pal.carpet} fillOpacity="0.88" stroke={pal.carpetTrim} strokeWidth="1.4" />
          <rect x="6" y="6" width="32" height="32" fill="none" stroke={pal.carpetTrim} strokeOpacity="0.45" strokeDasharray="3 2" strokeWidth="1" />
          <polygon points="22,13 31,22 22,31 13,22" fill="none" stroke={pal.carpetTrim} strokeOpacity="0.6" strokeWidth="1.1" />
        </g>
      )}

      {/* Apothecary Alchemy Bench */}
      {tile === 'ALCHEMY' && (
        <g>
          <rect x="5" y="10" width="34" height="24" rx="3" fill="#5C3A21" stroke="#180F09" strokeWidth="1.4" />
          <circle cx="15" cy="20" r="6" fill="#1E293B" stroke="#0E1117" strokeWidth="1.2" />
          <circle cx="15" cy="20" r="4" fill="#34D399" />
          <polygon points="28,13 33,26 23,26" fill="#EF4444" stroke="#0E1117" strokeWidth="1" />
          <circle cx="28" cy="13" r="1.5" fill="#D4A359" />
        </g>
      )}

      {/* Armory Weapon & Armor Stall */}
      {tile === 'STALL_ARMORY' && (
        <g>
          <rect x="5" y="9" width="34" height="26" rx="3" fill="#6D4427" stroke="#1A1009" strokeWidth="1.4" />
          <rect x="7" y="11" width="30" height="7" fill="#991B1B" />
          <line x1="14" y1="20" x2="14" y2="33" stroke="#CBD5E1" strokeWidth="2.2" />
          <line x1="11" y1="29" x2="17" y2="29" stroke="#D4A359" strokeWidth="1.8" />
          <path d="M23 20 H33 V27 C33 31 28 33 28 33 C28 33 23 31 23 27 Z" fill="#475569" stroke="#D4A359" strokeWidth="1.2" />
        </g>
      )}

      {/* Arcane Reliquary Showcase */}
      {tile === 'RELIQUARY' && (
        <g>
          <rect x="6" y="8" width="32" height="28" rx="4" fill="#2A1D3D" stroke="#0E1117" strokeWidth="1.4" />
          <rect x="10" y="12" width="24" height="20" rx="2" fill="#171326" stroke="#C084FC" strokeWidth="1" />
          <polygon points="22,14 27,22 22,30 17,22" fill="#A855F7" />
          <circle cx="22" cy="22" r="2.2" fill="#FDE047" />
        </g>
      )}

      {/* Guild Bounty Board */}
      {tile === 'BOUNTY_BOARD' && (
        <g>
          <rect x="5" y="7" width="34" height="28" rx="2.5" fill="#623C20" stroke="#1A1008" strokeWidth="1.4" />
          <rect x="9" y="11" width="11" height="13" fill="#E8DCC4" />
          <rect x="23" y="12" width="11" height="10" fill="#DFCFAF" />
          <rect x="15" y="21" width="12" height="11" fill="#F1E6CE" />
          <circle cx="14" cy="12" r="1.4" fill="#DC2626" />
          <circle cx="28" cy="13" r="1.4" fill="#D4A359" />
        </g>
      )}

      {/* Tavern Oak Dining Table, Runner & Roast Platter */}
      {tile === 'TABLE' && (
        <g>
          <rect x="6" y="10" width="32" height="24" rx="4" fill="#734828" stroke="#1A100A" strokeWidth="1.5" />
          <rect x="16" y="10.5" width="12" height="23" fill="#7F1D1D" fillOpacity="0.85" />
          <line x1="6" y1="18" x2="38" y2="18" stroke="#4D2E18" strokeWidth="1" />
          <circle cx="14" cy="21" r="3.6" fill="#D4A359" stroke="#1A100A" strokeWidth="1" />
          <circle cx="22" cy="18" r="3" fill="#CBD5E1" stroke="#1A100A" strokeWidth="0.9" />
          <ellipse cx="30" cy="24" rx="4" ry="2.8" fill="#B45309" stroke="#1A100A" strokeWidth="0.9" />
        </g>
      )}

      {/* Astral Dungeon Gate Portal */}
      {tile === 'PORTAL_GATE' && (
        <g>
          <circle cx="22" cy="22" r="19" fill={pal.portalGlow} fillOpacity="0.24" />
          <path d="M8 38 V16 C8 8 36 8 36 16 V38 Z" fill="#0B0F1A" stroke={pal.carpetTrim} strokeWidth="2.2" />
          <ellipse cx="22" cy="23" rx="9" ry="11" fill={pal.portalGlow} fillOpacity="0.55" />
          <ellipse cx="22" cy="23" rx="4.5" ry="6.5" fill="#F8FAFC" fillOpacity="0.72" />
        </g>
      )}

      {/* Caravan Waystone Exit */}
      {tile === 'CARAVAN' && (
        <g>
          <rect x="6" y="10" width="32" height="24" rx="4" fill="#4D3422" stroke="#120C08" strokeWidth="1.4" />
          <circle cx="13" cy="32" r="5" fill="#2A1D13" stroke="#D4A359" strokeWidth="1.4" />
          <circle cx="31" cy="32" r="5" fill="#2A1D13" stroke="#D4A359" strokeWidth="1.4" />
          <path d="M9 22 C9 12 35 12 35 22 Z" fill="#D6C7A9" stroke="#1E1812" strokeWidth="1.2" />
        </g>
      )}

      {/* Armory / Garrison Weapon Rack */}
      {tile === 'WEAPON_RACK' && (
        <g>
          <rect x="4" y="6" width="36" height="32" rx="2.5" fill="#23160E" fillOpacity="0.65" />
          {/* Timber Frame */}
          <rect x="6" y="7" width="32" height="4" rx="1" fill="#5C3A21" stroke="#140C06" strokeWidth="1" />
          <rect x="6" y="31" width="32" height="4.5" rx="1" fill="#5C3A21" stroke="#140C06" strokeWidth="1" />
          {/* Broadsword, Halberd & Round Shield */}
          <line x1="12" y1="9" x2="12" y2="33" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="9" y1="26" x2="15" y2="26" stroke="#D4A359" strokeWidth="1.8" />
          <line x1="21" y1="6" x2="21" y2="34" stroke="#78350F" strokeWidth="2" />
          <path d="M19 6 L25 9 L21 15 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="0.9" />
          <circle cx="31" cy="21" r="6.5" fill="#334155" stroke="#D4A359" strokeWidth="1.4" />
          <circle cx="31" cy="21" r="2.2" fill="#D4A359" />
        </g>
      )}

      {/* Apothecary Alchemy Vial Shelf */}
      {tile === 'ALCHEMY_SHELF' && (
        <g>
          <rect x="4" y="4" width="36" height="36" rx="2.5" fill="#462C19" stroke="#120B05" strokeWidth="1.4" />
          <rect x="7" y="8" width="30" height="10" fill="#23150C" />
          <rect x="7" y="23" width="30" height="12" fill="#23150C" />
          {/* Top Shelf Glowing Elixirs */}
          <rect x="9" y="10" width="5" height="8" rx="1.5" fill="#34D399" stroke="#064E3B" strokeWidth="0.8" />
          <circle cx="19" cy="14" r="3.5" fill="#F43F5E" stroke="#4C0519" strokeWidth="0.8" />
          <polygon points="27,9 31,18 23,18" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="0.8" />
          <rect x="33" y="11" width="3" height="7" rx="1" fill="#FBBF24" />
          {/* Bottom Shelf Herbs & Amber Jars */}
          <rect x="9" y="26" width="6" height="9" rx="1" fill="#D97706" stroke="#451A03" strokeWidth="0.8" />
          <circle cx="21" cy="30" r="4" fill="#A855F7" stroke="#3B0764" strokeWidth="0.8" />
          <rect x="28" y="25" width="7" height="10" rx="1.5" fill="#10B981" fillOpacity="0.8" stroke="#064E3B" strokeWidth="0.8" />
        </g>
      )}

      {/* Glass-Topped Artifact Display Case */}
      {tile === 'DISPLAY_CASE' && (
        <g>
          <rect x="5" y="7" width="34" height="30" rx="3.5" fill="#3A2414" stroke="#140C07" strokeWidth="1.4" />
          <rect x="8" y="10" width="28" height="24" rx="2" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.2" />
          <path d="M10 13 L17 20 M24 13 L33 22" stroke="#E0F2FE" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
          {/* Crown / Ring / Chalice Relic inside */}
          <path d="M15 26 L17 17 L22 21 L27 17 L29 26 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1" />
          <circle cx="22" cy="15" r="2" fill="#C084FC" />
        </g>
      )}

      {/* Carved Oak Dining Bench */}
      {tile === 'DINING_BENCH' && (
        <g>
          <rect x="6" y="13" width="32" height="18" rx="3" fill="#633D22" stroke="#180F09" strokeWidth="1.4" />
          <rect x="8" y="15" width="28" height="11" rx="2" fill="#7D4E2D" />
          <line x1="12" y1="15" x2="12" y2="26" stroke="#4A2C16" strokeWidth="1.2" />
          <line x1="32" y1="15" x2="32" y2="26" stroke="#4A2C16" strokeWidth="1.2" />
          {/* Plaid Seat Cushion */}
          <rect x="15" y="16.5" width="14" height="8" rx="1.5" fill="#7F1D1D" stroke="#D4A359" strokeWidth="0.8" />
        </g>
      )}

      {/* Carved Timber Wardrobe */}
      {tile === 'WARDROBE' && (
        <g>
          <rect x="5" y="4" width="34" height="36" rx="3" fill="#4E2F1A" stroke="#120A05" strokeWidth="1.5" />
          <rect x="8" y="7" width="13" height="29" rx="1.5" fill="#633C22" stroke="#2D1B0E" strokeWidth="1" />
          <rect x="23" y="7" width="13" height="29" rx="1.5" fill="#633C22" stroke="#2D1B0E" strokeWidth="1" />
          <circle cx="19" cy="22" r="1.6" fill="#D4A359" />
          <circle cx="25" cy="22" r="1.6" fill="#D4A359" />
          <rect x="7" y="34" width="30" height="4" fill="#3B2212" />
        </g>
      )}

      {/* Craftsman / Artisan Workbench */}
      {tile === 'WORKBENCH' && (
        <g>
          <rect x="4" y="9" width="36" height="26" rx="2.5" fill="#5A3920" stroke="#140C07" strokeWidth="1.4" />
          <rect x="6" y="11" width="32" height="18" fill="#744B2B" />
          {/* Tools, Mallet & Blueprint Parchment */}
          <rect x="9" y="14" width="12" height="11" rx="1" fill="#EADEC4" stroke="#78350F" strokeWidth="0.7" />
          <line x1="26" y1="15" x2="34" y2="24" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="24" y="13" width="6" height="4" rx="1" fill="#475569" />
          <circle cx="31" cy="27" r="2.2" fill="#D4A359" />
        </g>
      )}

      {/* Scholar's Study Desk with Candle & Ledger */}
      {tile === 'STUDY_DESK' && (
        <g>
          <rect x="5" y="8" width="34" height="28" rx="3" fill="#52321C" stroke="#120A05" strokeWidth="1.4" />
          <rect x="8" y="11" width="28" height="20" rx="1.5" fill="#694226" />
          {/* Open Tome + Brass Inkwell */}
          <rect x="11" y="14" width="16" height="12" rx="1.2" fill="#F1E6CE" stroke="#475569" strokeWidth="0.9" />
          <line x1="19" y1="14" x2="19" y2="26" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="31" cy="16" r="3" fill="#F59E0B" className="animate-brazier-flicker" />
          <circle cx="31" cy="16" r="1.4" fill="#FEF08A" />
          <circle cx="31" cy="25" r="2.1" fill="#1E293B" stroke="#D4A359" strokeWidth="0.8" />
        </g>
      )}

      {/* Tall Brass Candelabra */}
      {tile === 'CANDELABRA' && (
        <g>
          <circle cx="22" cy="22" r="16" fill="#F59E0B" fillOpacity="0.16" className="animate-lantern-pulse" />
          <circle cx="22" cy="33" r="6" fill="#92400E" stroke="#1A1008" strokeWidth="1" />
          <rect x="20.5" y="16" width="3" height="17" fill="#D4A359" stroke="#451A03" strokeWidth="0.8" />
          <path d="M12 21 H32" stroke="#D4A359" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="13" y1="15" x2="13" y2="21" stroke="#F8FAFC" strokeWidth="2.2" />
          <line x1="22" y1="12" x2="22" y2="20" stroke="#F8FAFC" strokeWidth="2.4" />
          <line x1="31" y1="15" x2="31" y2="21" stroke="#F8FAFC" strokeWidth="2.2" />
          <circle cx="13" cy="12" r="2.2" fill="#F59E0B" className="animate-brazier-flicker" />
          <circle cx="22" cy="9.5" r="2.6" fill="#FDE047" className="animate-brazier-flicker" />
          <circle cx="31" cy="12" r="2.2" fill="#F59E0B" className="animate-brazier-flicker" />
        </g>
      )}

      {/* Ale Barrel Kegs */}
      {tile === 'BARREL_KEG' && (
        <g>
          <ellipse cx="16" cy="24" rx="9" ry="12" fill="#633D20" stroke="#180F09" strokeWidth="1.3" />
          <ellipse cx="16" cy="15" rx="7" ry="3.2" fill="#7D4F2D" stroke="#180F09" strokeWidth="1" />
          <path d="M7.5 21 Q16 23.5 24.5 21 M7.5 28 Q16 30.5 24.5 28" fill="none" stroke="#475569" strokeWidth="1.8" />
          <ellipse cx="30" cy="26" rx="8" ry="10.5" fill="#54331B" stroke="#180F09" strokeWidth="1.3" />
          <ellipse cx="30" cy="18" rx="6" ry="2.8" fill="#6E4425" stroke="#180F09" strokeWidth="1" />
          <path d="M22.5 24 Q30 26.2 37.5 24" fill="none" stroke="#475569" strokeWidth="1.6" />
        </g>
      )}

      {/* Botanical / Dyed Skein Drying Rack */}
      {tile === 'HERB_DRYER' && (
        <g>
          <line x1="8" y1="10" x2="8" y2="36" stroke="#4E2F1A" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="36" y1="10" x2="36" y2="36" stroke="#4E2F1A" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="6" y1="13" x2="38" y2="13" stroke="#6E4425" strokeWidth="2.8" strokeLinecap="round" />
          {/* Hanging dried herb bundles */}
          <path d="M14 14 L11 26 L17 26 Z" fill="#16A34A" stroke="#052E16" strokeWidth="0.9" />
          <path d="M22 14 L19 28 L25 28 Z" fill="#65A30D" stroke="#1A2E05" strokeWidth="0.9" />
          <path d="M30 14 L27 25 L33 25 Z" fill="#A855F7" stroke="#3B0764" strokeWidth="0.9" />
        </g>
      )}
    </svg>
  );
});

export interface BuildingWallCrestSvgProps {
  buildingId: TownBuildingId;
  townId: TownId;
  className?: string;
}

const CREST_LABELS: Record<TownBuildingId, { short: string; accent: string; plateTop: string; plateBot: string }> = {
  tavern: { short: 'TAVERN', accent: '#FBBF24', plateTop: '#4A2B18', plateBot: '#29170D' },
  guild_hall: { short: 'GUILD', accent: '#EAB308', plateTop: '#313B52', plateBot: '#1B2231' },
  forge: { short: 'FORGE', accent: '#F97316', plateTop: '#3D2722', plateBot: '#211412' },
  armory: { short: 'ARMORY', accent: '#93C5FD', plateTop: '#2E3A4D', plateBot: '#1A2230' },
  apothecary: { short: 'APOTH', accent: '#34D399', plateTop: '#1F3A32', plateBot: '#11221D' },
  reliquary: { short: 'RELIC', accent: '#C084FC', plateTop: '#32244A', plateBot: '#1B132B' },
  house_1: { short: 'ELDER', accent: '#FDE68A', plateTop: '#3E3326', plateBot: '#241D15' },
  house_2: { short: 'WEAVER', accent: '#F9A8D4', plateTop: '#3D2939', plateBot: '#231621' },
  house_3: { short: 'WATCH', accent: '#60A5FA', plateTop: '#263447', plateBot: '#151E2B' },
};

export const BuildingWallCrestSvg: React.FC<BuildingWallCrestSvgProps> = React.memo(({
  buildingId,
  townId,
  className = '',
}) => {
  const cfg = CREST_LABELS[buildingId];
  const stoneFrame = townId === 'silvermist' ? '#475C7D' : townId === 'emberforge' ? '#4F3E44' : '#4C5870';

  return (
    <svg viewBox="0 0 84 48" className={`w-full h-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.85)] ${className}`}>
      <defs>
        <linearGradient id={`crest_bg_${buildingId}_${townId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cfg.plateTop} />
          <stop offset="100%" stopColor={cfg.plateBot} />
        </linearGradient>
      </defs>

      {/* Carved Stone Escutcheon Embedded Into Building Masonry */}
      <path
        d="M8 4 H76 L80 10 V29 C80 37 54 44 42 46 C30 44 4 37 4 29 V10 Z"
        fill={stoneFrame}
        stroke="#0B0E14"
        strokeWidth="2"
      />
      <path
        d="M11 7 H73 L76 11.5 V28 C76 34.5 52 40.5 42 42.3 C32 40.5 8 34.5 8 28 V11.5 Z"
        fill={`url(#crest_bg_${buildingId}_${townId})`}
        stroke={cfg.accent}
        strokeWidth="1.5"
      />
      {/* Corner Stone Rivets */}
      <circle cx="13" cy="11" r="1.4" fill="#D4A359" />
      <circle cx="71" cy="11" r="1.4" fill="#D4A359" />

      {/* Emblem Artwork Centered Above Inscription */}
      {buildingId === 'tavern' && (
        <g>
          {/* Foaming Ale Tankard */}
          <rect x="34" y="13" width="13" height="14" rx="2" fill="#D4A359" stroke="#180E05" strokeWidth="1.2" />
          <path d="M47 16 H51 V24 H47" fill="none" stroke="#D4A359" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M33 13 C33 9 38 9 40 11 C43 8 48 10 47 13 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="0.8" />
        </g>
      )}
      {buildingId === 'guild_hall' && (
        <g>
          {/* Guild Crest Crown & Crossed Blades */}
          <line x1="30" y1="26" x2="54" y2="12" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="54" y1="26" x2="30" y2="12" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M33 24 L35 13 L42 18 L49 13 L51 24 Z" fill="#FBBF24" stroke="#451A03" strokeWidth="1.1" />
        </g>
      )}
      {buildingId === 'forge' && (
        <g>
          {/* Blacksmith Anvil & Hammer */}
          <path d="M29 21 H53 L50 26 H34 L31 23 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.1" />
          <rect x="36" y="25" width="12" height="3.5" fill="#64748B" />
          <line x1="37" y1="10" x2="47" y2="20" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="33" y="9" width="7" height="4.5" rx="1" transform="rotate(-35 36 11)" fill="#F97316" stroke="#0F172A" strokeWidth="0.9" />
        </g>
      )}
      {buildingId === 'armory' && (
        <g>
          {/* Heraldic Kite Shield & Broadsword */}
          <line x1="42" y1="8.5" x2="42" y2="29" stroke="#E2E8F0" strokeWidth="2.4" />
          <path d="M34 12 H50 V20 C50 25 42 28 42 28 C42 28 34 25 34 20 Z" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.3" />
          <path d="M42 14 V25 M37 19 H47" stroke="#F8FAFC" strokeWidth="1.4" />
        </g>
      )}
      {buildingId === 'apothecary' && (
        <g>
          {/* Emerald Potion Flask & Leaf */}
          <rect x="39" y="10" width="6" height="4" fill="#D4A359" />
          <path d="M40 14 L34 23 C33 26 35 28 39 28 H45 C49 28 51 26 50 23 L44 14 Z" fill="#10B981" stroke="#ECFDF5" strokeWidth="1.1" />
          <circle cx="40" cy="23" r="1.5" fill="#A7F3D0" />
          <circle cx="44.5" cy="21" r="1.1" fill="#A7F3D0" />
        </g>
      )}
      {buildingId === 'reliquary' && (
        <g>
          {/* Arcane Crystal & Astral Halo */}
          <circle cx="42" cy="19" r="9.5" fill="none" stroke="#C084FC" strokeOpacity="0.65" strokeWidth="1.1" strokeDasharray="2 2" />
          <polygon points="42,9.5 48.5,19 42,28.5 35.5,19" fill="#A855F7" stroke="#F5D0FE" strokeWidth="1.1" />
          <circle cx="42" cy="19" r="2.2" fill="#FDE047" />
        </g>
      )}
      {buildingId === 'house_1' && (
        <g>
          {/* Elder's Lamp & Scroll */}
          <rect x="33" y="14" width="18" height="12" rx="2" fill="#EADEC4" stroke="#78350F" strokeWidth="1.1" />
          <line x1="36" y1="18" x2="48" y2="18" stroke="#78350F" strokeWidth="1.2" />
          <line x1="36" y1="22" x2="45" y2="22" stroke="#78350F" strokeWidth="1.2" />
        </g>
      )}
      {buildingId === 'house_2' && (
        <g>
          {/* Weaver's Tapestry Loom & Spool */}
          <rect x="34" y="12" width="16" height="14" rx="1.5" fill="#9D174D" stroke="#F9A8D4" strokeWidth="1.1" />
          <path d="M36 16 H48 M36 20 H48 M42 13 V25" stroke="#FDE047" strokeWidth="1.1" />
        </g>
      )}
      {buildingId === 'house_3' && (
        <g>
          {/* Watch Tower Bell & Halberd */}
          <path d="M35 24 H49 L47 14 C46 11 38 11 37 14 Z" fill="#60A5FA" stroke="#EFF6FF" strokeWidth="1.1" />
          <circle cx="42" cy="26" r="2.2" fill="#FBBF24" />
        </g>
      )}

      {/* High-Contrast Engraved Plaque Banner */}
      <rect x="14" y="29" width="56" height="11.5" rx="2" fill="#0B0E14" fillOpacity="0.9" stroke={cfg.accent} strokeWidth="0.9" />
      <text
        x="42"
        y="37.2"
        textAnchor="middle"
        fill="#F5F0E3"
        fontSize="7.4"
        fontWeight="700"
        letterSpacing="0.8"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        {cfg.short}
      </text>
    </svg>
  );
});

