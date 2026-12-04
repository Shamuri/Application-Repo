import React, { useId } from 'react';
import { DungeonTheme, TimeOfDay, WeatherKind } from '../types/game';

interface WeatherOverlayProps {
  weather: WeatherKind;
  timeOfDay?: TimeOfDay;
  isIndoors?: boolean;
  isDungeon?: boolean;
  dungeonTheme?: DungeonTheme;
  className?: string;
}

// Deterministic array of rain streaks with distinct X positions, delays, and durations
const RAIN_STREAKS_LAYER_A = Array.from({ length: 28 }, (_, i) => ({
  id: `ra-${i}`,
  left: `${((i * 137.5) % 98) + 1}%`,
  top: `${-15 - ((i * 23) % 35)}%`,
  delay: `${(i * 0.11) % 1.6}s`,
  duration: `${0.65 + ((i * 0.07) % 0.4)}s`,
  opacity: 0.35 + ((i * 0.13) % 0.45),
  height: 28 + ((i * 7) % 24),
}));

const RAIN_STREAKS_LAYER_B = Array.from({ length: 20 }, (_, i) => ({
  id: `rb-${i}`,
  left: `${((i * 179.3) % 96) + 2}%`,
  top: `${-20 - ((i * 31) % 40)}%`,
  delay: `${0.35 + ((i * 0.17) % 1.5)}s`,
  duration: `${0.5 + ((i * 0.05) % 0.35)}s`,
  opacity: 0.2 + ((i * 0.09) % 0.3),
  height: 20 + ((i * 5) % 18),
}));

// Ground ripple splash rings expanding on flagstones and soil
const RAIN_RIPPLES = Array.from({ length: 12 }, (_, i) => ({
  id: `rip-${i}`,
  left: `${6 + ((i * 81.3) % 88)}%`,
  top: `${55 + ((i * 47.7) % 40)}%`,
  delay: `${(i * 0.23) % 2.1}s`,
  duration: `${1.4 + ((i * 0.11) % 0.6)}s`,
  scale: 0.7 + ((i * 0.08) % 0.6),
}));

// Burning ash cinders drifting across the wind
const ASH_EMBERS = Array.from({ length: 26 }, (_, i) => ({
  id: `ash-${i}`,
  left: `${-5 + ((i * 73.1) % 95)}%`,
  top: `${10 + ((i * 53.7) % 82)}%`,
  delay: `${(i * 0.19) % 3.2}s`,
  duration: `${2.8 + ((i * 0.22) % 2.2)}s`,
  size: 2 + (i % 4),
  color: i % 3 === 0 ? '#F97316' : i % 3 === 1 ? '#EF4444' : '#FDE047',
  glow: i % 2 === 0 ? 'rgba(249, 115, 22, 0.7)' : 'rgba(239, 68, 68, 0.6)',
}));

// Shooting stars & celestial falling sparks
const SHOOTING_STARS = Array.from({ length: 6 }, (_, i) => ({
  id: `star-${i}`,
  left: `${10 + ((i * 163) % 80)}%`,
  top: `${2 + ((i * 41) % 35)}%`,
  delay: `${i * 2.4 + 0.8}s`,
  duration: '1.2s',
  length: 45 + ((i * 12) % 35),
  angle: 35 + ((i * 3) % 15),
}));

// Subterranean dungeon floating dust / spore motes
const DUNGEON_MOTES = Array.from({ length: 22 }, (_, i) => ({
  id: `dm-${i}`,
  left: `${4 + ((i * 67.3) % 92)}%`,
  top: `${12 + ((i * 49.1) % 80)}%`,
  delay: `${(i * 0.28) % 4}s`,
  duration: `${3.6 + ((i * 0.3) % 3)}s`,
  size: 1.5 + ((i * 0.5) % 2.5),
}));

