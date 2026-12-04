import React, { useEffect, useState } from 'react';
import { HERO_CLASS_PORTRAITS, HERO_PORTRAIT } from '../data/gameData';
import { EnemyArchetype, ItemCategory, OriginClassId } from '../types/game';
import { AnimatedMonsterSprite } from './AnimatedMonsterSprite';

export const TitleLockupSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Emberhearth: Tales of Glory"
  >
    <text
      x="2"
      y="48"
      fill="#F3ECE0"
      fontFamily="Cinzel, Georgia, serif"
      fontSize="40"
      fontWeight="700"
      letterSpacing="3"
    >
      EMBERHEARTH
    </text>
    {/* Hand-inked brass rule with diamond center flourish */}
    <path d="M4 62 H178 M194 62 H390" stroke="#D4A359" strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
    <polygon points="186,57 191,62 186,67 181,62" fill="#D4A359" fillOpacity="0.85" />
    <text
      x="4"
      y="88"
      fill="#D4A359"
      fontFamily="Cinzel, Georgia, serif"
      fontSize="16"
      fontWeight="600"
      letterSpacing="5"
    >
      TALES OF GLORY
    </text>
  </svg>
);

export const PolyhedralDieSvg: React.FC<{
  dieType: 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';
  value: number | string;
  accent?: 'gold' | 'crit' | 'fumble' | 'miss' | 'arcane';
  size?: number;
  rolling?: boolean;
  rollId?: string | number;
}> = ({ dieType, value, accent = 'gold', size = 56, rolling = false, rollId }) => {
  const maxSides =
    dieType === 'd20'
      ? 20
      : dieType === 'd12'
        ? 12
        : dieType === 'd10'
          ? 10
          : dieType === 'd8'
            ? 8
            : dieType === 'd6'
              ? 6
              : 4;

  const [displayValue, setDisplayValue] = useState<number | string>(value);
  const [settled, setSettled] = useState(!rolling);

  useEffect(() => {
    if (!rolling) {
      setDisplayValue(value);
      setSettled(true);
      return;
    }
    setSettled(false);
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      if (ticks >= 6) {
        window.clearInterval(timer);
        setDisplayValue(value);
        setSettled(true);
      } else {
        setDisplayValue(Math.floor(Math.random() * maxSides) + 1);
      }
    }, 62);
    return () => window.clearInterval(timer);
  }, [maxSides, rollId, rolling, value]);

  const palette = {
    gold: { stroke: '#D4A359', fill: '#1C222E', hi: '#FDE68A', text: '#EDE6D6' },
    crit: { stroke: '#F59E0B', fill: '#331E0E', hi: '#FEF08A', text: '#FDE68A' },
    fumble: { stroke: '#DC4C4C', fill: '#2B1418', hi: '#FCA5A5', text: '#FCA5A5' },
    miss: { stroke: '#64748B', fill: '#181E29', hi: '#94A3B8', text: '#94A3B8' },
    arcane: { stroke: '#5B8EC9', fill: '#152133', hi: '#93C5FD', text: '#BFDBFE' },
  }[accent];

  const animClass = rolling && !settled
    ? 'animate-dice-tumble'
    : settled && accent === 'crit'
      ? 'animate-dice-crit'
      : settled && accent === 'fumble'
        ? 'animate-dice-fumble'
        : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={animClass}
      aria-label={`${dieType} rolled ${value}`}
    >
      {/* Tabletop contact shadow */}
      <ellipse cx="32" cy="59" rx="18" ry="3.5" fill="#05070B" fillOpacity="0.65" />

      {dieType === 'd20' && (
        <>
          <polygon
            points="32,4 57,18 57,46 32,60 7,46 7,18"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.2"
          />
          {/* Top-left 3D specular bevel */}
          <polygon points="32,4 7,18 32,12 57,18" fill={palette.hi} fillOpacity="0.16" />
          {/* Bottom-right shadow bevel */}
          <polygon points="57,18 57,46 32,60 49,42" fill="#05070B" fillOpacity="0.32" />
          <polygon
            points="32,12 49,42 15,42"
            fill={palette.hi}
            fillOpacity="0.06"
            stroke={palette.stroke}
            strokeOpacity="0.52"
            strokeWidth="1.2"
          />
          <line x1="32" y1="4" x2="32" y2="12" stroke={palette.stroke} strokeOpacity="0.5" />
          <line x1="57" y1="18" x2="49" y2="42" stroke={palette.stroke} strokeOpacity="0.38" />
          <line x1="7" y1="18" x2="15" y2="42" stroke={palette.stroke} strokeOpacity="0.38" />
          <line x1="32" y1="60" x2="49" y2="42" stroke={palette.stroke} strokeOpacity="0.38" />
          <line x1="32" y1="60" x2="15" y2="42" stroke={palette.stroke} strokeOpacity="0.38" />
        </>
      )}
      {dieType === 'd12' && (
        <>
          <polygon
            points="32,5 54,19 50,47 32,59 14,47 10,19"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.2"
          />
          <polygon points="32,5 10,19 32,16 54,19" fill={palette.hi} fillOpacity="0.15" />
          <polygon
            points="32,16 45,26 40,42 24,42 19,26"
            fill={palette.hi}
            fillOpacity="0.06"
            stroke={palette.stroke}
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
        </>
      )}
      {(dieType === 'd10' || dieType === 'd8') && (
        <>
          <polygon
            points="32,5 56,32 32,59 8,32"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.2"
          />
          <polygon points="32,5 8,32 32,32" fill={palette.hi} fillOpacity="0.13" />
          <polygon points="56,32 32,59 32,32" fill="#05070B" fillOpacity="0.28" />
          <line x1="32" y1="5" x2="32" y2="59" stroke={palette.stroke} strokeOpacity="0.34" />
          <line x1="8" y1="32" x2="56" y2="32" stroke={palette.stroke} strokeOpacity="0.34" />
        </>
      )}
      {dieType === 'd6' && (
        <>
          <rect
            x="10"
            y="10"
            width="44"
            height="44"
            rx="7"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.2"
          />
          <rect x="13" y="13" width="38" height="10" rx="4" fill={palette.hi} fillOpacity="0.1" />
        </>
      )}
      {dieType === 'd4' && (
        <>
          <polygon
            points="32,7 57,53 7,53"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.2"
          />
          <polygon points="32,7 7,53 32,42" fill={palette.hi} fillOpacity="0.12" />
        </>
      )}
      <text
        x="32"
        y={dieType === 'd4' ? '43' : '37'}
        textAnchor="middle"
        fill={palette.text}
        fontFamily="JetBrains Mono, monospace"
        fontSize="16"
        fontWeight="700"
      >
        {displayValue}
      </text>
    </svg>
  );
};

