import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Plus, X } from 'lucide-react';
import { computeDerivedPlayerStats, getSkillLevel } from '../engine/combat';
import { formatMod, getMod } from '../engine/dice';
import {
  compareItemToEquipped,
  computeItemPowerScore,
  getWeaponTier,
  RARITY_META,
  RARITY_ORDER,
} from '../engine/loot';
import { EquipSlot, Item, PlayerCharacter, StatKey } from '../types/game';
import { ItemIconSvg, ProtagonistAvatarSvg } from './SvgArt';

interface EquipmentModalProps {
  player: PlayerCharacter;
  onClose: () => void;
  onEquipItem: (item: Item) => void;
  onUnequipSlot: (slot: EquipSlot) => void;
  onUseConsumable: (item: Item) => void;
  onAllocateStat: (stat: StatKey) => void;
  onDiscardItem: (itemId: string) => void;
  onOpenSkillAcademy?: () => void;
}

const SLOTS: Array<{ key: EquipSlot; label: string }> = [
  { key: 'MainHand', label: 'Main Hand' },
  { key: 'OffHand', label: 'Off Hand' },
  { key: 'Helm', label: 'Helm' },
  { key: 'Armor', label: 'Armor' },
  { key: 'Boots', label: 'Boots' },
  { key: 'Amulet', label: 'Amulet' },
  { key: 'Ring', label: 'Ring' },
];

const STAT_KEYS: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

type InventoryFilter = 'all' | 'upgrades' | 'weapons' | 'armor' | 'jewelry' | 'consumables';
type InventorySort = 'default' | 'upgrade' | 'rarity';

