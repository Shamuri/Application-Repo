import React, { useState } from 'react';
import { Compass, Footprints, Shield, Sparkles, Swords, Trees, Trophy, X } from 'lucide-react';
import { BIOME_LANDSCAPE_BG } from '../data/gameData';
import { PlayerCharacter, TownId } from '../types/game';
import { soundFx } from '../engine/audio';

interface JourneyMapModalProps {
  player: PlayerCharacter;
  currentTownId: TownId;
  onClose: () => void;
  onStartEncounter: (biomeName: string, enemyLevel: number) => void;
  onGrantReward: (gold: number, xp: number) => void;
}

interface BiomeInfo {
  id: string;
  name: string;
  subtitle: string;
  terrain: 'Forest' | 'Cavern' | 'Plains' | 'Highlands';
  dangerLevel: number;
  bgGradient: string;
  description: string;
}

const BIOMES: BiomeInfo[] = [
  {
    id: 'whisperwood',
    name: 'Whisperwood Forest',
    subtitle: 'Ancient enchanted pines, ancient dryads & goblin skirmishers',
    terrain: 'Forest',
    dangerLevel: 1,
    bgGradient: 'from-[#143022] to-[#0A1A12]',
    description: 'A mist-shrouded woodland where astral whispers guide delvers through overgrown canopies and woodland ambushes.',
  },
  {
    id: 'obsidian_caverns',
    name: 'Obsidian Caverns',
    subtitle: 'Subterranean crystal depths, stone gargoyles & cultist sanctums',
    terrain: 'Cavern',
    dangerLevel: 2,
    bgGradient: 'from-[#22172A] to-[#100B16]',
    description: 'Echoing basalt tunnels filled with glowing mana veins, ancient skeletons, and lurking shadow stalkers.',
  },
  {
    id: 'sunken_plains',
    name: 'Sunken Plains',
    subtitle: 'Mire swamps, acidic slimes & ruined battlegrounds',
    terrain: 'Plains',
    dangerLevel: 3,
    bgGradient: 'from-[#1A2E3B] to-[#0D1820]',
    description: 'Vast fog-laden plains where forgotten monuments stand sentinel over restless marsh creatures and wandering beasts.',
  },
  {
    id: 'frostpeak_highlands',
    name: 'Frostpeak Highlands',
    subtitle: 'Blinding snow summits, dragon kin & glacial titans',
    terrain: 'Highlands',
    dangerLevel: 4,
    bgGradient: 'from-[#1E293B] to-[#0F172A]',
    description: 'Treacherous high-altitude peaks lashed by icy gales where legendary guardians test the mettle of seasoned delvers.',
  },
];