export const WeatherOverlay: React.FC<WeatherOverlayProps> = React.memo(({
  weather,
  timeOfDay = 'Day',
  isIndoors = false,
  isDungeon = false,
  dungeonTheme = 'catacombs',
  className = '',
}) => {
  const maskId = useId();

  // If in dungeon, render subterranean atmospheric dust, moisture, and torch-glow motes
  if (isDungeon) {
    const isAbbey = dungeonTheme === 'sunken_abbey';
    const isObsidian = dungeonTheme === 'obsidian_keep';

    return (
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden z-25 ${className}`}
        aria-hidden="true"
      >
        {/* Deep ambient vignette scrim with cool catacomb or warm volcanic shadow */}
        <div
          className="absolute inset-0"
          style={{
            background: isObsidian
              ? 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(12, 10, 14, 0.72) 100%)'
              : isAbbey
                ? 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(6, 12, 20, 0.75) 100%)'
                : 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(5, 7, 10, 0.8) 100%)',
          }}
        />

        {/* Drifting subterranean dust & ancient spore motes */}
        {DUNGEON_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="absolute rounded-full animate-weather-mote"
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
              backgroundColor: isObsidian
                ? '#F97316'
                : isAbbey
                  ? '#38BDF8'
                  : '#E2E8F0',
              opacity: 0.45,
              boxShadow: isObsidian
                ? '0 0 5px rgba(249, 115, 22, 0.8)'
                : isAbbey
                  ? '0 0 5px rgba(56, 189, 248, 0.7)'
                  : '0 0 3px rgba(226, 232, 240, 0.5)',
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}

        {/* Sunken Abbey damp water drips */}
        {isAbbey &&
          RAIN_RIPPLES.slice(0, 5).map((rip) => (
            <span
              key={`abbey-${rip.id}`}
              className="absolute rounded-full border border-[#38BDF8]/40 animate-rain-ripple"
              style={{
                left: rip.left,
                top: rip.top,
                width: 24,
                height: 12,
                animationDelay: rip.delay,
                animationDuration: rip.duration,
              }}
            />
          ))}

        {/* Obsidian Keep magma heat mirage embers */}
        {isObsidian &&
          ASH_EMBERS.slice(0, 12).map((ember) => (
            <span
              key={`obsidian-${ember.id}`}
              className="absolute rounded-full animate-ash-drift"
              style={{
                left: ember.left,
                top: ember.top,
                width: ember.size,
                height: ember.size,
                backgroundColor: ember.color,
                boxShadow: `0 0 6px ${ember.glow}`,
                animationDelay: ember.delay,
                animationDuration: ember.duration,
              }}
            />
          ))}
      </div>
    );
  }

  // Indoors: Subtle hearth dust & window atmosphere
  if (isIndoors) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden z-25 ${className}`}
        aria-hidden="true"
      >
        {/* Soft indoor hearth amber glow and dust motes */}
        <div className="absolute inset-0 bg-radial-[circle_at_top_right] from-[#F59E0B]/5 via-transparent to-transparent" />
        {DUNGEON_MOTES.slice(0, 10).map((mote) => (
          <span
            key={mote.id}
            className="absolute rounded-full animate-weather-mote"
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
              backgroundColor: '#FDE047',
              opacity: 0.32,
              boxShadow: '0 0 3px rgba(253, 224, 71, 0.4)',
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>
    );
  }

  // Outdoors Dynamic Weather Presentation
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden z-25 ${className}`}
      aria-hidden="true"
    >
      {/* Time of Day Atmospheric Wash */}
      {timeOfDay === 'Night' && (
        <div className="absolute inset-0 bg-[#070913]/35 mix-blend-multiply" />
      )}
      {timeOfDay === 'Dusk' && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#7C2D12]/15 via-[#4A1525]/10 to-transparent" />
      )}
      {timeOfDay === 'Dawn' && (
        <div className="absolute inset-0 bg-gradient-to-t from-[#B45309]/12 via-[#78350F]/8 to-transparent" />
      )}

      {/* WEATHER: Misty Rain */}
      {weather === 'Misty Rain' && (
        <>
          {/* Drifting atmospheric fog veil */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#38BDF8]/6 via-[#64748B]/10 to-[#38BDF8]/6 animate-fog-drift" />

          {/* Falling Rain Streaks (Layer A - Background) */}
          <div className="absolute inset-0 overflow-hidden">
            {RAIN_STREAKS_LAYER_A.map((r) => (
              <span
                key={r.id}
                className="absolute w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-[#93C5FD] to-[#E0F2FE] animate-rain-streak"
                style={{
                  left: r.left,
                  top: r.top,
                  height: r.height,
                  opacity: r.opacity,
                  animationDelay: r.delay,
                  animationDuration: r.duration,
                }}
              />
            ))}
          </div>

          {/* Falling Rain Streaks (Layer B - Foreground brisk) */}
          <div className="absolute inset-0 overflow-hidden">
            {RAIN_STREAKS_LAYER_B.map((r) => (
              <span
                key={r.id}
                className="absolute w-[2px] rounded-full bg-gradient-to-b from-transparent via-[#BAE6FD] to-[#FFFFFF] animate-rain-streak"
                style={{
                  left: r.left,
                  top: r.top,
                  height: r.height * 1.25,
                  opacity: r.opacity,
                  animationDelay: r.delay,
                  animationDuration: r.duration,
                }}
              />
            ))}
          </div>

          {/* Ground Impact Water Ripples */}
          <div className="absolute inset-0 overflow-hidden">
            {RAIN_RIPPLES.map((rip) => (
              <span
                key={rip.id}
                className="absolute rounded-full border border-[#7DD3FC]/50 animate-rain-ripple"
                style={{
                  left: rip.left,
                  top: rip.top,
                  width: 22 * rip.scale,
                  height: 10 * rip.scale,
                  animationDelay: rip.delay,
                  animationDuration: rip.duration,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* WEATHER: Ash Storm */}
      {weather === 'Ash Storm' && (
        <>
          {/* Ominous smoke & sulfuric red atmospheric overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#450A0A]/20 via-[#78350F]/12 to-[#1C1917]/25 animate-fog-drift" />

          {/* Horizontal drifting glowing ash embers */}
          <div className="absolute inset-0 overflow-hidden">
            {ASH_EMBERS.map((ember) => (
              <span
                key={ember.id}
                className="absolute rounded-full animate-ash-drift"
                style={{
                  left: ember.left,
                  top: ember.top,
                  width: ember.size,
                  height: ember.size,
                  backgroundColor: ember.color,
                  boxShadow: `0 0 6px ${ember.glow}`,
                  animationDelay: ember.delay,
                  animationDuration: ember.duration,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* WEATHER: Starfall */}
      {weather === 'Starfall' && (
        <>
          {/* Luminous violet & cyan astral haze */}
          <div className="absolute inset-0 bg-radial-[circle_at_top] from-[#8B5CF6]/12 via-[#3B82F6]/6 to-transparent" />

          {/* Shooting Star Celestial Streaks */}
          <div className="absolute inset-0 overflow-hidden">
            {SHOOTING_STARS.map((star) => (
              <span
                key={star.id}
                className="absolute h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#67E8F9] to-[#FDE047] animate-starfall-shoot"
                style={{
                  left: star.left,
                  top: star.top,
                  width: star.length,
                  transform: `rotate(${star.angle}deg)`,
                  boxShadow: '0 0 8px rgba(103, 232, 249, 0.85)',
                  animationDelay: star.delay,
                  animationDuration: star.duration,
                }}
              />
            ))}
          </div>

          {/* Floating stardust motes */}
          <div className="absolute inset-0 overflow-hidden">
            {DUNGEON_MOTES.map((mote) => (
              <span
                key={mote.id}
                className="absolute rounded-full animate-weather-mote"
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  backgroundColor: mote.id.endsWith('1') ? '#FDE047' : '#A78BFA',
                  opacity: 0.55,
                  boxShadow: '0 0 4px rgba(167, 139, 250, 0.7)',
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* WEATHER: Clear (Subtle motes or night fireflies) */}
      {weather === 'Clear' && (
        <>
          {timeOfDay === 'Night' ? (
            // Luminous golden night fireflies
            DUNGEON_MOTES.slice(0, 10).map((mote) => (
              <span
                key={mote.id}
                className="absolute rounded-full animate-weather-mote"
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: mote.size * 1.2,
                  height: mote.size * 1.2,
                  backgroundColor: '#FDE047',
                  opacity: 0.45,
                  boxShadow: '0 0 6px rgba(253, 224, 71, 0.7)',
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                }}
              />
            ))
          ) : (
            // Sunlight pollen / dust motes
            DUNGEON_MOTES.slice(0, 8).map((mote) => (
              <span
                key={mote.id}
                className="absolute rounded-full animate-weather-mote"
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  backgroundColor: '#FEF08A',
                  opacity: 0.25,
                  boxShadow: '0 0 3px rgba(254, 240, 138, 0.35)',
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                }}
              />
            ))
          )}
        </>
      )}
    </div>
  );
});
