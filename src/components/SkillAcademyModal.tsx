import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Check,
  Coins,
  Crosshair,
  Flame,
  HandMetal,
  Lock,
  Shield,
  Sparkles,
  Sword,
  X,
} from 'lucide-react';
import {
  CLASS_ALLOWED_DISCIPLINES,
  SKILL_ACADEMY_CATALOG,
  SKILL_DISCIPLINES,
  isSkillAllowedForClass,
} from '../data/gameData';
import {
  getSkillLevel,
  getSkillUpgradeCost,
  SKILL_RANK_SPECS,
  upgradeSkillLevel,
} from '../engine/combat';
import { PlayerCharacter, Skill, SkillDiscipline } from '../types/game';

interface SkillAcademyModalProps {
  player: PlayerCharacter;
  onLearnSkill: (skill: Skill) => void;
  onUpgradeSkill: (skillId: string, goldCost: number, shardCost: number) => void;
  onClose: () => void;
}

const DISCIPLINE_ICONS: Record<SkillDiscipline, React.FC<{ className?: string }>> = {
  magical: Sparkles,
  fighting: Shield,
  monk: HandMetal,
  archer: Crosshair,
  swordsman: Sword,
};

const TIER_ROMAN: Record<number, string> = {
  1: 'Tier I',
  2: 'Tier II',
  3: 'Tier III',
  4: 'Tier IV',
};

const CLASS_BY_DISCIPLINE_HINT: Record<SkillDiscipline, string> = {
  magical: 'Chronomage Arcane Path',
  fighting: 'Astral Blade Vanguard Path',
  swordsman: 'Astral Blade Duelist Path',
  archer: 'Rift Stalker Marksman Path',
  monk: 'Rift Stalker Shadow-Ki Path',
};

function formatEffectLabel(skill: Skill): string {
  if (skill.effect === 'heal') {
    return skill.grantsShield ? 'Heal + Shield (+3 AC)' : 'Restore HP';
  }
  if (skill.effect === 'aoe') return 'Area Blast (2T)';
  if (skill.effect === 'stun') return 'Stuns Target';
  if (skill.effect === 'sneak' || skill.advantage) return 'Advantage (2d20)';
  return 'Direct Strike';
}

