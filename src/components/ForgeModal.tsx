import React, { useMemo, useState } from 'react';
import { ArrowUp, Flame, Hammer, Shield, Sparkles, Sword, X } from 'lucide-react';
import {
  ARMOR_CRESTS,
  ARMOR_MATERIALS,
  GUILD_RANKS,
  TOWNS,
} from '../data/gameData';
import {
  compareItemToEquipped,
  computeSalvageShards,
  forgeCustomArmor,
  getWeaponTemperUpgradeCost,
  getWeaponTier,
  getWeaponTierSpec,
  RARITY_META,
  temperWeaponTier,
  WEAPON_TIER_SPECS,
} from '../engine/loot';
import {
  ArmorCrestId,
  ArmorMaterialId,
  Item,
  PlayerCharacter,
  StatKey,
  TownId,
} from '../types/game';
import { ItemIconSvg } from './SvgArt';

interface ForgeModalProps {
  player: PlayerCharacter;
  townId: TownId;
  onClose: () => void;
  onForgeArmor: (forgedItem: Item, goldCost: number, shardCost: number) => void;
  onTemperWeapon: (weaponId: string, goldCost: number, shardCost: number) => void;
  onSalvageItem: (item: Item) => void;
}

type ForgeTab = 'weapons' | 'armor' | 'salvage';

const FORGE_SLOTS: Array<{ id: 'Armor' | 'Helm' | 'Boots' | 'OffHand'; label: string }> = [
  { id: 'Armor', label: 'Chest Cuirass' },
  { id: 'Helm', label: 'War Helm' },
  { id: 'Boots', label: 'Battle Greaves' },
  { id: 'OffHand', label: 'Aegis Shield' },
];

const RUNE_STATS: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

const NAME_ADJECTIVES = ['Emberhearth', 'Astral', 'Sovereign', 'Moonwell', 'Ironbound', 'Dawnwatch'];