export const JourneyMapModal: React.FC<JourneyMapModalProps> = ({
  player,
  currentTownId,
  onClose,
  onStartEncounter,
  onGrantReward,
}) => {
  const [selectedBiome, setSelectedBiome] = useState<BiomeInfo>(BIOMES[0]);
  const [journeyLog, setJourneyLog] = useState<string[]>([
    `Embarking from ${currentTownId.toUpperCase()}. Choose a biome to begin your expedition journey.`,
  ]);
  const [traveling, setTraveling] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleTravelStep = () => {
    setTraveling(true);
    soundFx.playDiceRoll();
    setProgress(0);

    let step = 0;
    const interval = setInterval(() => {
      step += 25;
      setProgress(step);
      if (step >= 100) {
        clearInterval(interval);
        setTraveling(false);

        // Random event: 60% monster encounter, 40% foraging reward
        const roll = Math.random();
        if (roll < 0.6) {
          setJourneyLog((prev) => [
            `Encountered hostile patrols in ${selectedBiome.name}! Preparing for tactical combat...`,
            ...prev,
          ]);
          soundFx.playCrit();
          setTimeout(() => {
            onStartEncounter(selectedBiome.name, selectedBiome.dangerLevel);
          }, 600);
        } else {
          const goldBonus = selectedBiome.dangerLevel * 25 + Math.floor(Math.random() * 30);
          const xpBonus = selectedBiome.dangerLevel * 20 + 15;
          onGrantReward(goldBonus, xpBonus);
          soundFx.playLevelUp();
          setJourneyLog((prev) => [
            `Foraged safe trail through ${selectedBiome.name}! Found +${goldBonus} Gold and +${xpBonus} XP.`,
            ...prev,
          ]);
        }
      }
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[92dvh] bg-[#141923] border border-[#313B4F] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1D2432] border border-[#3E4A63] flex items-center justify-center text-[#D4A359]">
              <Compass className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-display font-bold text-[#EDE6D6]">Overworld Journey Expedition Map</h2>
              <p className="text-xs text-[#9E978B]">Traverse forests, caverns, and plains with randomized encounters</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journey map"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Biome Selector Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-display font-semibold text-[#D4A359] tracking-wider uppercase">
              Select Biome Destination
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BIOMES.map((biome) => {
                const isSelected = selectedBiome.id === biome.id;
                const bgImg = BIOME_LANDSCAPE_BG[biome.id];
                return (
                  <button
                    key={biome.id}
                    type="button"
                    onClick={() => setSelectedBiome(biome)}
                    className={`relative overflow-hidden text-left p-4 rounded-xl border transition-all cursor-pointer tactile-press ${
                      isSelected ? 'border-[#D4A359] shadow-lg ring-2 ring-[#D4A359]/30 bg-[#161D2A]' : 'border-[#262E3E] hover:border-[#38455C] bg-[#10141D]'
                    }`}
                  >
                    {bgImg && (
                      <div className="absolute inset-0 pointer-events-none">
                        <img
                          src={bgImg}
                          alt=""
                          aria-hidden="true"
                          className="w-full h-full object-cover opacity-20"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#10141D] via-[#10141D]/80 to-transparent" />
                      </div>
                    )}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-display font-bold text-[#EDE6D6] flex items-center gap-2">
                          <Trees className="w-4 h-4 text-[#D4A359]" />
                          {biome.name}
                        </span>
                        <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-black/60 text-[#D4A359]">
                          Tier {biome.dangerLevel}
                        </span>
                      </div>
                      <p className="text-xs text-[#A7A296] mb-2">{biome.subtitle}</p>
                      <p className="text-[11px] text-[#8E887D] line-clamp-2">{biome.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expedition Action Card */}
          <div className="relative overflow-hidden bg-[#10141D] border border-[#262E3E] rounded-xl p-5 space-y-4">
            {BIOME_LANDSCAPE_BG[selectedBiome.id] && (
              <div className="absolute inset-0 pointer-events-none">
                <img
                  src={BIOME_LANDSCAPE_BG[selectedBiome.id]}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover opacity-25"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#10141D] via-[#10141D]/85 to-[#10141D]/75" />
              </div>
            )}
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-display font-semibold text-[#EDE6D6] flex items-center gap-2">
                  <Footprints className="w-4 h-4 text-[#D4A359]" />
                  Expedition into {selectedBiome.name}
                </h4>
                <p className="text-xs text-[#9E978B] mt-1">
                  Travel across the terrain to forage resources, earn XP and gold, and face randomized dungeon monster patrols.
                </p>
              </div>
              <button
                type="button"
                disabled={traveling}
                onClick={handleTravelStep}
                className="px-5 py-2.5 min-h-[44px] bg-[#D4A359] text-[#0E1117] font-semibold text-xs rounded-xl hover:bg-[#E2B46D] disabled:opacity-50 cursor-pointer flex items-center gap-2 shrink-0 shadow-lg tactile-press"
              >
                <Swords className="w-4 h-4" />
                <span>{traveling ? 'Traveling Trail...' : 'Travel & Explore'}</span>
              </button>
            </div>

            {traveling && (
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs text-[#D4A359] font-mono-num">
                  <span>Journey Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-[#1B2230] rounded-full h-2 overflow-hidden border border-[#2C364A]">
                  <div className="bg-[#D4A359] h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Journey Log */}
          <div className="space-y-2">
            <h3 className="text-xs font-display font-semibold text-[#D4A359] tracking-wider uppercase">
              Expedition Ledger
            </h3>
            <div className="bg-[#10141D] border border-[#262E3E] rounded-xl p-3.5 max-h-40 overflow-y-auto space-y-2 font-mono-num text-xs">
              {journeyLog.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[#C8C1B2]">
                  <span className="text-[#D4A359] shrink-0">›</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
