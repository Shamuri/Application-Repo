import React from 'react';
import { computeDerivedPlayerStats } from '../engine/combat';
import { formatMod, getMod } from '../engine/dice';
import { DecisionChoice, DecisionEvent, PlayerCharacter } from '../types/game';

interface DecisionModalProps {
  event: DecisionEvent;
  player: PlayerCharacter;
  onSelectChoice: (choice: DecisionChoice) => void;
  onClose: () => void;
}

export const DecisionModal: React.FC<DecisionModalProps> = ({
  event,
  player,
  onSelectChoice,
  onClose,
}) => {
  const derived = computeDerivedPlayerStats(player);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-[#141923] border border-[#D4A359]/60 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl">
        <div>
          <div className="text-xs text-[#D4A359]">{event.kicker}</div>
          <h3 className="text-xl sm:text-2xl font-display font-bold text-[#EDE6D6] mt-1">{event.title}</h3>
        </div>

        <p className="text-xs sm:text-sm text-[#C8C1B2] leading-relaxed">{event.narrative}</p>

        <div className="space-y-2.5">
          {event.choices.map((choice) => {
            const statBonus = choice.checkStat
              ? getMod(derived.totalStats[choice.checkStat]) + derived.proficiency
              : 0;
            const cantAfford = Boolean(choice.goldCost && player.gold < choice.goldCost);

            return (
              <button
                key={choice.id}
                type="button"
                disabled={cantAfford}
                onClick={() => onSelectChoice(choice)}
                className="w-full text-left p-3.5 sm:p-4 rounded-xl bg-[#10141D] border border-[#2B3548] hover:border-[#D4A359] transition-colors cursor-pointer disabled:opacity-45"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#EDE6D6]">{choice.label}</span>
                  {choice.checkStat && choice.dc && (
                    <span className="text-xs font-mono-num text-[#D4A359]">
                      d20 {formatMod(statBonus)} vs DC {choice.dc}
                    </span>
                  )}
                  {choice.goldCost && (
                    <span className="text-xs font-mono-num text-[#D4A359]">
                      -{choice.goldCost} Gold
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#9E978B] mt-1">{choice.description}</div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 text-xs text-[#9A9488] hover:text-[#EDE6D6] cursor-pointer"
          >
            Step Back
          </button>
        </div>
      </div>
    </div>
  );
};
