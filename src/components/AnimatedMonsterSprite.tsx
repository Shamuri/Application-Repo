import React from 'react';
import { ActorFacing, EnemyArchetype } from '../types/game';

interface AnimatedMonsterSpriteProps {
  archetype: EnemyArchetype;
  size?: number;
  facing?: ActorFacing;
  isAttacking?: boolean;
  chargingSpecial?: boolean;
  variant?: 'enemy' | 'ally';
  hp?: number;
  maxHp?: number;
  label?: string;
  className?: string;
}

export const AnimatedMonsterSprite: React.FC<AnimatedMonsterSpriteProps> = ({
  archetype,
  size = 44,
  facing = 'left',
  isAttacking = false,
  chargingSpecial = false,
  variant = 'enemy',
  hp,
  maxHp,
  label,
  className = '',
}) => {
  const isBoss = archetype === 'bone_sovereign' || archetype === 'abyssal_warden';
  const isAlly = variant === 'ally';
  const flipScale = facing === 'left' ? -1 : 1;
  const uid = React.useId();

  const showHpBar =
    typeof hp === 'number' && typeof maxHp === 'number' && maxHp > 0;
  const hpPct = showHpBar ? Math.max(0, Math.min(100, (hp! / maxHp!) * 100)) : 100;
  const hpColor = isAlly
    ? '#3E9B6F'
    : hpPct > 60
      ? '#DC4C4C'
      : hpPct > 30
        ? '#EAB354'
        : '#F87171';

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none pointer-events-none ${
        isAttacking ? 'animate-monster-lunge' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label={label ?? archetype.replace(/_/g, ' ')}
    >
      {/* Charged / Boss / Ally Aura */}
      {chargingSpecial && (
        <span
          className="absolute inset-0 rounded-full border-2 border-[#EF4444]/85 bg-[#EF4444]/15 animate-ping"
          aria-hidden="true"
        />
      )}
      {isAlly && (
        <span
          className="absolute inset-0.5 rounded-full border border-[#3E9B6F]/70 bg-[#3E9B6F]/10"
          aria-hidden="true"
        />
      )}
      {isBoss && !chargingSpecial && (
        <span
          className="absolute inset-0 rounded-full border border-[#F59E0B]/55 bg-[#F59E0B]/10 animate-pulse"
          aria-hidden="true"
        />
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        className="overflow-visible drop-shadow-[0_3px_5px_rgba(0,0,0,0.85)]"
      >
        <defs>
          <radialGradient id={`${uid}-slime`} cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="55%" stopColor="#2A9D68" />
            <stop offset="100%" stopColor="#0E4A32" />
          </radialGradient>
          <linearGradient id={`${uid}-bone`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1EAD7" />
            <stop offset="100%" stopColor="#B8AE94" />
          </linearGradient>
          <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8E9BAE" />
            <stop offset="100%" stopColor="#434D5E" />
          </linearGradient>
          <linearGradient id={`${uid}-abyss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#582236" />
            <stop offset="100%" stopColor="#1D0B14" />
          </linearGradient>
        </defs>

        {/* Ground Contact Shadow */}
        <ellipse
          cx="22"
          cy="39.5"
          rx={isBoss ? 14 : 11.5}
          ry="3.4"
          fill="#04060A"
          fillOpacity="0.72"
        />

        <g transform={`translate(${facing === 'left' ? 44 : 0}, 0) scale(${flipScale}, 1)`}>
          {archetype === 'goblin_skirmisher' && (
            <g className="animate-monster-breathe">
              {/* Striding Legs */}
              <g className="animate-stride-left">
                <rect x="16" y="29" width="4" height="8.5" rx="1.6" fill="#467349" stroke="#090D0A" strokeWidth="1" />
                <ellipse cx="18" cy="38" rx="3" ry="1.6" fill="#2A1D13" />
              </g>
              <g className="animate-stride-right">
                <rect x="23.5" y="29" width="4" height="8.5" rx="1.6" fill="#3B623E" stroke="#090D0A" strokeWidth="1" />
                <ellipse cx="25.5" cy="38" rx="3" ry="1.6" fill="#2A1D13" />
              </g>
              {/* Ragged Hide Vest */}
              <path d="M14 19 L29 19 L31 30 L13 30 Z" fill="#5D3A21" stroke="#0B0E12" strokeWidth="1.2" />
              <line x1="15" y1="26" x2="29" y2="26" stroke="#D4A359" strokeWidth="1.3" />
              {/* Jagged Cleaver Arm */}
              <g className="animate-monster-weapon">
                <rect x="27" y="20" width="3.8" height="7.5" rx="1.5" fill="#528656" stroke="#090D0A" strokeWidth="0.9" />
                <path d="M30 25 L38 14 L40 20 L31 27 Z" fill="#CBD5E1" stroke="#0F141A" strokeWidth="1.1" />
              </g>
              {/* Pointed Ears & Grinning Skullcap */}
              <polygon points="10,12 17,15 15,19" fill="#4A7A4E" stroke="#090D0A" strokeWidth="1" />
              <polygon points="33,12 26,15 28,19" fill="#5E9462" stroke="#090D0A" strokeWidth="1" />
              <circle cx="22" cy="16.5" r="6.2" fill="#5E9462" stroke="#090D0A" strokeWidth="1.2" />
              <path d="M16 14 Q22 9 28 14" fill="#3F2817" stroke="#090D0A" strokeWidth="1" />
              {/* Glowing Amber Eyes */}
              <g className="animate-monster-eye">
                <circle cx="23.5" cy="16" r="1.4" fill="#FACC15" />
                <circle cx="26.5" cy="16" r="1.3" fill="#FACC15" />
              </g>
              <path d="M20 20 Q24 22.5 27 19.5" stroke="#111" strokeWidth="1.2" fill="none" />
            </g>
          )}

          {archetype === 'crypt_skeleton' && (
            <g className="animate-monster-breathe">
              {/* Skeletal Femurs */}
              <g className="animate-stride-left">
                <rect x="17" y="28" width="2.8" height="9.5" rx="1" fill={`url(#${uid}-bone)`} stroke="#111318" strokeWidth="0.9" />
              </g>
              <g className="animate-stride-right">
                <rect x="24" y="28" width="2.8" height="9.5" rx="1" fill={`url(#${uid}-bone)`} stroke="#111318" strokeWidth="0.9" />
              </g>
              {/* Tattered Crypt Shroud & Ribcage */}
              <path d="M13 18 L10 33 L28 32 L27 18 Z" fill="#2A2433" stroke="#0B0D12" strokeWidth="1" />
              <rect x="16.5" y="18.5" width="10.5" height="9.5" rx="2" fill={`url(#${uid}-bone)`} stroke="#141720" strokeWidth="1.1" />
              <line x1="18" y1="21.5" x2="25.5" y2="21.5" stroke="#1E222E" strokeWidth="1.1" />
              <line x1="18" y1="24.5" x2="25.5" y2="24.5" stroke="#1E222E" strokeWidth="1.1" />
              {/* Shield Offhand */}
              <path d="M10 19 H16 V26 C16 29 13 30.5 13 30.5 C13 30.5 10 29 10 26 Z" fill="#475569" stroke="#94A3B8" strokeWidth="1.1" />
              {/* Rusty Broadsword Arm */}
              <g className="animate-monster-weapon">
                <rect x="27" y="19" width="2.6" height="8" rx="1" fill={`url(#${uid}-bone)`} stroke="#111318" strokeWidth="0.9" />
                <line x1="29" y1="26" x2="38" y2="12" stroke="#B4BECB" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="27" y1="23.5" x2="32" y2="25.5" stroke="#92400E" strokeWidth="2" />
              </g>
              {/* Skull & Glowing Red Eye Sockets */}
              <circle cx="22" cy="12.5" r="5.8" fill={`url(#${uid}-bone)`} stroke="#111318" strokeWidth="1.2" />
              <rect x="19" y="16" width="6.5" height="3" rx="0.8" fill={`url(#${uid}-bone)`} stroke="#111318" strokeWidth="0.9" />
              <g className="animate-monster-eye">
                <circle cx="23.2" cy="12.3" r="1.4" fill="#EF4444" />
                <circle cx="26.2" cy="12.3" r="1.3" fill="#EF4444" />
              </g>
            </g>
          )}

          {archetype === 'mire_slime' && (
            <g className="animate-monster-slime">
              {/* Outer Gelatinous Dome */}
              <path
                d="M7 36 Q5 17 22 12 Q39 17 37 36 Q22 40 7 36 Z"
                fill={`url(#${uid}-slime)`}
                fillOpacity="0.92"
                stroke="#0A281B"
                strokeWidth="1.6"
              />
              {/* Floating Bone/Orb Nucleus + Caustic Bubbles */}
              <circle cx="22" cy="24" r="4.8" fill="#064E3B" fillOpacity="0.55" />
              <circle cx="16" cy="22" r="2.2" fill="#A7F3D0" fillOpacity="0.85" />
              <circle cx="28" cy="27" r="1.9" fill="#D1FAE5" fillOpacity="0.8" />
              <circle cx="23" cy="17" r="1.5" fill="#ECFDF5" fillOpacity="0.9" />
              {/* Ooze Eyes */}
              <g className="animate-monster-eye">
                <circle cx="24" cy="22.5" r="1.6" fill="#FEF08A" />
                <circle cx="29.5" cy="23" r="1.4" fill="#FEF08A" />
              </g>
            </g>
          )}

          {archetype === 'cult_acolyte' && (
            <g className="animate-monster-breathe">
              {/* Crimson & Obsidian Ritual Robes */}
              <path d="M12 37 L15 16 L29 16 L32 37 Q22 39 12 37 Z" fill="#5B1B29" stroke="#11090E" strokeWidth="1.3" />
              <path d="M19 17 L25 17 L27 37 H17 Z" fill="#320E18" />
              <line x1="22" y1="19" x2="22" y2="35" stroke="#D4A359" strokeWidth="1.1" strokeDasharray="2 2" />
              {/* Flame Conjuring Staff */}
              <g className="animate-monster-weapon">
                <line x1="30" y1="36" x2="35" y2="11" stroke="#451A03" strokeWidth="2.1" strokeLinecap="round" />
                <circle cx="35.3" cy="9.5" r="3.2" fill="#F97316" fillOpacity="0.85" />
                <circle cx="35.3" cy="9.5" r="1.6" fill="#FEF08A" />
              </g>
              {/* Deep Pointed Cult Hood */}
              <path d="M14.5 17 C14 7 22 4 29.5 17 Z" fill="#461320" stroke="#11090E" strokeWidth="1.2" />
              <ellipse cx="23" cy="13.8" rx="4.2" ry="3.6" fill="#0F0911" />
              <g className="animate-monster-eye">
                <circle cx="22.5" cy="13.8" r="1.3" fill="#F59E0B" />
                <circle cx="25.5" cy="13.8" r="1.2" fill="#F59E0B" />
              </g>
            </g>
          )}

          {archetype === 'stone_gargoyle' && (
            <g className="animate-monster-breathe">
              {/* Articulated Stone Bat Wings */}
              <g className="animate-monster-wing-l">
                <path d="M16 19 L4 8 L7 23 L14 26 Z" fill="#4B5563" stroke="#0F172A" strokeWidth="1.2" />
              </g>
              <g className="animate-monster-wing-r">
                <path d="M27 19 L39 8 L36 23 L29 26 Z" fill="#64748B" stroke="#0F172A" strokeWidth="1.2" />
              </g>
              {/* Clawed Legs */}
              <g className="animate-stride-left">
                <rect x="16" y="29" width="4.4" height="8" rx="1.4" fill="#475569" stroke="#0F172A" strokeWidth="1.1" />
              </g>
              <g className="animate-stride-right">
                <rect x="23.5" y="29" width="4.4" height="8" rx="1.4" fill="#64748B" stroke="#0F172A" strokeWidth="1.1" />
              </g>
              {/* Chiseled Granite Torso */}
              <polygon points="15,17 29,17 27,31 17,31" fill={`url(#${uid}-stone)`} stroke="#0F172A" strokeWidth="1.3" />
              {/* Horned Gargoyle Head */}
              <polygon points="16,7 19,12 15,13" fill="#334155" stroke="#0F172A" strokeWidth="0.9" />
              <polygon points="28,7 25,12 29,13" fill="#334155" stroke="#0F172A" strokeWidth="0.9" />
              <polygon points="16,11 28,11 26.5,19 17.5,19" fill={`url(#${uid}-stone)`} stroke="#0F172A" strokeWidth="1.2" />
              <g className="animate-monster-eye">
                <circle cx="21" cy="14.5" r="1.4" fill="#F43F5E" />
                <circle cx="25" cy="14.5" r="1.4" fill="#F43F5E" />
              </g>
            </g>
          )}

          {archetype === 'shadow_stalker' && (
            <g className="animate-monster-breathe">
              {/* Wispy Shadow Cloak Tentacles */}
              <path
                d="M11 37 Q13 13 22 9 Q31 13 33 37 L28 33 L22 38 L16 33 Z"
                fill="#1E1633"
                stroke="#07050D"
                strokeWidth="1.3"
              />
              {/* Twin Violet Shadow Daggers */}
              <g className="animate-monster-weapon">
                <path d="M27 25 L38 17 L32 27 Z" fill="#C084FC" stroke="#09070F" strokeWidth="1" />
              </g>
              <path d="M17 25 L7 21 L15 28 Z" fill="#9333EA" stroke="#09070F" strokeWidth="1" />
              {/* Mask & Slanted Violet Eyes */}
              <circle cx="22" cy="14" r="5.5" fill="#130D22" stroke="#4C1D95" strokeWidth="1" />
              <g className="animate-monster-eye">
                <polygon points="21.5,13.5 25,14.5 21.5,15.5" fill="#D8B4FE" />
                <polygon points="27.5,13.5 25.5,14.5 27.5,15.5" fill="#D8B4FE" />
              </g>
            </g>
          )}

          {archetype === 'mimic' && (
            <g className="animate-monster-breathe">
              {/* Iron-Banded Lower Chest */}
              <rect x="8" y="21" width="28" height="15" rx="3" fill="#6E3D1C" stroke="#120B06" strokeWidth="1.4" />
              <rect x="11" y="21" width="3" height="15" fill="#64748B" />
              <rect x="30" y="21" width="3" height="15" fill="#64748B" />
              <rect x="19" y="22" width="6" height="4" rx="1" fill="#D4A359" stroke="#120B06" strokeWidth="0.9" />
              {/* Slithering Crimson Tongue */}
              <path d="M20 23 Q28 32 35 28" stroke="#E11D48" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              {/* Snapping Hinged Top Lid & Fangs */}
              <g className="animate-monster-jaw">
                <path d="M8 20 L11 10 Q22 7 33 10 L36 18 Z" fill="#8C5026" stroke="#120B06" strokeWidth="1.4" />
                <path
                  d="M10 20 L13 24 L16 20 L19 24 L22 20 L25 24 L28 20 L31 24 L34 20"
                  fill="#F8FAFC"
                  stroke="#120B06"
                  strokeWidth="0.8"
                />
                <g className="animate-monster-eye">
                  <circle cx="17" cy="14" r="1.8" fill="#FACC15" />
                  <circle cx="27" cy="14" r="1.8" fill="#FACC15" />
                </g>
              </g>
            </g>
          )}

          {(archetype === 'bone_sovereign' || archetype === 'abyssal_warden') && (
            <g className="animate-monster-breathe">
              {/* Sovereign Boss Wings / Mantle */}
              <g className="animate-monster-wing-l">
                <path
                  d="M14 18 L3 10 L7 28 L14 27 Z"
                  fill={archetype === 'bone_sovereign' ? '#4C1D24' : '#311022'}
                  stroke="#09070B"
                  strokeWidth="1.2"
                />
              </g>
              <g className="animate-monster-wing-r">
                <path
                  d="M30 18 L41 10 L37 28 L30 27 Z"
                  fill={archetype === 'bone_sovereign' ? '#4C1D24' : '#311022'}
                  stroke="#09070B"
                  strokeWidth="1.2"
                />
              </g>
              {/* Armored Greaves */}
              <g className="animate-stride-left">
                <rect x="16" y="29" width="4.8" height="9" rx="1.6" fill="#1E2430" stroke="#090C11" strokeWidth="1" />
              </g>
              <g className="animate-stride-right">
                <rect x="23" y="29" width="4.8" height="9" rx="1.6" fill="#2A3242" stroke="#090C11" strokeWidth="1" />
              </g>
              {/* Royal Cuirass */}
              <rect
                x="14"
                y="17"
                width="16"
                height="13.5"
                rx="3"
                fill={archetype === 'bone_sovereign' ? '#3E1C28' : `url(#${uid}-abyss)`}
                stroke="#D4A359"
                strokeWidth="1.2"
              />
              {/* Great Greatsword / Halberd */}
              <g className="animate-monster-weapon">
                <line x1="30" y1="26" x2="40" y2="7" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="27.5" y1="23" x2="33.5" y2="26" stroke="#F59E0B" strokeWidth="2.3" strokeLinecap="round" />
              </g>
              {/* Horned Crown & Sovereign Skull/Visor */}
              <polygon points="14,10 18,4 22,8.5 26,4 30,10" fill="#F59E0B" stroke="#1A1206" strokeWidth="1" />
              <circle
                cx="22"
                cy="13"
                r="6.2"
                fill={archetype === 'bone_sovereign' ? `url(#${uid}-bone)` : '#2C1220'}
                stroke="#0B0E14"
                strokeWidth="1.3"
              />
              <g className="animate-monster-eye">
                <circle cx="23.4" cy="13" r="1.5" fill={archetype === 'bone_sovereign' ? '#EF4444' : '#F43F5E'} />
                <circle cx="26.6" cy="13" r="1.4" fill={archetype === 'bone_sovereign' ? '#EF4444' : '#F43F5E'} />
              </g>
            </g>
          )}
        </g>
      </svg>

      {showHpBar && (
        <div className="w-8 h-1.5 bg-[#090C12]/90 border border-[#1E2534] rounded-full overflow-hidden -mt-1.5 z-10">
          <div
            className="h-full transition-all duration-200"
            style={{ width: `${hpPct}%`, backgroundColor: hpColor }}
          />
        </div>
      )}
    </div>
  );
};
