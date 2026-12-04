import React, { useEffect, useState } from 'react';
import {
  AudioLines,
  Disc3,
  Flame,
  Mic,
  Music,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  EPIC_SOUNDTRACK_CATALOG,
  EpicTrack,
  RADIO_STATIONS,
  RadioStation,
  soundFx,
  TrackCategory,
} from '../engine/audio';

interface SoundtrackModalProps {
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onClose: () => void;
  onOpenTalkShow?: () => void;
}

type FilterTab = 'all' | 'vocals' | TrackCategory;

const CATEGORY_ORDER: Array<{ id: TrackCategory; label: string; blurb: string }> = [
  {
    id: 'dnd_realms',
    label: 'Dungeons & Dragons Realms',
    blurb: 'Waterdeep battle chorales, Tourdion tavern choirs, baritone ballads & arena anthems',
  },
  {
    id: 'ethereal_choral',
    label: 'Ethereal & Sacred Choral',
    blurb: 'Expanded live human cathedral choirs, Renaissance motets, abbey chants & sacred hymns',
  },
  {
    id: 'critical_role',
    label: 'Critical Role Campaigns',
    blurb: 'Pre-recorded Exandrian campaign anthems, chorales & tavern drinking songs',
  },
  {
    id: 'anime_themes',
    label: 'Anime Themes (Instrumental)',
    blurb: 'High-energy isekai OP hooks, soaring J-rock leads & sakuga swells',
  },
  {
    id: 'power_glove_dmc',
    label: 'Power Glove "Secrets" & DMC Synth Playlist',
    blurb: 'Expanded analog arps & soprano synth hooks inspired by "Secrets" (feat. Ella Thompson) plus DMC darksynth',
  },
];

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'All Collections' },
  { id: 'power_glove_dmc', label: 'Secrets & Synth' },
  { id: 'vocals', label: 'Human Vocals' },
  { id: 'critical_role', label: 'Critical Role' },
  { id: 'dnd_realms', label: 'D&D Realms' },
  { id: 'ethereal_choral', label: 'Ethereal & Choral' },
  { id: 'anime_themes', label: 'Anime Themes' },
];

