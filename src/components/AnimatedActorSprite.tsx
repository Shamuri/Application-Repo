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

const SKIN_TONES = ['#F5D0B5', '#E4B493', '#C78C68', '#9B6143'];
const CITIZEN_DOUBLETS = ['#2A4235', '#3F2F52', '#633725', '#243F57', '#574528'];

export const AnimatedActorSprite: React.FC<AnimatedActorSpriteProps> = ({
  role,
  pose = 'idle',
  facing = 'right',
  size = 44,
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
  const uid = React.useId();
  const isWalking = pose === 'walk';
  const isCrouch = pose === 'crouch';
  const isLying = pose === 'lie_down';
  const isBow = pose === 'bow';
  const isConverse = pose === 'converse';

  // Base painterly color definitions
  let tunicLight = '#3B557A';
  let tunicMid = '#263953';
  let tunicDark = '#141E2D';

  let cloakLight = '#2E384D';
  let cloakMid = '#1B2230';
  let cloakDark = '#0E121A';

  let trimLight = '#FDE047';
  let trimMid = '#D4A359';
  let trimDark = '#855B1B';

  let hairLight = '#9A5532';
  let hairMid = '#6E3A20';
  let hairDark = '#3D1D0F';

  let skinBase = SKIN_TONES[variantSeed % SKIN_TONES.length];

  if (role === 'player' && appearance) {
    if (classId === 'chronomage') {
      tunicLight = '#3B5282';
      tunicMid = '#243559';
      tunicDark = '#121C32';
    } else if (classId === 'rift_stalker') {
      tunicLight = '#2C4C40';
      tunicMid = '#1A332A';
      tunicDark = '#0C1D17';
    } else {
      tunicLight = '#4D4047';
      tunicMid = '#32282E';
      tunicDark = '#1C1519';
    }
    cloakMid = appearance.cloakColor || '#1E2534';
    cloakLight = '#333E54';
    cloakDark = '#0F131B';
    trimMid = appearance.sigilColor || '#D4A359';
    trimLight = '#FDE68A';
    trimDark = '#784E12';
    hairMid = appearance.hairColor || '#854224';
    hairLight = '#B35D36';
    hairDark = '#482010';
    skinBase = appearance.skinTone || '#E8BF9E';
  } else if (role === 'companion') {
    if (companionId === 'thorne') {
      tunicLight = '#505E73';
      tunicMid = '#354152';
      tunicDark = '#1C2430';
      cloakLight = '#384457';
      cloakMid = '#232C3A';
      cloakDark = '#111720';
      trimMid = '#D4A359';
      trimLight = '#FDE047';
      trimDark = '#784E12';
      hairMid = '#5E412E';
      hairLight = '#825D43';
      hairDark = '#332014';
      skinBase = '#DEB290';
    } else if (companionId === 'lyra') {
      tunicLight = '#8F3443';
      tunicMid = '#63202C';
      tunicDark = '#380F17';
      cloakLight = '#6E202E';
      cloakMid = '#4B121C';
      cloakDark = '#29070D';
      trimMid = '#F59E0B';
      trimLight = '#FDE68A';
      trimDark = '#92400E';
      hairMid = '#C2410C';
      hairLight = '#EA580C';
      hairDark = '#7C2D12';
      skinBase = '#F2CDAF';
    } else if (companionId === 'nyx') {
      tunicLight = '#423363';
      tunicMid = '#281C3F';
      tunicDark = '#150D23';
      cloakLight = '#291E3D';
      cloakMid = '#171024';
      cloakDark = '#0B0712';
      trimMid = '#C084FC';
      trimLight = '#E9D5FF';
      trimDark = '#6B21A8';
      hairMid = '#2E2768';
      hairLight = '#4338CA';
      hairDark = '#141038';
      skinBase = '#E0BBA2';
    }
  } else if (role === 'smith') {
    tunicLight = '#734628';
    tunicMid = '#502F19';
    tunicDark = '#2E190B';
    cloakLight = '#3B271A';
    cloakMid = '#24160E';
    cloakDark = '#120A05';
    trimMid = '#EA580C';
    trimLight = '#FDBA74';
    trimDark = '#7C2D12';
    hairMid = '#3D2415';
    hairLight = '#5E3821';
    hairDark = '#1E1108';
  } else if (role === 'waitstaff') {
    tunicLight = '#8A3B47';
    tunicMid = '#61242E';
    tunicDark = '#361118';
    cloakLight = '#F2ECE1';
    cloakMid = '#D5C9B5';
    cloakDark = '#A1937E';
    trimMid = '#D4A359';
    trimLight = '#FDE047';
    trimDark = '#784E12';
    hairMid = variantSeed % 2 === 0 ? '#784221' : '#33221A';
    hairLight = '#A35E33';
    hairDark = '#1A100B';
  } else if (role === 'guard' || role === 'guildmaster') {
    tunicLight = role === 'guildmaster' ? '#523769' : '#45566E';
    tunicMid = role === 'guildmaster' ? '#352145' : '#2C394C';
    tunicDark = role === 'guildmaster' ? '#1A0E24' : '#161F2C';
    cloakLight = role === 'guildmaster' ? '#A12832' : '#2A3649';
    cloakMid = role === 'guildmaster' ? '#701921' : '#1A2331';
    cloakDark = role === 'guildmaster' ? '#3B090E' : '#0D121B';
    trimMid = '#D4A359';
    trimLight = '#FDE047';
    trimDark = '#784E12';
    hairMid = '#7E8899';
    hairLight = '#A5B0C2';
    hairDark = '#485263';
  } else if (role === 'alchemist') {
    tunicLight = '#2E6955';
    tunicMid = '#1D4A3B';
    tunicDark = '#0E281F';
    cloakLight = '#1D4236';
    cloakMid = '#112C23';
    cloakDark = '#071611';
    trimMid = '#34D399';
    trimLight = '#A7F3D0';
    trimDark = '#047857';
    hairMid = '#784814';
    hairLight = '#A36826';
    hairDark = '#3D2206';
  } else if (role === 'sage') {
    tunicLight = '#4B3875';
    tunicMid = '#322252';
    tunicDark = '#1B112E';
    cloakLight = '#332352';
    cloakMid = '#201436';
    cloakDark = '#0F081C';
    trimMid = '#C084FC';
    trimLight = '#E9D5FF';
    trimDark = '#6B21A8';
    hairMid = '#A8B4C7';
    hairLight = '#D1D9E6';
    hairDark = '#657185';
  } else if (role === 'merchant') {
    tunicLight = '#9C612B';
    tunicMid = '#6E4018';
    tunicDark = '#3D2109';
    cloakLight = '#59381C';
    cloakMid = '#3B2310';
    cloakDark = '#1E1006';
    trimMid = '#FBBF24';
    trimLight = '#FDE68A';
    trimDark = '#92400E';
    hairMid = '#452A18';
    hairLight = '#6E4529';
    hairDark = '#211208';
  } else {
    tunicMid = CITIZEN_DOUBLETS[variantSeed % CITIZEN_DOUBLETS.length];
    tunicLight = '#4A6252';
    tunicDark = '#18241C';
    cloakLight = '#353D4D';
    cloakMid = '#222833';
    cloakDark = '#10131A';
    trimMid = '#C7A87A';
    trimLight = '#F3E5CF';
    trimDark = '#6E5535';
    hairMid = variantSeed % 2 === 0 ? '#5A361E' : '#2A201C';
    hairLight = '#7D4F31';
    hairDark = '#17110E';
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
      {/* Active Combat Turn Ambient Warm Ring */}
      {activeTurn && (
        <span
          className="absolute inset-0.5 rounded-full border border-[#D4A359]/90 bg-[#D4A359]/15 animate-pulse"
          aria-hidden="true"
        />
      )}

      {/* Horizontal Rest / Sleep Pose */}
      {isLying ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 56"
          className="overflow-visible drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
        >
          <defs>
            <linearGradient id={`${uid}-blanket`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={cloakLight} />
              <stop offset="60%" stopColor={cloakMid} />
              <stop offset="100%" stopColor={cloakDark} />
            </linearGradient>
            <linearGradient id={`${uid}-pillow`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EDE6D6" />
              <stop offset="100%" stopColor="#A89D88" />
            </linearGradient>
            <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={skinBase} />
              <stop offset="100%" stopColor="#A06A4E" />
            </linearGradient>
          </defs>

          {!onBed && (
            <ellipse cx="22" cy="44" rx="19" ry="5.5" fill="#030508" fillOpacity="0.78" />
          )}

          <g
            className="animate-sleep-breathe"
            transform={`${onBed ? 'translate(0, -5) ' : ''}${facing === 'left' ? 'translate(44,0) scale(-1,1)' : ''}`}
          >
            {/* Soft Down Pillow */}
            <rect x="5" y="31" width="10" height="12" rx="3" fill={`url(#${uid}-pillow)`} />

            {/* Resting Anatomical Head & Peaceful Closed Eyes */}
            <circle cx="10.5" cy="36.5" r="4.2" fill={`url(#${uid}-skin)`} />
            <path
              d="M6.2 34.5 C6.2 30.5 14.5 30.5 14.8 34.2 C12.2 32.8 8.8 32.8 6.2 34.5 Z"
              fill={hairMid}
            />
            {/* Delicate closed eyelashes */}
            <path
              d="M9.4 37 Q10.8 38 12.2 37"
              stroke="#2C1B12"
              strokeWidth="0.8"
              fill="none"
              strokeLinecap="round"
            />

            {/* Layered Travel Quilt Blanket with Soft Crease Highlights */}
            <rect
              x="13.5"
              y="32"
              width="25.5"
              height="13"
              rx="3.5"
              fill={`url(#${uid}-blanket)`}
            />
            <rect
              x="13.5"
              y="32"
              width="5.5"
              height="12.5"
              rx="1.5"
              fill="#EAE3D2"
              fillOpacity="0.85"
            />
            <line
              x1="22"
              y1="32"
              x2="22"
              y2="44.5"
              stroke={trimMid}
              strokeWidth="1.1"
              strokeDasharray="3 1.5"
              strokeOpacity="0.75"
            />

            {/* Resting Folded Arm & Sabatons */}
            <rect x="16" y="38" width="8" height="3.2" rx="1.6" fill={`url(#${uid}-skin)`} />
            <rect x="37" y="34.5" width="4.5" height="4" rx="1.5" fill="#24170E" />
            <rect x="37" y="39" width="4.5" height="4" rx="1.5" fill="#1C110A" />
          </g>

          {/* Floating Slumber Wisps */}
          <g className="animate-sleep-z" transform={onBed ? 'translate(0, -5)' : undefined}>
            <text x="12" y="24" fill="#93C5FD" fontSize="8.5" fontWeight="600" fontFamily="serif">z</text>
            <text x="18" y="18" fill="#BFDBFE" fontSize="6.2" fontWeight="600" fontFamily="serif">z</text>
          </g>
        </svg>
      ) : (
        /* Upright / Walking / Crouching / Bowing / Conversing Realistic 1:7.5 Proportioned Figure */
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 56"
          className="overflow-visible drop-shadow-[0_4px_7px_rgba(0,0,0,0.85)]"
        >
          <defs>
            {/* Painterly Directional Gradients (Upper-Left Key Light) */}
            <linearGradient id={`${uid}-tunic`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={tunicLight} />
              <stop offset="50%" stopColor={tunicMid} />
              <stop offset="100%" stopColor={tunicDark} />
            </linearGradient>

            <linearGradient id={`${uid}-cloak`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={cloakLight} />
              <stop offset="55%" stopColor={cloakMid} />
              <stop offset="100%" stopColor={cloakDark} />
            </linearGradient>

            <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="35%" stopColor="#94A3B8" />
              <stop offset="70%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>

            <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={trimLight} />
              <stop offset="50%" stopColor={trimMid} />
              <stop offset="100%" stopColor={trimDark} />
            </linearGradient>

            <linearGradient id={`${uid}-skin`} x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor={skinBase} />
              <stop offset="65%" stopColor={skinBase} />
              <stop offset="100%" stopColor="#9C6246" />
            </linearGradient>

            <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor={hairLight} />
              <stop offset="50%" stopColor={hairMid} />
              <stop offset="100%" stopColor={hairDark} />
            </linearGradient>

            <linearGradient id={`${uid}-leather`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4A2F1A" />
              <stop offset="55%" stopColor="#2E1B0E" />
              <stop offset="100%" stopColor="#170C05" />
            </linearGradient>

            <linearGradient id={`${uid}-blade`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>

          {/* Soft Ground Ambient Occlusion Shadow */}
          <ellipse
            cx="22"
            cy="52.5"
            rx={isCrouch ? 12 : isBow ? 11 : 9.5}
            ry={isCrouch ? 3.4 : 2.8}
            fill="#030508"
            fillOpacity={isCrouch ? 0.85 : 0.75}
          />

          <g
            transform={`translate(${facing === 'left' ? 44 : 0}, ${isCrouch ? 6 : isBow ? 2 : 0}) scale(${flipScale}, ${isCrouch ? 0.88 : 1})`}
          >
            <g className={bodyAnimClass}>
              {/* Flowing Wool / Velvet Cloak with Painterly Folds (Zero Outlines) */}
              <g className="animate-cloak-flutter">
                <path
                  d={
                    isCrouch
                      ? 'M15 19 L11 44 Q22 47 31 43 L28 19 Z'
                      : isBow
                        ? 'M14 20 L10 44 Q22 47 30 43 L27 20 Z'
                        : 'M15 18 L11 46 Q22 49 31 45 L28 18 Z'
                  }
                  fill={`url(#${uid}-cloak)`}
                />
                {/* Soft Cloak Hem Highlight & Fold Creases */}
                <path
                  d={isCrouch ? 'M12 43 Q22 46 30 42' : 'M12 45 Q22 48 30 44'}
                  stroke={trimMid}
                  strokeWidth="0.8"
                  strokeOpacity="0.55"
                  fill="none"
                />
                <path
                  d="M17 22 Q15 36 14 43"
                  stroke={cloakDark}
                  strokeWidth="1.2"
                  strokeOpacity="0.45"
                  fill="none"
                />
              </g>

              {/* ARTICULATED LEGS & POLISHED GREAVES (1:7.5 Realistic Scale) */}
              {/* Back / Left Leg */}
              <g className={isWalking ? 'animate-stride-left' : ''}>
                {/* Upper Thigh & Chausses */}
                <rect
                  x="17.2"
                  y="33"
                  width="4.2"
                  height="9"
                  rx="1.6"
                  fill="#1C2433"
                />
                {/* Steel Knee Poleyn */}
                <circle cx="19.3" cy="42" r="2.2" fill={`url(#${uid}-steel)`} />
                <circle cx="19.3" cy="42" r="1.4" fill={`url(#${uid}-gold)`} fillOpacity="0.7" />
                {/* Lower Greave with Specular Shin Ridge */}
                <rect
                  x="17.5"
                  y="43"
                  width="3.8"
                  height="8"
                  rx="1.4"
                  fill="#181F2B"
                />
                <line
                  x1="18.6"
                  y1="43.5"
                  x2="18.6"
                  y2="50"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="0.7"
                />
                {/* Leather Sabaton / Boot */}
                <path
                  d="M17 50.5 H22.5 C23 50.5 23.5 51.5 23 52.5 H16.5 C16.5 51.5 17 50.5 17 50.5 Z"
                  fill={`url(#${uid}-leather)`}
                />
              </g>

              {/* Front / Right Leg */}
              <g className={isWalking ? 'animate-stride-right' : ''}>
                {/* Upper Thigh */}
                <rect
                  x="22.6"
                  y="33"
                  width="4.2"
                  height="9"
                  rx="1.6"
                  fill="#253042"
                />
                {/* Steel Knee Poleyn */}
                <circle cx="24.7" cy="42" r="2.2" fill={`url(#${uid}-steel)`} />
                <circle cx="24.7" cy="42" r="1.4" fill={`url(#${uid}-gold)`} fillOpacity="0.7" />
                {/* Lower Greave with Highlight */}
                <rect
                  x="22.7"
                  y="43"
                  width="3.8"
                  height="8"
                  rx="1.4"
                  fill="#222B3A"
                />
                <line
                  x1="23.8"
                  y1="43.5"
                  x2="23.8"
                  y2="50"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="0.7"
                />
                {/* Leather Sabaton / Boot */}
                <path
                  d="M22.2 50.5 H28 C28.5 50.5 29 51.5 28.5 52.5 H21.8 C21.8 51.5 22.2 50.5 22.2 50.5 Z"
                  fill={`url(#${uid}-leather)`}
                />
              </g>

              {/* Back Arm & Shield / Offhand Focus */}
              <g className={isWalking ? 'animate-arm-swing-a' : ''}>
                <rect
                  x="13.2"
                  y="18"
                  width="3.6"
                  height="12"
                  rx="1.8"
                  fill={`url(#${uid}-tunic)`}
                />
                <circle cx="15" cy="30.5" r="1.7" fill={`url(#${uid}-skin)`} />

                {/* Heavy Heater Tower Shield (Guard / Thorne) */}
                {(role === 'guard' || companionId === 'thorne') && (
                  <g>
                    <path
                      d="M9.5 19.5 H17.5 V28.5 C17.5 33 13.5 35.5 13.5 35.5 C13.5 35.5 9.5 33 9.5 28.5 Z"
                      fill={`url(#${uid}-steel)`}
                    />
                    <path
                      d="M10.5 20.5 H16.5 V28 C16.5 31.5 13.5 33.5 13.5 33.5 C13.5 33.5 10.5 31.5 10.5 28 Z"
                      fill="#1E2636"
                    />
                    <circle cx="13.5" cy="26" r="2.2" fill={`url(#${uid}-gold)`} />
                  </g>
                )}
              </g>

              {/* TORSO: ANATOMICAL BREASTPLATE & DOUBLET */}
              <g
                transform={
                  isBow
                    ? 'rotate(20 22 28)'
                    : isCrouch
                      ? 'rotate(9 22 28)'
                      : undefined
                }
              >
                {/* Cuirass / Doublet with Anatomical Pectoral Contour */}
                <path
                  d="M15.5 17 H28.5 L27 34 H17 Z"
                  fill={`url(#${uid}-tunic)`}
                />
                {/* Central Armor Ridge / Seam Highlight */}
                <line
                  x1="22"
                  y1="17.5"
                  x2="22"
                  y2="30"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="0.8"
                />

                {/* Mantle Scarf / Gorget Collar */}
                <path
                  d="M16.5 17 L22 21 L27.5 17"
                  stroke={cloakMid}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <line
                  x1="22"
                  y1="21"
                  x2="22"
                  y2="28"
                  stroke={trimMid}
                  strokeWidth="1"
                  strokeOpacity="0.75"
                />

                {/* Stitched Leather Belt & Brass Buckle */}
                <rect x="16.5" y="29.5" width="11" height="2.6" fill={`url(#${uid}-leather)`} />
                <rect
                  x="20.5"
                  y="29.2"
                  width="3"
                  height="3.2"
                  rx="0.8"
                  fill={`url(#${uid}-gold)`}
                />

                {/* Waitstaff Crisp Linen Apron */}
                {role === 'waitstaff' && (
                  <path
                    d="M17.5 20.5 H26.5 L27.2 34 H16.8 Z"
                    fill="#F7F3E9"
                  />
                )}

                {/* Blacksmith Heavy Oiled Leather Apron */}
                {role === 'smith' && (
                  <g>
                    <path
                      d="M17 19.5 H27 L27.5 35 H16.5 Z"
                      fill={`url(#${uid}-leather)`}
                    />
                    <circle cx="18" cy="21.5" r="0.7" fill={trimMid} />
                    <circle cx="26" cy="21.5" r="0.7" fill={trimMid} />
                  </g>
                )}

                {/* Layered Segmented Steel Pauldrons (Heroes & Warriors) */}
                {(role === 'guard' ||
                  role === 'guildmaster' ||
                  (role === 'player' && classId === 'astral_blade') ||
                  companionId === 'thorne') && (
                  <>
                    {/* Left Pauldron */}
                    <ellipse
                      cx="14.8"
                      cy="17.8"
                      rx="3.2"
                      ry="2.4"
                      fill={`url(#${uid}-steel)`}
                    />
                    <path
                      d="M12.5 18 Q14.8 20.5 17.2 18"
                      stroke={trimMid}
                      strokeWidth="0.7"
                      fill="none"
                    />
                    {/* Right Pauldron */}
                    <ellipse
                      cx="29.2"
                      cy="17.8"
                      rx="3.2"
                      ry="2.4"
                      fill={`url(#${uid}-steel)`}
                    />
                    <path
                      d="M26.8 18 Q29.2 20.5 31.5 18"
                      stroke={trimMid}
                      strokeWidth="0.7"
                      fill="none"
                    />
                  </>
                )}

                {/* ANATOMICALLY SCALED REALISTIC HEAD (~7.5px) */}
                <g transform={isCrouch ? 'translate(1.2, 1)' : undefined}>
                  {/* Neck */}
                  <rect x="20.5" y="13.2" width="3" height="3" fill={`url(#${uid}-skin)`} />

                  {/* Skull & Jawline (Zero Black Outlines, Defined by Gradients & Cheek Shadow) */}
                  <circle cx="22" cy="9.2" r="3.8" fill={`url(#${uid}-skin)`} />
                  <path
                    d="M19.2 10.5 Q22 13.8 24.8 10.5"
                    fill={`url(#${uid}-skin)`}
                  />

                  {/* Hooded Almond Eyes with Pinpoint Specular Highlights */}
                  {/* Left Eye */}
                  <path
                    d="M20.2 8.8 Q21.2 8.4 22 8.8"
                    stroke="#2D1A10"
                    strokeWidth="0.65"
                    fill="none"
                  />
                  <circle cx="21.1" cy="9.4" r="0.8" fill="#1C140E" />
                  <circle cx="21.3" cy="9.2" r="0.25" fill="#FFFFFF" />

                  {/* Right Eye */}
                  <path
                    d="M22.8 8.8 Q23.8 8.4 24.6 8.8"
                    stroke="#2D1A10"
                    strokeWidth="0.65"
                    fill="none"
                  />
                  <circle cx="23.7" cy="9.4" r="0.8" fill="#1C140E" />
                  <circle cx="23.9" cy="9.2" r="0.25" fill="#FFFFFF" />

                  {/* Nose Bridge Shadow & Lower Lip Hint */}
                  <path
                    d="M22 9.5 L22.4 10.8 H21.8"
                    stroke="rgba(0,0,0,0.18)"
                    strokeWidth="0.45"
                    fill="none"
                  />
                  <path
                    d="M21.5 11.6 H22.5"
                    stroke="rgba(120,40,40,0.3)"
                    strokeWidth="0.4"
                  />

                  {/* Hair / Headwear Modeling */}
                  {role === 'guard' ? (
                    /* Steel Sallet Helmet with Crest */
                    <g>
                      <path
                        d="M18 8.5 C18 4.2 26 4.2 26 8.5 L25.5 10 H18.5 Z"
                        fill={`url(#${uid}-steel)`}
                      />
                      <polygon points="21,4.5 22,2.2 23,4.5" fill={`url(#${uid}-gold)`} />
                    </g>
                  ) : (appearance?.hairStyle === 'hooded' && role === 'player') || companionId === 'nyx' ? (
                    /* Dark Shadowed Cowl Hood */
                    <path
                      d="M17.5 11 C17 3.5 27 3.5 26.5 11 C24.5 7.8 19.5 7.8 17.5 11 Z"
                      fill={`url(#${uid}-cloak)`}
                    />
                  ) : appearance?.hairStyle === 'crest' && role === 'player' ? (
                    <g>
                      <path
                        d="M18 9 C18.2 4.5 25.8 4.5 26 9 C23.8 6.5 20.2 6.5 18 9 Z"
                        fill={`url(#${uid}-hair)`}
                      />
                      <path
                        d="M20.5 4.5 L22 1.8 L23.5 4.5 Z"
                        fill={`url(#${uid}-hair)`}
                      />
                    </g>
                  ) : appearance?.hairStyle === 'braided' && role === 'player' ? (
                    <g>
                      <path
                        d="M18 9 C18.2 4.5 25.8 4.5 26 9 C23.8 6.5 20.2 6.5 18 9 Z"
                        fill={`url(#${uid}-hair)`}
                      />
                      <rect x="17.2" y="8.8" width="1.8" height="5.5" rx="0.9" fill={`url(#${uid}-hair)`} />
                    </g>
                  ) : (
                    /* Natural Flowing Locks with Soft Highlights */
                    <path
                      d="M18 9 C18.2 4.5 25.8 4.5 26 9 C23.8 6.5 20.2 6.5 18 9 Z"
                      fill={`url(#${uid}-hair)`}
                    />
                  )}

                  {/* Guildmaster / Monarch Crown / Heraldic Circlet */}
                  {(appearance?.mark === 'circlet' || role === 'guildmaster') && (
                    <g>
                      <path
                        d="M18.8 7.2 H25.2"
                        stroke={`url(#${uid}-gold)`}
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <polygon points="22,5.2 23.2,7.2 20.8,7.2" fill={`url(#${uid}-gold)`} />
                    </g>
                  )}
                </g>
              </g>

              {/* FRONT ARM & CLASS-SPECIFIC WEAPONS / GESTURES */}
              <g
                className={
                  isWalking
                    ? 'animate-arm-swing-b'
                    : isConverse
                      ? 'animate-pulse'
                      : ''
                }
              >
                {/* Upper Arm & Forearm Bracer */}
                <rect
                  x="27"
                  y="18"
                  width="3.6"
                  height="12"
                  rx="1.8"
                  fill={`url(#${uid}-tunic)`}
                />
                <circle cx="28.8" cy="30" r="1.7" fill={`url(#${uid}-skin)`} />

                {/* Conversational Hand Gesture */}
                {isConverse && (
                  <path
                    d="M29 30 Q33.5 27 34.5 23"
                    stroke={`url(#${uid}-skin)`}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}

                {/* Blacksmith Heavy Steel Sledgehammer */}
                {role === 'smith' && (
                  <g className={!isWalking ? 'animate-hammer-swing' : ''}>
                    <line
                      x1="28.5"
                      y1="29"
                      x2="35.5"
                      y2="17"
                      stroke="#5C361A"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <rect
                      x="33"
                      y="14"
                      width="6.5"
                      height="3.8"
                      rx="1"
                      transform="rotate(-35 35.5 16)"
                      fill={`url(#${uid}-steel)`}
                    />
                  </g>
                )}

                {/* Waitstaff Frothing Ale Flagon & Platter */}
                {role === 'waitstaff' && (
                  <g className="animate-tray-sway">
                    <ellipse cx="32" cy="23" rx="5.8" ry="2" fill="#5E371C" />
                    <rect x="29" y="17.5" width="3.2" height="5" rx="0.8" fill={`url(#${uid}-gold)`} />
                    <ellipse cx="30.6" cy="17.5" rx="1.6" ry="0.9" fill="#FFFBEB" />
                    <ellipse cx="34.5" cy="21.5" rx="2.2" ry="1.2" fill="#92400E" />
                  </g>
                )}

                {/* Hero / Astral Blade / Guard Greatsword */}
                {((role === 'player' && classId === 'astral_blade') ||
                  role === 'guard' ||
                  role === 'guildmaster' ||
                  companionId === 'thorne') && (
                  <g>
                    {/* Double-Edged Blade with Specular Center Fuller */}
                    <line
                      x1="29.5"
                      y1="29"
                      x2="37.5"
                      y2="12"
                      stroke={`url(#${uid}-blade)`}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {/* Golden Crossguard & Pommel */}
                    <line
                      x1="27.5"
                      y1="26"
                      x2="32.8"
                      y2="28"
                      stroke={`url(#${uid}-gold)`}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle cx="28.5" cy="30" r="1.2" fill={`url(#${uid}-gold)`} />
                  </g>
                )}

                {/* Chronomage / Sage Staff with Luminous Crystal Orb */}
                {((role === 'player' && classId === 'chronomage') ||
                  role === 'sage' ||
                  role === 'alchemist' ||
                  companionId === 'lyra') && (
                  <g>
                    <line
                      x1="29.5"
                      y1="36"
                      x2="34.5"
                      y2="8.5"
                      stroke="#4A2B14"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    {/* Luminous Core Focus Orb */}
                    <circle
                      cx="34.8"
                      cy="8"
                      r="2.8"
                      fill={companionId === 'lyra' ? '#F97316' : '#38BDF8'}
                      fillOpacity="0.88"
                    />
                    <circle cx="34.8" cy="8" r="1.3" fill="#FFFBEB" />
                  </g>
                )}

                {/* Rift Stalker / Nyx Twin Curved Void Daggers */}
                {((role === 'player' && classId === 'rift_stalker') || companionId === 'nyx') && (
                  <g>
                    <path
                      d="M29 29 L37 23 L34 28 Z"
                      fill="#C084FC"
                    />
                    <line
                      x1="28"
                      y1="28"
                      x2="30.5"
                      y2="30.5"
                      stroke={`url(#${uid}-gold)`}
                      strokeWidth="1.6"
                    />
                  </g>
                )}
              </g>
            </g>
          </g>
        </svg>
      )}

      {/* Underneath Mini HP Gauge */}
      {showHpBar && (
        <div className="w-8 h-1.5 bg-[#07090E]/95 border border-[#1C2333] rounded-full overflow-hidden -mt-1 z-10">
          <div
            className="h-full transition-all duration-200"
            style={{ width: `${hpPct}%`, backgroundColor: hpColor }}
          />
        </div>
      )}
    </div>
  );
};
