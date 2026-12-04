import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Mic, Radio, SkipForward } from 'lucide-react';
import {
  ActiveBroadcastState,
  EpicTrack,
  RadioStation,
  soundFx,
} from '../engine/audio';

interface LiveRadioBannerProps {
  onOpenRadio: () => void;
  musicEnabled: boolean;
}

export const LiveRadioBanner: React.FC<LiveRadioBannerProps> = ({
  onOpenRadio,
  musicEnabled,
}) => {
  const [station, setStation] = useState<RadioStation>(() => soundFx.getActiveStation());
  const [track, setTrack] = useState<EpicTrack>(() => soundFx.getActiveTrack());
  const [broadcast, setBroadcast] = useState<ActiveBroadcastState | null>(() =>
    soundFx.getActiveBroadcast()
  );

  useEffect(() => {
    return soundFx.subscribe(() => {
      setStation(soundFx.getActiveStation());
      setTrack(soundFx.getActiveTrack());
      setBroadcast(soundFx.getActiveBroadcast());
    });
  }, []);

  if (broadcast) {
    return (
      <div
        className="px-3 sm:px-4 py-1.5 border-b border-[#2C3548] bg-[#121724] flex flex-wrap items-center justify-between gap-2 shrink-0"
        style={{ borderBottomColor: `${station.accentHex}55` }}
      >
        <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenRadio}
            className="flex items-center gap-1.5 px-2 min-h-[34px] rounded-lg bg-[#1A2132] border text-[11px] font-semibold shrink-0 cursor-pointer hover:brightness-110"
            style={{ borderColor: `${station.accentHex}88`, color: station.accentHex }}
            title="Open Realm FM Radio Dial"
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono-num">{station.frequency}</span>
          </button>
          <div className="min-w-0 flex-1 text-xs leading-snug">
            <span className="font-semibold text-[#EDE6D6] mr-1.5">{broadcast.speaker}:</span>
            <span className="text-[#C8C1B4] italic line-clamp-2 sm:line-clamp-1">
              &ldquo;{broadcast.text}&rdquo;
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => soundFx.skipBroadcastSegment()}
            className="flex items-center gap-1 px-2.5 min-h-[34px] text-[11px] font-medium bg-[#18202D] border border-[#2E384B] rounded-lg text-[#D4A359] hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
            title="Skip current DJ / call-in segment"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Skip</span>
          </button>
          <button
            type="button"
            onClick={() => soundFx.nextStation()}
            className="min-w-[34px] min-h-[34px] flex items-center justify-center bg-[#18202D] border border-[#2E384B] rounded-lg text-[#B8B2A6] hover:text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer"
            title="Next FM Station"
            aria-label="Next FM Station"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-4 py-1 bg-[#0F141E] border-b border-[#222A3A] flex items-center justify-between gap-2 text-xs shrink-0">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenRadio}
          className="flex items-center gap-1.5 px-2 min-h-[30px] rounded-md bg-[#171E2C] border border-[#2B3549] hover:border-[#D4A359] text-[11px] font-semibold shrink-0 cursor-pointer whitespace-nowrap"
          style={{ color: station.accentHex }}
          title={`${station.name} — Hosted by ${station.djName}`}
        >
          <Radio className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono-num">{station.frequency}</span>
          <span className="hidden sm:inline text-[#EDE6D6] font-normal">· {station.djName}</span>
        </button>
        <div className="min-w-0 truncate text-[11px] text-[#9E978B]">
          {musicEnabled && !soundFx.muted ? (
            <>
              <span className="text-[#D7D0C2] font-medium">{track.title}</span>
              <span className="hidden md:inline text-[#6E7685]"> · {station.name}</span>
            </>
          ) : (
            <span className="text-[#6E7685]">
              {soundFx.muted ? 'Audio muted' : 'Radio muted'} · {station.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => soundFx.prevStation()}
          className="min-w-[32px] min-h-[30px] flex items-center justify-center bg-[#161D2B] border border-[#2A3447] rounded-md text-[#B8B2A6] hover:text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer"
          title="Previous FM Station"
          aria-label="Previous FM Station"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => soundFx.nextStation()}
          className="min-w-[32px] min-h-[30px] flex items-center justify-center bg-[#161D2B] border border-[#2A3447] rounded-md text-[#B8B2A6] hover:text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer"
          title="Next FM Station"
          aria-label="Next FM Station"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onOpenRadio}
          className="px-2 min-h-[30px] text-[11px] font-medium bg-[#161D2B] border border-[#2A3447] rounded-md text-[#D4A359] hover:border-[#D4A359] cursor-pointer whitespace-nowrap"
        >
          Radio
        </button>
      </div>
    </div>
  );
};