export const SkillAcademyModal: React.FC<SkillAcademyModalProps> = ({
  player,
  onLearnSkill,
  onUpgradeSkill,
  onClose,
}) => {
  const allowedDisciplines = useMemo(
    () => CLASS_ALLOWED_DISCIPLINES[player.classId] ?? ['swordsman', 'fighting'],
    [player.classId]
  );

  const [viewMode, setViewMode] = useState<'mastery' | SkillDiscipline>('mastery');

  const learnedMap = useMemo(() => {
    const map = new Map<string, Skill>();
    for (const s of player.skills) map.set(s.id, s);
    return map;
  }, [player.skills]);

  const shards = player.forgeShards ?? 0;

  const selectedDiscipline = viewMode === 'mastery' ? allowedDisciplines[0] : viewMode;
  const activeMeta =
    SKILL_DISCIPLINES.find((d) => d.id === selectedDiscipline) ?? SKILL_DISCIPLINES[0];

  const isSelectedDisciplineAllowed = allowedDisciplines.includes(selectedDiscipline);

  const disciplineSkills = useMemo(
    () =>
      SKILL_ACADEMY_CATALOG.filter((s) => s.discipline === selectedDiscipline).sort(
        (a, b) => (a.tier ?? 1) - (b.tier ?? 1)
      ),
    [selectedDiscipline]
  );

  const classEligibleSkills = useMemo(
    () => SKILL_ACADEMY_CATALOG.filter((s) => isSkillAllowedForClass(s, player.classId)),
    [player.classId]
  );

  const skillNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of SKILL_ACADEMY_CATALOG) {
      map.set(s.id, s.name);
    }
    return map;
  }, []);

  const totalLearnedFromClassPool = classEligibleSkills.filter((s) =>
    learnedMap.has(s.id)
  ).length;

  const allowedLabels = allowedDisciplines
    .map((id) => SKILL_DISCIPLINES.find((d) => d.id === id)?.label ?? id)
    .join(' & ');

  const renderLearnedMasteryFooter = (learnedSkill: Skill) => {
    const curLv = getSkillLevel(learnedSkill);
    const curSpec = SKILL_RANK_SPECS[curLv - 1] ?? SKILL_RANK_SPECS[0];
    const upgradeCost = getSkillUpgradeCost(learnedSkill, player.guildRankIndex);
    const upgradedPreview = upgradeCost ? upgradeSkillLevel(learnedSkill) : null;

    if (!upgradeCost || !upgradedPreview) {
      return (
        <div className="w-full min-h-[44px] flex items-center justify-center gap-1.5 text-xs font-semibold rounded-xl bg-[#1A251E] border border-[#3E9B6F]/60 text-[#F59E0B]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Peak Mastery · Rank 5 ({curSpec.title})</span>
        </div>
      );
    }

    const canAfford = player.gold >= upgradeCost.goldCost && shards >= upgradeCost.shardCost;

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono-num px-2.5 py-1.5 rounded-lg bg-[#10151F] border border-[#263144]">
          <span className="text-[#9E978B]">
            Next Rank {upgradeCost.nextSpec.level} ({upgradeCost.nextSpec.title}):
          </span>
          <span className="text-[#52B788] font-semibold">
            {upgradedPreview.damageDice} · {upgradedPreview.mpCost} MP
            {upgradedPreview.hitBonus > learnedSkill.hitBonus
              ? ` · +${upgradedPreview.hitBonus} Hit`
              : ''}
          </span>
        </div>
        <button
          type="button"
          disabled={!canAfford}
          onClick={() =>
            onUpgradeSkill(learnedSkill.id, upgradeCost.goldCost, upgradeCost.shardCost)
          }
          className="w-full min-h-[44px] px-4 text-xs font-semibold rounded-xl bg-[#D4A359] text-[#0E1117] hover:bg-[#E2B46D] disabled:bg-[#1B2230] disabled:text-[#7A8190] disabled:border disabled:border-[#2A3346] cursor-pointer disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1.5"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>
            {player.gold < upgradeCost.goldCost
              ? `Need ${upgradeCost.goldCost}g (${player.gold}g)`
              : shards < upgradeCost.shardCost
                ? `Need ${upgradeCost.shardCost} Shards (${shards})`
                : `Upgrade Rank ${curLv} → ${upgradeCost.nextSpec.level} (${upgradeCost.goldCost}g · ${upgradeCost.shardCost} Shards)`}
          </span>
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[55] bg-black/80 flex items-center justify-center p-2.5 sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92dvh] bg-[#141923] border border-[#2E384B] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-[#252D3D] bg-[#10141D] shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-xl bg-[#182030] border border-[#D4A359]/60 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-[#D4A359]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-display font-bold text-[#EDE6D6] truncate">
                Guild Skill Academy · {player.className} Training
              </h2>
              <div className="text-xs font-mono-num text-[#9E978B] truncate">
                {player.name} · Lv.{player.level} · {player.gold}g · {shards} Shards · Learned{' '}
                {player.skills.length} Arts ({totalLearnedFromClassPool}/{classEligibleSkills.length} Codex)
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Skill Academy"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#2D3648] text-[#A7A296] hover:text-[#EDE6D6] hover:border-[#D4A359] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode & 5-Discipline Selector */}
        <div className="px-4 py-3 sm:px-6 bg-[#111620] border-b border-[#232B3A] grid grid-cols-2 sm:grid-cols-6 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('mastery')}
            className={`flex items-center justify-between gap-2 px-3 min-h-[44px] rounded-xl border text-left transition-colors cursor-pointer ${
              viewMode === 'mastery'
                ? 'bg-[#D4A359] border-[#D4A359] text-[#0E1117]'
                : 'bg-[#141923] border-[#262F40] text-[#EDE6D6] hover:border-[#D4A359]'
            }`}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <Flame className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold truncate">Upgrade Arts</span>
            </div>
            <span className="text-[11px] font-mono-num font-bold shrink-0">
              {player.skills.length}
            </span>
          </button>

          {SKILL_DISCIPLINES.map((disc) => {
            const Icon = DISCIPLINE_ICONS[disc.id];
            const isActive = viewMode === disc.id;
            const isClassEligible = allowedDisciplines.includes(disc.id);
            const discTotal = SKILL_ACADEMY_CATALOG.filter((s) => s.discipline === disc.id).length;
            const learnedCount = SKILL_ACADEMY_CATALOG.filter(
              (s) => s.discipline === disc.id && learnedMap.has(s.id)
            ).length;

            return (
              <button
                key={disc.id}
                type="button"
                onClick={() => setViewMode(disc.id)}
                className={`flex items-center justify-between gap-2 px-3 min-h-[44px] rounded-xl border text-left transition-colors cursor-pointer ${
                  isActive
                    ? isClassEligible
                      ? 'bg-[#1D2434] border-[#D4A359] text-[#EDE6D6]'
                      : 'bg-[#1E171D] border-[#C94A4A]/70 text-[#EDE6D6]'
                    : isClassEligible
                      ? 'bg-[#141923] border-[#262F40] text-[#9E978B] hover:text-[#EDE6D6] hover:border-[#3D4A64]'
                      : 'bg-[#0E1118] border-[#1E2432] text-[#687080] hover:border-[#3A2830]'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span style={{ color: isClassEligible ? disc.accentHex : '#6E7685' }}>
                    {isClassEligible ? (
                      <Icon className="w-4 h-4 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </span>
                  <span className="text-xs font-semibold truncate">{disc.label}</span>
                </div>
                <span
                  className="text-[11px] font-mono-num shrink-0"
                  style={{ color: isClassEligible ? disc.accentHex : '#6E7685' }}
                >
                  {isClassEligible ? `${learnedCount}/${discTotal}` : 'Locked'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {viewMode === 'mastery' ? (
            <>
              <div className="bg-[#10141D] border border-[#293244] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono-num font-semibold text-[#D4A359]">
                    Spell &amp; Martial Mastery · Rank 1 to Rank 5
                  </div>
                  <p className="text-xs text-[#C8C1B2] mt-1 leading-relaxed">
                    Channel Forge Shards and Gold to elevate learned spells and strikes—unlocking bonus dice, sharper hit precision, and lowered MP costs.
                  </p>
                </div>
                <div className="text-xs font-mono-num text-[#EDE6D6] shrink-0">
                  Available: <span className="text-[#D4A359]">{player.gold}g</span> ·{' '}
                  <span className="text-[#6BA4E8]">{shards} Shards</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {player.skills.map((skill) => {
                  const lv = getSkillLevel(skill);
                  const spec = SKILL_RANK_SPECS[lv - 1] ?? SKILL_RANK_SPECS[0];
                  return (
                    <div
                      key={skill.id}
                      className="rounded-xl border border-[#2E394E] bg-[#10141D] p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-[11px] font-mono-num">
                              <span className="font-semibold" style={{ color: spec.accentHex }}>
                                Rank {lv}/5 · {spec.title}
                              </span>
                              <span className="text-[#5C6474]">·</span>
                              <span className="text-[#9E978B]">
                                {formatEffectLabel(skill)}
                              </span>
                            </div>
                            <h3 className="text-base font-display font-bold text-[#EDE6D6] mt-0.5">
                              {skill.name}
                            </h3>
                          </div>
                          <span className="text-xs font-mono-num font-bold text-[#60A5FA] shrink-0">
                            {skill.mpCost} MP
                          </span>
                        </div>

                        <p className="text-xs text-[#C4BDB0] leading-relaxed">{skill.description}</p>

                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num bg-[#151A25] border border-[#232B3A] rounded-lg p-2.5">
                          <div className="text-[#9E978B]">
                            Potency:{' '}
                            <span className="text-[#EDE6D6] font-semibold">
                              {skill.damageDice} + {skill.scalingStat}
                            </span>
                          </div>
                          <div className="text-[#9E978B]">
                            Precision:{' '}
                            <span className="text-[#D4A359] font-semibold">
                              {skill.hitBonus > 0 ? `+${skill.hitBonus} Hit` : 'Standard'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {renderLearnedMasteryFooter(skill)}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* Discipline Trainer Banner */}
              <div
                className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isSelectedDisciplineAllowed
                    ? 'bg-[#10141D] border-[#293244]'
                    : 'bg-[#1A1216] border-[#C94A4A]/50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-mono-num font-semibold"
                      style={{ color: activeMeta.accentHex }}
                    >
                      {activeMeta.label} Discipline · Primary {activeMeta.primaryStat}
                    </span>
                    <span className="text-xs text-[#6B7280]">·</span>
                    <span className="text-xs text-[#D4A359] font-medium">
                      Instructor: {activeMeta.trainerName}
                    </span>
                  </div>
                  {isSelectedDisciplineAllowed ? (
                    <p className="text-xs text-[#C8C1B2] italic leading-relaxed">
                      &ldquo;{activeMeta.trainerQuip}&rdquo;
                    </p>
                  ) : (
                    <p className="text-xs text-[#FCA5A5] leading-relaxed flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Class Restricted: <strong>{player.className}</strong> cannot learn or equip{' '}
                        {activeMeta.label} abilities ({CLASS_BY_DISCIPLINE_HINT[selectedDiscipline]}). Train within{' '}
                        <span className="text-[#D4A359] font-semibold">{allowedLabels}</span>.
                      </span>
                    </p>
                  )}
                </div>
                <div className="text-[11px] text-[#9E978B] sm:text-right shrink-0 max-w-xs">
                  {activeMeta.description}
                </div>
              </div>

              {/* Tiers I -> IV Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {disciplineSkills.map((skill) => {
                  const classAllowed = isSkillAllowedForClass(skill, player.classId);
                  const learnedVersion = classAllowed ? learnedMap.get(skill.id) : undefined;
                  const activeSkill = learnedVersion ?? skill;
                  const isLearned = Boolean(learnedVersion);
                  const reqLevel = skill.requiredLevel ?? 1;
                  const levelMet = player.level >= reqLevel;
                  const prereqMet =
                    !skill.prerequisiteSkillId || learnedMap.has(skill.prerequisiteSkillId);
                  const cost = skill.goldCost ?? 0;
                  const canAfford = player.gold >= cost;
                  const canLearn = classAllowed && !isLearned && levelMet && prereqMet && canAfford;
                  const prereqName = skill.prerequisiteSkillId
                    ? skillNameMap.get(skill.prerequisiteSkillId) ?? 'Prior Tier'
                    : null;
                  const skillRank = getSkillLevel(activeSkill);

                  return (
                    <div
                      key={skill.id}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                        !classAllowed
                          ? 'bg-[#0C0E14] border-[#251D22] opacity-70'
                          : isLearned
                            ? 'bg-[#121D1A] border-[#3E9B6F]/70'
                            : prereqMet && levelMet
                              ? 'bg-[#10141D] border-[#2C364A]'
                              : 'bg-[#0D1017] border-[#202634] opacity-85'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-[11px] font-mono-num">
                              <span
                                className="font-semibold"
                                style={{ color: classAllowed ? activeMeta.accentHex : '#7B8291' }}
                              >
                                {TIER_ROMAN[skill.tier ?? 1]}
                              </span>
                              <span className="text-[#5C6474]">·</span>
                              <span className={levelMet ? 'text-[#9E978B]' : 'text-[#E87A7A]'}>
                                {isLearned ? `Rank ${skillRank}/5` : `Req. Lv.${reqLevel}`}
                              </span>
                            </div>
                            <h3 className="text-base font-display font-bold text-[#EDE6D6] mt-0.5">
                              {activeSkill.name}
                            </h3>
                          </div>

                          {!classAllowed ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#22161B] border border-[#6E2A2F] text-[11px] font-mono-num text-[#FCA5A5] shrink-0">
                              <Lock className="w-3 h-3" />
                              <span>Class-Locked</span>
                            </span>
                          ) : isLearned ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#182923] border border-[#3E9B6F]/60 text-[11px] font-mono-num text-[#68D391] shrink-0">
                              <Check className="w-3 h-3" />
                              <span>Rank {skillRank}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#171C26] border border-[#2D3648] text-[11px] font-mono-num text-[#D4A359] shrink-0">
                              <Coins className="w-3 h-3" />
                              <span>{cost}g</span>
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#C4BDB0] leading-relaxed">{activeSkill.description}</p>

                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num bg-[#151A25] border border-[#232B3A] rounded-lg p-2.5">
                          <div className="text-[#9E978B]">
                            Dice:{' '}
                            <span className="text-[#EDE6D6] font-semibold">
                              {activeSkill.damageDice} + {activeSkill.scalingStat}
                            </span>
                          </div>
                          <div className="text-[#9E978B]">
                            Cost: <span className="text-[#60A5FA] font-semibold">{activeSkill.mpCost} MP</span>
                          </div>
                          <div className="text-[#9E978B]">
                            Range:{' '}
                            <span className="text-[#EDE6D6]">
                              {activeSkill.range === 0 ? 'Self' : `${activeSkill.range} Tiles`}
                            </span>
                          </div>
                          <div className="text-[#9E978B]">
                            Trait:{' '}
                            <span className="text-[#D4A359]">
                              {activeSkill.hitBonus > 0 ? `+${activeSkill.hitBonus} Hit · ` : ''}
                              {formatEffectLabel(activeSkill)}
                            </span>
                          </div>
                        </div>

                        {prereqName && !isLearned && classAllowed && (
                          <div
                            className={`flex items-center gap-1.5 text-[11px] font-mono-num ${
                              prereqMet ? 'text-[#52B788]' : 'text-[#9E978B]'
                            }`}
                          >
                            {prereqMet ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 shrink-0" />
                            )}
                            <span>Requires: {prereqName}</span>
                          </div>
                        )}
                      </div>

                      <div>
                        {!classAllowed ? (
                          <div className="w-full min-h-[44px] flex items-center justify-center gap-1.5 text-xs font-semibold rounded-xl bg-[#161217] border border-[#47252B] text-[#C89A9A]">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Locked for {player.className}</span>
                          </div>
                        ) : learnedVersion ? (
                          renderLearnedMasteryFooter(learnedVersion)
                        ) : (
                          <button
                            type="button"
                            disabled={!canLearn}
                            onClick={() => onLearnSkill(skill)}
                            className="w-full min-h-[44px] px-4 text-xs font-semibold rounded-xl bg-[#D4A359] text-[#0E1117] hover:bg-[#E2B46D] disabled:bg-[#1B2230] disabled:text-[#7A8190] disabled:border disabled:border-[#2A3346] cursor-pointer disabled:cursor-not-allowed transition-colors"
                          >
                            {!prereqMet
                              ? `Unlock ${prereqName} First`
                              : !levelMet
                                ? `Requires Level ${reqLevel}`
                                : !canAfford
                                  ? `Need ${cost}g (${player.gold}g owned)`
                                  : `Train ${skill.name} (${cost}g)`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
