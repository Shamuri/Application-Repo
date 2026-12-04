import React from 'react';
import { Archive, ArrowLeft, ArrowRight, BedDouble, Flame, Shield, X } from 'lucide-react';
import { RARITY_META } from '../engine/loot';
import { Item, PlayerCharacter } from '../types/game';
import { ItemIconSvg } from './SvgArt';

interface StashModalProps {
  player: PlayerCharacter;
  restStipendGold: number;
  onDepositToStash: (itemId: string) => void;
  onWithdrawFromStash: (itemId: string) => void;
  onShortRest: () => void;
  onLongRest: () => void;
  onClose: () => void;
}

export const StashModal: React.FC<StashModalProps> = ({
  player,
  restStipendGold,
  onDepositToStash,
  onWithdrawFromStash,
  onShortRest,
  onLongRest,
  onClose,
}) => {
  const stashItems: Item[] = player.stashItems ?? [];
  const backpackFull = player.inventory.length >= 24;
  const stashFull = stashItems.length >= 48;

  const hpPct = Math.round((player.hp / Math.max(1, player.maxHp)) * 100);
  const mpPct = Math.round((player.mp / Math.max(1, player.maxMp)) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90dvh] bg-[#141923] border border-[#2E384B] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1C2434] border border-[#D4A359]/60 flex items-center justify-center shrink-0">
              <Archive className="w-5 h-5 text-[#D4A359]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num text-[#D4A359]">
                Guild Hall East Chamber
              </div>
              <h2 className="text-base sm:text-lg font-display font-bold text-[#EDE6D6] truncate">
                Equipment Stash &amp; Rest Quarters
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Rest & Recovery Strip */}
          <div className="bg-[#10141D] border border-[#2B3446] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="text-xs font-display font-bold text-[#EDE6D6] flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-[#D4A359]" />
                <span>Chamber Recovery Bunks</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono-num">
                <div>
                  <div className="flex justify-between text-[#C8C1B2] mb-1">
                    <span>Health</span>
                    <span>
                      {player.hp} / {player.maxHp} ({hpPct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#161C27] rounded-md overflow-hidden border border-[#242C3C]">
                    <div
                      className="h-full bg-[#C94A4A] transition-all"
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[#C8C1B2] mb-1">
                    <span>Mana / Spirit</span>
                    <span>
                      {player.mp} / {player.maxMp} ({mpPct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#161C27] rounded-md overflow-hidden border border-[#242C3C]">
                    <div
                      className="h-full bg-[#4F83CC] transition-all"
                      style={{ width: `${mpPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onShortRest}
                className="flex items-center gap-1.5 px-4 min-h-[44px] text-xs font-semibold bg-[#182420] border border-[#3E9B6F]/70 text-[#A7F3D0] rounded-xl hover:border-[#3E9B6F] cursor-pointer whitespace-nowrap"
              >
                <Flame className="w-3.5 h-3.5 text-[#52B788]" />
                <span>Short Rest (+50% HP/MP)</span>
              </button>
              <button
                type="button"
                onClick={onLongRest}
                className="flex items-center gap-1.5 px-4 min-h-[44px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] cursor-pointer whitespace-nowrap"
              >
                <BedDouble className="w-3.5 h-3.5" />
                <span>
                  Long Rest (100%{restStipendGold > 0 ? ` +${restStipendGold}g` : ''})
                </span>
              </button>
            </div>
          </div>

          {/* Dual Vault Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Adventurer Backpack */}
            <div className="bg-[#10141D] border border-[#283142] rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-[#222A3A] pb-2.5">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#D4A359]" />
                  <h3 className="text-sm font-display font-bold text-[#EDE6D6]">
                    Carried Backpack
                  </h3>
                </div>
                <span className="text-xs font-mono-num text-[#9E978B]">
                  {player.inventory.length} / 24
                </span>
              </div>

              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {player.inventory.length === 0 ? (
                  <div className="text-xs text-[#8E887D] text-center py-10">
                    Your backpack is empty.
                  </div>
                ) : (
                  player.inventory.map((item) => {
                    const meta = RARITY_META[item.rarity];
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2.5 bg-[#141923] border border-[#242C3B] rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ItemIconSvg
                            category={item.category}
                            className={`w-4 h-4 shrink-0 ${meta.color}`}
                          />
                          <div className="min-w-0">
                            <div className={`text-xs font-semibold truncate ${meta.color}`}>
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#8E887D] font-mono-num truncate">
                              {item.rarity} · {item.slot ?? item.category}
                              {item.damageDice ? ` · ${item.damageDice}` : ''}
                              {item.acBonus ? ` · +${item.acBonus} AC` : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={stashFull}
                          onClick={() => onDepositToStash(item.id)}
                          className="flex items-center gap-1 px-3 min-h-[38px] text-xs font-medium bg-[#1B2432] border border-[#344057] rounded-lg text-[#D4A359] hover:border-[#D4A359] disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          <span>Store</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Guild Vault Chest */}
            <div className="bg-[#10141D] border border-[#283142] rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-[#222A3A] pb-2.5">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-[#D4A359]" />
                  <h3 className="text-sm font-display font-bold text-[#EDE6D6]">
                    Guild Vault Chest
                  </h3>
                </div>
                <span className="text-xs font-mono-num text-[#9E978B]">
                  {stashItems.length} / 48
                </span>
              </div>

              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {stashItems.length === 0 ? (
                  <div className="text-xs text-[#8E887D] text-center py-10">
                    Vault chest is empty. Deposit spare weapons, armor, or elixirs for safekeeping.
                  </div>
                ) : (
                  stashItems.map((item) => {
                    const meta = RARITY_META[item.rarity];
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2.5 bg-[#141923] border border-[#242C3B] rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ItemIconSvg
                            category={item.category}
                            className={`w-4 h-4 shrink-0 ${meta.color}`}
                          />
                          <div className="min-w-0">
                            <div className={`text-xs font-semibold truncate ${meta.color}`}>
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#8E887D] font-mono-num truncate">
                              {item.rarity} · {item.slot ?? item.category}
                              {item.damageDice ? ` · ${item.damageDice}` : ''}
                              {item.acBonus ? ` · +${item.acBonus} AC` : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={backpackFull}
                          onClick={() => onWithdrawFromStash(item.id)}
                          className="flex items-center gap-1 px-3 min-h-[38px] text-xs font-medium bg-[#182420] border border-[#3E9B6F]/70 rounded-lg text-[#A7F3D0] hover:border-[#3E9B6F] disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>{backpackFull ? 'Pack Full' : 'Take'}</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
