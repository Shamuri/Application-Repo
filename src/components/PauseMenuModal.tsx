import React, { useState } from 'react';
import { Compass, Home, ListMusic, MonitorSmartphone, Music, Radio, Save, Shield, Vibrate, Volume2, VolumeX, X } from 'lucide-react';
import { soundFx } from '../engine/audio';
import { haptics } from '../engine/haptics';
import { LayoutMode } from '../types/game';

interface PauseMenuModalProps {
  lastSavedAt: number | null;
  muted: boolean;
  musicEnabled: boolean;
  inDungeon: boolean;
  layoutMode: LayoutMode;
  isLandscapeActive: boolean;
  onCycleLayoutMode: () => void;
  onResume: () => void;
  onManualSave: () => void;
  onOpenEquipment: () => void;
  onOpenFastTravel: () => void;
  onOpenSoundtrack: () => void;
  onReturnToGuild: () => void;
  onReturnToTitle: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

export const PauseMenuModal: React.FC<PauseMenuModalProps> = ({
  lastSavedAt,
  muted,
  musicEnabled,
  inDungeon,
  layoutMode,
  isLandscapeActive,
  onCycleLayoutMode,
  onResume,
  onManualSave,
  onOpenEquipment,
  onOpenFastTravel,
  onOpenSoundtrack,
  onReturnToGuild,
  onReturnToTitle,
  onToggleMute,
  onToggleMusic,
}) => {
  const currentTrack = soundFx.getActiveTrack();
  const [, setForceTick] = useState(0);
  const savedLabel = lastSavedAt
    ? `Autosaved ${new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
    : 'Autosave ready';

  const layoutLabel =
    layoutMode === 'auto'
      ? `Auto (${isLandscapeActive ? 'Landscape' : 'Portrait'})`
      : layoutMode === 'landscape'
      ? 'Landscape'
      : 'Portrait';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] bg-[#141923] border border-[#313B4F] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div>
            <h2 className="text-lg font-display font-bold text-[#EDE6D6]">Chronicle Menu</h2>
            <div className="text-xs text-[#9E978B] font-mono-num">{savedLabel}</div>
          </div>
          <button
            type="button"
            onClick={onResume}
            aria-label="Resume game"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-2.5 overflow-y-auto">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[44px] px-4 text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer"
          >
            Resume Adventure
          </button>

          <button
            type="button"
            onClick={onCycleLayoutMode}
            className="w-full min-h-[44px] flex items-center justify-between px-4 text-sm bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <MonitorSmartphone className="w-4 h-4 text-[#D4A359]" />
              <span>Screen Orientation</span>
            </span>
            <span className="text-xs text-[#D4A359] font-mono-num">{layoutLabel}</span>
          </button>

          <button
            type="button"
            onClick={onManualSave}
            className="w-full min-h-[44px] flex items-center justify-between px-4 text-sm bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Save className="w-4 h-4 text-[#D4A359]" />
              <span>Save Progress Now</span>
            </span>
            <span className="text-xs text-[#52B788] font-mono-num">Local</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenEquipment();
            }}
            className="w-full min-h-[44px] flex items-center gap-2.5 px-4 text-sm bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <Shield className="w-4 h-4 text-[#D4A359]" />
            <span>Character Sheet &amp; Equipment</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenFastTravel();
            }}
            className="w-full min-h-[44px] flex items-center gap-2.5 px-4 text-sm bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#D4A359]" />
            <span>Astral Waystone Fast Travel</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenSoundtrack();
            }}
            className="w-full min-h-[44px] flex items-center justify-between gap-2 px-4 text-sm bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <ListMusic className="w-4 h-4 text-[#D4A359] shrink-0" />
              <span className="whitespace-nowrap">Soundtrack Codex</span>
            </span>
            <span className="text-xs text-[#D4A359] truncate max-w-[160px]">{currentTrack.title}</span>
          </button>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={onToggleMusic}
              className="min-h-[44px] flex items-center justify-center gap-1.5 px-2 text-[11px] bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
            >
              <Music className={`w-3.5 h-3.5 ${musicEnabled ? 'text-[#D4A359]' : 'text-[#6E7685]'}`} />
              <span className="truncate">{musicEnabled ? 'Music' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="min-h-[44px] flex items-center justify-center gap-1.5 px-2 text-[11px] bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#6E7685]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#D4A359]" />
              )}
              <span className="truncate">{muted ? 'No SFX' : 'SFX'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !haptics.isEnabled();
                haptics.setEnabled(next);
                if (next) haptics.tap();
              }}
              className="min-h-[44px] flex items-center justify-center gap-1.5 px-2 text-[11px] bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
            >
              <Vibrate className={`w-3.5 h-3.5 ${haptics.isEnabled() ? 'text-[#D4A359]' : 'text-[#6E7685]'}`} />
              <span className="truncate">{haptics.isEnabled() ? 'Haptics' : 'No Haptic'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between px-3 py-2 bg-[#10141D] border border-[#2A3346] rounded-xl text-xs">
            <span className="flex items-center gap-2 text-[#EDE6D6]">
              <Radio className="w-3.5 h-3.5 text-[#D4A359]" />
              <span>Voice Engine:</span>
            </span>
            <button
              type="button"
              onClick={() => {
                const cur = soundFx.getDjAudioMode();
                const next = cur === 'offline_voice' ? 'gemini_cloud' : cur === 'gemini_cloud' ? 'chime' : 'offline_voice';
                soundFx.setDjAudioMode(next);
                setForceTick((v) => v + 1);
              }}
              className="px-2.5 py-1 bg-[#151A24] hover:bg-[#1E2534] border border-[#344057] rounded-lg text-[11px] font-mono-num font-medium text-[#D4A359] cursor-pointer"
            >
              {soundFx.getDjAudioMode() === 'offline_voice'
                ? 'Offline Voice (0 MB)'
                : soundFx.getDjAudioMode() === 'gemini_cloud'
                  ? 'Cloud AI (Cached)'
                  : 'Bardic Chimes'}
            </button>
          </div>

          {inDungeon && (
            <button
              type="button"
              onClick={() => {
                onResume();
                onReturnToGuild();
              }}
              className="w-full min-h-[44px] flex items-center gap-2.5 px-4 text-sm bg-[#10141D] border border-[#2A3346] rounded-xl hover:border-[#D4A359] cursor-pointer"
            >
              <Home className="w-4 h-4 text-[#A7A296]" />
              <span>Return to Oakhaven Guildhall</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full min-h-[44px] px-4 text-xs text-[#9E978B] hover:text-[#EDE6D6] border border-transparent hover:border-[#2A3346] rounded-xl cursor-pointer"
          >
            Save &amp; Exit to Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};

