import React, { useEffect, useRef, useState } from 'react';
import { Check, ScrollText, Send, Sparkles, X } from 'lucide-react';
import { generateNpcDialogueReply } from '../engine/dialogue';
import { BountyQuest, DialogueMessage, PlayerCharacter, TownId } from '../types/game';
import { NpcPortraitKind, NpcPortraitSvg } from './SvgArt';

export interface DialogueTarget {
  id: string;
  name: string;
  role: string;
  personality: string;
  portraitUrl?: string;
  npcKind?: NpcPortraitKind;
  affinity: number;
  initialGreeting: string;
  initialChoices: string[];
}

interface DialogueModalProps {
  target: DialogueTarget;
  player: PlayerCharacter;
  currentTownId?: TownId;
  locationLabel: string;
  dungeonFloor: number;
  onClose: () => void;
  onAffinityChange: (targetId: string, delta: number) => void;
  onAcceptQuest?: (quest: BountyQuest) => void;
}

interface QuestChatEntry {
  messageId: string;
  quest: BountyQuest;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  target,
  player,
  currentTownId = 'oakhaven',
  locationLabel,
  dungeonFloor,
  onClose,
  onAffinityChange,
  onAcceptQuest,
}) => {
  const [messages, setMessages] = useState<DialogueMessage[]>([
    { id: 'init', sender: 'npc', text: target.initialGreeting, mood: 'attentive' },
  ]);
  const [choices, setChoices] = useState<string[]>(target.initialChoices);
  const [questOffers, setQuestOffers] = useState<Record<string, BountyQuest>>({});
  const [acceptedQuestIds, setAcceptedQuestIds] = useState<Set<string>>(() => new Set());
  const [inputText, setInputText] = useState('');
  const [typing, setTyping] = useState(false);
  const timerRef = useRef<number | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const sendLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed || typing) return;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    const userMsg: DialogueMessage = {
      id: `u_${Date.now()}`,
      sender: 'player',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');
    setTyping(true);

    const result = generateNpcDialogueReply({
      targetId: target.id,
      targetName: target.name,
      targetRole: target.role,
      npcKind: target.npcKind === 'guildmaster' ? 'guildmaster' : target.npcKind ? 'merchant' : undefined,
      affinity: target.affinity,
      player,
      currentTownId,
      locationLabel,
      dungeonFloor,
      playerMessage: trimmed,
      history: nextHistory,
    });

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const msgId = `n_${Date.now() + 1}`;
      const replyMsg: DialogueMessage = {
        id: msgId,
        sender: 'npc',
        text: result.reply,
        mood: result.mood,
      };
      setMessages((prev) => [...prev, replyMsg]);
      if (result.offeredQuest) {
        const offered: QuestChatEntry['quest'] = result.offeredQuest;
        setQuestOffers((prev) => ({ ...prev, [msgId]: offered }));
      }
      if (result.affinityDelta !== 0) {
        onAffinityChange(target.id, result.affinityDelta);
      }
      if (result.suggestedReplies.length > 0) {
        setChoices(result.suggestedReplies.slice(0, 3));
      }
      setTyping(false);
    }, 85);
  };

  const handleAccept = (quest: BountyQuest) => {
    if (acceptedQuestIds.has(quest.id)) return;
    onAcceptQuest?.(quest);
    setAcceptedQuestIds((prev) => {
      const next = new Set(prev);
      next.add(quest.id);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl bg-[#141923] border border-[#313B4F] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92dvh]">
        {/* Speaker Header */}
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-5 sm:py-3.5 border-b border-[#252D3D] bg-[#11151E] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {target.portraitUrl ? (
              <img
                src={target.portraitUrl}
                alt={target.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover border border-[#3B465C] shrink-0"
              />
            ) : (
              <NpcPortraitSvg who={target.npcKind ?? 'guildmaster'} className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-display font-bold text-[#EDE6D6] truncate">
                {target.name}
              </h3>
              <div className="text-[11px] sm:text-xs text-[#9E978B] truncate">
                <span>{target.role}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono-num text-[#D4A359]">Affinity {target.affinity}/100</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
              }
              onClose();
            }}
            aria-label="Close dialogue"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Transcript */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3 min-h-[120px]">
          {messages.map((m) => {
            const offered = questOffers[m.id];
            const accepted = offered ? acceptedQuestIds.has(offered.id) : false;

            return (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'player' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2 text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'player'
                      ? 'bg-[#252F42] text-[#EDE6D6] border border-[#3A4863]'
                      : 'bg-[#1A202B] text-[#E3DCCB] border border-[#2C3547]'
                  }`}
                >
                  {m.mood && m.sender === 'npc' && (
                    <div className="text-[11px] text-[#D4A359] mb-0.5 capitalize">
                      {target.name} ({m.mood})
                    </div>
                  )}
                  <p>{m.text}</p>

                  {offered && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-[#111622] border border-[#D4A359]/45 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4A359]">
                          <ScrollText className="w-3.5 h-3.5 shrink-0" />
                          <span>{offered.title}</span>
                        </div>
                        <span className="text-[11px] font-mono-num text-[#9E978B] shrink-0">
                          {offered.type === 'kills'
                            ? `Slay ${offered.target}`
                            : offered.type === 'floor'
                            ? `Reach Fl.${offered.target}`
                            : 'Boss Hunt'}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-num text-[#B8B2A6]">
                        Reward: <span className="text-[#D4A359]">{offered.rewardGold}g</span> ·{' '}
                        <span className="text-[#6BA4E8]">{offered.rewardShards ?? 0} Shards</span> ·{' '}
                        <span className="text-[#52B788]">+{offered.rewardGuildXp} Guild XP</span>
                      </div>
                      {onAcceptQuest && (
                        <button
                          type="button"
                          disabled={accepted}
                          onClick={() => handleAccept(offered)}
                          className={`w-full min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            accepted
                              ? 'bg-[#1D352B] border border-[#3E9B6F] text-[#A7F3D0] cursor-default'
                              : 'bg-[#D4A359] text-[#0E1117] hover:bg-[#E2B46D]'
                          }`}
                        >
                          {accepted ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Accepted · Added to Guild Board</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Accept Contract</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {typing && (
            <div className="flex flex-col items-start">
              <div className="rounded-xl px-3.5 py-2 text-xs bg-[#1A202B] text-[#9E978B] border border-[#2C3547]">
                {target.name} is answering...
              </div>
            </div>
          )}
          <div ref={transcriptEndRef} />
        </div>

        {/* Quick Dialogue Choices & Input */}
        <div className="p-3 sm:p-4 border-t border-[#252D3D] bg-[#10141D] space-y-2.5 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
            {onAcceptQuest && (
              <button
                type="button"
                disabled={typing}
                onClick={() => sendLine('Got any quests or errands for me?')}
                className="flex items-center gap-1.5 px-3 min-h-[44px] py-1.5 text-xs font-semibold text-left bg-[#221D15] border border-[#D4A359]/65 rounded-xl text-[#D4A359] hover:bg-[#2C2418] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <ScrollText className="w-3.5 h-3.5 shrink-0" />
                <span>Any quests or errands?</span>
              </button>
            )}
            {choices.map((choice, idx) => (
              <button
                key={`${choice}_${idx}`}
                type="button"
                disabled={typing}
                onClick={() => sendLine(choice)}
                className="px-3 min-h-[44px] py-1.5 text-xs text-left bg-[#1B2230] border border-[#323C52] rounded-xl text-[#DDD6C7] hover:border-[#D4A359] hover:text-[#EDE6D6] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap sm:whitespace-normal shrink-0"
              >
                {choice}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendLine(inputText);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask ${target.name} about quests, bosses, gear...`}
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-[#0E1117] border border-[#2F384A] rounded-xl text-[#EDE6D6] placeholder:text-[#6E7482] focus:outline-none focus:border-[#D4A359]"
            />
            <button
              type="submit"
              disabled={typing || !inputText.trim()}
              className="px-4 min-h-[44px] text-xs font-semibold bg-[#D4A359] text-[#0E1117] rounded-xl hover:bg-[#E2B46D] disabled:opacity-45 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Speak</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