export const ForgeModal: React.FC<ForgeModalProps> = ({
  player,
  townId,
  onClose,
  onForgeArmor,
  onTemperWeapon,
  onSalvageItem,
}) => {
  const [activeTab, setActiveTab] = useState<ForgeTab>('weapons');
  const [slot, setSlot] = useState<'Armor' | 'Helm' | 'Boots' | 'OffHand'>('Armor');
  const [materialId, setMaterialId] = useState<ArmorMaterialId>('tempered_steel');
  const [crestId, setCrestId] = useState<ArmorCrestId>('bulwark');
  const [statKey, setStatKey] = useState<StatKey>('CON');
  const [customName, setCustomName] = useState('');
  const [forgedBanner, setForgedBanner] = useState<string | null>(null);

  const availableWeapons = useMemo(() => {
    const list: Array<{ item: Item; isEquipped: boolean }> = [];
    if (player.equipment.MainHand) {
      list.push({ item: player.equipment.MainHand, isEquipped: true });
    }
    for (const invItem of player.inventory) {
      if (invItem.slot === 'MainHand') {
        list.push({ item: invItem, isEquipped: false });
      }
    }
    return list;
  }, [player.equipment.MainHand, player.inventory]);

  const [selectedWeaponId, setSelectedWeaponId] = useState<string | null>(
    () => availableWeapons[0]?.item.id ?? null
  );

  const selectedWeaponEntry =
    availableWeapons.find((w) => w.item.id === selectedWeaponId) ?? availableWeapons[0] ?? null;
  const selectedWeapon = selectedWeaponEntry?.item ?? null;
  const currentWeaponTier = getWeaponTier(selectedWeapon);
  const currentTierSpec = getWeaponTierSpec(currentWeaponTier);
  const temperCostInfo = selectedWeapon
    ? getWeaponTemperUpgradeCost(selectedWeapon, player.guildRankIndex)
    : null;
  const temperedPreview = selectedWeapon && temperCostInfo ? temperWeaponTier(selectedWeapon) : null;

  const town = TOWNS[townId];
  const rankInfo = GUILD_RANKS[player.guildRankIndex] ?? GUILD_RANKS[0];
  const material = ARMOR_MATERIALS.find((m) => m.id === materialId) ?? ARMOR_MATERIALS[0];
  const shards = player.forgeShards ?? 0;

  // Apply Guild Rank discount to Forge gold fee
  const finalGoldCost = Math.max(
    20,
    Math.round(material.goldCost * (1 - rankInfo.shopDiscountPct / 100))
  );
  const shardCost = material.shardCost;
  const rankUnlocked = player.guildRankIndex >= material.minGuildRankIndex;
  const canAffordArmor = player.gold >= finalGoldCost && shards >= shardCost;
  const bagHasSpace = player.inventory.length < 24;

  const previewItem = useMemo(
    () =>
      forgeCustomArmor({
        slot,
        materialId,
        crestId,
        statKey,
        customName,
        playerLevel: player.level,
        guildRankIndex: player.guildRankIndex,
        townId,
      }),
    [crestId, customName, materialId, player.guildRankIndex, player.level, slot, statKey, townId]
  );

  const primaryStat: StatKey =
    player.classId === 'chronomage'
      ? 'INT'
      : player.classId === 'rift_stalker'
        ? 'DEX'
        : 'STR';

  const equippedInSlot = player.equipment[slot];
  const upgradeComparison = compareItemToEquipped(previewItem, equippedInSlot, primaryStat);

  const salvageableItems = player.inventory.filter((i) => i.category !== 'Consumable');

  const handleForgeSubmit = () => {
    if (!rankUnlocked || !canAffordArmor || !bagHasSpace) return;
    onForgeArmor(previewItem, finalGoldCost, shardCost);
    setForgedBanner(`Forged ${previewItem.name} and stowed it in your pack!`);
    setCustomName('');
  };

  const handleTemperSubmit = () => {
    if (!selectedWeapon || !temperCostInfo) return;
    if (player.gold < temperCostInfo.goldCost || shards < temperCostInfo.shardCost) return;
    onTemperWeapon(selectedWeapon.id, temperCostInfo.goldCost, temperCostInfo.shardCost);
    setForgedBanner(
      `Tempered ${selectedWeapon.baseName ?? selectedWeapon.name} to ${temperCostInfo.nextSpec.roman} (${temperCostInfo.nextSpec.title})!`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/78 flex items-center justify-center p-2.5 sm:p-4 md:p-6">
      <div className="w-full max-w-5xl max-h-[92dvh] bg-[#141923] border border-[#2E384B] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-xl bg-[#271E19] border border-[#D4A359]/60 flex items-center justify-center shrink-0">
              <Hammer className="w-5 h-5 text-[#D4A359]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-display font-bold text-[#EDE6D6] truncate">
                {town.name} · Grand Smithy &amp; Forge
              </h2>
              <div className="text-xs font-mono-num text-[#9E978B] truncate">
                Gold {player.gold}g · Forge Shards {shards} · Rank {rankInfo.rank} Masterwork +{rankInfo.forgeBonusAc} AC
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close forge"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 py-2.5 sm:px-6 bg-[#111620] border-b border-[#232B3A] grid grid-cols-3 gap-2 shrink-0">
          {(
            [
              { id: 'weapons' as const, label: 'Weapon Tempering', icon: Sword },
              { id: 'armor' as const, label: 'Custom Armor Forge', icon: Shield },
              { id: 'salvage' as const, label: `Salvage (${salvageableItems.length})`, icon: Flame },
            ] as Array<{ id: ForgeTab; label: string; icon: React.FC<{ className?: string }> }>
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359]'
                    : 'bg-[#141923] text-[#B8B2A6] border-[#283142] hover:border-[#D4A359]/60 hover:text-[#EDE6D6]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {forgedBanner && (
            <div className="text-xs bg-[#142620] border border-[#3E9B6F] rounded-xl px-4 py-2.5 text-[#A7F3D0]">
              {forgedBanner}
            </div>
          )}

          {/* TAB 1: STRUCTURED WEAPON TIER TEMPERING */}
          {activeTab === 'weapons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Weapon Roster + 5-Tier Ladder */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#A7A296]">
                    Select Equipped or Backpack Weapon
                  </div>
                  {availableWeapons.length === 0 ? (
                    <div className="p-6 bg-[#10141D] border border-[#252D3D] rounded-xl text-xs text-[#8E96A4] text-center">
                      No weapons equipped or carried in your backpack.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {availableWeapons.map(({ item, isEquipped }) => {
                        const meta = RARITY_META[item.rarity];
                        const tier = getWeaponTier(item);
                        const tSpec = getWeaponTierSpec(tier);
                        const selected = selectedWeapon?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedWeaponId(item.id)}
                            className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${meta.bg} ${
                              selected ? 'border-[#D4A359]' : meta.border
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-xs font-semibold truncate ${meta.color}`}>
                                {item.name}
                              </span>
                              <span
                                className="text-[11px] font-mono-num font-bold shrink-0"
                                style={{ color: tSpec.accentHex }}
                              >
                                {tSpec.badge}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono-num text-[#B8B2A6] mt-1">
                              <span>
                                {item.damageDice ?? '1d6'} ({item.scalingStat ?? 'STR'})
                                {(item.hitBonus ?? 0) > 0 ? ` · +${item.hitBonus} Hit` : ''}
                              </span>
                              <span className="text-[#D4A359]">
                                {isEquipped ? 'Equipped' : 'Pack'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 5-Tier Progression Path */}
                <div className="bg-[#10141D] border border-[#252D3D] rounded-xl p-4 space-y-3">
                  <div className="text-xs font-semibold text-[#A7A296]">
                    5-Tier Weapon Tempering Ladder
                  </div>
                  <div className="space-y-2">
                    {WEAPON_TIER_SPECS.map((spec) => {
                      const reached = currentWeaponTier >= spec.tier;
                      const isNext = currentWeaponTier + 1 === spec.tier;
                      return (
                        <div
                          key={spec.tier}
                          className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border text-xs ${
                            isNext
                              ? 'bg-[#1D2433] border-[#D4A359]'
                              : reached
                                ? 'bg-[#13201B] border-[#3E9B6F]/60'
                                : 'bg-[#0E1118] border-[#202736] opacity-70'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="font-mono-num font-bold shrink-0"
                              style={{ color: spec.accentHex }}
                            >
                              {spec.roman}
                            </span>
                            <span className="text-[#EDE6D6] font-medium truncate">
                              {spec.title}
                            </span>
                          </div>
                          <div className="font-mono-num text-[11px] text-[#C8C1B2] shrink-0">
                            {spec.tier === 1
                              ? 'Base Edge'
                              : `+${spec.dmgStep} Dmg · +${spec.hitStep} Hit${spec.critUnlock ? ' · 19-20 Crit' : ''}`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Temper Preview & Action */}
              <div className="lg:col-span-5">
                {selectedWeapon ? (
                  <div
                    className={`rounded-xl border p-4 space-y-4 ${RARITY_META[selectedWeapon.rarity].bg} ${RARITY_META[selectedWeapon.rarity].border}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono-num text-[#9E978B]">
                          {selectedWeapon.rarity} · {currentTierSpec.roman} ({currentTierSpec.title})
                        </div>
                        <h3 className={`text-base font-display font-bold ${RARITY_META[selectedWeapon.rarity].color}`}>
                          {selectedWeapon.name}
                        </h3>
                      </div>
                      <span
                        className="text-xs font-mono-num font-bold shrink-0"
                        style={{ color: currentTierSpec.accentHex }}
                      >
                        {currentTierSpec.badge}
                      </span>
                    </div>

                    <p className="text-xs text-[#C4BDB0] leading-relaxed">
                      {selectedWeapon.description}
                    </p>

                    {temperCostInfo && temperedPreview ? (
                      <>
                        <div className="bg-[#0E1117]/85 border border-[#2A3346] rounded-xl p-3.5 space-y-2 text-xs font-mono-num">
                          <div className="text-[#D4A359] font-sans font-semibold flex items-center gap-1.5">
                            <ArrowUp className="w-3.5 h-3.5 text-[#52B788]" />
                            <span>Next Temper: {temperCostInfo.nextSpec.roman} ({temperCostInfo.nextSpec.title})</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#9E978B]">Damage Dice</span>
                            <span className="text-[#EDE6D6]">
                              {selectedWeapon.damageDice} →{' '}
                              <span className="text-[#52B788] font-bold">
                                {temperedPreview.damageDice}
                              </span>
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#9E978B]">Accuracy Bonus</span>
                            <span className="text-[#EDE6D6]">
                              +{selectedWeapon.hitBonus ?? 0} →{' '}
                              <span className="text-[#52B788] font-bold">
                                +{temperedPreview.hitBonus ?? 0} Hit
                              </span>
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#9E978B]">Critical Range</span>
                            <span className="text-[#EDE6D6]">
                              {selectedWeapon.critRange === 19 ? '19–20' : '20'} →{' '}
                              <span className="text-[#F59E0B] font-bold">
                                {temperedPreview.critRange === 19 ? '19–20' : '20'}
                              </span>
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={
                            player.gold < temperCostInfo.goldCost ||
                            shards < temperCostInfo.shardCost
                          }
                          onClick={handleTemperSubmit}
                          className="w-full min-h-[48px] px-4 text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-45 cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Hammer className="w-4 h-4" />
                          <span>
                            {player.gold < temperCostInfo.goldCost
                              ? `Need ${temperCostInfo.goldCost}g (${player.gold}g)`
                              : shards < temperCostInfo.shardCost
                                ? `Need ${temperCostInfo.shardCost} Shards (${shards})`
                                : `Temper to ${temperCostInfo.nextSpec.roman} (${temperCostInfo.goldCost}g · ${temperCostInfo.shardCost} Shards)`}
                          </span>
                        </button>
                      </>
                    ) : (
                      <div className="w-full min-h-[48px] px-4 rounded-xl bg-[#1A251E] border border-[#3E9B6F]/65 text-xs font-semibold text-[#68D391] flex items-center justify-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        <span>Peak Tier V Mythic Temper Reached</span>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOM ARMOR FORGE */}
          {activeTab === 'armor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Configuration Controls */}
              <div className="lg:col-span-7 space-y-5">
                {/* 1. Armor Piece Slot */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#A7A296]">1. Armor Blueprint</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FORGE_SLOTS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlot(s.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          slot === s.id
                            ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                            : 'bg-[#10141D] text-[#EDE6D6] border-[#2A3346] hover:border-[#D4A359]'
                        }`}
                      >
                        <ItemIconSvg category={s.id} className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Alloy Material Tier */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#A7A296]">2. Alloy &amp; Forging Tier</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ARMOR_MATERIALS.map((m) => {
                      const unlocked = player.guildRankIndex >= m.minGuildRankIndex;
                      const reqRank = GUILD_RANKS[m.minGuildRankIndex]?.rank ?? 'F';
                      const active = materialId === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMaterialId(m.id)}
                          className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1B2231] border-[#D4A359]'
                              : 'bg-[#10141D] border-[#252D3D] hover:border-[#3D4A64]'
                          } ${!unlocked ? 'opacity-65' : ''}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold" style={{ color: m.tintHex }}>
                              {m.name}
                            </span>
                            <span className="text-[11px] font-mono-num text-[#D4A359]">
                              {unlocked ? `${m.rarity}` : `Rank ${reqRank}`}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[#B8B2A6] mt-1">
                            +{m.bonusAc} Base AC · +{m.statPower} Rune · {m.shardCost} Shards
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Stat Rune & Crest */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#A7A296]">3. Primary Rune Focus</div>
                    <div className="grid grid-cols-3 gap-2">
                      {RUNE_STATS.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatKey(st)}
                          className={`min-h-[42px] text-xs font-mono-num font-semibold rounded-xl border cursor-pointer ${
                            statKey === st
                              ? 'bg-[#5B8EC9] text-[#0E1117] border-[#5B8EC9]'
                              : 'bg-[#10141D] text-[#EDE6D6] border-[#273042] hover:border-[#5B8EC9]'
                          }`}
                        >
                          +{material.statPower} {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#A7A296]">4. Heraldic Crest</div>
                    <div className="grid grid-cols-2 gap-2">
                      {ARMOR_CRESTS.map((cr) => (
                        <button
                          key={cr.id}
                          type="button"
                          onClick={() => setCrestId(cr.id)}
                          className={`p-2 rounded-xl border text-left cursor-pointer ${
                            crestId === cr.id
                              ? 'bg-[#1C2634] border-[#D4A359]'
                              : 'bg-[#10141D] border-[#273042] hover:border-[#3F4D69]'
                          }`}
                        >
                          <div className="text-xs font-semibold text-[#EDE6D6] truncate">{cr.name}</div>
                          <div className="text-[10px] text-[#9E978B] truncate">
                            {cr.extraAc > 0 ? `+${cr.extraAc} AC` : `+${cr.extraHit} Hit`} · {cr.primaryStat}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. Custom Armor Name */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="custom-armor-name" className="text-xs font-semibold text-[#A7A296]">
                      5. Forge Inscription Name (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const adj = NAME_ADJECTIVES[Math.floor(Math.random() * NAME_ADJECTIVES.length)];
                        const noun =
                          slot === 'Armor'
                            ? 'Aegis Plate'
                            : slot === 'Helm'
                              ? 'Crownhelm'
                              : slot === 'Boots'
                                ? 'Striders'
                                : 'Bulwark';
                        setCustomName(`${adj} ${noun}`);
                      }}
                      className="text-xs text-[#D4A359] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Random Name</span>
                    </button>
                  </div>
                  <input
                    id="custom-armor-name"
                    type="text"
                    maxLength={34}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={previewItem.name}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0E1117] border border-[#2D3648] rounded-xl text-[#EDE6D6] placeholder:text-[#666E7E] focus:outline-none focus:border-[#D4A359]"
                  />
                </div>
              </div>

              {/* Right: Forged Preview */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className={`rounded-xl border p-4 space-y-3 ${RARITY_META[previewItem.rarity].bg} ${RARITY_META[previewItem.rarity].border}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono-num text-[#9E978B]">
                        {previewItem.rarity} · Forged {slot}
                      </div>
                      <h3 className={`text-base font-display font-bold ${RARITY_META[previewItem.rarity].color}`}>
                        {previewItem.name}
                      </h3>
                    </div>
                    {upgradeComparison.isUpgrade && (
                      <span className="flex items-center gap-1 text-xs font-mono-num font-semibold text-[#52B788] shrink-0">
                        <ArrowUp className="w-4 h-4" />
                        <span>{upgradeComparison.summaryBadge}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#C4BDB0] leading-relaxed">{previewItem.description}</p>

                  <div className="bg-[#0E1117]/80 border border-[#262F40] rounded-lg p-3 text-xs font-mono-num space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#9E978B]">Armor Class</span>
                      <span className="text-[#EDE6D6] font-semibold">
                        +{previewItem.acBonus ?? 0} AC
                        {upgradeComparison.acDiff !== 0 && (
                          <span className={upgradeComparison.acDiff > 0 ? 'text-[#52B788] ml-1.5' : 'text-[#E87A7A] ml-1.5'}>
                            ({upgradeComparison.acDiff > 0 ? `+${upgradeComparison.acDiff}` : upgradeComparison.acDiff})
                          </span>
                        )}
                      </span>
                    </div>
                    {(previewItem.hitBonus ?? 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#9E978B]">Accuracy Bonus</span>
                        <span className="text-[#52B788]">+{previewItem.hitBonus} Hit</span>
                      </div>
                    )}
                    {previewItem.statBonuses &&
                      Object.entries(previewItem.statBonuses).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-[#9E978B]">{k} Rune</span>
                          <span className="text-[#52B788]">+{v}</span>
                        </div>
                      ))}
                    <div className="pt-1.5 mt-1.5 border-t border-[#202736] text-[11px] text-[#9E978B]">
                      {equippedInSlot
                        ? `Equipped: ${equippedInSlot.name} (+${equippedInSlot.acBonus ?? 0} AC)`
                        : `No ${slot} currently equipped`}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!rankUnlocked || !canAffordArmor || !bagHasSpace}
                    onClick={handleForgeSubmit}
                    className="w-full min-h-[48px] px-4 text-sm font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-45 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Hammer className="w-4 h-4" />
                    <span>
                      {!rankUnlocked
                        ? `Requires Guild Rank ${GUILD_RANKS[material.minGuildRankIndex]?.rank}`
                        : !bagHasSpace
                          ? 'Backpack Full (24/24)'
                          : `Forge Armor (${finalGoldCost}g · ${shardCost} Shards)`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SALVAGE GEAR FOR SHARDS */}
          {activeTab === 'salvage' && (
            <div className="bg-[#10141D] border border-[#252D3D] rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#EDE6D6]">Salvage Spare Gear for Forge Shards</div>
                  <div className="text-xs text-[#8E96A4]">
                    Dismantle spare loot into Forge Shards to temper weapons &amp; level Academy arts.
                  </div>
                </div>
                <span className="text-sm font-mono-num font-bold text-[#D4A359]">{shards} Shards</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                {salvageableItems.length === 0 ? (
                  <div className="md:col-span-2 text-xs text-[#737A87] text-center py-10">
                    No spare gear in backpack to salvage.
                  </div>
                ) : (
                  salvageableItems.map((item) => {
                    const gain = computeSalvageShards(item);
                    const meta = RARITY_META[item.rarity];
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-3 bg-[#141923] border border-[#242C3B] rounded-xl"
                      >
                        <div className="min-w-0">
                          <div className={`text-xs font-semibold truncate ${meta.color}`}>
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#8E96A4]">
                            {item.rarity} · {item.slot ?? item.category}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSalvageItem(item)}
                          className="px-3.5 min-h-[42px] text-xs font-mono-num bg-[#1E2534] border border-[#36425A] text-[#D4A359] rounded-lg hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          +{gain} Shard{gain > 1 ? 's' : ''}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
