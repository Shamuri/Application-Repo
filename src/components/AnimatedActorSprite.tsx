import React from 'react';
import {
  ActorFacing,
  ActorPose,
  AppearanceConfig,
  OriginClassId,
} from '../types/game';

export type ActorRoleKind =
  | 'player'
  | 'companion'
  | 'smith'
  | 'waitstaff'
  | 'guard'
  | 'guildmaster'
  | 'merchant'
  | 'alchemist'
  | 'sage'
  | 'resident'
  | 'citizen';

interface AnimatedActorSpriteProps {
  role: ActorRoleKind;
  pose?: ActorPose;
  facing?: ActorFacing;
  size?: number;
  appearance?: AppearanceConfig;
  classId?: OriginClassId;
  companionId?: string;
  activeTurn?: boolean;
  onBed?: boolean;
  hp?: number;
  maxHp?: number;
  variantSeed?: number;
  label?: string;
  className?: string;
}

const SKIN_TONES = ['#E7C0A2', '#D8A684', '#B97B56', '#8D583B'];
const CITIZEN_TUNICS = ['#2F5241', '#4C3B63', '#7A422D', '#2D4F6C', '#6B5532'];

export const AnimatedActorSprite: React.FC<AnimatedActorSpriteProps> = ({
  role,
  pose = 'idle',
  facing = 'right',
  size = 42,
  appearance,
  classId = 'astral_blade',
  companionId,
  activeTurn = false,
  onBed = false,
  hp,
  maxHp,
  variantSeed = 0,
  label,
  className = '',
}) => {
  const isWalking = pose === 'walk';
  const isCrouch = pose === 'crouch';
  const isLying = pose === 'lie_down';
  const isBow = pose === 'bow';
  const isConverse = pose === 'converse';

  // Resolve actor color palette
  let tunicColor = '#2E4361';
  let cloakColor = '#1E2534';
  let trimColor = '#D4A359';
  let hairColor = '#7C4327';
  let skinTone = SKIN_TONES[variantSeed % SKIN_TONES.length];

  if (role === 'player' && appearance) {
    tunicColor =
      classId === 'chronomage'
        ? '#263B63'
        : classId === 'rift_stalker'
          ? '#20362F'
          : '#382B2E';
    cloakColor = appearance.cloakColor || '#242B38';
    trimColor = appearance.sigilColor || '#D4A359';
    hairColor = appearance.hairColor || '#9E4B2F';
    skinTone = appearance.skinTone || '#E5BCA0';
  } else if (role === 'companion') {
    if (companionId === 'thorne') {
      tunicColor = '#3E495C';
      cloakColor = '#2B3548';
      trimColor = '#D4A359';
      hairColor = '#6E503B';
      skinTone = '#D8A684';
    } else if (companionId === 'lyra') {
      tunicColor = '#6B212C';
      cloakColor = '#4B1620';
      trimColor = '#F59E0B';
      hairColor = '#C2410C';
      skinTone = '#EBC8B2';
    } else if (companionId === 'nyx') {
      tunicColor = '#2E2346';
      cloakColor = '#1A1329';
      trimColor = '#C084FC';
      hairColor = '#312E81';
      skinTone = '#D9B8A6';
    } else {
      tunicColor = '#2F5241';
      cloakColor = '#1D3329';
      trimColor = '#52B788';
    }
  } else if (role === 'smith') {
    tunicColor = '#5A3620';
    cloakColor = '#291D16';
    trimColor = '#EA580C';
    hairColor = '#442C1D';
  } else if (role === 'waitstaff') {
    tunicColor = '#6D2E38';
    cloakColor = '#E7DEC8';
    trimColor = '#D4A359';
    hairColor = variantSeed % 2 === 0 ? '#854D27' : '#3B2820';
  } else if (role === 'guard' || role === 'guildmaster') {
    tunicColor = role === 'guildmaster' ? '#3B284D' : '#334155';
    cloakColor = role === 'guildmaster' ? '#7F1D1D' : '#1E293B';
    trimColor = '#D4A359';
    hairColor = '#94A3B8';
  } else if (role === 'alchemist') {
    tunicColor = '#1F4D3F';
    cloakColor = '#143329';
    trimColor = '#34D399';
    hairColor = '#854D0E';
  } else if (role === 'sage') {
    tunicColor = '#372959';
    cloakColor = '#211838';
    trimColor = '#C084FC';
    hairColor = '#CBD5E1';
  } else if (role === 'merchant') {
    tunicColor = '#78481E';
    cloakColor = '#422813';
    trimColor = '#FBBF24';
    hairColor = '#4A2E1B';
  } else {
    tunicColor = CITIZEN_TUNICS[variantSeed % CITIZEN_TUNICS.length];
    cloakColor = '#242934';
    trimColor = '#C2A374';
    hairColor = variantSeed % 2 === 0 ? '#5C3A21' : '#2C221E';
  }

  const showHpBar =
    typeof hp === 'number' && typeof maxHp === 'number' && maxHp > 0;
  const hpPct = showHpBar ? Math.max(0, Math.min(100, (hp! / maxHp!) * 100)) : 100;
  const hpColor =
    hpPct > 60 ? '#3E9B6F' : hpPct > 30 ? '#EAB354' : '#EF4444';

  const bodyAnimClass = isWalking
    ? 'animate-actor-walk-bob'
    : isCrouch
      ? 'animate-crouch-breathe'
      : isLying
        ? 'animate-sleep-breathe'
        : 'animate-actor-breathe';

  const flipScale = facing === 'left' ? -1 : 1;

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={label}
    >
      {/* Active Combat Turn Soft Aura */}
      {activeTurn && (
        <span
          className="absolute inset-0.5 rounded-full border-2 border-[#D4A359]/85 bg-[#D4A359]/12 animate-pulse"
          aria-hidden="true"
        />
      )}

      {/* Horizontal Lying Down / Rest Pose */}
      {isLying ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          className="overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
        >
          {/* Suppress ground dirt shadow when elevated directly on a bed or bedroll */}
          {!onBed && (
            <ellipse cx="22" cy="34" rx="17" ry="4.5" fill="#04060A" fillOpacity="0.72" />
          )}
          <g
            className="animate-sleep-breathe"
            transform={`${onBed ? 'translate(0, -6.5) ' : ''}${facing === 'left' ? 'translate(44,0) scale(-1,1)' : ''}`}
          >
            {/* Tucked Bed Blanket & Cloak Body */}
            <rect x="13" y="23.5" width="22" height="10" rx="4.2" fill={cloakColor} stroke="#0B0E14" strokeWidth="1.2" />
            <rect x="16" y="24.5" width="14" height="8" rx="2.8" fill={tunicColor} stroke="#0B0E14" strokeWidth="0.8" />
            {/* Folded blanket cuff */}
            <rect x="14.5" y="23.5" width="4.5" height="10" rx="1.6" fill="#E8DFCE" stroke="#1E2534" strokeWidth="0.7" />
            <line x1="21" y1="24" x2="21" y2="33" stroke={trimColor} strokeWidth="1.3" />
            {/* Boots extending right */}
            <rect x="34" y="25" width="4.8" height="3.2" rx="1.4" fill="#2A1D13" stroke="#0B0E14" strokeWidth="0.9" />
            <rect x="34" y="28.8" width="4.8" height="3.2" rx="1.4" fill="#2A1D13" stroke="#0B0E14" strokeWidth="0.9" />
            {/* Soft Pillow & Resting Head */}
            <rect x="5" y="22" width="8.5" height="10.5" rx="2.6" fill="#DFD5C3" stroke="#525B6E" strokeWidth="0.8" />
            <circle cx="10.5" cy="27.2" r="5" fill={skinTone} stroke="#0B0E14" strokeWidth="1.1" />
            <path d="M6.2 26 C6.2 21.8 14.2 21.8 14.6 25.4 C12 23.8 8.5 23.8 6.2 26 Z" fill={hairColor} />
            {/* Closed peaceful eyes */}
            <path d="M9.5 27.3 Q11 28.4 12.4 27.3" stroke="#1E1814" strokeWidth="0.95" fill="none" strokeLinecap="round" />
            {/* Folded Rest Arm */}
            <rect x="15.5" y="29" width="7" height="3.1" rx="1.5" fill={skinTone} stroke="#0B0E14" strokeWidth="0.8" />
          </g>
          {/* Floating Zzz Slumber Wisps */}
          <g className="animate-sleep-z" transform={onBed ? 'translate(0, -6.5)' : undefined}>
            <text x="12" y="16" fill="#93C5FD" fontSize="8.5" fontWeight="700" fontFamily="serif">z</text>
            <text x="18" y="11" fill="#BFDBFE" fontSize="6.5" fontWeight="700" fontFamily="serif">z</text>
          </g>
        </svg>
      ) : (
        /* Upright / Walking / Crouching Articulated Silhouette */
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          className="overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.82)]"
        >
          {/* Ground Contact Shadow */}
          <ellipse
            cx="22"
            cy="39.5"
            rx={isCrouch ? 13 : 10.5}
            ry={isCrouch ? 3.8 : 3.2}
            fill="#04060A"
            fillOpacity={isCrouch ? 0.8 : 0.68}
          />
          {isCrouch && (
            <ellipse
              cx="22"
              cy="39.5"
              rx="15"
              ry="4.5"
              fill="none"
              stroke="#6BA4E8"
              strokeOpacity="0.45"
              strokeDasharray="3 2"
              strokeWidth="1"
            />
          )}

          <g
            transform={`translate(${facing === 'left' ? 44 : 0}, ${isCrouch ? 6 : 0}) scale(${flipScale}, ${isCrouch ? 0.85 : 1})`}
          >
            <g className={bodyAnimClass}>
              {/* Back Flowing Cloak / Apron */}
              <path
                d={
                  isCrouch
                    ? 'M12 18 L9 32 Q19 35 28 31 L27 18 Z'
                    : 'M14 17 L10 33 Q21 36 28 32 L26 17 Z'
                }
                fill={cloakColor}
                stroke="#090C11"
                strokeWidth="1.1"
              />

              {/* Articulated Left & Right Legs + Knee Greaves */}
              <g className={isWalking ? 'animate-stride-left' : ''}>
                <rect
                  x="16.2"
                  y={isCrouch ? 28 : 27.5}
                  width="4.2"
                  height={isCrouch ? 8.5 : 10}
                  rx="1.8"
                  fill="#1E2430"
                  stroke="#090C11"
                  strokeWidth="1"
                />
                <rect x="16.4" y={isCrouch ? 31.2 : 31.4} width="3.8" height="2" rx="0.8" fill="#475569" opacity="0.85" />
                <rect x="15.8" y={isCrouch ? 34.5 : 35} width="5.4" height="3.4" rx="1.4" fill="#3A2618" stroke="#090C11" strokeWidth="0.9" />
              </g>
              <g className={isWalking ? 'animate-stride-right' : ''}>
                <rect
                  x="23.4"
                  y={isCrouch ? 28 : 27.5}
                  width="4.2"
                  height={isCrouch ? 8.5 : 10}
                  rx="1.8"
                  fill="#262E3D"
                  stroke="#090C11"
                  strokeWidth="1"
                />
                <rect x="23.6" y={isCrouch ? 31.2 : 31.4} width="3.8" height="2" rx="0.8" fill="#64748B" opacity="0.85" />
                <rect x="23" y={isCrouch ? 34.5 : 35} width="5.4" height="3.4" rx="1.4" fill="#462E1D" stroke="#090C11" strokeWidth="0.9" />
              </g>

              {/* Back Arm + Shield/Offhand */}
              <g className={isWalking ? 'animate-arm-swing-a' : ''}>
                <rect x="13" y="18.5" width="3.8" height="9" rx="1.8" fill={tunicColor} stroke="#090C11" strokeWidth="0.9" />
                <circle cx="14.8" cy="28" r="1.9" fill={skinTone} stroke="#090C11" strokeWidth="0.8" />
                {/* Shield for Guardian/Thorne/Guard */}
                {(role === 'guard' || companionId === 'thorne') && (
                  <path
                    d="M9 19 H16 V26 C16 29 12.5 31 12.5 31 C12.5 31 9 29 9 26 Z"
                    fill="#334155"
                    stroke={trimColor}
                    strokeWidth="1.2"
                  />
                )}
              </g>

              {/* Torso / Layered Armor Tunic, Mantle Collar & Belt */}
              <g transform={isBow ? 'rotate(24 22 25)' : isCrouch ? 'rotate(10 22 25)' : undefined}>
                <rect
                  x="15.5"
                  y="17"
                  width="13"
                  height="12.5"
                  rx="3"
                  fill={tunicColor}
                  stroke="#090C11"
                  strokeWidth="1.2"
                />
                {/* Crisp Scarf / Mantle Lapel & Cuirass Seam */}
                <path d="M16.5 17.5 L22 21.5 L27.5 17.5" fill="none" stroke={cloakColor} strokeWidth="2.2" strokeLinecap="round" />
                <line x1="22" y1="21" x2="22" y2="25.5" stroke={trimColor} strokeOpacity="0.65" strokeWidth="1" />
                {/* Chest Belt & Sigil Emblem */}
                <rect x="15.5" y="25.5" width="13" height="2.4" fill="#2A1C12" />
                <rect x="20.4" y="25" width="3.2" height="3.4" rx="0.8" fill={trimColor} />
                {/* Waitstaff Crisp White Apron */}
                {role === 'waitstaff' && (
                  <path d="M17.5 19.5 H26.5 L27.5 29 H16.5 Z" fill="#F1ECE1" stroke="#090C11" strokeWidth="0.8" />
                )}
                {/* Smith Heavy Leather Apron */}
                {role === 'smith' && (
                  <path d="M17 18 H27 L27.5 30 H16.5 Z" fill="#4A2B18" stroke="#180E08" strokeWidth="1" />
                )}
                {/* Shoulder Pauldrons for Warriors / Guards */}
                {(role === 'guard' || role === 'guildmaster' || (role === 'player' && classId === 'astral_blade') || companionId === 'thorne') && (
                  <>
                    <ellipse cx="15.5" cy="18.2" rx="3.3" ry="2.3" fill="#475569" stroke={trimColor} strokeWidth="0.95" />
                    <ellipse cx="28.5" cy="18.2" rx="3.3" ry="2.3" fill="#64748B" stroke={trimColor} strokeWidth="0.95" />
                  </>
                )}

                {/* Head, Detailed Face Contour, Eyes, Brows & Hair Styles */}
                <g transform={isCrouch ? 'translate(1.5, 1.2)' : undefined}>
                  <circle cx="22" cy="11.8" r="5.6" fill={skinTone} stroke="#090C11" strokeWidth="1.2" />
                  {/* Cheek & Chin Depth Shading */}
                  <path d="M18.2 14.5 Q22 16.5 26 14.5" stroke="#090C11" strokeOpacity="0.16" strokeWidth="1.2" fill="none" />
                  {/* Expressive Eyes & Brows */}
                  <line x1="22.8" y1="9.9" x2="24.6" y2="9.7" stroke="#221712" strokeWidth="0.8" strokeLinecap="round" />
                  <line x1="25.2" y1="9.7" x2="26.8" y2="9.9" stroke="#221712" strokeWidth="0.8" strokeLinecap="round" />
                  <circle cx="23.8" cy="11.6" r="1.05" fill="#11151E" />
                  <circle cx="26" cy="11.6" r="0.95" fill="#11151E" />
                  <circle cx="24" cy="11.3" r="0.32" fill="#FFFFFF" />
                  <circle cx="26.15" cy="11.3" r="0.3" fill="#FFFFFF" />

                  {/* Headgear & Styled Silhouettes */}
                  {role === 'guard' ? (
                    <>
                      <path
                        d="M16 11 C16 5.5 28 5.5 28 11 L27 12.5 H17 Z"
                        fill="#475569"
                        stroke="#090C11"
                        strokeWidth="1.1"
                      />
                      <path d="M21 5.5 L23 3 L24.5 6" fill={trimColor} />
                    </>
                  ) : (appearance?.hairStyle === 'hooded' && role === 'player') || companionId === 'nyx' ? (
                    <path
                      d="M15.4 13 C15 4.8 29 4.8 28.6 13 C26 9.3 18 9.3 15.4 13 Z"
                      fill={cloakColor}
                      stroke="#090C11"
                      strokeWidth="1.1"
                    />
                  ) : appearance?.hairStyle === 'crest' && role === 'player' ? (
                    <>
                      <path d="M16.2 11 C16.5 5.6 27.5 5.6 27.8 11 C25.2 8.2 19 8.2 16.2 11 Z" fill={hairColor} stroke="#090C11" strokeWidth="0.9" />
                      <path d="M19 6.5 L22 3.2 L25 6.5 Z" fill={hairColor} stroke="#090C11" strokeWidth="0.8" />
                    </>
                  ) : appearance?.hairStyle === 'braided' && role === 'player' ? (
                    <>
                      <path d="M16.2 11.2 C16.5 5.6 27.5 5.6 27.8 11.2 C25.2 8.2 19 8.2 16.2 11.2 Z" fill={hairColor} stroke="#090C11" strokeWidth="0.9" />
                      <rect x="15.2" y="10.8" width="2.2" height="5.5" rx="1" fill={hairColor} stroke="#090C11" strokeWidth="0.7" />
                    </>
                  ) : (
                    <path
                      d="M16.2 11.2 C16.5 5.6 27.5 5.6 27.8 11.2 C25.2 8.2 19 8.2 16.2 11.2 Z"
                      fill={hairColor}
                      stroke="#090C11"
                      strokeWidth="0.9"
                    />
                  )}
                  {/* Circlet / Guild Crown Highlight */}
                  {(appearance?.mark === 'circlet' || role === 'guildmaster') && (
                    <path d="M17.5 8.5 H26.5" stroke={trimColor} strokeWidth="1.4" strokeLinecap="round" />
                  )}
                </g>
              </g>

              {/* Front Arm + Role Weapon / Tavern Platter / Smith Hammer */}
              <g className={isWalking ? 'animate-arm-swing-b' : ''}>
                <rect x="26.8" y="18.5" width="3.8" height="8.5" rx="1.8" fill={tunicColor} stroke="#090C11" strokeWidth="0.9" />
                <circle cx="28.7" cy="27.4" r="1.9" fill={skinTone} stroke="#090C11" strokeWidth="0.8" />

                {/* Smith Hammering Swing */}
                {role === 'smith' && (
                  <g className={!isWalking ? 'animate-hammer-swing' : ''}>
                    <line x1="28.5" y1="26.5" x2="35.5" y2="17" stroke="#6B4423" strokeWidth="2.1" strokeLinecap="round" />
                    <rect x="33" y="13.5" width="6.5" height="4" rx="1" transform="rotate(-35 35.5 15.5)" fill="#94A3B8" stroke="#090C11" strokeWidth="1" />
                  </g>
                )}

                {/* Waitstaff Serving Ale & Meal Tray */}
                {role === 'waitstaff' && (
                  <g className="animate-tray-sway">
                    <ellipse cx="32.5" cy="21" rx="6" ry="2.2" fill="#734828" stroke="#180F08" strokeWidth="1" />
                    {/* Ale Tankard */}
                    <rect x="29.5" y="15.5" width="3.2" height="5" rx="0.6" fill="#D4A359" stroke="#180F08" strokeWidth="0.8" />
                    <ellipse cx="31.1" cy="15.5" rx="1.7" ry="0.9" fill="#FEF3C7" />
                    {/* Platter Loaf/Roast */}
                    <ellipse cx="35" cy="19.5" rx="2.3" ry="1.4" fill="#B45309" stroke="#180F08" strokeWidth="0.7" />
                  </g>
                )}

                {/* Hero / Warrior Sword */}
                {((role === 'player' && classId === 'astral_blade') ||
                  role === 'guard' ||
                  role === 'guildmaster' ||
                  companionId === 'thorne') && (
                  <g>
                    <line x1="29.5" y1="26.5" x2="36.5" y2="13" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1="28" y1="23.8" x2="32.5" y2="25.8" stroke={trimColor} strokeWidth="2" strokeLinecap="round" />
                  </g>
                )}

                {/* Mage / Sage / Alchemist Staff */}
                {((role === 'player' && classId === 'chronomage') ||
                  role === 'sage' ||
                  role === 'alchemist' ||
                  companionId === 'lyra') && (
                  <g>
                    <line x1="29.5" y1="33" x2="34.5" y2="10" stroke="#784E2C" strokeWidth="1.9" strokeLinecap="round" />
                    <circle cx="34.8" cy="9.5" r="2.6" fill={trimColor} stroke="#0B0E14" strokeWidth="0.9" />
                  </g>
                )}

                {/* Stalker / Nyx Twin Blade */}
                {((role === 'player' && classId === 'rift_stalker') || companionId === 'nyx') && (
                  <g>
                    <line x1="29" y1="26.5" x2="36" y2="22.5" stroke="#CBD5E1" strokeWidth="1.9" strokeLinecap="round" />
                    <line x1="28.5" y1="25" x2="30" y2="27.5" stroke={trimColor} strokeWidth="1.6" />
                  </g>
                )}
              </g>
            </g>
          </g>
        </svg>
      )}

      {/* Compact Crisp HP Bar Underneath Map Actor */}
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