export const EquipmentModal: React.FC<EquipmentModalProps> = ({
  player,
  onClose,
  onEquipItem,
  onUnequipSlot,
  onUseConsumable,
  onAllocateStat,
  onDiscardItem,
  onOpenSkillAcademy,
}) => {
  const [selectedItem, setSelectedItem] = useState<Item | null>(
    player.inventory[0] ?? player.equipment.MainHand ?? null
  );
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [sortBy, setSortBy] = useState<InventorySort>('upgrade');

  const derived = computeDerivedPlayerStats(player);
  const primaryStat: StatKey = derived.scalingStat;

  const itemComparisons = useMemo(() => {
    const map = new Map<string, ReturnType<typeof compareItemToEquipped>>();
    for (const item of player.inventory) {
      const equipped = item.slot ? player.equipment[item.slot] : undefined;
      map.set(item.id, compareItemToEquipped(item, equipped, primaryStat));
    }
    return map;
  }, [player.equipment, player.inventory, primaryStat]);

  const upgradeCount = useMemo(
    () =>
      player.inventory.filter((item) => itemComparisons.get(item.id)?.isUpgrade).length,
    [itemComparisons, player.inventory]
  );

  const filteredInventory = useMemo(() => {
    const list = player.inventory.filter((item) => {
      if (filter === 'upgrades') return Boolean(itemComparisons.get(item.id)?.isUpgrade);
      if (filter === 'weapons') return item.slot === 'MainHand';
      if (filter === 'armor') {
        return (
          item.slot === 'Armor' ||
          item.slot === 'Helm' ||
          item.slot === 'Boots' ||
          item.slot === 'OffHand'
        );
      }
      if (filter === 'jewelry') return item.slot === 'Amulet' || item.slot === 'Ring';
      if (filter === 'consumables') return item.category === 'Consumable';
      return true;
    });

    if (sortBy === 'upgrade') {
      return [...list].sort((a, b) => {
        const compA = itemComparisons.get(a.id);
        const compB = itemComparisons.get(b.id);
        const upA = compA?.isUpgrade ? 1 : 0;
        const upB = compB?.isUpgrade ? 1 : 0;
        if (upA !== upB) return upB - upA;
        if ((compB?.deltaScore ?? 0) !== (compA?.deltaScore ?? 0)) {
          return (compB?.deltaScore ?? 0) - (compA?.deltaScore ?? 0);
        }
        return computeItemPowerScore(b, primaryStat) - computeItemPowerScore(a, primaryStat);
      });
    }
    if (sortBy === 'rarity') {
      return [...list].sort(
        (a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)
      );
    }
    return list;
  }, [filter, itemComparisons, player.inventory, primaryStat, sortBy]);

  const equippedInSameSlot =
    selectedItem?.slot && player.equipment[selectedItem.slot]?.id !== selectedItem.id
      ? player.equipment[selectedItem.slot]
      : undefined;

  const selectedComparison =
    selectedItem && selectedItem.slot && player.equipment[selectedItem.slot]?.id !== selectedItem.id
      ? compareItemToEquipped(selectedItem, equippedInSameSlot, primaryStat)
      : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2.5 sm:p-4 md:p-6">
      <div className="w-full max-w-6xl max-h-[92dvh] bg-[#141923] border border-[#2E384B] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-[#252D3D] shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-lg sm:text-xl font-display font-bold text-[#EDE6D6] truncate">
              Character Sheet &amp; Equipment
            </h2>
            <div className="text-xs text-[#9E978B] font-mono-num mt-0.5 truncate">
              {player.name} · Lv.{player.level} {player.className} · {player.gold}g ·{' '}
              {player.forgeShards ?? 0} Shards
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close character sheet"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Left Column: Portrait, Derived Combat Stats, Attributes */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-4 bg-[#10141D] border border-[#252D3D] rounded-xl p-3.5 sm:p-4">
              <ProtagonistAvatarSvg
                appearance={player.appearance}
                classId={player.classId}
                variant="portrait"
                className="w-16 h-[70px] rounded-xl shrink-0"
              />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="text-sm font-semibold text-[#EDE6D6] truncate">
                  {player.name}
                </div>
                <div className="text-xs font-mono-num text-[#C94A4A]">
                  HP {player.hp}/{player.maxHp}
                </div>
                <div className="text-xs font-mono-num text-[#5B8EC9]">
                  MP {player.mp}/{player.maxMp}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono-num">
              <div className="bg-[#10141D] border border-[#252D3D] rounded-lg p-3">
                <div className="text-[#8E887D]">Armor Class</div>
                <div className="text-lg font-semibold text-[#EDE6D6] mt-0.5">AC {derived.ac}</div>
              </div>
              <div className="bg-[#10141D] border border-[#252D3D] rounded-lg p-3">
                <div className="text-[#8E887D]">Attack Bonus</div>
                <div className="text-lg font-semibold text-[#D4A359] mt-0.5">
                  {formatMod(derived.hitBonus)}
                </div>
              </div>
              <div className="bg-[#10141D] border border-[#252D3D] rounded-lg p-3">
                <div className="text-[#8E887D]">Damage ({derived.scalingStat})</div>
                <div className="text-sm font-semibold text-[#EDE6D6] mt-0.5">
                  {derived.weaponDice} {formatMod(getMod(derived.totalStats[derived.scalingStat]))}
                </div>
              </div>
              <div className="bg-[#10141D] border border-[#252D3D] rounded-lg p-3">
                <div className="text-[#8E887D]">Crit / Range</div>
                <div className="text-sm font-semibold text-[#EDE6D6] mt-0.5">
                  {derived.critThreshold === 19 ? '19–20' : '20'} · {derived.attackRange}T
                </div>
              </div>
            </div>

            <div className="bg-[#10141D] border border-[#252D3D] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#EDE6D6]">Attributes</span>
                {player.statPoints > 0 && (
                  <span className="text-xs font-mono-num text-[#D4A359]">
                    {player.statPoints} pt{player.statPoints > 1 ? 's' : ''} available
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {STAT_KEYS.map((stat) => {
                  const total = derived.totalStats[stat];
                  const mod = getMod(total);
                  const gearBonus = total - player.baseStats[stat];
                  return (
                    <div
                      key={stat}
                      className="flex items-center justify-between text-xs py-1 border-b border-[#1D2330] last:border-none"
                    >
                      <span className="text-[#A7A296] font-medium">{stat}</span>
                      <div className="flex items-center gap-2.5 font-mono-num">
                        <span className="text-[#EDE6D6]">
                          {total}
                          {gearBonus > 0 && (
                            <span className="text-[#52B788] ml-1">(+{gearBonus})</span>
                          )}
                        </span>
                        <span className="text-[#D4A359] w-8 text-right">{formatMod(mod)}</span>
                        {player.statPoints > 0 &&
                          (player.baseStats[stat] >= 20 ? (
                            <span className="text-[10px] font-mono-num text-[#8E887D] px-2">MAX</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAllocateStat(stat)}
                              aria-label={`Increase ${stat}`}
                              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#1E2636] border border-[#3B465C] hover:border-[#D4A359] text-[#D4A359] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Learned Skills & 5-Tier Academy Link */}
            <div className="bg-[#10141D] border border-[#252D3D] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#EDE6D6]">
                  Learned Skills &amp; Spells ({player.skills.length})
                </span>
                {onOpenSkillAcademy && (
                  <button
                    type="button"
                    onClick={onOpenSkillAcademy}
                    className="inline-flex items-center gap-1.5 px-2.5 min-h-[36px] text-[11px] font-semibold bg-[#1B2231] border border-[#D4A359]/70 text-[#D4A359] rounded-lg hover:bg-[#252F44] cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Skill Academy</span>
                  </button>
                )}
              </div>
              <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                {player.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between gap-2 text-[11px] py-1.5 px-2.5 rounded-lg bg-[#141923] border border-[#212938]"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#EDE6D6] truncate">
                        {sk.name}
                        {sk.tier ? ` · T${sk.tier}` : ''} · R{getSkillLevel(sk)}
                      </div>
                      <div className="text-[10px] text-[#8E96A4] font-mono-num">
                        {sk.damageDice} ({sk.scalingStat}) ·{' '}
                        {sk.range === 0 ? 'Self' : `${sk.range}T`}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-num text-[#5B8EC9] shrink-0">
                      {sk.mpCost} MP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center Column: Paper-Doll Equipment Slots */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-semibold text-[#A7A296]">Equipped Gear</div>
            <div className="space-y-2.5">
              {SLOTS.map(({ key, label }) => {
                const eq = player.equipment[key];
                const meta = eq ? RARITY_META[eq.rarity] : null;
                const hasBetterInBag = player.inventory.some(
                  (i) => i.slot === key && itemComparisons.get(i.id)?.isUpgrade
                );
                return (
                  <div
                    key={key}
                    onClick={() => eq && setSelectedItem(eq)}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                      eq
                        ? `${meta!.bg} ${meta!.border} cursor-pointer`
                        : 'bg-[#10141D] border-[#222938] text-[#646975]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#0E1117]/80 border border-[#2C3547] flex items-center justify-center shrink-0">
                        <ItemIconSvg category={key} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#8E887D]">
                          <span>{label}</span>
                          {hasBetterInBag && (
                            <span className="flex items-center gap-0.5 text-[#52B788] font-medium">
                              <ArrowUp className="w-3 h-3" /> Upgrade
                            </span>
                          )}
                        </div>
                        <div className={`text-xs font-semibold truncate ${meta ? meta.color : 'text-[#6A707E]'}`}>
                          {eq ? eq.name : 'Empty Slot'}
                          {eq?.slot === 'MainHand' && getWeaponTier(eq) > 1
                            ? ` [T${getWeaponTier(eq)}]`
                            : ''}
                        </div>
                      </div>
                    </div>
                    {eq && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUnequipSlot(key);
                        }}
                        className="px-3 min-h-[44px] text-xs bg-[#161C27] border border-[#323C50] rounded-lg text-[#C6BFB0] hover:border-[#D4A359] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Unequip
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Filtered Backpack & Item Inspector */}
          <div className="lg:col-span-4 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#A7A296]">
                Backpack ({player.inventory.length}/24)
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as InventorySort)}
                aria-label="Sort backpack items"
                className="px-2.5 py-1.5 text-xs bg-[#10141D] border border-[#2B3446] rounded-lg text-[#EDE6D6] cursor-pointer focus:outline-none focus:border-[#D4A359]"
              >
                <option value="upgrade">Sort: Upgrades First</option>
                <option value="rarity">Sort: Rarity</option>
                <option value="default">Sort: Recent</option>
              </select>
            </div>

            {/* Category & Upgrade Filter Segmented Tabs */}
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'upgrades', label: `Upgrades (${upgradeCount})` },
                  { id: 'weapons', label: 'Weapons' },
                  { id: 'armor', label: 'Armor' },
                  { id: 'jewelry', label: 'Jewelry' },
                  { id: 'consumables', label: 'Potions' },
                ] as Array<{ id: InventoryFilter; label: string }>
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`min-h-[36px] px-2 text-[11px] font-medium rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    filter === id
                      ? 'bg-[#D4A359] text-[#0E1117] border-[#D4A359] font-semibold'
                      : 'bg-[#10141D] text-[#B8B2A6] border-[#252D3D] hover:border-[#3D4A64]'
                  }`}
                >
                  {id === 'upgrades' && (
                    <ArrowUp
                      className={`w-3 h-3 shrink-0 ${
                        filter === 'upgrades' ? 'text-[#0E1117]' : 'text-[#52B788]'
                      }`}
                    />
                  )}
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {filteredInventory.length === 0 ? (
                <div className="col-span-2 text-xs text-[#7D776D] p-4 bg-[#10141D] border border-[#222938] rounded-xl text-center">
                  {player.inventory.length === 0
                    ? 'Your pack is empty. Defeat foes or open chests to find loot.'
                    : 'No items match the selected filter.'}
                </div>
              ) : (
                filteredInventory.map((item) => {
                  const meta = RARITY_META[item.rarity];
                  const active = selectedItem?.id === item.id;
                  const cmp = itemComparisons.get(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className={`relative text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${meta.bg} ${
                        active ? 'border-[#D4A359]' : cmp?.isUpgrade ? 'border-[#52B788]/75' : meta.border
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <ItemIconSvg category={item.category} className={`w-4 h-4 shrink-0 ${meta.color}`} />
                          <span className={`text-xs font-semibold truncate ${meta.color}`}>
                            {item.name}
                          </span>
                        </div>
                        {cmp?.isUpgrade && (
                          <span
                            title={`Upgrade: ${cmp.summaryBadge}`}
                            className="flex items-center gap-0.5 text-[#52B788] shrink-0"
                          >
                            <ArrowUp className="w-3.5 h-3.5 stroke-[2.6]" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[11px] text-[#9E978B] mt-1 font-mono-num">
                        <span className="truncate">{item.slot ?? item.category}</span>
                        {cmp?.isUpgrade && cmp.summaryBadge ? (
                          <span className="text-[#52B788] font-semibold shrink-0">{cmp.summaryBadge}</span>
                        ) : (
                          <span className="shrink-0">{item.value}g</span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Selected Item Inspector */}
            {selectedItem && (
              <div className="mt-auto bg-[#10141D] border border-[#2E384B] rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#9A9488]">
                      {selectedItem.rarity} · {selectedItem.slot ?? selectedItem.category}
                      {selectedItem.isCustomForged ? ' · Custom Forged' : ''}
                    </div>
                    <h3 className={`text-sm font-semibold ${RARITY_META[selectedItem.rarity].color}`}>
                      {selectedItem.name}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono-num text-[#D4A359] block">
                      {selectedItem.value} Gold
                    </span>
                    {selectedComparison?.isUpgrade && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-mono-num font-semibold text-[#52B788]">
                        <ArrowUp className="w-3 h-3 stroke-[2.5]" />
                        {selectedComparison.summaryBadge}
                      </span>
                    )}
                    {selectedComparison?.isDowngrade && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-mono-num text-[#E87A7A]">
                        <ArrowDown className="w-3 h-3" />
                        Lower
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-[#B8B2A6] leading-relaxed">{selectedItem.description}</p>

                <div className="text-xs font-mono-num text-[#EDE6D6] space-y-1 bg-[#161C27] rounded-lg p-2.5 border border-[#242C3B]">
                  {selectedItem.damageDice && (
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        Damage: {selectedItem.damageDice} ({selectedItem.scalingStat}) · {selectedItem.attackRange ?? 1}T
                      </span>
                      {selectedComparison && selectedComparison.dmgDiff !== 0 && (
                        <span
                          className={`inline-flex items-center gap-0.5 ${
                            selectedComparison.dmgDiff > 0 ? 'text-[#52B788]' : 'text-[#E87A7A]'
                          }`}
                        >
                          {selectedComparison.dmgDiff > 0 ? (
                            <ArrowUp className="w-3 h-3" />
                          ) : (
                            <ArrowDown className="w-3 h-3" />
                          )}
                          {selectedComparison.dmgDiff > 0
                            ? `+${selectedComparison.dmgDiff}`
                            : selectedComparison.dmgDiff}
                        </span>
                      )}
                    </div>
                  )}
                  {(selectedItem.acBonus || (selectedComparison && selectedComparison.acDiff !== 0)) && (
                    <div className="flex items-center justify-between gap-2">
                      <span>Armor Bonus: +{selectedItem.acBonus ?? 0} AC</span>
                      {selectedComparison && selectedComparison.acDiff !== 0 && (
                        <span
                          className={`inline-flex items-center gap-0.5 ${
                            selectedComparison.acDiff > 0 ? 'text-[#52B788]' : 'text-[#E87A7A]'
                          }`}
                        >
                          {selectedComparison.acDiff > 0 ? (
                            <ArrowUp className="w-3 h-3" />
                          ) : (
                            <ArrowDown className="w-3 h-3" />
                          )}
                          {selectedComparison.acDiff > 0
                            ? `+${selectedComparison.acDiff}`
                            : selectedComparison.acDiff}{' '}
                          AC
                        </span>
                      )}
                    </div>
                  )}
                  {(selectedItem.hitBonus || (selectedComparison && selectedComparison.hitDiff !== 0)) && (
                    <div className="flex items-center justify-between gap-2">
                      <span>Accuracy Bonus: +{selectedItem.hitBonus ?? 0} Hit</span>
                      {selectedComparison && selectedComparison.hitDiff !== 0 && (
                        <span
                          className={`inline-flex items-center gap-0.5 ${
                            selectedComparison.hitDiff > 0 ? 'text-[#52B788]' : 'text-[#E87A7A]'
                          }`}
                        >
                          {selectedComparison.hitDiff > 0 ? (
                            <ArrowUp className="w-3 h-3" />
                          ) : (
                            <ArrowDown className="w-3 h-3" />
                          )}
                          {selectedComparison.hitDiff > 0
                            ? `+${selectedComparison.hitDiff}`
                            : selectedComparison.hitDiff}
                        </span>
                      )}
                    </div>
                  )}
                  {selectedItem.statBonuses &&
                    Object.entries(selectedItem.statBonuses).map(([k, v]) => (
                      <div key={k} className="text-[#52B788]">
                        +{v} {k}
                      </div>
                    ))}
                  {selectedItem.healAmount ? (
                    <div className="text-[#52B788]">Restores {selectedItem.healAmount} HP</div>
                  ) : null}
                  {selectedItem.manaAmount ? (
                    <div className="text-[#5B8EC9]">Restores {selectedItem.manaAmount} MP</div>
                  ) : null}
                  {equippedInSameSlot && (
                    <div className="pt-1 mt-1 border-t border-[#262F40] text-[#9A9488]">
                      Equipped: {equippedInSameSlot.name} (
                      {equippedInSameSlot.damageDice ?? `+${equippedInSameSlot.acBonus ?? 0} AC`})
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {selectedItem.slot &&
                    player.equipment[selectedItem.slot]?.id !== selectedItem.id && (
                      <button
                        type="button"
                        onClick={() => onEquipItem(selectedItem)}
                        className="flex-1 min-h-[44px] px-3 text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap"
                      >
                        Equip
                      </button>
                    )}
                  {selectedItem.category === 'Consumable' && (
                    <button
                      type="button"
                      onClick={() => onUseConsumable(selectedItem)}
                      className="flex-1 min-h-[44px] px-3 text-xs font-semibold bg-[#3E9B6F] text-[#0E1117] rounded-xl hover:bg-[#4FB484] cursor-pointer whitespace-nowrap"
                    >
                      Use
                    </button>
                  )}
                  {player.inventory.some((i) => i.id === selectedItem.id) && (
                    <button
                      type="button"
                      onClick={() => {
                        onDiscardItem(selectedItem.id);
                        setSelectedItem(null);
                      }}
                      className="min-h-[44px] px-3.5 text-xs border border-[#3A4357] text-[#C94A4A] rounded-xl hover:border-[#C94A4A] cursor-pointer whitespace-nowrap"
                    >
                      Discard
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