export const MONSTER_ARTWORK: Partial<Record<EnemyArchetype, string>> = {
  goblin_skirmisher: '/src/assets/images/monster_goblin_skirmisher_1796138887783.jpg',
  crypt_skeleton: '/src/assets/images/monster_crypt_skeleton_1796138888278.jpg',
  mire_slime: '/src/assets/images/monster_mire_slime_1796139039316.jpg',
  cult_acolyte: '/src/assets/images/monster_cult_acolyte_1796138887679.jpg',
  stone_gargoyle: '/src/assets/images/monster_stone_gargoyle_1796138911706.jpg',
  shadow_stalker: '/src/assets/images/monster_shadow_stalker_1796138912857.jpg',
  bone_sovereign: '/src/assets/images/monster_bone_sovereign_1796138947499.jpg',
  abyssal_warden: '/src/assets/images/monster_abyssal_warden_1796138914154.jpg',
};

export type NpcPortraitKind = 'guildmaster' | 'merchant' | 'alchemist' | 'sage' | 'smith' | 'tavern';

export const NPC_ARTWORK: Record<NpcPortraitKind, string> = {
  guildmaster: '/src/assets/images/npc_guildmaster_vance_1796138866376.jpg',
  merchant: '/src/assets/images/npc_armorer_brun_1796138866925.jpg',
  smith: '/src/assets/images/npc_armorer_brun_1796138866925.jpg',
  alchemist: '/src/assets/images/npc_alchemist_miriel_1796138868050.jpg',
  sage: '/src/assets/images/npc_sage_evelyn_1796138868381.jpg',
  tavern: '/src/assets/images/npc_tavern_barnaby_1796138887639.jpg',
};

