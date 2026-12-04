import React from 'react';
import { AppearanceConfig, EnemyArchetype, OriginClassId } from '../types/game';
import { EnemySpriteSvg, ProtagonistAvatarSvg } from './SvgArt';

interface PartyAvatarRingProps {
  name: string;
  hp: number;
  maxHp: number;
  size?: number;
  strokeWidth?: number;
  activeTurn?: boolean;
  isPlayer?: boolean;
  appearance?: AppearanceConfig;
  classId?: OriginClassId;
  portraitUrl?: string;
  enemyArchetype?: EnemyArchetype;
  dimWhenKo?: boolean;
  className?: string;
}

export const PartyAvatarRing: React.FC<PartyAvatarRingProps> = ({
  name,
  hp,
  maxHp,
  size = 40,
  strokeWidth = 3.25,
  activeTurn = false,
  isPlayer = false,
  appearance,
  classId,
  portraitUrl,
  enemyArchetype,
  dimWhenKo = true,
  className = '',
}) => {
  const safeMax = Math.max(1, maxHp);
  const clampedHp = Math.max(0, Math.min(safeMax, hp));
  const ratio = clampedHp / safeMax;

  const center = size / 2;
  const radius = Math.max(4, center - strokeWidth / 2 - 1);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const hpColor =
    clampedHp <= 0
      ? '#475569'
      : ratio > 0.6
        ? '#3E9B6F'
        : ratio > 0.3
          ? '#EAB354'
          : '#EF4444';

  const trackColor = '#1E2636';
  const innerInset = Math.ceil(strokeWidth + 1.5);
  const innerSize = Math.max(16, size - innerInset * 2);

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none ${
        dimWhenKo && clampedHp <= 0 ? 'opacity-50 grayscale' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${name} HP ${clampedHp} of ${safeMax}`}
    >
      {/* Active Turn Soft Halo */}
      {activeTurn && (
        <span
          className="pointer-events-none absolute -inset-1 rounded-full border border-[#D4A359]/80 animate-pulse"
          aria-hidden="true"
        />
      )}

      {/* Circular Portrait / Sprite Icon */}
      <div
        className="rounded-full overflow-hidden bg-[#10151F] border border-[#0B0E14] flex items-center justify-center shadow-inner"
        style={{ width: innerSize, height: innerSize }}
      >
        {isPlayer && appearance ? (
          <ProtagonistAvatarSvg
            appearance={appearance}
            classId={classId}
            variant="token"
            className="w-full h-full rounded-full"
          />
        ) : enemyArchetype ? (
          <EnemySpriteSvg
            archetype={enemyArchetype}
            size={innerSize}
            variant="ally"
          />
        ) : portraitUrl ? (
          <img
            src={portraitUrl}
            alt={name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <span className="text-[11px] font-display font-bold text-[#EDE6D6]">
            {name.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>

      {/* Wrapping Circular Health Bar SVG */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        {/* Dark Outer Frame */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#0A0D13"
          strokeWidth={strokeWidth + 1.4}
        />
        {/* Empty Health Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Live Wrapping HP Arc */}
        {clampedHp > 0 && (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={hpColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            style={{
              transition: 'stroke-dashoffset 260ms ease-out, stroke 220ms ease-out',
            }}
          />
        )}
      </svg>
    </div>
  );
};
