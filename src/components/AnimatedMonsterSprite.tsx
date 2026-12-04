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
      {/* Charged / Boss / Ally Glow Aura */}
      {chargingSpecial && (
        <span
          className="absolute inset-0 rounded-full border-2 border-[#EF4444]/90 bg-[#EF4444]/20 animate-ping"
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
          className="absolute inset-0 rounded-full border border-[#F59E0B]/60 bg-[#F59E0B]/10 animate-pulse"
          aria-hidden="true"
        />
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        className="overflow-visible drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]"
      >
        <defs>
          <radialGradient id={`${uid}-slime`} cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="35%" stopColor="#34D399" />
            <stop offset="75%" stopColor="#059669" />
            <stop offset="100%" stopColor="#022C22" />
          </radialGradient>
          <linearGradient id={`${uid}-bone`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F0E1" />
            <stop offset="60%" stopColor="#D4CBB6" />
            <stop offset="100%" stopColor="#8F8571" />
          </linearGradient>
          <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="50%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={`${uid}-abyss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6B1D2F" />
            <stop offset="65%" stopColor="#2A0B14" />
            <stop offset="100%" stopColor="#0E0307" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#D4A359" />
            <stop offset="100%" stopColor="#784F17" />
          </linearGradient>
          <linearGradient id={`${uid}-shadow`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B2667" />
            <stop offset="60%" stopColor="#1B1133" />
            <stop offset="100%" stopColor="#080410" />
          </linearGradient>
        </defs>

        {/* Contact Shadow */}
        <ellipse
          cx="22"
          cy="39.8"
          rx={isBoss ? 15 : 12}
          ry="3.5"
          fill="#04060A"
          fillOpacity="0.75"
        />

        <g transform={`translate(${facing === 'left' ? 44 : 0}, 0) scale(${flipScale}, 1)`}>
          {archetype === 'goblin_skirmisher' && (
            <g className="animate-monster-breathe">
              {/* Sinewy Legs with Studded Wraps */}
              <g className="animate-stride-left">
                <rect x="15.8" y="28.5" width="4.4" height="9" rx="1.6" fill="#3D6640" stroke="#070A07" strokeWidth="1" />
                <rect x="15.6" y="32" width="4.8" height="2" rx="0.6" fill="#24170F" />
                <ellipse cx="18" cy="38" rx="3.2" ry="1.6" fill="#1C110A" />
              </g>
              <g className="animate-stride-right">
                <rect x="23.4" y="28.5" width="4.4" height="9" rx="1.6" fill="#345436" stroke="#070A07" strokeWidth="1" />
                <rect x="23.2" y="32" width="4.8" height="2" rx="0.6" fill="#24170F" />
                <ellipse cx="25.5" cy="38" rx="3.2" ry="1.6" fill="#1C110A" />
              </g>

              {/* Banded Leather Vest & Spiked Buckle */}
              <path d="M13.5 18.5 L29.5 18.5 L31.5 30 L12.5 30 Z" fill="#4A2E1A" stroke="#070A07" strokeWidth="1.2" />
              <line x1="14" y1="24" x2="30" y2="24" stroke="#D4A359" strokeWidth="1.2" strokeDasharray="3 1.5" />
              <line x1="14" y1="28" x2="30" y2="28" stroke="#1D120B" strokeWidth="1.6" />
              <circle cx="21.5" cy="28" r="1.2" fill="#D4A359" />

              {/* Jagged Rusted Cleaver Arm */}
              <g className="animate-monster-weapon">
                <rect x="27.5" y="19" width="4.2" height="8" rx="1.6" fill="#467349" stroke="#070A07" strokeWidth="0.9" />
                <path d="M30 24 L39 12 L41 18 L32 27 Z" fill="#94A3B8" stroke="#0A0F14" strokeWidth="1.1" />
                <line x1="32" y1="22" x2="37" y2="15" stroke="#B45309" strokeWidth="1.2" />
              </g>

              {/* Pointed Ears & War-Painted Skull */}
              <polygon points="9,11 16,15 14,19" fill="#3D6640" stroke="#070A07" strokeWidth="1.1" />
              <polygon points="34,11 27,15 29,19" fill="#528355" stroke="#070A07" strokeWidth="1.1" />
              <circle cx="22" cy="16.5" r="6.4" fill="#528355" stroke="#070A07" strokeWidth="1.2" />
              <path d="M15.5 14 Q22 8 28.5 14" fill="#352011" stroke="#070A07" strokeWidth="1" />
              <path d="M20 15 L24 15" stroke="#991B1B" strokeWidth="1.2" />

              {/* Glowing Amber Eyes with Slit Pupils */}
              <g className="animate-monster-eye">
                <circle cx="23.5" cy="16" r="1.5" fill="#FACC15" />
                <line x1="23.5" y1="15" x2="23.5" y2="17" stroke="#1D120B" strokeWidth="0.6" />
                <circle cx="26.8" cy="16" r="1.4" fill="#FACC15" />
                <line x1="26.8" y1="15" x2="26.8" y2="17" stroke="#1D120B" strokeWidth="0.6" />
              </g>
              <path d="M19.5 20.2 Q24 23 27.5 19.8" stroke="#0A0F0A" strokeWidth="1.3" fill="none" />
              <polygon points="21,20 22,22 23,20" fill="#EDE6D6" />
              <polygon points="25,20 26,22 27,20" fill="#EDE6D6" />
            </g>
          )}

          {archetype === 'crypt_skeleton' && (
            <g className="animate-monster-breathe">
              {/* Skeletal Legs with Bone Shading */}
              <g className="animate-stride-left">
                <rect x="16.8" y="28" width="3" height="9.8" rx="1.2" fill={`url(#${uid}-bone)`} stroke="#0A0D12" strokeWidth="0.9" />
                <circle cx="18.3" cy="33" r="1.2" fill="#554E41" />
              </g>
              <g className="animate-stride-right">
                <rect x="24" y="28" width="3" height="9.8" rx="1.2" fill={`url(#${uid}-bone)`} stroke="#0A0D12" strokeWidth="0.9" />
                <circle cx="25.5" cy="33" r="1.2" fill="#554E41" />
              </g>

              {/* Tattered Shroud & Detailed Ribcage */}
              <path d="M12.5 17.5 L9 33.5 L28.5 32.5 L27 17.5 Z" fill="#201C29" stroke="#080B10" strokeWidth="1.1" />
              <rect x="16" y="18" width="11.5" height="10" rx="2.5" fill={`url(#${uid}-bone)`} stroke="#0A0D12" strokeWidth="1.2" />
              <line x1="17.5" y1="20.8" x2="26" y2="20.8" stroke="#18151D" strokeWidth="1.3" strokeLinecap="round" />
              <line x1="17.5" y1="23.6" x2="26" y2="23.6" stroke="#18151D" strokeWidth="1.3" strokeLinecap="round" />
              <line x1="17.5" y1="26.4" x2="26" y2="26.4" stroke="#18151D" strokeWidth="1.3" strokeLinecap="round" />

              {/* Rusted Iron Shield */}
              <path d="M9.5 18.5 H16.5 V26 C16.5 29.5 13 31 13 31 C13 31 9.5 29.5 9.5 26 Z" fill="#3D4554" stroke="#64748B" strokeWidth="1.1" />
              <circle cx="13" cy="24.5" r="1.8" fill="#B45309" />

              {/* Skeletal Arm & Ancient Runic Broadsword */}
              <g className="animate-monster-weapon">
                <rect x="27" y="18.5" width="2.8" height="8.5" rx="1.2" fill={`url(#${uid}-bone)`} stroke="#0A0D12" strokeWidth="0.9" />
                <line x1="29.5" y1="26" x2="38.5" y2="10" stroke="#CBD5E1" strokeWidth="2.6" strokeLinecap="round" />
                <line x1="27" y1="23.5" x2="33" y2="25.5" stroke="#92400E" strokeWidth="2.2" />
                <line x1="31" y1="22" x2="36" y2="13" stroke="#DC2626" strokeWidth="0.8" />
              </g>

              {/* Skull with Suture Cracks & Burning Crimson Eye Sockets */}
              <circle cx="22" cy="12.2" r="6" fill={`url(#${uid}-bone)`} stroke="#0A0D12" strokeWidth="1.2" />
              <path d="M21 7 L22 10 L20.5 12" stroke="#483F32" strokeWidth="0.7" fill="none" />
              <rect x="18.8" y="16" width="6.6" height="3.2" rx="0.9" fill={`url(#${uid}-bone)`} stroke="#0A0D12" strokeWidth="0.9" />
              <line x1="20.5" y1="16" x2="20.5" y2="19.2" stroke="#0A0D12" strokeWidth="0.8" />
              <line x1="22" y1="16" x2="22" y2="19.2" stroke="#0A0D12" strokeWidth="0.8" />
              <line x1="23.5" y1="16" x2="23.5" y2="19.2" stroke="#0A0D12" strokeWidth="0.8" />
              <g className="animate-monster-eye">
                <circle cx="23.3" cy="12" r="1.5" fill="#EF4444" />
                <circle cx="23.3" cy="12" r="0.6" fill="#FCA5A5" />
                <circle cx="26.4" cy="12" r="1.4" fill="#EF4444" />
                <circle cx="26.4" cy="12" r="0.6" fill="#FCA5A5" />
              </g>
            </g>
          )}

          {archetype === 'mire_slime' && (
            <g className="animate-monster-slime">
              {/* Multi-Layer Translucent Ooze Dome */}
              <path
                d="M6 36 Q4 15 22 11 Q40 15 38 36 Q22 41 6 36 Z"
                fill={`url(#${uid}-slime)`}
                fillOpacity="0.94"
                stroke="#042217"
                strokeWidth="1.8"
              />
              <path
                d="M10 33 Q12 18 22 15 Q32 18 34 33"
                fill="none"
                stroke="#A7F3D0"
                strokeOpacity="0.45"
                strokeWidth="1.4"
              />

              {/* Suspended Skeletal Remains Floating in Caustic Core */}
              <circle cx="22" cy="24" r="5" fill="#064E3B" fillOpacity="0.65" />
              <circle cx="22" cy="24" r="2.8" fill={`url(#${uid}-bone)`} stroke="#022C22" strokeWidth="0.7" />
              <line x1="18" y1="28" x2="26" y2="28" stroke="#EDE6D6" strokeWidth="1.2" strokeLinecap="round" />

              {/* Caustic Surface Bubbles with Specular Highlight */}
              <circle cx="15" cy="21" r="2.5" fill="#A7F3D0" fillOpacity="0.85" />
              <circle cx="15.8" cy="20.2" r="0.8" fill="#FFFFFF" />
              <circle cx="29" cy="26" r="2.2" fill="#D1FAE5" fillOpacity="0.8" />
              <circle cx="29.6" cy="25.4" r="0.7" fill="#FFFFFF" />
              <circle cx="24" cy="16" r="1.6" fill="#ECFDF5" fillOpacity="0.9" />

              {/* Ooze Eyes with Toxic Gaze */}
              <g className="animate-monster-eye">
                <circle cx="24.5" cy="22.5" r="1.8" fill="#FEF08A" stroke="#064E3B" strokeWidth="0.6" />
                <circle cx="30" cy="23" r="1.5" fill="#FEF08A" stroke="#064E3B" strokeWidth="0.6" />
              </g>
            </g>
          )}

          {archetype === 'cult_acolyte' && (
            <g className="animate-monster-breathe">
              {/* Crimson & Obsidian Occult Ritual Robes */}
              <path d="M11 37.5 L14.5 15.5 L29.5 15.5 L33 37.5 Q22 40 11 37.5 Z" fill={`url(#${uid}-abyss)`} stroke="#0B0609" strokeWidth="1.4" />
              <path d="M19 16.5 L25 16.5 L27.5 37.5 H16.5 Z" fill="#24070F" />
              <line x1="22" y1="18" x2="22" y2="36" stroke={`url(#${uid}-gold)`} strokeWidth="1.2" strokeDasharray="2.5 2" />

              {/* Flame Conjuring Staff & Censor */}
              <g className="animate-monster-weapon">
                <line x1="30" y1="36" x2="35.5" y2="9.5" stroke="#381504" strokeWidth="2.3" strokeLinecap="round" />
                <circle cx="35.8" cy="8.5" r="3.6" fill="#F97316" fillOpacity="0.85" />
                <circle cx="35.8" cy="8.5" r="1.8" fill="#FEF08A" />
                <path d="M34 6 Q35.8 2 37.6 6" stroke="#EF4444" strokeWidth="1.2" fill="none" />
              </g>

              {/* Shadowed Cult Hood & Burning Amber Eyes */}
              <path d="M14 16.5 C13.5 6 22.5 3 30 16.5 Z" fill="#3D0B16" stroke="#0B0609" strokeWidth="1.3" />
              <ellipse cx="23" cy="13.5" rx="4.5" ry="3.8" fill="#0A0407" />
              <g className="animate-monster-eye">
                <circle cx="22.5" cy="13.5" r="1.4" fill="#F59E0B" />
                <circle cx="25.8" cy="13.5" r="1.3" fill="#F59E0B" />
              </g>
            </g>
          )}

          {archetype === 'stone_gargoyle' && (
            <g className="animate-monster-breathe">
              {/* Articulated Carved Stone Wings */}
              <g className="animate-monster-wing-l">
                <path d="M16 19 L3 7 L6 24 L14 26 Z" fill={`url(#${uid}-stone)`} stroke="#0B101A" strokeWidth="1.3" />
                <line x1="7" y1="12" x2="13" y2="22" stroke="#1E293B" strokeWidth="1" />
              </g>
              <g className="animate-monster-wing-r">
                <path d="M28 19 L41 7 L38 24 L30 26 Z" fill={`url(#${uid}-stone)`} stroke="#0B101A" strokeWidth="1.3" />
                <line x1="37" y1="12" x2="31" y2="22" stroke="#1E293B" strokeWidth="1" />
              </g>

              {/* Chiseled Claws & Legs */}
              <g className="animate-stride-left">
                <rect x="15.5" y="28.5" width="4.6" height="8.5" rx="1.6" fill="#3E4959" stroke="#0B101A" strokeWidth="1.2" />
                <polygon points="15.5,37 17.5,39.5 19.5,37" fill="#1E293B" />
              </g>
              <g className="animate-stride-right">
                <rect x="23.5" y="28.5" width="4.6" height="8.5" rx="1.6" fill="#525F73" stroke="#0B101A" strokeWidth="1.2" />
                <polygon points="23.5,37 25.5,39.5 27.5,37" fill="#1E293B" />
              </g>

              {/* Fissured Granite Torso */}
              <polygon points="14.5,16.5 29.5,16.5 27.5,31 16.5,31" fill={`url(#${uid}-stone)`} stroke="#0B101A" strokeWidth="1.4" />
              <line x1="19" y1="19" x2="22" y2="25" stroke="#1E293B" strokeWidth="0.9" />

              {/* Horned Gargoyle Visage & Glowing Crimson Embers */}
              <polygon points="15,6.5 18.5,12 14.5,13" fill="#293342" stroke="#0B101A" strokeWidth="1" />
              <polygon points="29,6.5 25.5,12 29.5,13" fill="#293342" stroke="#0B101A" strokeWidth="1" />
              <polygon points="15.5,10.5 28.5,10.5 27,19 17,19" fill={`url(#${uid}-stone)`} stroke="#0B101A" strokeWidth="1.3" />
              <g className="animate-monster-eye">
                <circle cx="20.8" cy="14.2" r="1.6" fill="#F43F5E" />
                <circle cx="25.2" cy="14.2" r="1.6" fill="#F43F5E" />
              </g>
            </g>
          )}

          {archetype === 'shadow_stalker' && (
            <g className="animate-monster-breathe">
              {/* Wispy Void Cloak & Feathered Shroud */}
              <path
                d="M10 38 Q12 12 22 8 Q32 12 34 38 L28 33.5 L22 39 L16 33.5 Z"
                fill={`url(#${uid}-shadow)`}
                stroke="#05030A"
                strokeWidth="1.4"
              />
              <path d="M14 30 Q22 16 30 30" fill="none" stroke="#7C3AED" strokeWidth="1.1" strokeOpacity="0.5" />

              {/* Twin Void Stiletto Blades */}
              <g className="animate-monster-weapon">
                <path d="M26.5 25 L38.5 16.5 L32 27 Z" fill="#C084FC" stroke="#05030A" strokeWidth="1" />
                <line x1="28" y1="24" x2="35" y2="19" stroke="#E9D5FF" strokeWidth="1" />
              </g>
              <path d="M17.5 25 L6.5 20.5 L15 28 Z" fill="#9333EA" stroke="#05030A" strokeWidth="1" />

              {/* Chitinous Shadow Mask & Slanted Violet Gaze */}
              <circle cx="22" cy="13.5" r="5.6" fill="#0C0717" stroke="#6B21A8" strokeWidth="1.2" />
              <g className="animate-monster-eye">
                <polygon points="21,13 25,14.2 21,15.2" fill="#E9D5FF" />
                <polygon points="28,13 25.5,14.2 28,15.2" fill="#E9D5FF" />
              </g>
            </g>
          )}

          {archetype === 'mimic' && (
            <g className="animate-monster-breathe">
              {/* Iron-Reinforced Oak Dungeon Chest */}
              <rect x="7.5" y="21" width="29" height="15.5" rx="3.2" fill="#5C3316" stroke="#0E0704" strokeWidth="1.5" />
              <line x1="12" y1="21" x2="12" y2="36.5" stroke="#475569" strokeWidth="3.2" />
              <line x1="32" y1="21" x2="32" y2="36.5" stroke="#475569" strokeWidth="3.2" />
              <rect x="18.5" y="22" width="7" height="4.5" rx="1.2" fill={`url(#${uid}-gold)`} stroke="#0E0704" strokeWidth="1" />

              {/* Glistening Crimson Tongue */}
              <path d="M19 23 Q27 33 35 27" stroke="#BE123C" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M19 23 Q27 33 35 27" stroke="#F43F5E" strokeWidth="1.5" strokeLinecap="round" fill="none" strokeOpacity="0.7" />

              {/* Snapping Hinged Lid with Razor Teeth */}
              <g className="animate-monster-jaw">
                <path d="M7.5 19.5 L11 9 Q22 6 33 9 L36.5 17.5 Z" fill="#78411D" stroke="#0E0704" strokeWidth="1.5" />
                <path
                  d="M9 19.5 L12 24.5 L15 19.5 L18 24.5 L21 19.5 L24 24.5 L27 19.5 L30 24.5 L33 19.5 L35 24.5"
                  fill="#FFFBEB"
                  stroke="#0E0704"
                  strokeWidth="0.9"
                />
                <g className="animate-monster-eye">
                  <circle cx="16.5" cy="13.5" r="1.9" fill="#FACC15" />
                  <circle cx="16.5" cy="13.5" r="0.8" fill="#0E0704" />
                  <circle cx="27.5" cy="13.5" r="1.9" fill="#FACC15" />
                  <circle cx="27.5" cy="13.5" r="0.8" fill="#0E0704" />
                </g>
              </g>
            </g>
          )}

          {(archetype === 'bone_sovereign' || archetype === 'abyssal_warden') && (() => {
            const trimColor = archetype === 'bone_sovereign' ? '#D4A359' : '#C084FC';
            return (
              <g className="animate-monster-breathe">
                {/* Sovereign Imperial Boss Wings */}
                <g className="animate-monster-wing-l">
                  <path
                    d="M14 18 L2 9 L6 29 L14 27 Z"
                    fill={archetype === 'bone_sovereign' ? '#581C26' : '#2D0A1E'}
                    stroke="#07050A"
                    strokeWidth="1.3"
                  />
                  <line x1="6" y1="14" x2="12" y2="24" stroke={trimColor} strokeWidth="1" strokeOpacity="0.6" />
                </g>
                <g className="animate-monster-wing-r">
                  <path
                    d="M30 18 L42 9 L38 29 L30 27 Z"
                    fill={archetype === 'bone_sovereign' ? '#581C26' : '#2D0A1E'}
                    stroke="#07050A"
                    strokeWidth="1.3"
                  />
                  <line x1="38" y1="14" x2="32" y2="24" stroke={trimColor} strokeWidth="1" strokeOpacity="0.6" />
                </g>

              {/* Colossal Armored Greaves */}
              <g className="animate-stride-left">
                <rect x="15.5" y="28.5" width="5" height="9.5" rx="1.8" fill="#181F2B" stroke="#07050A" strokeWidth="1.2" />
                <rect x="15.8" y="32" width="4.4" height="2.2" fill={`url(#${uid}-gold)`} />
              </g>
              <g className="animate-stride-right">
                <rect x="23.5" y="28.5" width="5" height="9.5" rx="1.8" fill="#242E40" stroke="#07050A" strokeWidth="1.2" />
                <rect x="23.8" y="32" width="4.4" height="2.2" fill={`url(#${uid}-gold)`} />
              </g>

              {/* Regal Cuirass with Gold Filigree */}
              <rect
                x="13.5"
                y="16.5"
                width="17"
                height="14"
                rx="3.5"
                fill={archetype === 'bone_sovereign' ? '#441924' : `url(#${uid}-abyss)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="1.4"
              />
              <line x1="16" y1="21" x2="28" y2="21" stroke={`url(#${uid}-gold)`} strokeWidth="1" />

              {/* Colossal Greatsword / Volcanic Halberd */}
              <g className="animate-monster-weapon">
                <line x1="30.5" y1="26" x2="41.5" y2="6" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round" />
                <line x1="27.5" y1="23" x2="34.5" y2="26" stroke={`url(#${uid}-gold)`} strokeWidth="2.5" strokeLinecap="round" />
                <line x1="32" y1="22" x2="40" y2="8" stroke={archetype === 'bone_sovereign' ? '#EF4444' : '#F97316'} strokeWidth="1.2" />
              </g>

              {/* Spiked Crown & Dread Visage */}
              <polygon points="13,9.5 17,3 22,7.5 27,3 31,9.5" fill={`url(#${uid}-gold)`} stroke="#1A1104" strokeWidth="1.2" />
              <circle
                cx="22"
                cy="12.8"
                r="6.5"
                fill={archetype === 'bone_sovereign' ? `url(#${uid}-bone)` : '#260B1B'}
                stroke="#07050A"
                strokeWidth="1.4"
              />
              <g className="animate-monster-eye">
                <circle cx="23.5" cy="12.8" r="1.6" fill={archetype === 'bone_sovereign' ? '#EF4444' : '#F43F5E'} />
                <circle cx="23.5" cy="12.8" r="0.7" fill="#FFFFFF" />
                <circle cx="26.8" cy="12.8" r="1.5" fill={archetype === 'bone_sovereign' ? '#EF4444' : '#F43F5E'} />
                <circle cx="26.8" cy="12.8" r="0.7" fill="#FFFFFF" />
              </g>
              </g>
            );
          })()}
        </g>
      </svg>

      {showHpBar && (
        <div className="w-8 h-1.5 bg-[#07090E]/95 border border-[#1C2333] rounded-full overflow-hidden -mt-1.5 z-10">
          <div
            className="h-full transition-all duration-200"
            style={{ width: `${hpPct}%`, backgroundColor: hpColor }}
          />
        </div>
      )}
    </div>
  );
};
