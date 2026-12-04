import React, { useState } from 'react';
import { Dices } from 'lucide-react';
import {
  GUILD_HALL_BG,
  ISEKAI_BEATS,
  ORIGIN_CLASSES,
  OVERWORLD_VALLEY_BG,
  TITLE_KEY_ART,
} from '../data/gameData';
import { formatMod, getMod } from '../engine/dice';
import { AppearanceConfig, OriginClassId, StatKey } from '../types/game';
import { ProtagonistAvatarSvg } from './SvgArt';

interface IsekaiPrologueProps {
  onConfirmHero: (name: string, classId: OriginClassId, appearance: AppearanceConfig) => void;
  onBack: () => void;
}

const STAT_KEYS: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

const SKIN_SWATCHES = [
  { label: 'Alabaster', hex: '#F0D4BA' },
  { label: 'Warm Sand', hex: '#E2B892' },
  { label: 'Bronze', hex: '#BA855E' },
  { label: 'Deep Umber', hex: '#7C523B' },
];

const CLOAK_SWATCHES = [
  { label: 'Obsidian', hex: '#242B38' },
  { label: 'Crimson', hex: '#632630' },
  { label: 'Emerald', hex: '#224738' },
  { label: 'Sapphire', hex: '#253D5E' },
  { label: 'Amethyst', hex: '#432D54' },
];

const HAIR_SWATCHES = [
  { label: 'Copper', hex: '#9E4B2F' },
  { label: 'Raven', hex: '#1E222B' },
  { label: 'Silver', hex: '#B8C1CE' },
  { label: 'Gold', hex: '#C79B4B' },
  { label: 'Chestnut', hex: '#5C3828' },
];

const SIGIL_SWATCHES = [
  { label: 'Astral Gold', hex: '#D4A359' },
  { label: 'Arcane Blue', hex: '#6BA4E8' },
  { label: 'Verdant', hex: '#52B788' },
  { label: 'Ember', hex: '#E87A54' },
  { label: 'Violet', hex: '#A78BFA' },
];

const RANDOM_NAMES = ['Kaelen', 'Seraphina', 'Aldric', 'Vespera', 'Caelum', 'Rowan', 'Isolde'];