export const EnemySpriteSvg: React.FC<{
  archetype: EnemyArchetype;
  size?: number;
  variant?: 'enemy' | 'ally';
}> = ({ archetype, size = 36, variant = 'enemy' }) => {
  const isBoss = archetype === 'bone_sovereign' || archetype === 'abyssal_warden';
  const isAlly = variant === 'ally';
  const ringStroke = isAlly ? '#3E9B6F' : isBoss ? '#F59E0B' : '#D9534F';
  const innerStroke = isAlly ? '#A7F3D0' : isBoss ? '#FDE68A' : '#FCA5A5';

  return (
    <div
      style={{
        width: size,
        height: size,
        boxShadow: isBoss
          ? '0 0 10px rgba(245,158,11,0.45)'
          : isAlly
            ? '0 0 8px rgba(62,155,111,0.4)'
            : '0 2px 6px rgba(0,0,0,0.7)',
      }}
      className="relative rounded-full overflow-hidden shrink-0 bg-[#0D1017] flex items-center justify-center"
    >
      <AnimatedMonsterSprite
        archetype={archetype}
        size={Math.round(size * 0.9)}
        variant={variant}
        facing={isAlly ? 'right' : 'left'}
      />
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="30.3" fill="none" stroke="#0B0E14" strokeWidth="3.4" />
        <circle cx="32" cy="32" r="29" fill="none" stroke={ringStroke} strokeWidth="2.1" />
        <circle
          cx="32"
          cy="32"
          r="26.5"
          fill="none"
          stroke={innerStroke}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        {isBoss && (
          <polygon points="32,1 35,5.5 32,9 29,5.5" fill="#FDE68A" stroke="#120E08" strokeWidth="0.9" />
        )}
      </svg>
    </div>
  );
};

export const ItemIconSvg: React.FC<{ category: ItemCategory; className?: string; style?: React.CSSProperties }> = ({
  category,
  className = 'w-5 h-5',
  style,
}) => {
  let content = null;
  switch (category) {
    case 'MainHand':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full drop-shadow-[0_0_4px_rgba(212,163,89,0.5)]">
          <path d="M14.5 17.5L3 6V3h3l11.5 11.5z" fill="#94A3B8" fillOpacity="0.25" stroke="#E2E8F0" />
          <path d="M13 19l6-6" stroke="#D4A359" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 15l5 5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          <circle cx="11" cy="13" r="1" fill="#38BDF8" />
          <path d="M9 15L6 18" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
      break;
    case 'OffHand':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full drop-shadow-[0_0_4px_rgba(56,189,248,0.4)]">
          <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.8" />
          <path d="M12 7v10M8 12h8" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.5" fill="#D4A359" />
        </svg>
      );
      break;
    case 'Helm':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full">
          <path d="M5 14a7 7 0 0114 0v5h-4v-3H9v3H5v-5z" fill="#334155" stroke="#94A3B8" strokeWidth="1.8" />
          <path d="M12 4v7M9 14h6" stroke="#D4A359" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
      break;
    case 'Armor':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full">
          <path d="M6 4l3-1 3 2 3-2 3 1 2 4-3 2v10H7V10L4 8l2-4z" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.8" />
          <path d="M12 5v14M8 9l4 3 4-3" stroke="#D4A359" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
      break;
    case 'Boots':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full">
          <path d="M7 4v11l-2 3v2h13v-3l-4-2V4H7z" fill="#332211" stroke="#D4A359" strokeWidth="1.8" />
          <path d="M9 12h6" stroke="#94A3B8" strokeWidth="1.4" />
        </svg>
      );
      break;
    case 'Amulet':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full">
          <path d="M7 4a5 5 0 0010 0" stroke="#D4A359" strokeWidth="1.8" />
          <polygon points="12,10 16,15 12,20 8,15" fill="#38BDF8" stroke="#FDE68A" strokeWidth="1.5" />
        </svg>
      );
      break;
    case 'Ring':
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full">
          <circle cx="12" cy="14" r="6" fill="none" stroke="#D4A359" strokeWidth="2.2" />
          <polygon points="12,5 15,9 9,9" fill="#F43F5E" stroke="#FDE68A" strokeWidth="1.2" />
        </svg>
      );
      break;
    default:
      content = (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-full h-full">
          <path d="M9 3h6v3l3 4v8a2 2 0 01-2 2H8a2 2 0 01-2-2v-8l3-4V3z" fill="#1E293B" stroke="#D4A359" strokeWidth="1.8" />
          <path d="M7 14h10" stroke="#94A3B8" strokeWidth="1.5" />
        </svg>
      );
      break;
  }
  return (
    <div style={style} className={className}>
      {content}
    </div>
  );
};