export const SoundtrackModal: React.FC<SoundtrackModalProps> = ({
  musicEnabled,
  onToggleMusic,
  onClose,
  onOpenTalkShow,
}) => {
  const [activeTrack, setActiveTrack] = useState<EpicTrack>(() => soundFx.getActiveTrack());
  const [activeStation, setActiveStation] = useState<RadioStation>(() => soundFx.getActiveStation());
  const [isAuto, setIsAuto] = useState<boolean>(() => soundFx.isAutoTrackMode());
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [lyricIdx, setLyricIdx] = useState<number>(() => soundFx.getCurrentLyricIndex());

  useEffect(() => {
    return soundFx.subscribe(() => {
      setActiveTrack(soundFx.getActiveTrack());
      setActiveStation(soundFx.getActiveStation());
      setIsAuto(soundFx.isAutoTrackMode());
      setLyricIdx(soundFx.getCurrentLyricIndex());
    });
  }, []);

  const vocalCount = soundFx.getVocalTracks().length;

  const visibleCategories = CATEGORY_ORDER.filter((cat) => {
    if (activeFilter === 'all' || activeFilter === 'vocals') return true;
    return cat.id === activeFilter;
  });

  const renderCategoryIcon = (category: TrackCategory, isCurrent: boolean) => {
    const tone = isCurrent ? 'text-[#0E1117]' : 'text-[#D4A359]';
    if (category === 'power_glove_dmc') return <Flame className={`w-4 h-4 ${tone}`} />;
    if (category === 'anime_themes') return <Sparkles className={`w-4 h-4 ${tone}`} />;
    if (category === 'critical_role' || category === 'dnd_realms') {
      return <Swords className={`w-4 h-4 ${tone}`} />;
    }
    return <Music className={`w-4 h-4 ${tone}`} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] bg-[#141923] border border-[#313B4F] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-base sm:text-lg font-display font-bold text-[#EDE6D6] flex items-center gap-2 truncate">
              <Disc3 className="w-5 h-5 text-[#D4A359] shrink-0" />
              <span>Soundtrack &amp; Studio Vocal Anthems</span>
            </h2>
            <div className="text-xs text-[#9E978B] truncate">
              Pre-Recorded Human Vocals ({vocalCount} Mastered Tracks) · Anime &amp; Power Glove / DMC Instrumentals ({EPIC_SOUNDTRACK_CATALOG.length} Total)
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onOpenTalkShow && (
              <button
                type="button"
                onClick={onOpenTalkShow}
                className="flex items-center gap-1.5 px-3.5 min-h-[40px] text-xs font-semibold bg-[#231A12] border border-[#D4A359]/75 text-[#D4A359] rounded-xl hover:border-[#D4A359] cursor-pointer whitespace-nowrap shadow"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Prancing Wyvern Radio (Quirk Show)</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close soundtrack"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Now Playing Deck */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#232B3A] bg-[#0C1017] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#18202D] border border-[#3E4A62] flex items-center justify-center shrink-0">
              <Disc3
                className={`w-6 h-6 text-[#D4A359] ${musicEnabled ? 'animate-spin' : ''}`}
                style={{ animationDuration: '4.5s' }}
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num text-[#D4A359] tracking-wide truncate">
                {activeStation.frequency} · {activeStation.name} · {activeTrack.bpm} BPM
              </div>
              <div className="text-sm sm:text-base font-display font-bold text-[#EDE6D6] truncate">
                {activeTrack.title}
              </div>
              <div className="text-xs text-[#A7A296] truncate">
                DJ {activeStation.djName} · {activeTrack.vocalistName ?? activeTrack.subtitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => soundFx.prevTrack()}
              aria-label="Previous track"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#18202D] border border-[#2D3648] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              className="min-h-[44px] px-4 flex items-center gap-2 text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap shadow-md"
            >
              {musicEnabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{musicEnabled ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => soundFx.nextTrack()}
              aria-label="Next track"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#18202D] border border-[#2D3648] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => soundFx.setAutoTrackMode()}
              className={`min-h-[44px] px-3 flex items-center gap-1.5 text-xs rounded-xl border cursor-pointer whitespace-nowrap ${
                isAuto
                  ? 'bg-[#1D2432] border-[#D4A359] text-[#D4A359] font-semibold'
                  : 'bg-[#141A24] border-[#2B3446] text-[#A7A296] hover:text-[#EDE6D6]'
              }`}
              title="Automatically match track to Guild, Dungeon, Combat & Boss scenes"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#252D3D] bg-[#0F131C] overflow-x-auto shrink-0">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                    : 'bg-[#141923] text-[#A7A296] border-[#262F40] hover:text-[#EDE6D6] hover:border-[#3D4A64]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Pre-Recorded Vocal Lyrics Stage */}
          {activeTrack.hasVocals && activeTrack.lyrics && activeTrack.lyrics.length > 0 && (
            <div className="bg-[#10141F] border border-[#D4A359]/45 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#D4A359]/15 border border-[#D4A359]/50 flex items-center justify-center text-[#D4A359] shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-num text-[#D4A359] truncate">
                      Studio Recording · Authentic Human Vocals · {activeTrack.categoryLabel}
                    </div>
                    <div className="text-sm font-display font-bold text-[#EDE6D6] truncate">
                      {activeTrack.vocalistName}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-mono-num text-[#9E978B] shrink-0">
                  Verse {(lyricIdx % activeTrack.lyrics.length) + 1}/{activeTrack.lyrics.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {activeTrack.lyrics.map((line, idx) => {
                  const isCurrent = idx === lyricIdx % activeTrack.lyrics!.length;
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-2 rounded-lg text-xs transition-colors flex items-center gap-2 ${
                        isCurrent
                          ? 'bg-[#D4A359]/18 text-[#FDE68A] font-medium border border-[#D4A359]/55'
                          : 'bg-[#0C1018] text-[#8A8377] border border-[#1E2534]'
                      }`}
                    >
                      {isCurrent && <Mic className="w-3.5 h-3.5 text-[#D4A359] shrink-0" />}
                      <span className="leading-snug">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Track Collections */}
          {visibleCategories.map((cat) => {
            const tracks = EPIC_SOUNDTRACK_CATALOG.filter((t) => {
              if (t.category !== cat.id) return false;
              if (activeFilter === 'vocals') return Boolean(t.hasVocals);
              return true;
            });
            if (tracks.length === 0) return null;

            return (
              <section key={cat.id} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 px-0.5">
                  <h3 className="text-xs font-display font-bold text-[#D4A359] tracking-wider uppercase">
                    {cat.label}
                  </h3>
                  <span className="text-[11px] text-[#8E887D]">{cat.blurb}</span>
                </div>

                <div className="space-y-2">
                  {tracks.map((track) => {
                    const isCurrent = activeTrack.id === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => soundFx.selectTrack(track.id, true)}
                        className={`w-full text-left p-3.5 min-h-[60px] rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isCurrent
                            ? 'bg-[#1C2333] border-[#D4A359] shadow-lg'
                            : 'bg-[#10141D] border-[#222A3A] hover:border-[#3A4760]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                              isCurrent
                                ? 'bg-[#D4A359] border-[#F0C778]'
                                : 'bg-[#171E2B] border-[#2B3549]'
                            }`}
                          >
                            {isCurrent && musicEnabled ? (
                              <AudioLines className="w-4 h-4 text-[#0E1117]" />
                            ) : (
                              renderCategoryIcon(track.category, isCurrent)
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-display font-bold truncate text-[#EDE6D6]">
                              {track.title}
                            </div>
                            <div className="text-[11px] font-mono-num text-[#D4A359]/90 mt-0.5 truncate">
                              {RADIO_STATIONS.find((s) => s.id === track.stationId)?.frequency ?? '88.4 FM'} · {track.hasVocals ? 'Vocals' : 'Instrumental'} · {track.modeLabel}
                            </div>
                            <div className="text-xs text-[#9E978B] truncate mt-0.5">
                              {track.subtitle}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right hidden sm:block">
                          <div className="text-[11px] font-mono-num text-[#B8B2A6]">
                            {track.bpm} BPM
                          </div>
                          <div className="text-[10px] font-mono-num text-[#7E786E] uppercase">
                            {track.scene}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