export const IsekaiPrologue: React.FC<IsekaiPrologueProps> = ({ onConfirmHero, onBack }) => {
  const [beatIndex, setBeatIndex] = useState(0);
  const [heroName, setHeroName] = useState('Kaelen');
  const [selectedClass, setSelectedClass] = useState<OriginClassId>('astral_blade');
  const [appearance, setAppearance] = useState<AppearanceConfig>({
    cloakColor: '#242B38',
    hairColor: '#9E4B2F',
    sigilColor: '#D4A359',
    skinTone: '#E2B892',
    hairStyle: 'hooded',
    armorStyle: 'warden',
    mark: 'sigil',
  });

  const activeTemplate = ORIGIN_CLASSES.find((c) => c.id === selectedClass) ?? ORIGIN_CLASSES[0];
  const isClassStep = beatIndex >= ISEKAI_BEATS.length;

  const handleRandomize = () => {
    const styles: AppearanceConfig['hairStyle'][] = ['hooded', 'swept', 'braided', 'crest'];
    const armors: NonNullable<AppearanceConfig['armorStyle']>[] = ['warden', 'arcane', 'shadow'];
    const marks: AppearanceConfig['mark'][] = ['sigil', 'circlet', 'scar'];
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setHeroName(pick(RANDOM_NAMES));
    setAppearance({
      cloakColor: pick(CLOAK_SWATCHES).hex,
      hairColor: pick(HAIR_SWATCHES).hex,
      sigilColor: pick(SIGIL_SWATCHES).hex,
      skinTone: pick(SKIN_SWATCHES).hex,
      hairStyle: pick(styles),
      armorStyle: pick(armors),
      mark: pick(marks),
    });
  };

  const backdropArt = !isClassStep
    ? beatIndex === 0
      ? TITLE_KEY_ART
      : GUILD_HALL_BG
    : OVERWORLD_VALLEY_BG;

  return (
    <div className="relative w-full h-[100dvh] bg-[#0B0E14] text-[#EDE6D6] flex items-start md:items-center justify-center p-2.5 sm:p-5 overflow-y-auto">
      <div className="fixed inset-0 bg-gradient-to-br from-[#0E1117] via-[#171E29] to-[#080A0F] pointer-events-none">
        <img
          src={backdropArt}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-40 transition-opacity duration-500"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080A0F]/80 via-[#0B0E14]/75 to-[#06080C]/92" />
      </div>
      <div className="relative z-10 w-full max-w-5xl bg-[#141922]/92 backdrop-blur-md border border-[#2A3242] rounded-2xl p-4 sm:p-6 md:p-7 shadow-2xl my-auto">
        {!isClassStep ? (
          <div className="max-w-2xl mx-auto space-y-5 py-3 sm:py-6">
            <div className="text-xs text-[#D4A359] tracking-wide">
              {ISEKAI_BEATS[beatIndex].kicker}
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#EDE6D6] text-balance">
              {ISEKAI_BEATS[beatIndex].heading}
            </h2>
            <p className="text-base leading-relaxed text-[#C6BFB0]">
              {ISEKAI_BEATS[beatIndex].body}
            </p>
            <div className="flex items-center justify-between gap-2 pt-6 border-t border-[#262E3D]">
              <button
                type="button"
                onClick={() => setBeatIndex(ISEKAI_BEATS.length)}
                className="min-h-[44px] px-2 text-xs text-[#9C9689] hover:text-[#EDE6D6] transition-colors cursor-pointer"
              >
                Skip Prologue
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onBack}
                  className="px-4 min-h-[44px] text-sm border border-[#2F384A] rounded-lg text-[#C6BFB0] hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setBeatIndex((i) => i + 1)}
                  className="px-5 min-h-[44px] text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-lg hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap shrink-0"
                >
                  {beatIndex === ISEKAI_BEATS.length - 1 ? 'Customize Hero' : 'Continue'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#252D3D] pb-3.5">
              <div>
                <div className="text-xs text-[#D4A359]">Character Builder · Astral Registry</div>
                <h2 className="text-xl sm:text-2xl font-display font-bold mt-0.5">
                  Craft Your Summoned Adventurer
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <label htmlFor="hero-name" className="text-xs text-[#A7A296] whitespace-nowrap">
                  Name
                </label>
                <input
                  id="hero-name"
                  type="text"
                  maxLength={20}
                  value={heroName}
                  onChange={(e) => setHeroName(e.target.value)}
                  className="px-3.5 min-h-[44px] py-2 text-sm bg-[#0E1117] border border-[#323C50] rounded-xl text-[#EDE6D6] focus:outline-none focus:border-[#D4A359] w-full sm:w-44"
                />
                <button
                  type="button"
                  onClick={handleRandomize}
                  title="Randomize Hero Appearance"
                  className="min-w-[44px] min-h-[44px] px-3 flex items-center justify-center gap-1.5 text-xs bg-[#18202D] border border-[#323C50] rounded-xl text-[#D4A359] hover:border-[#D4A359] cursor-pointer shrink-0"
                >
                  <Dices className="w-4 h-4" />
                  <span className="hidden sm:inline">Random</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left: Origin Classes & Starting Attributes */}
              <div className="lg:col-span-6 space-y-2.5">
                {ORIGIN_CLASSES.map((cls) => {
                  const selected = cls.id === selectedClass;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => {
                        setSelectedClass(cls.id);
                        setAppearance((a) => ({
                          ...a,
                          armorStyle:
                            cls.id === 'astral_blade'
                              ? 'warden'
                              : cls.id === 'chronomage'
                                ? 'arcane'
                                : 'shadow',
                        }));
                      }}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#1D2432] border-[#D4A359]'
                          : 'bg-[#121720] border-[#262E3E] hover:border-[#404C64]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-sm sm:text-base font-display font-semibold text-[#EDE6D6]">
                          {cls.name}
                        </h3>
                        <span className="text-xs font-mono-num text-[#D4A359] whitespace-nowrap">
                          d{cls.hitDie} · HP {cls.baseHp} · MP {cls.baseMp}
                        </span>
                      </div>
                      <div className="text-xs text-[#9E978B] mt-0.5">{cls.tagline}</div>
                      <p className="text-xs text-[#C8C1B2] mt-1.5 leading-relaxed">{cls.isekaiHook}</p>
                    </button>
                  );
                })}

                {/* Starting Attributes */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                  {STAT_KEYS.map((key) => {
                    const val = activeTemplate.stats[key];
                    return (
                      <div
                        key={key}
                        className="bg-[#11151E] border border-[#262E3E] rounded-lg py-2 text-center"
                      >
                        <div className="text-[10px] text-[#9A9488]">{key}</div>
                        <div className="text-sm font-mono-num font-semibold text-[#EDE6D6]">
                          {val}
                        </div>
                        <div className="text-[10px] font-mono-num text-[#D4A359]">
                          {formatMod(getMod(val))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Illustrated Character Sheet Portrait Studio & Customizer */}
              <div className="lg:col-span-6 bg-[#11151E] border border-[#262E3E] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-4 pb-3 border-b border-[#222A3A]">
                  <div className="relative shrink-0">
                    <ProtagonistAvatarSvg
                      appearance={appearance}
                      classId={selectedClass}
                      variant="portrait"
                      className="w-32 h-36 sm:w-36 sm:h-40 rounded-xl block"
                    />
                  </div>
                  <div className="space-y-1.5 text-center sm:text-left min-w-0 flex-1">
                    <div className="text-xs text-[#9E978B]">Character Sheet Portrait</div>
                    <div className="text-xl font-display font-bold text-[#EDE6D6] truncate">
                      {heroName.trim() || 'Kaelen'}
                    </div>
                    <div className="text-xs text-[#D4A359]">{activeTemplate.name}</div>
                    <div className="pt-1 text-[11px] font-mono-num text-[#A7A296]">
                      Hit Die d{activeTemplate.hitDie} · AC {10 + getMod(activeTemplate.stats.DEX)} base
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  {/* Illustrated Attire Aspect */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#A7A296]">Attire Aspect</span>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        { id: 'warden' as const, label: 'Knight' },
                        { id: 'arcane' as const, label: 'Arcane' },
                        { id: 'shadow' as const, label: 'Stalker' },
                      ]).map((armor) => (
                        <button
                          key={armor.id}
                          type="button"
                          onClick={() => setAppearance((a) => ({ ...a, armorStyle: armor.id }))}
                          className={`px-3 min-h-[40px] rounded-lg border cursor-pointer whitespace-nowrap ${
                            (appearance.armorStyle ?? 'warden') === armor.id
                              ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                              : 'bg-[#171D28] border-[#2B3446] text-[#C6BFB0]'
                          }`}
                        >
                          {armor.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sheet Frame Ornament */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#A7A296]">Sheet Frame</span>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        { id: 'hooded' as const, label: 'Vault' },
                        { id: 'swept' as const, label: 'Filigree' },
                        { id: 'braided' as const, label: 'Runic' },
                        { id: 'crest' as const, label: 'Crown' },
                      ]).map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setAppearance((a) => ({ ...a, hairStyle: style.id }))}
                          className={`px-2.5 min-h-[40px] rounded-lg border cursor-pointer whitespace-nowrap ${
                            appearance.hairStyle === style.id
                              ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                              : 'bg-[#171D28] border-[#2B3446] text-[#C6BFB0]'
                          }`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Heraldic Mark */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#A7A296]">Heraldic Crest</span>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        { id: 'sigil' as const, label: 'Star Seal' },
                        { id: 'circlet' as const, label: 'Diadem' },
                        { id: 'scar' as const, label: 'Oath Ribbon' },
                      ]).map((mark) => (
                        <button
                          key={mark.id}
                          type="button"
                          onClick={() => setAppearance((a) => ({ ...a, mark: mark.id }))}
                          className={`px-3 min-h-[40px] rounded-lg border cursor-pointer whitespace-nowrap ${
                            appearance.mark === mark.id
                              ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                              : 'bg-[#171D28] border-[#2B3446] text-[#C6BFB0]'
                          }`}
                        >
                          {mark.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cloak Atmospheric Glaze */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-[#A7A296]">Cloak Glaze</span>
                    <div className="flex gap-2">
                      {CLOAK_SWATCHES.map((s) => (
                        <button
                          key={s.hex}
                          type="button"
                          title={s.label}
                          onClick={() => setAppearance((a) => ({ ...a, cloakColor: s.hex }))}
                          style={{ backgroundColor: s.hex }}
                          className={`w-10 h-10 rounded-full border-2 cursor-pointer ${
                            appearance.cloakColor === s.hex
                              ? 'border-[#EDE6D6] scale-105'
                              : 'border-[#2E384B]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Sigil / Rim Glow */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#A7A296]">Sigil Glow</span>
                    <div className="flex gap-2">
                      {SIGIL_SWATCHES.map((s) => (
                        <button
                          key={s.hex}
                          type="button"
                          title={s.label}
                          onClick={() => setAppearance((a) => ({ ...a, sigilColor: s.hex }))}
                          style={{ backgroundColor: s.hex }}
                          className={`w-10 h-10 rounded-full border-2 cursor-pointer ${
                            appearance.sigilColor === s.hex
                              ? 'border-[#EDE6D6] scale-105'
                              : 'border-[#2E384B]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onConfirmHero(heroName.trim() || 'Kaelen', selectedClass, appearance)
                  }
                  className="w-full min-h-[48px] py-3 text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enter Oakhaven Guildhall
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