const NPC_RING_PALETTE: Record<NpcPortraitKind, { outer: string; gem: string }> = {
  guildmaster: { outer: '#D4A359', gem: '#FDE68A' },
  merchant: { outer: '#C89B54', gem: '#FBBF24' },
  smith: { outer: '#EA580C', gem: '#FDBA74' },
  alchemist: { outer: '#3E9B6F', gem: '#6EE7B7' },
  sage: { outer: '#8B5CF6', gem: '#DDD6FE' },
  tavern: { outer: '#EAB354', gem: '#FEF08A' },
};

export const NpcPortraitSvg: React.FC<{
  who: NpcPortraitKind;
  className?: string;
  roundedFull?: boolean;
}> = ({ who, className = 'w-14 h-14', roundedFull = false }) => {
  const uid = React.useId();
  const [failed, setFailed] = useState(false);
  const src = NPC_ARTWORK[who] ?? NPC_ARTWORK.guildmaster;
  const palette = NPC_RING_PALETTE[who] ?? NPC_RING_PALETTE.guildmaster;

  if (!failed && src) {
    return (
      <div
        className={`relative overflow-hidden bg-[#121722] shrink-0 shadow-md ${
          roundedFull ? 'rounded-full' : 'rounded-xl'
        } ${className}`}
      >
        <img
          src={src}
          alt={who}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-[50%_26%] scale-[1.32]"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, transparent 56%, rgba(8,10,16,0.72) 100%)',
          }}
        />
        {roundedFull ? (
          <svg
            viewBox="0 0 64 64"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="30.2" fill="none" stroke="#0C0F16" strokeWidth="3.2" />
            <circle cx="32" cy="32" r="29" fill="none" stroke={palette.outer} strokeWidth="2.1" />
            <circle
              cx="32"
              cy="32"
              r="26.5"
              fill="none"
              stroke={palette.gem}
              strokeOpacity="0.48"
              strokeWidth="0.9"
            />
            <circle cx="32" cy="3.2" r="1.5" fill={palette.gem} />
          </svg>
        ) : (
          <svg
            viewBox="0 0 80 80"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <rect
              x="1.5"
              y="1.5"
              width="77"
              height="77"
              rx="11"
              fill="none"
              stroke="#0C0F16"
              strokeWidth="3"
            />
            <rect
              x="3"
              y="3"
              width="74"
              height="74"
              rx="9.5"
              fill="none"
              stroke={palette.outer}
              strokeWidth="1.8"
            />
          </svg>
        )}
      </div>
    );
  }

  if (who === 'guildmaster') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-label="Guildmaster Vance">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#263144" />
            <stop offset="100%" stopColor="#121722" />
          </radialGradient>
          <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E1C0A1" />
            <stop offset="100%" stopColor="#B88D6B" />
          </linearGradient>
        </defs>
        <rect width="80" height="80" rx={roundedFull ? 40 : 12} fill={`url(#${uid}-bg)`} />
        <path d="M12 80 C16 55 64 55 68 80 Z" fill="#5A222B" stroke="#10131A" strokeWidth="1.8" />
        <path d="M22 60 L40 70 L58 60" fill="none" stroke="#D4A359" strokeWidth="2" />
        <path d="M33 49 L47 49 L45 59 L35 59 Z" fill="#A67D5D" />
        <path
          d="M25 28 C25 18 55 18 55 28 L54 41 C54 48 47 54 40 54 C33 54 26 48 26 41 Z"
          fill={`url(#${uid}-skin)`}
          stroke="#10131A"
          strokeWidth="1.6"
        />
        <path d="M23 29 C24 14 56 14 57 29 C50 21 30 21 23 29 Z" fill="#94A3B8" stroke="#10131A" strokeWidth="1.4" />
        <path d="M26 40 Q40 57 54 40 L49 52 Q40 57 31 52 Z" fill="#CBD5E1" stroke="#1E293B" strokeWidth="1.2" />
        <path d="M29 31 L36 33" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        <path d="M51 31 L44 33" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        <circle cx="33" cy="35" r="2" fill="#1E293B" />
        <circle cx="47" cy="35" r="2" fill="#1E293B" />
        <line x1="45" y1="28" x2="50" y2="41" stroke="#993D3D" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className} aria-label="Merchant">
      <defs>
        <radialGradient id={`${uid}-mbg`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#263229" />
          <stop offset="100%" stopColor="#131915" />
        </radialGradient>
        <linearGradient id={`${uid}-mskin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E9CAA9" />
          <stop offset="100%" stopColor="#C49A75" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" rx={roundedFull ? 40 : 12} fill={`url(#${uid}-mbg)`} />
      <path d="M12 80 C16 55 64 55 68 80 Z" fill="#2A4A3B" stroke="#0F1411" strokeWidth="1.8" />
      <path d="M24 62 L40 69 L56 62" fill="none" stroke="#D4A359" strokeWidth="1.8" />
      <path
        d="M26 28 C26 19 54 19 54 28 L53 41 C53 48 47 53 40 53 C33 53 27 48 27 41 Z"
        fill={`url(#${uid}-mskin)`}
        stroke="#121613"
        strokeWidth="1.6"
      />
      <path d="M23 28 Q40 12 57 28 Q48 22 40 23 Q32 22 23 28 Z" fill="#6D4C32" stroke="#121613" strokeWidth="1.4" />
      <circle cx="33" cy="35" r="4" fill="#D4A359" fillOpacity="0.12" stroke="#D4A359" strokeWidth="1.5" />
      <circle cx="47" cy="35" r="4" fill="#D4A359" fillOpacity="0.12" stroke="#D4A359" strokeWidth="1.5" />
      <line x1="37" y1="35" x2="43" y2="35" stroke="#D4A359" strokeWidth="1.3" />
      <circle cx="33" cy="35" r="1.5" fill="#1E293B" />
      <circle cx="47" cy="35" r="1.5" fill="#1E293B" />
      <path d="M33 44 Q40 48 47 44" stroke="#6E442F" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
};

function resolveHeroPortraitSrc(
  armorStyle?: 'warden' | 'arcane' | 'shadow',
  classId?: OriginClassId
): string {
  if (armorStyle === 'arcane') return HERO_CLASS_PORTRAITS.chronomage;
  if (armorStyle === 'shadow') return HERO_CLASS_PORTRAITS.rift_stalker;
  if (armorStyle === 'warden') return HERO_CLASS_PORTRAITS.astral_blade;
  if (classId && HERO_CLASS_PORTRAITS[classId]) return HERO_CLASS_PORTRAITS[classId];
  return HERO_PORTRAIT;
}

export const ProtagonistAvatarSvg: React.FC<{
  appearance: {
    cloakColor: string;
    hairColor: string;
    sigilColor: string;
    skinTone?: string;
    hairStyle: 'swept' | 'hooded' | 'braided' | 'crest';
    armorStyle?: 'warden' | 'arcane' | 'shadow';
    mark: 'sigil' | 'scar' | 'circlet';
  };
  classId?: OriginClassId;
  variant?: 'portrait' | 'token';
  className?: string;
}> = ({ appearance, classId, variant = 'portrait', className = 'w-20 h-20' }) => {
  const uid = React.useId();
  const isToken = variant === 'token';
  const primarySrc = resolveHeroPortraitSrc(appearance.armorStyle, classId);
  const [imgSrc, setImgSrc] = useState(primarySrc);
  const [imgFailed, setImgFailed] = useState(false);

  React.useEffect(() => {
    setImgSrc(primarySrc);
    setImgFailed(false);
  }, [primarySrc]);

  const effectiveClass: OriginClassId =
    classId ??
    (appearance.armorStyle === 'arcane'
      ? 'chronomage'
      : appearance.armorStyle === 'shadow'
        ? 'rift_stalker'
        : 'astral_blade');

  if (isToken) {
    return (
      <div
        className={`relative overflow-hidden rounded-full bg-[#0C1018] shadow-lg ${className}`}
        style={{
          boxShadow: `0 0 12px ${appearance.sigilColor}55, inset 0 0 8px rgba(0,0,0,0.85)`,
        }}
        aria-label="Hero Map Token"
      >
        {!imgFailed ? (
          <img
            src={imgSrc}
            alt="Hero Token"
            referrerPolicy="no-referrer"
            onError={() => {
              if (imgSrc !== HERO_PORTRAIT) {
                setImgSrc(HERO_PORTRAIT);
              } else {
                setImgFailed(true);
              }
            }}
            className="w-full h-full object-cover object-top scale-115"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: `radial-gradient(circle, ${appearance.cloakColor}, #0B0E14)` }}
          />
        )}
        {/* Atmospheric sigil rim tint */}
        <div
          className="absolute inset-0 pointer-events-none mix-blend-soft-light opacity-55"
          style={{
            background: `radial-gradient(circle at 50% 25%, ${appearance.sigilColor}55, ${appearance.cloakColor}88 85%)`,
          }}
        />
        {/* Forged VTT Circular Medallion Ring */}
        <svg
          viewBox="0 0 64 64"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="30.5" fill="none" stroke="#14110C" strokeWidth="3" />
          <circle cx="32" cy="32" r="29.5" fill="none" stroke="#D4A359" strokeWidth="1.8" />
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            stroke={appearance.sigilColor}
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
          <circle cx="32" cy="3.2" r="1.4" fill={appearance.sigilColor} />
          <circle cx="32" cy="60.8" r="1.4" fill={appearance.sigilColor} />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0B0E14] select-none ${className}`}
      style={{
        boxShadow: `inset 0 0 18px rgba(0,0,0,0.85), 0 6px 20px rgba(0,0,0,0.55)`,
      }}
      aria-label="Illustrated Hero Character Sheet Portrait"
    >
      {/* Fallback Stylized Crest Gradient (if asset unavailable) */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${appearance.cloakColor} 0%, #141924 62%, #090C12 100%)`,
        }}
      />

      {/* High-Craft Hand-Inked Dark Fantasy Character Artwork */}
      {!imgFailed && (
        <img
          src={imgSrc}
          alt="Adventurer Character Sheet Portrait"
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== HERO_PORTRAIT) {
              setImgSrc(HERO_PORTRAIT);
            } else {
              setImgFailed(true);
            }
          }}
          className="relative z-0 w-full h-full object-cover object-top scale-[1.03]"
        />
      )}

      {/* Atmospheric Cloak & Rim-Lighting Glaze */}
      <div
        className="absolute inset-0 z-10 pointer-events-none mix-blend-color opacity-35"
        style={{
          background: `radial-gradient(circle at 50% 78%, ${appearance.cloakColor} 0%, transparent 72%)`,
        }}
      />
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 38%, transparent 52%, rgba(8,10,16,0.78) 100%)`,
        }}
      />
      <div
        className="absolute inset-0 z-10 pointer-events-none opacity-40 mix-blend-screen"
        style={{
          background: `radial-gradient(circle at 82% 20%, ${appearance.sigilColor}44 0%, transparent 45%)`,
        }}
      />

      {/* Professionally Illustrated D&D Character Sheet Medallion Frame */}
      <svg
        viewBox="0 0 120 132"
        preserveAspectRatio="none"
        className="absolute inset-0 z-20 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0CB85" />
            <stop offset="45%" stopColor="#C89548" />
            <stop offset="100%" stopColor="#6D4B1F" />
          </linearGradient>
          <linearGradient id={`${uid}-iron`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A3140" />
            <stop offset="100%" stopColor="#0E121A" />
          </linearGradient>
        </defs>

        {/* Outer Beveled Dark Iron & Burnished Brass Matting */}
        <rect
          x="1.5"
          y="1.5"
          width="117"
          height="129"
          rx="10"
          fill="none"
          stroke={`url(#${uid}-iron)`}
          strokeWidth="3"
        />
        <rect
          x="3.5"
          y="3.5"
          width="113"
          height="125"
          rx="8"
          fill="none"
          stroke={`url(#${uid}-brass)`}
          strokeWidth="1.8"
        />
        <rect
          x="6.5"
          y="6.5"
          width="107"
          height="119"
          rx="6"
          fill="none"
          stroke={appearance.sigilColor}
          strokeOpacity="0.38"
          strokeWidth="0.8"
        />

        {/* Sheet Frame Trim Variant (hairStyle-reactive architectural ornament) */}
        {appearance.hairStyle === 'hooded' && (
          <g stroke={`url(#${uid}-brass)`} fill="none">
            <path d="M8 22 Q12 8 28 7" strokeWidth="1.5" />
            <path d="M112 22 Q108 8 92 7" strokeWidth="1.5" />
            <path d="M8 110 Q12 124 28 125" strokeWidth="1.5" />
            <path d="M112 110 Q108 124 92 125" strokeWidth="1.5" />
          </g>
        )}

        {appearance.hairStyle === 'swept' && (
          <g stroke={`url(#${uid}-brass)`} fill="none" strokeLinecap="round">
            <path d="M7 24 C10 12 16 9 29 7" strokeWidth="1.7" />
            <path d="M113 24 C110 12 104 9 91 7" strokeWidth="1.7" />
            <path d="M12 16 L20 11" stroke={appearance.sigilColor} strokeWidth="1.1" />
            <path d="M108 16 L100 11" stroke={appearance.sigilColor} strokeWidth="1.1" />
          </g>
        )}

        {appearance.hairStyle === 'braided' && (
          <g fill={`url(#${uid}-brass)`}>
            <circle cx="10" cy="10" r="2.2" />
            <circle cx="110" cy="10" r="2.2" />
            <circle cx="10" cy="122" r="2.2" />
            <circle cx="110" cy="122" r="2.2" />
            <rect x="6" y="42" width="2" height="14" rx="1" opacity="0.8" />
            <rect x="112" y="42" width="2" height="14" rx="1" opacity="0.8" />
          </g>
        )}

        {appearance.hairStyle === 'crest' && (
          <g>
            <path
              d="M42 4 L52 10 L60 3 L68 10 L78 4"
              fill="none"
              stroke={`url(#${uid}-brass)`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon points="60,2 63,6.5 60,11 57,6.5" fill={appearance.sigilColor} />
          </g>
        )}

        {/* Mitered Corner Filigree Brackets */}
        <path d="M5 18 L5 5 L18 5" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="2.4" />
        <path d="M102 5 L115 5 L115 18" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="2.4" />
        <path d="M5 114 L5 127 L18 127" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="2.4" />
        <path d="M102 127 L115 127 L115 114" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="2.4" />

        {/* Heraldic Mark Accents */}
        {appearance.mark === 'circlet' && (
          <g>
            <path
              d="M44 8 Q60 13 76 8"
              fill="none"
              stroke={`url(#${uid}-brass)`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <polygon
              points="60,4 64.5,9.5 60,15 55.5,9.5"
              fill={appearance.sigilColor}
              stroke="#0C0F16"
              strokeWidth="1.1"
            />
            <circle cx="60" cy="9.5" r="1.4" fill="#FFF7E2" />
          </g>
        )}

        {appearance.mark === 'sigil' && (
          <g>
            <circle cx="101" cy="18" r="7" fill="#0B0E14" fillOpacity="0.65" stroke={appearance.sigilColor} strokeOpacity="0.7" strokeWidth="1" />
            <polygon
              points="101,12.5 103,16.5 106.5,18 103,19.5 101,23.5 99,19.5 95.5,18 99,16.5"
              fill={appearance.sigilColor}
            />
            <circle cx="101" cy="18" r="1.2" fill="#FFF8E6" />
          </g>
        )}

        {appearance.mark === 'scar' && (
          <g>
            {/* Crimson Oath Ribbon & Battle Notch */}
            <path
              d="M4 108 L26 128 L16 128 L4 117 Z"
              fill="#8B2632"
              stroke="#F0CB85"
              strokeWidth="0.9"
            />
            <line x1="12" y1="7" x2="17" y2="12" stroke="#0C0F16" strokeWidth="2" />
            <line x1="104" y1="118" x2="112" y2="110" stroke="#A63442" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}

        {/* Bottom-Center Engraved Class Escutcheon Medallion Clasp */}
        <g transform="translate(60, 118)">
          <path
            d="M-11,-7 L0,-11 L11,-7 L9,4 L0,10 L-9,4 Z"
            fill="#121722"
            stroke={`url(#${uid}-brass)`}
            strokeWidth="1.6"
          />
          {effectiveClass === 'astral_blade' && (
            <g stroke={appearance.sigilColor} strokeWidth="1.3" strokeLinecap="round" fill="none">
              <line x1="0" y1="-6.5" x2="0" y2="5.5" />
              <line x1="-4" y1="1" x2="4" y2="1" />
            </g>
          )}
          {effectiveClass === 'chronomage' && (
            <g stroke={appearance.sigilColor} strokeWidth="1.2" fill="none">
              <circle cx="0" cy="-0.5" r="4.5" />
              <circle cx="0" cy="-0.5" r="1.5" fill={appearance.sigilColor} />
            </g>
          )}
          {effectiveClass === 'rift_stalker' && (
            <g stroke={appearance.sigilColor} strokeWidth="1.3" strokeLinecap="round">
              <line x1="-4" y1="-5" x2="4" y2="4.5" />
              <line x1="4" y1="-5" x2="-4" y2="4.5" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};




