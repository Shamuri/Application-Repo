import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  HardDrive,
  Laugh,
  Mic,
  Music,
  PhoneCall,
  Radio,
  SkipForward,
  Sparkles,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ActiveBroadcastState,
  DjAudioMode,
  EPIC_SOUNDTRACK_CATALOG,
  EpicTrack,
  RADIO_STATIONS,
  RadioBroadcastLine,
  RadioStation,
  soundFx,
} from '../engine/audio';
import { audioVault, DjVaultDetailedStats } from '../engine/offlineVoice';

interface RadioTalkShowModalProps {
  onClose: () => void;
  onOpenSoundtrack: () => void;
}

interface CallerScenario {
  id: string;
  callerName: string;
  location: string;
  initialLetterBg: string;
  pitch: number;
  rate: number;
  voiceHint: 'female' | 'male' | 'gravel' | 'bright';
  complaint: string;
  quirkRoast: string;
  callerReaction: string;
  hostMood: string;
}

const CALLERS: CallerScenario[] = [
  {
    id: 'sir_alistair',
    callerName: 'Sir Alistair of the Pack',
    location: 'Obsidian Vault Entrance',
    initialLetterBg: 'bg-[#3B82F6]',
    pitch: 1.06,
    rate: 1.05,
    voiceHint: 'bright',
    complaint:
      'Quirk! I carefully packed forty-two torches, three sacks of ball bearings, two grappling hooks, and an emotional-support badger into the dungeon—and a three-foot kobold still sprinted off with my polished silver mirror!',
    quirkRoast:
      'Alistair, my dear boy, you walked into the crypt carrying three hundred pounds of hardware-store inventory! Your armor sounded like a cutlery drawer falling down a staircase! Maybe drop two cast-iron skillets before chasing sprinters!',
    callerReaction:
      'That skillet was blessed by the Dawnfather for battlefield omelets, you insolent minstrel!',
    hostMood: 'Over-Encumbered Tragedy · 10/10 Lute Burn',
  },
  {
    id: 'fizzwick_architect',
    callerName: 'Fizzwick Ink-Fingers',
    location: 'Sunken Catacombs Trap Guild',
    initialLetterBg: 'bg-[#10B981]',
    pitch: 1.18,
    rate: 1.07,
    voiceHint: 'bright',
    complaint:
      'Quirk! I spent six weeks calibrating a brass swinging-pendulum hallway, and a half-orc barbarian walked straight down the middle eating a mutton leg because the safety inspection took my blades down half an inch!',
    quirkRoast:
      'Fizzwick, buddy! Maybe stop placing brightly painted pressure plates right under giant glowing chandeliers! Every rogue in Waterdeep treats your corridors like an amusement park ride—and charges admission!',
    callerReaction: 'They are heritage artisan mechanisms! You wait until my next boulder ramp passes committee!',
    hostMood: 'Hazard Code Violation · Peak Comedy',
  },
  {
    id: 'grunn_beholder',
    callerName: 'Grunn Boulderchew',
    location: 'Emberforge Caldera Pantry',
    initialLetterBg: 'bg-[#EF4444]',
    pitch: 0.84,
    rate: 0.92,
    voiceHint: 'gravel',
    complaint:
      'Quirk, Grunn found cute floating purple artichoke sleeping behind basalt rock. Put it in soup pot at home. Now it grew ten eyeballs and disintegrates my wooden spoons whenever dinner is five minutes late!',
    quirkRoast:
      'Grunn, you absolute sweetheart of an ogre, that is not produce—that is an adolescent Beholder! Toss it a mutton shank, drape a wool blanket over the giant central eye, and whatever you do, never ask how your tunic fits!',
    callerReaction:
      'Wait... artichokes no shoot emerald death-beams? Uh oh. It is glaring at my favorite pantry door right now.',
    hostMood: 'Gastronomic Peril · Zero Nature Checks',
  },
  {
    id: 'prof_lyssandra',
    callerName: 'Prof. Lyssandra Vane',
    location: 'Silvermist Chronomancy Debris Field',
    initialLetterBg: 'bg-[#8B5CF6]',
    pitch: 1.08,
    rate: 1.04,
    voiceHint: 'female',
    complaint:
      'Bramwell, thank the stars I reached you! I cast Haste on my brass tea kettle because I was running late for lecture—and accidentally propelled my entire three-story wizard tower three weeks into next Tuesday!',
    quirkRoast:
      'Hold on, Professor—you tore a hole in Silvermist real estate over Earl Grey?! Honestly, look on the bright side: nobody can deliver your eviction notice until Friday after next! Tell your cat we said hello from the past!',
    callerReaction:
      'Mr. Whiskers is currently locked inside Thursday with the tower keys and zero impulse control around crystal orbs!',
    hostMood: 'Temporal Audit · Kettle Hazard',
  },
  {
    id: 'vexxil_dagger',
    callerName: 'Vexxil the Reluctant',
    location: 'Oakhaven Alleyway Pawn Shop',
    initialLetterBg: 'bg-[#D4A359]',
    pitch: 0.96,
    rate: 1.02,
    voiceHint: 'male',
    complaint:
      'Quirk, I bought a cursed obsidian dagger off a blindfolded peddler for ten silver, and now every time I try to pick a noble’s pocket, the blade shouts a twenty-minute lecture about civic honesty!',
    quirkRoast:
      'Ha! Sounds like you bought a Lawful Good butter knife, Vexxil! Next time check for an alignment inscription before buying discount cutlery behind a tavern, and leave moral debates to the clerics!',
    callerReaction:
      'Shh! Keep your voice down, it is threatening to report my tax returns to the City Watch right now!',
    hostMood: 'Sentient Blade Drama · Priceless',
  },
];

