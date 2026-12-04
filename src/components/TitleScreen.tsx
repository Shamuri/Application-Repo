import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Music, ListMusic, Flame } from 'lucide-react';
import { EMBERHEARTH_CREST_ART, TITLE_KEY_ART } from '../data/gameData';
import { TitleLockupSvg } from './SvgArt';

interface TitleScreenProps {
  hasSave: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  muted: boolean;
  musicEnabled: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenSoundtrack: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  onStartNew,
  onContinue,
  muted,
  musicEnabled,
  onToggleMute,
  onToggleMusic,
  onOpenSoundtrack,
}) => {
  const [crestFailed, setCrestFailed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasSave) {
          onContinue();
        } else {
          onStartNew();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasSave, onContinue, onStartNew]);

  return (
    <div className="relative w-full h-[100dvh] overflow-y-auto overflow-x-hidden bg-[#0E1117] text-[#EDE6D6] select-none">
      {/* Hand-drawn inked watercolor panorama backdrop with CSS parchment fallback */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#0E1117] via-[#191F2C] to-[#0A0D12] pointer-events-none">
        <img
          src={TITLE_KEY_ART}
          alt="Hand-drawn watercolor illustration of Emberhearth citadel archway and ancient oaks"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-90"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Inked vignette & left-edge reading scrim for high-contrast WCAG typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0D13]/95 via-[#0B0E14]/78 to-[#0B0E14]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D13]/92 via-transparent to-[#0A0D13]/55" />
      </div>

      {/* Subtle hand-inked parchment frame border & corner filigree */}
      <div className="fixed inset-3 sm:inset-5 pointer-events-none border border-[#D4A359]/25 rounded-lg z-[5]">
        <svg viewBox="0 0 36 36" className="absolute -top-0.5 -left-0.5 w-7 h-7 text-[#D4A359]/70" fill="none" aria-hidden="true">
          <path d="M2 34 V6 C2 3.8 3.8 2 6 2 H34" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 16 V6 H16" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="6" cy="6" r="1.8" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 36 36" className="absolute -top-0.5 -right-0.5 w-7 h-7 text-[#D4A359]/70" fill="none" aria-hidden="true">
          <path d="M34 34 V6 C34 3.8 32.2 2 30 2 H2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M30 16 V6 H20" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="30" cy="6" r="1.8" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 36 36" className="absolute -bottom-0.5 -left-0.5 w-7 h-7 text-[#D4A359]/70" fill="none" aria-hidden="true">
          <path d="M2 2 V30 C2 32.2 3.8 34 6 34 H34" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 20 V30 H16" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="6" cy="30" r="1.8" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 36 36" className="absolute -bottom-0.5 -right-0.5 w-7 h-7 text-[#D4A359]/70" fill="none" aria-hidden="true">
          <path d="M34 2 V30 C34 32.2 32.2 34 30 34 H2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M30 20 V30 H20" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="30" cy="30" r="1.8" fill="currentColor" />
        </svg>
      </div>

      {/* Main Layout */}
      <div className="relative z-10 min-h-full flex flex-col justify-between gap-6 px-6 sm:px-12 md:px-16 py-6 sm:py-9 md:py-12">
        {/* Top Metadata & Audio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] sm:text-xs text-[#C4BCAC] tracking-wide">
            <span>Hand-Inked 2D Roguelike</span>
            <span className="mx-1.5 text-[#D4A359]" aria-hidden="true">·</span>
            <span>d20 Tactical Combat</span>
            <span className="mx-1.5 text-[#D4A359]" aria-hidden="true">·</span>
            <span>Sworn Companions</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSoundtrack}
              className="flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-medium bg-[#141923]/92 border border-[#333D52] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ListMusic className="w-4 h-4 text-[#D4A359]" />
              <span>Tracks &amp; Radio</span>
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              className="flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-medium bg-[#141923]/92 border border-[#333D52] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Music className="w-4 h-4 text-[#D4A359]" />
              <span>{musicEnabled ? 'Music On' : 'Music Off'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#141923]/92 border border-[#333D52] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-[#A7A296]" /> : <Volume2 className="w-4 h-4 text-[#D4A359]" />}
            </button>
          </div>
        </div>

        {/* Centerpiece Hero Lockup with Hand-Inked Crest Emblem */}
        <div className="max-w-2xl my-auto py-2 space-y-5 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[#D4A359]/70 bg-[#121620] shadow-xl shadow-black/60 shrink-0 flex items-center justify-center">
              {!crestFailed ? (
                <img
                  src={EMBERHEARTH_CREST_ART}
                  alt="Emberhearth Guild Crest"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={() => setCrestFailed(true)}
                />
              ) : (
                <Flame className="w-9 h-9 text-[#D4A359]" />
              )}
            </div>
            <TitleLockupSvg className="w-full max-w-[300px] sm:max-w-[420px] h-auto" />
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#D8D0C0] max-w-xl text-balance">
            Summoned beyond the Astral Veil into Oakhaven&apos;s shifting depths. Chart ink-washed
            vaults, roll initiative beside loyal companions, and tune the realm&apos;s late-night radio
            between battles.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasSave && (
              <button
                type="button"
                onClick={onContinue}
                className="px-7 min-h-[48px] text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-black/50"
              >
                Continue Chronicle
              </button>
            )}
            <button
              type="button"
              onClick={onStartNew}
              className={`px-7 min-h-[48px] text-sm font-semibold rounded-xl active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                hasSave
                  ? 'bg-[#171D28]/95 text-[#EDE6D6] border border-[#3E4A62] hover:border-[#D4A359]'
                  : 'bg-[#D4A359] text-[#0E1117] hover:bg-[#E2B46D] shadow-lg shadow-black/50'
              }`}
            >
              {hasSave ? 'New Expedition' : 'Start Expedition'}
            </button>
          </div>
        </div>

        {/* Clean Single Control Line */}
        <div className="text-[11px] sm:text-xs text-[#9E978B] font-mono-num">
          Tap Floor to Move · Tap Enemy to Attack · Tap Companions to Converse
        </div>
      </div>
    </div>
  );
};