export const RadioTalkShowModal: React.FC<RadioTalkShowModalProps> = ({
  onClose,
  onOpenSoundtrack,
}) => {
  const [currentCallerIndex, setCurrentCallerIndex] = useState(0);
  const [callActive, setCallActive] = useState(false);
  const [callStage, setCallStage] = useState<'idle' | 'ringing' | 'connected' | 'roasting'>('idle');
  const [listenerCount, setListenerCount] = useState(4820);

  const [activeStation, setActiveStation] = useState<RadioStation>(() => soundFx.getActiveStation());
  const [activeTrack, setActiveTrack] = useState<EpicTrack>(() => soundFx.getActiveTrack());
  const [liveBroadcast, setLiveBroadcast] = useState<ActiveBroadcastState | null>(() =>
    soundFx.getActiveBroadcast()
  );
  const [autoDjBreaks, setAutoDjBreaks] = useState<boolean>(() => soundFx.isAutoDjBreaksEnabled());
  const [stationLockedId, setStationLockedId] = useState<string | null>(
    () => soundFx.activeStationId
  );
  const [djMode, setDjMode] = useState<DjAudioMode>(() => soundFx.getDjAudioMode());
  const voiceCast = useMemo(() => soundFx.getVoiceCast(), []);
  const [ttsConfigured, setTtsConfigured] = useState<boolean | null>(() => soundFx.isTtsConfigured());
  const [broadcastError, setBroadcastError] = useState<string | null>(() => soundFx.getBroadcastError());
  const [stationVoiceOverride, setStationVoiceOverride] = useState<string>(
    () => soundFx.getStationVoiceName(soundFx.getActiveStation().id) ?? ''
  );
  const [cacheStats, setCacheStats] = useState<DjVaultDetailedStats>({
    count: 0,
    totalBytes: 0,
    migratedCount: 0,
    stations: {},
    voices: {},
  });
  const ringTimerRef = useRef<number | null>(null);

  const refreshCacheStats = () => {
    audioVault.getDetailedStats().then(setCacheStats).catch(() => {});
  };

  useEffect(() => {
    refreshCacheStats();
    const syncState = () => {
      const nextStation = soundFx.getActiveStation();
      setActiveStation(nextStation);
      setActiveTrack(soundFx.getActiveTrack());
      setLiveBroadcast(soundFx.getActiveBroadcast());
      setAutoDjBreaks(soundFx.isAutoDjBreaksEnabled());
      setStationLockedId(soundFx.activeStationId);
      setDjMode(soundFx.getDjAudioMode());
      setTtsConfigured(soundFx.isTtsConfigured());
      setBroadcastError(soundFx.getBroadcastError());
      setStationVoiceOverride(soundFx.getStationVoiceName(nextStation.id) ?? '');
      refreshCacheStats();
    };
    const unsubscribe = soundFx.subscribe(syncState);
    return () => {
      unsubscribe();
      if (ringTimerRef.current !== null) {
        window.clearTimeout(ringTimerRef.current);
        ringTimerRef.current = null;
      }
    };
  }, []);

  const activeCaller = CALLERS[currentCallerIndex];

  const handleTuneStation = (station: RadioStation) => {
    soundFx.selectStation(station.id, true);
  };

  const handleTakeCall = () => {
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    soundFx.playRadioStaticBurst(0.24);
    setCallStage('ringing');
    setCallActive(true);
    ringTimerRef.current = window.setTimeout(() => {
      ringTimerRef.current = null;
      soundFx.playRadioStaticBurst(0.12);
      setCallStage('connected');
      setListenerCount((c) => c + Math.floor(Math.random() * 250) + 50);

      const introAndComplaint: RadioBroadcastLine[] = [
        {
          speaker: 'Bramwell Quirk',
          role: 'dj',
          voiceHint: 'male',
          text: `98.8, The Prancing Wyvern! ${activeCaller.callerName} calling in from ${activeCaller.location}—you are live on the astral wire!`,
          pitch: 1.02,
          rate: 1.03,
        },
        {
          speaker: activeCaller.callerName,
          role: 'caller',
          voiceHint: activeCaller.voiceHint,
          text: activeCaller.complaint,
          pitch: activeCaller.pitch,
          rate: activeCaller.rate,
        },
      ];
      soundFx.playCallerSkit(
        introAndComplaint,
        `Caller: ${activeCaller.callerName}`,
        'radio_ashenveil_talk'
      );
    }, 650);
  };

  const handleDeliverRoast = () => {
    soundFx.playRadioAirhorn();
    setCallStage('roasting');
    const roastAndReaction: RadioBroadcastLine[] = [
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: activeCaller.quirkRoast,
        pitch: 1.0,
        rate: 1.04,
      },
      {
        speaker: activeCaller.callerName,
        role: 'caller',
        voiceHint: activeCaller.voiceHint,
        text: activeCaller.callerReaction,
        pitch: activeCaller.pitch,
        rate: activeCaller.rate,
      },
    ];
    soundFx.playCallerSkit(
      roastAndReaction,
      `Roast: ${activeCaller.callerName}`,
      'radio_ashenveil_talk'
    );
  };

  const handleNextCaller = () => {
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    soundFx.stopBroadcast(true);
    soundFx.playRadioStaticBurst(0.18);
    setCallStage('idle');
    setCallActive(false);
    setCurrentCallerIndex((prev) => (prev + 1) % CALLERS.length);
  };

  const handleSoundboardAirhorn = () => {
    soundFx.playRadioAirhorn();
  };

  const handleSoundboardLaugh = () => {
    soundFx.playStudioChuckle();
  };

  const stationTracksCount = (stationId: RadioStation['id']) =>
    soundFx.getStationTracks(stationId).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92dvh] bg-[#141923] border border-[#D4A359]/60 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[#2A3448] bg-[#0E121A] shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-11 h-11 rounded-xl bg-[#231A12] border border-[#D4A359]/60 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 text-[#D4A359]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num text-[#D4A359] tracking-wide truncate">
                {activeStation.frequency} · {activeStation.name} · DJ {activeStation.djName}
              </div>
              <h2 className="text-base sm:text-lg font-display font-bold text-[#EDE6D6] truncate">
                Realm FM Radio Wheel &amp; Live Call-In Studio
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close radio tuner"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* GTA-Style Multi-Station Radio Dial */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-display font-bold text-[#EDE6D6]">
                  Radio Channels &amp; Resident DJs
                </h3>
                <p className="text-xs text-[#9E978B]">
                  Tune any station for automated vocal DJ banter and call-ins between tracks.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => soundFx.setAutoDjBreaks(!autoDjBreaks)}
                  className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                    autoDjBreaks
                      ? 'bg-[#1D2821] border-[#52B788]/70 text-[#A7F3D0]'
                      : 'bg-[#151A24] border-[#2C3548] text-[#9E978B] hover:text-[#EDE6D6]'
                  }`}
                >
                  Auto DJ Breaks: {autoDjBreaks ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => soundFx.triggerCallInBreak()}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#D4A359] text-[#0E1117] text-xs font-semibold hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Play DJ Break Now</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {RADIO_STATIONS.map((station) => {
                const isSelected =
                  (stationLockedId ?? activeStation.id) === station.id;
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => handleTuneStation(station)}
                    className={`min-h-[88px] text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-[#1B2332] border-[#D4A359] shadow-lg'
                        : 'bg-[#0E131B] border-[#252E3F] hover:border-[#3D4B66]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className="text-xs font-mono-num font-bold"
                        style={{ color: station.accentHex }}
                      >
                        {station.frequency}
                      </span>
                      <span className="text-[11px] font-mono-num text-[#8E96A4]">
                        {stationTracksCount(station.id)} tracks
                      </span>
                    </div>
                    <div className="text-xs font-display font-bold text-[#EDE6D6] truncate w-full">
                      {station.name}
                    </div>
                    <div className="text-[11px] text-[#9E978B] truncate w-full">
                      DJ {station.djName}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* AI DJ Voice Acting & Audio Mode Controls */}
            <div className="bg-[#0D1118] border border-[#242C3D] rounded-xl p-3.5 space-y-3">
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono-num text-[#9E978B]">Vocal Engine:</span>
                    <div className="inline-flex rounded-lg bg-[#151A24] p-0.5 border border-[#2A3346] flex-wrap">
                      <button
                        type="button"
                        onClick={() => soundFx.setDjAudioMode('offline_voice')}
                        className={`px-3 min-h-[36px] text-xs font-medium rounded-md cursor-pointer transition-colors flex items-center gap-1.5 ${
                          djMode === 'offline_voice'
                            ? 'bg-[#52B788] text-[#08150F] font-semibold shadow-sm'
                            : 'text-[#A7A296] hover:text-[#EDE6D6]'
                        }`}
                      >
                        <WifiOff className="w-3.5 h-3.5" />
                        <span>Offline Voice Profiles (0 MB Data)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => soundFx.setDjAudioMode('gemini_cloud')}
                        className={`px-3 min-h-[36px] text-xs font-medium rounded-md cursor-pointer transition-colors flex items-center gap-1.5 ${
                          djMode === 'gemini_cloud'
                            ? 'bg-[#D4A359] text-[#0E1117] font-semibold shadow-sm'
                            : 'text-[#A7A296] hover:text-[#EDE6D6]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Cloud Gemini AI (Cached)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => soundFx.setDjAudioMode('chime')}
                        className={`px-3 min-h-[36px] text-xs font-medium rounded-md cursor-pointer transition-colors ${
                          djMode === 'chime'
                            ? 'bg-[#D4A359] text-[#0E1117] font-semibold shadow-sm'
                            : 'text-[#A7A296] hover:text-[#EDE6D6]'
                        }`}
                      >
                        Bardic Chimes
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {djMode === 'offline_voice' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono-num font-medium bg-[#14261C] border border-[#3E9B6F]/55 text-[#A7F3D0]">
                        <span>0 MB Data · 100% Offline Synthesizer</span>
                      </span>
                    )}
                    {djMode === 'gemini_cloud' && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono-num font-medium ${
                          ttsConfigured
                            ? 'bg-[#14261C] border border-[#3E9B6F]/55 text-[#A7F3D0]'
                            : 'bg-[#291B16] border border-[#E87A7A]/55 text-[#FCA5A5]'
                        }`}
                      >
                        <span>{ttsConfigured ? 'Cloud Voice · Connected' : 'Offline Voice Fallback Ready'}</span>
                      </span>
                    )}
                    {djMode === 'chime' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono-num font-medium bg-[#162030] border border-[#3B82F6]/55 text-[#93C5FD]">
                        <span>Instrumental Chimes &amp; Text</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-3 py-2 rounded-lg bg-[#141B26] border border-[#232D3F] text-[#A7A296]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <HardDrive className="w-3.5 h-3.5 text-[#52B788] shrink-0" />
                    <span>
                      Offline DJ DB: <strong className="text-[#EDE6D6] font-mono-num">{cacheStats.count} clips</strong> ({(cacheStats.totalBytes / (1024 * 1024)).toFixed(2)} MB)
                      {cacheStats.migratedCount > 0 ? ` · ${cacheStats.migratedCount} migrated` : ''}
                      {Object.keys(cacheStats.stations).length > 0 ? ` · ${Object.keys(cacheStats.stations).length} stations` : ''}
                    </span>
                  </div>
                  {cacheStats.count > 0 && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          audioVault.pruneOldest(10 * 1024 * 1024).then(refreshCacheStats);
                        }}
                        className="text-[#D4A359] hover:underline cursor-pointer"
                      >
                        Prune Oldest
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          audioVault.clear().then(refreshCacheStats);
                        }}
                        className="text-[#E87A7A] hover:underline cursor-pointer"
                      >
                        Clear Vault
                      </button>
                    </div>
                  )}
                </div>

                {djMode !== 'chime' && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#1C2434]">
                    <div className="text-xs text-[#A7A296]">
                      Active Station DJ: <span className="font-semibold text-[#EDE6D6]">{activeStation.djName}</span> ({activeStation.aiAccentLabel})
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <label htmlFor="ai-voice-select" className="text-xs text-[#9E978B] shrink-0">
                        Voice Character:
                      </label>
                      <select
                        id="ai-voice-select"
                        value={stationVoiceOverride}
                        onChange={(e) =>
                          soundFx.setStationVoiceOverride(
                            activeStation.id,
                            e.target.value ? (e.target.value as any) : null
                          )
                        }
                        className="min-h-[36px] max-w-[240px] px-2.5 rounded-lg bg-[#151A24] border border-[#2D3648] text-xs text-[#EDE6D6] focus:outline-none focus:border-[#D4A359]"
                      >
                        <option value="">Default ({activeStation.aiVoiceName} · {activeStation.aiAccentLabel})</option>
                        {voiceCast.map((vc: { id: string; label: string; timbre: string }) => (
                          <option key={vc.id} value={vc.id}>
                            {vc.label} ({vc.timbre})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {broadcastError && (
                <div className="bg-[#261716] border border-[#E87A7A]/60 rounded-lg p-2.5 text-xs text-[#FEE2E2] flex items-center justify-between gap-2">
                  <span>{broadcastError}</span>
                  <button
                    type="button"
                    onClick={() => soundFx.refreshTtsStatus()}
                    className="px-2 py-1 bg-[#3A2220] hover:bg-[#4E2E2B] rounded text-[11px] text-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Retry Connection
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Active Station & Live Broadcast Banner */}
          <div className="bg-[#0D1118] border border-[#2C3649] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E978B]">
                <span className="font-semibold text-[#D4A359]">
                  {liveBroadcast ? 'On-Air Broadcast' : 'Tuned In'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeStation.frequency}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStation.djName} ({activeStation.djTitle})</span>
              </div>

              {liveBroadcast ? (
                <div className="space-y-1 pt-1">
                  <div className="text-xs font-semibold text-[#E87A7A]">
                    {liveBroadcast.speaker} ({liveBroadcast.title})
                  </div>
                  <p className="text-sm text-[#EDE6D6] leading-relaxed">
                    &quot;{liveBroadcast.text}&quot;
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-display font-bold text-[#EDE6D6] truncate">
                    Now Spinning: {activeTrack.title}
                  </h3>
                  <p className="text-xs text-[#A7A296]">
                    {activeStation.tagline} {activeTrack.vocalistName ? `· Vocals: ${activeTrack.vocalistName}` : ''}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {liveBroadcast && (
                <button
                  type="button"
                  onClick={() => soundFx.skipBroadcastSegment()}
                  className="min-h-[44px] px-3.5 text-xs font-medium bg-[#1C2433] border border-[#384359] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer flex items-center gap-1.5"
                >
                  <SkipForward className="w-3.5 h-3.5 text-[#D4A359]" />
                  <span>Skip Segment</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => soundFx.nextTrack()}
                className="min-h-[44px] px-3.5 text-xs font-medium bg-[#18202D] border border-[#2F3A4E] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer flex items-center gap-1.5"
              >
                <SkipForward className="w-3.5 h-3.5 text-[#D4A359]" />
                <span>Next Song</span>
              </button>
              <button
                type="button"
                onClick={onOpenSoundtrack}
                className="min-h-[44px] px-3.5 text-xs font-medium bg-[#18202D] border border-[#2F3A4E] rounded-xl text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer flex items-center gap-1.5"
              >
                <Music className="w-3.5 h-3.5 text-[#D4A359]" />
                <span>Full Playlist ({EPIC_SOUNDTRACK_CATALOG.length})</span>
              </button>
            </div>
          </div>

          {/* Interactive Bramwell Quirk Live Call-In Console */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Caller Switchboard */}
            <div className="lg:col-span-5 bg-[#0D1118] border border-[#262F40] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#212836] pb-2.5">
                  <span className="text-xs font-semibold text-[#A7A296]">
                    98.8 FM Caller Switchboard Queue
                  </span>
                  <span className="text-xs font-mono-num text-[#D4A359] tabular-nums">
                    {currentCallerIndex + 1} / {CALLERS.length} · {listenerCount.toLocaleString()} tuned
                  </span>
                </div>

                <div className="space-y-2">
                  {CALLERS.map((caller, idx) => {
                    const isSelected = idx === currentCallerIndex;
                    return (
                      <button
                        key={caller.id}
                        type="button"
                        onClick={() => {
                          if (ringTimerRef.current !== null) {
                            window.clearTimeout(ringTimerRef.current);
                            ringTimerRef.current = null;
                          }
                          soundFx.stopBroadcast(true);
                          setCurrentCallerIndex(idx);
                          setCallStage('idle');
                          setCallActive(false);
                          soundFx.playDiceRoll();
                        }}
                        className={`w-full min-h-[52px] text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#1D2434] border-[#D4A359]'
                            : 'bg-[#121620] border-[#222A38] hover:border-[#38445C]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg ${caller.initialLetterBg} flex items-center justify-center text-white text-xs font-bold shrink-0`}
                          >
                            {caller.callerName[0]}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#EDE6D6] truncate">
                              {caller.callerName}
                            </div>
                            <div className="text-[11px] text-[#8E96A4] truncate">
                              {caller.location}
                            </div>
                          </div>
                        </div>
                        <PhoneCall
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[#D4A359]' : 'text-[#6E7685]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#212836]">
                {!callActive ? (
                  <button
                    type="button"
                    onClick={handleTakeCall}
                    className="w-full min-h-[46px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer flex items-center justify-center gap-2 shadow-lg"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Put Caller On Air (Voice Acted)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextCaller}
                    className="w-full min-h-[46px] text-xs font-semibold bg-[#1C2433] border border-[#3A465E] text-[#EDE6D6] rounded-xl hover:border-[#D4A359] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Hang Up &amp; Queue Next Caller</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right: Studio On-Air Screen & Bramwell Quirk Monologue */}
            <div className="lg:col-span-7 bg-[#0D1118] border border-[#262F40] rounded-xl p-5 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#212836] pb-3 gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono-num text-[#D4A359] min-w-0 truncate">
                    <Mic className="w-4 h-4 shrink-0" />
                    <span className="truncate">Bard Bramwell Quirk Booth · {activeCaller.callerName}</span>
                  </div>
                  <span className="text-[11px] text-[#9E978B] shrink-0">
                    {activeCaller.location}
                  </span>
                </div>

                {callStage === 'idle' && (
                  <div className="text-center py-10 space-y-3">
                    <div className="w-14 h-14 rounded-xl bg-[#18202D] border border-[#323D52] flex items-center justify-center mx-auto text-[#D4A359]">
                      <PhoneCall className="w-7 h-7" />
                    </div>
                    <div className="text-sm font-display font-semibold text-[#EDE6D6]">
                      Line 1 waiting: {activeCaller.callerName}
                    </div>
                    <p className="text-xs text-[#8E96A4] max-w-sm mx-auto">
                      Put the caller live on air with expressive voices, then cue Bramwell Quirk’s brutal bardic roast over background synthwave.
                    </p>
                  </div>
                )}

                {callStage === 'ringing' && (
                  <div className="text-center py-10 space-y-3">
                    <div className="w-14 h-14 rounded-xl bg-[#1E2738] border border-[#5B8EC9] flex items-center justify-center mx-auto text-[#5B8EC9]">
                      <Radio className="w-7 h-7" />
                    </div>
                    <div className="text-sm font-display font-semibold text-[#EDE6D6]">
                      Routing astral phone line to Bard Quirk...
                    </div>
                  </div>
                )}

                {(callStage === 'connected' || callStage === 'roasting') && (
                  <div className="space-y-4">
                    <div className="bg-[#141923] border border-[#2B3548] rounded-xl p-4 space-y-1.5">
                      <div className="text-xs font-mono-num text-[#6BA4E8]">
                        Caller · {activeCaller.callerName}
                      </div>
                      <p className="text-xs sm:text-sm text-[#EDE6D6] italic leading-relaxed">
                        &quot;{activeCaller.complaint}&quot;
                      </p>
                    </div>

                    {callStage === 'connected' ? (
                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={handleDeliverRoast}
                          className="px-6 min-h-[46px] text-xs font-bold bg-[#E87A7A] text-[#0E1117] rounded-xl hover:bg-[#F09494] cursor-pointer inline-flex items-center gap-2 shadow-lg"
                        >
                          <Flame className="w-4 h-4" />
                          <span>Deliver Quirk’s Roast (Voice Acted)</span>
                        </button>
                      </div>
                    ) : (
                      <div className="bg-[#241A16] border border-[#E87A7A]/60 rounded-xl p-4 space-y-2.5 animate-hit-shake">
                        <div className="text-xs font-mono-num text-[#E87A7A] flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5">
                            <Laugh className="w-4 h-4" />
                            <span>Bramwell Quirk (Host)</span>
                          </span>
                          <span className="text-[11px] text-[#FCA5A5]">{activeCaller.hostMood}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#FEE2E2] font-medium leading-relaxed">
                          &quot;{activeCaller.quirkRoast}&quot;
                        </p>
                        <div className="text-xs text-[#FCA5A5] italic pt-2 border-t border-[#3A1F1F]">
                          {activeCaller.callerName}: &quot;{activeCaller.callerReaction}&quot;
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Studio Soundboard */}
              <div className="space-y-2 pt-3 border-t border-[#212836]">
                <div className="text-[11px] font-mono-num text-[#9E978B]">Studio Soundboard</div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleSoundboardAirhorn}
                    className="min-h-[44px] text-xs bg-[#18202E] border border-[#323D52] rounded-xl text-[#D4A359] hover:border-[#D4A359] cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Airhorn</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSoundboardLaugh}
                    className="min-h-[44px] text-xs bg-[#18202E] border border-[#323D52] rounded-xl text-[#52B788] hover:border-[#52B788] cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Laugh className="w-3.5 h-3.5" />
                    <span>Rimshot</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => soundFx.playRadioStaticBurst(0.28)}
                    className="min-h-[44px] text-xs bg-[#18202E] border border-[#323D52] rounded-xl text-[#6BA4E8] hover:border-[#6BA4E8] cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>FM Static</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
