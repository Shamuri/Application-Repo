import {
  ARMOR_MATERIALS,
  GUILD_RANKS,
  TOWNS,
} from '../data/gameData';
import { BountyQuest, DialogueMessage, PlayerCharacter, TownId } from '../types/game';

export interface DialogueQueryInput {
  targetId: string;
  targetName: string;
  targetRole: string;
  npcKind?: 'guildmaster' | 'merchant';
  affinity: number;
  player: PlayerCharacter;
  currentTownId: TownId;
  locationLabel: string;
  dungeonFloor: number;
  playerMessage: string;
  history: DialogueMessage[];
}

export interface DialogueReplyResult {
  reply: string;
  mood: 'resolute' | 'amused' | 'wary' | 'warm' | 'urgent' | 'scholarly';
  affinityDelta: number;
  suggestedReplies: string[];
  offeredQuest?: BountyQuest;
}

type TopicId =
  | 'boss_sanctum'
  | 'wounds_status'
  | 'tactics_combat'
  | 'dungeon_lore'
  | 'guild_ranks_bounties'
  | 'forge_crafting'
  | 'shops_trade_gear'
  | 'party_parley'
  | 'character_backstory'
  | 'astral_isekai_world'
  | 'player_class_advice'
  | 'town_travel_map'
  | 'warmth_bonding'
  | 'banter_tavern'
  | 'hostile_provoke'
  | 'greetings'
  | 'farewell'
  | 'general_fallback';

type SpeakerArchetype =
  | 'thorne'
  | 'lyra'
  | 'nyx'
  | 'guildmaster_oakhaven'
  | 'guildmaster_silvermist'
  | 'guildmaster_emberforge'
  | 'merchant_armory'
  | 'merchant_apothecary'
  | 'merchant_reliquary'
  | 'dungeon_ally';

interface LiveContext {
  player: PlayerCharacter;
  targetName: string;
  targetRole: string;
  affinity: number;
  town: (typeof TOWNS)[TownId];
  rankInfo: (typeof GUILD_RANKS)[number];
  nextRank: (typeof GUILD_RANKS)[number] | undefined;
  hpPct: number;
  mpPct: number;
  dungeonFloor: number;
  locationLabel: string;
  inDungeon: boolean;
  nextBossFloor: number;
  weaponName: string;
  armorName: string;
  rawWords: string[];
}

interface DialogueEntry {
  text: (ctx: LiveContext) => string;
  mood: DialogueReplyResult['mood'];
  affinityDelta: number;
  followUps: (ctx: LiveContext) => [string, string, string];
}

const TOPIC_PATTERNS: Array<{ topic: TopicId; weight: number; keywords: string[] }> = [
  {
    topic: 'hostile_provoke',
    weight: 4,
    keywords: [
      'useless', 'stupid', 'idiot', 'shut up', 'weak', 'coward', 'betray',
      'hate', 'worthless', 'leave me', 'pathetic', 'annoying', 'terrible',
    ],
  },
  {
    topic: 'boss_sanctum',
    weight: 3.5,
    keywords: [
      'boss', 'sovereign', 'warden', 'sanctum', 'guardian', 'throne',
      'fifth', '5th', 'floor 5', 'floor 10', 'big bad', 'champion', 'final',
    ],
  },
  {
    topic: 'forge_crafting',
    weight: 3.5,
    keywords: [
      'forge', 'craft', 'smith', 'custom', 'armor', 'shard', 'shards', 'salvage',
      'anvil', 'tempered', 'silvermist weave', 'silksteel', 'obsidian', 'mythril',
      'crest', 'bulwark', 'helm', 'boots', 'shield',
    ],
  },
  {
    topic: 'guild_ranks_bounties',
    weight: 3.3,
    keywords: [
      'rank', 'guild', 'perk', 'perks', 'promotion', 'promote', 'bounty',
      'bounties', 'contract', 'stipend', 'guild xp', 'board', 'vance', 'selene', 'brokkr',
    ],
  },
  {
    topic: 'shops_trade_gear',
    weight: 3.2,
    keywords: [
      'shop', 'shops', 'stock', 'rare', 'buy', 'sell', 'gold', 'discount',
      'merchant', 'armory', 'apothecary', 'reliquary', 'specialties', 'carry',
      'gear', 'weapon', 'arrow', 'upgrade', 'loot', 'appraise', 'price',
    ],
  },
  {
    topic: 'wounds_status',
    weight: 3.2,
    keywords: [
      'wound', 'wounds', 'hurt', 'hp', 'health', 'heal', 'healing', 'potion',
      'mana', 'mp', 'tired', 'ready', 'readiness', 'condition', 'holding up',
      'alive', 'injured', 'elixir',
    ],
  },
  {
    topic: 'tactics_combat',
    weight: 3.1,
    keywords: [
      'tactic', 'tactics', 'priority', 'strategy', 'combat', 'fight', 'battle',
      'chamber', 'skill', 'skills', 'attack', 'ambush', 'stun', 'ac', 'armor class',
      'initiative', 'advantage', 'dice', 'roll', 'd20',
    ],
  },
  {
    topic: 'dungeon_lore',
    weight: 3.0,
    keywords: [
      'lurk', 'lurks', 'dungeon', 'catacomb', 'ashenveil', 'abbey', 'tide-abbey',
      'magma', 'keep', 'rate', 'deep', 'floor', 'monster', 'monsters', 'enemy',
      'enemies', 'shrine', 'chest', 'trap', 'traps', 'crypt',
    ],
  },
  {
    topic: 'party_parley',
    weight: 3.1,
    keywords: [
      'party', 'recruit', 'parley', 'ally', 'allies', 'team', 'companion',
      'companions', 'member', 'members', 'four', '4', 'persuade', 'charisma',
    ],
  },
  {
    topic: 'astral_isekai_world',
    weight: 3.1,
    keywords: [
      'world', 'my world', 'earth', 'home', 'astral', 'sigil', 'summon',
      'summoning', 'circle', 'rift', 'outworlder', 'isekai', 'portal', 'back home',
    ],
  },
  {
    topic: 'character_backstory',
    weight: 3.0,
    keywords: [
      'past', 'story', 'backstory', 'history', 'yourself', 'who are you',
      'origin', 'expelled', 'spire', 'expedition', 'oathbreaker', 'tell me about you',
    ],
  },
  {
    topic: 'player_class_advice',
    weight: 2.9,
    keywords: [
      'class', 'astral blade', 'chronomage', 'rift stalker', 'build', 'stat',
      'stats', 'level', 'strength', 'dexterity', 'intelligence', 'constitution',
      'wisdom', 'charisma', 'str', 'dex', 'int', 'con', 'wis', 'cha',
    ],
  },
  {
    topic: 'town_travel_map',
    weight: 2.8,
    keywords: [
      'town', 'towns', 'oakhaven', 'silvermist', 'emberforge', 'caravan',
      'travel', 'fast travel', 'waystone', 'map', 'mini-map', 'minimap', 'harbor',
      'citadel', 'bastion',
    ],
  },
  {
    topic: 'warmth_bonding',
    weight: 2.6,
    keywords: [
      'thank', 'thanks', 'appreciate', 'trust', 'friend', 'friends', 'proud',
      'respect', 'good job', 'well done', 'brave', 'glad', 'honor', 'loyalty',
      'care', 'like you',
    ],
  },
  {
    topic: 'banter_tavern',
    weight: 2.5,
    keywords: [
      'drink', 'ale', 'hearth', 'tavern', 'rest', 'food', 'eat', 'joke',
      'laugh', 'hobby', 'music', 'song', 'sleep', 'bored', 'secret',
    ],
  },
  {
    topic: 'farewell',
    weight: 2.4,
    keywords: ['bye', 'goodbye', 'see you', 'later', 'farewell', 'heading out', 'move out'],
  },
  {
    topic: 'greetings',
    weight: 1.8,
    keywords: ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good evening', 'hail'],
  },
];

function detectSpeakerArchetype(input: DialogueQueryInput): SpeakerArchetype {
  const id = input.targetId.toLowerCase();
  if (id === 'thorne') return 'thorne';
  if (id === 'lyra') return 'lyra';
  if (id === 'nyx') return 'nyx';
  if (id === 'guildmaster_silvermist') return 'guildmaster_silvermist';
  if (id === 'guildmaster_emberforge') return 'guildmaster_emberforge';
  if (id.startsWith('guildmaster') || input.npcKind === 'guildmaster') {
    if (input.currentTownId === 'silvermist') return 'guildmaster_silvermist';
    if (input.currentTownId === 'emberforge') return 'guildmaster_emberforge';
    return 'guildmaster_oakhaven';
  }
  if (id.includes('apothecary')) return 'merchant_apothecary';
  if (id.includes('reliquary')) return 'merchant_reliquary';
  if (id.startsWith('merchant') || input.npcKind === 'merchant') return 'merchant_armory';
  return 'dungeon_ally';
}

function detectTopic(message: string): TopicId {
  const normalized = ` ${message.toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ')} `;
  let bestTopic: TopicId = 'general_fallback';
  let bestScore = 0;

  for (const group of TOPIC_PATTERNS) {
    let hits = 0;
    for (const kw of group.keywords) {
      if (kw.includes(' ')) {
        if (normalized.includes(` ${kw} `) || normalized.includes(kw)) {
          hits += 1.4;
        }
      } else {
        const re = new RegExp(`\\b${kw}\\b`, 'i');
        if (re.test(normalized)) {
          hits += 1;
        }
      }
    }
    if (hits > 0) {
      const score = hits * group.weight;
      if (score > bestScore) {
        bestScore = score;
        bestTopic = group.topic;
      }
    }
  }

  return bestTopic;
}

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'about', 'would', 'could', 'should',
  'there', 'their', 'these', 'those', 'think', 'really', 'please', 'tell',
  'more', 'with', 'from', 'have', 'this', 'that', 'your', 'mine', 'just',
  'like', 'know', 'want', 'need', 'does', 'doing', 'going', 'around',
]);

function extractTopicHint(words: string[]): string | null {
  const clean = words
    .map((w) => w.toLowerCase().replace(/[^a-z0-9'-]/g, ''))
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return clean[0] ?? null;
}

function hpReadoutNote(ctx: LiveContext): string {
  if (ctx.hpPct <= 40) {
    return `You're bleeding badly (${ctx.player.hp}/${ctx.player.maxHp} HP)—quaff a draught before another pull.`;
  }
  if (ctx.hpPct <= 75) {
    return `You're holding at ${ctx.hpPct}% vitality (${ctx.player.hp}/${ctx.player.maxHp} HP), steady enough if we watch our flanks.`;
  }
  return `You look battle-ready at ${ctx.hpPct}% HP with ${ctx.player.mp}/${ctx.player.maxMp} MP in reserve.`;
}

const DIALOGUE_BANK: Record<SpeakerArchetype, Partial<Record<TopicId, DialogueEntry[]>>> = {
  thorne: {
    boss_sanctum: [
      {
        text: (c) =>
          `Every fifth floor hides a Sanctum Warden—next awaits on Floor ${c.nextBossFloor}. Keep shields raised and burn our stuns only once its guard breaks.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'What is our tactical priority?',
          'How are your wounds holding up?',
          'Any advice on custom armor?',
        ],
      },
      {
        text: () =>
          `The Bone Sovereign and Abyssal Warden hit like battering rams. Let me hold the chokepoint while you and our casters whittle them down.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: (c) => [
          'How do we prepare for Floor ' + c.nextBossFloor + '?',
          'Tell me about your past expedition.',
          'Thank you for watching my back.',
        ],
      },
      {
        text: (c) =>
          `Don't step into Floor ${c.nextBossFloor}'s throne room below 70% health. Top up at an Apothecary or shrine first, ${c.player.name}.`,
        mood: 'urgent',
        affinityDelta: 1,
        followUps: () => [
          'Check party readiness.',
          'Should I forge stronger armor?',
          'Tell me about Guild Ranks.',
        ],
      },
    ],
    wounds_status: [
      {
        text: (c) =>
          `My pauldrons took the brunt of the last skirmish, nothing iron and grit won't mend. ${hpReadoutNote(c)}`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'Ready for the next chamber?',
          'Have a drink at the hearth later.',
          'What is our tactical priority?',
        ],
      },
      {
        text: (c) =>
          `I've walked out of worse on cracked ribs. Keep an eye on your own ${c.player.hp}/${c.player.maxHp} HP bar—I didn't swear an oath to bury you, ${c.player.name}.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Thank you, Sir Thorne.',
          'Tell me about the Third Expedition.',
          'Let us check the shops.',
        ],
      },
    ],
    tactics_combat: [
      {
        text: () =>
          `Never fight in an open junction. Pull roamers back into a two-tile doorway so my Shield Bash bottlenecks their vanguard.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: (c) => [
          `What lurks in ${c.town.dungeonName}?`,
          'Advice for my class build?',
          'Can we parley stronger monsters?',
        ],
      },
      {
        text: (c) =>
          `As a ${c.player.className}, pace your ${c.player.mp} MP for high-AC brutes and let basic strikes finish weakened stragglers.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'What about fifth-floor bosses?',
          'Should I forge new gear?',
          'Check party readiness.',
        ],
      },
      {
        text: () =>
          `Watch initiative order on the rail. When our rogue or caster acts before an enemy, focus fire to drop one threat before it ever swings.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'How do you rate our party?',
          'How are your wounds holding up?',
          'Ready to move out!',
        ],
      },
    ],
    dungeon_lore: [
      {
        text: (c) =>
          `${c.town.dungeonName} shifts every time the Astral Bell tolls. Expect ${c.town.lootSpecialty.toLowerCase()}, but watch the shadows around shrines and chests.`,
        mood: 'wary',
        affinityDelta: 1,
        followUps: (c) => [
          `Any tips for Floor ${c.dungeonFloor}?`,
          'What lurks on Boss floors?',
          'Tell me about the other towns.',
        ],
      },
      {
        text: (c) =>
          c.inDungeon
            ? `Floor ${c.dungeonFloor} smells of damp mortar and cold iron. Keep your mini-map checked so we don't stumble blind into an ambush.`
            : `${c.town.dungeonName} respects steel and patience, not recklessness. Step in stocked with Ruby Draughts and sharp iron.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'Discuss combat tactics.',
          'Should I upgrade my armor?',
          'How are your wounds holding up?',
        ],
      },
    ],
    forge_crafting: [
      {
        text: (c) =>
          `Salvage spare dungeon junk into Forge Shards, then hammer proper plate at the anvil. ${c.rankInfo.forgeBonusAc > 0 ? `Your Rank ${c.rankInfo.rank} seal already adds +${c.rankInfo.forgeBonusAc} AC to every piece crafted.` : 'Climb to Rank D and your smithing gains Guild Masterwork AC bonuses.'}`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'How do green upgrade arrows work?',
          'How do Guild Ranks work?',
          'What materials can I unlock?',
        ],
      },
    ],
    guild_ranks_bounties: [
      {
        text: (c) =>
          `Rank ${c.rankInfo.rank} (${c.rankInfo.title}) earns respect at every counter—and ${c.rankInfo.bountyBonusPct}% bonus coin on bounties. ${c.nextRank ? `${c.nextRank.minXp - c.player.guildXp} more Guild XP puts us at Rank ${c.nextRank.rank}.` : 'You stand at Sovereign Rank S—a living legend.'}`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about your past expedition.',
          'What is our tactical priority?',
          'Ready for the next chamber?',
        ],
      },
    ],
    party_parley: [
      {
        text: () =>
          `A squad caps at four blades—enough to hold a corridor without tripping over one another. If you parley a strong guardian, keep the mightiest sworn ally at our side until we return to town.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'Should we recruit Lyra or Nyx?',
          'How does Charisma affect parley?',
          'Thank you, Sir Thorne.',
        ],
      },
    ],
    character_backstory: [
      {
        text: () =>
          `Years ago I led six good knights into the Third Deep Expedition. Only I dragged my broken shield back up the stairs—that is why I never let an outworlder walk those halls alone.`,
        mood: 'wary',
        affinityDelta: 2,
        followUps: () => [
          'You honor them by guarding us.',
          'Why did you break your old oath?',
          'Have a drink with me later.',
        ],
      },
      {
        text: () =>
          `They call me Oathbreaker because I abandoned a noble house's vanity quest to save three wounded squires. I'd break that oath a hundred times over.`,
        mood: 'resolute',
        affinityDelta: 2,
        followUps: () => [
          'Respect, Sir Thorne.',
          'Tell me about the Astral Sigil.',
          'Back to dungeon tactics.',
        ],
      },
    ],
    astral_isekai_world: [
      {
        text: (c) =>
          `Your world must be strange indeed—towering glass and carriages without horses, yet here you swing ${c.weaponName} like you were born to steel. Never lose that spark, ${c.player.name}.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'I will find a way through the Rift.',
          'Ask about Lyra and Nyx.',
          'Ready for the next delve.',
        ],
      },
    ],
    warmth_bonding: [
      {
        text: (c) =>
          c.affinity >= 70
            ? `You've earned more than my shield, ${c.player.name}—you've earned a brother-in-arms. Wherever the Rift leads, I march beside you.`
            : `Steady words are worth more than gold down here. Keep swinging true, and I'll keep the monsters off your flank.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Tell me about your past.',
          'Have a drink at the hearth.',
          'What is our tactical priority?',
        ],
      },
    ],
    banter_tavern: [
      {
        text: () =>
          `A mug of spiced Oakhaven stout and a quiet corner near the hearth—heaven. Well, until Barnaby lets a pint-sized gnome with a purple lute loose on the tables.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Not a fan of Scanlan-style drinking songs?',
          'What do you think of our party?',
          'Back to business.',
        ],
      },
      {
        text: () =>
          `Yesterday Nyx replaced my sharpening oil with maple syrup. My longsword smelled like breakfast while cleaving three skeletons—and honestly, I didn't hate it.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Haha, classic Nyx.',
          'What do you think of our party?',
          'Tell me about Emberforge.',
        ],
      },
    ],
    hostile_provoke: [
      {
        text: () =>
          `Careful with that edge, outworlder. Save your temper for the crypt fiends—we survive down here by trusting the steel beside us.`,
        mood: 'wary',
        affinityDelta: -2,
        followUps: () => [
          'You are right. Apologies, Thorne.',
          'Let us focus on combat tactics.',
          'How are your wounds?',
        ],
      },
    ],
    farewell: [
      {
        text: () => `Shield strapped, boots laced. Signal when you're ready to march.`,
        mood: 'resolute',
        affinityDelta: 0,
        followUps: () => ['Check party readiness.', 'One more question.', 'See you at the gate.'],
      },
    ],
  },

  lyra: {
    boss_sanctum: [
      {
        text: (c) =>
          `Floor ${c.nextBossFloor} radiates dense mana convergence—classic Sanctum Guardian signature! Save burst spells for after we crack its outer ward, and watch my Ember Lance arcs.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Save your Cauterize Light for me?',
          'Tell me about Astral Summoning.',
          'How is your mana holding up?',
        ],
      },
      {
        text: () =>
          `Bosses love regenerating behind thick AC. Precision hits, Advantage ambushes, and stuns shut down their big turns before they can cast.`,
        mood: 'urgent',
        affinityDelta: 1,
        followUps: (c) => [
          `What lurks in ${c.town.dungeonName}?`,
          'Tips for Silvermist Harbor?',
          'You are brilliant, Lyra.',
        ],
      },
    ],
    wounds_status: [
      {
        text: (c) =>
          `My robes are singed—mostly my own fault—but my staff harmonics are crisp. ${hpReadoutNote(c)}`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'How is our tactical synergy?',
          'Tell me about your Spire days.',
          'Care for a drink after this?',
        ],
      },
      {
        text: () =>
          `As long as I have Mana for Cauterize Light, nobody in our quartet drops on my watch. Just keep steel-clad foes out of arm's reach!`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Thank you for the heals, Lyra.',
          'What do you think of my world?',
          'Ready for the next chamber?',
        ],
      },
    ],
    tactics_combat: [
      {
        text: (c) =>
          `Spell geometry wins fights before steel even rings. With a ${c.player.className} setting tempo, I can snipe casters from 4 tiles back while healing our frontline.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Advice for my stats and build?',
          'What about fifth-floor bosses?',
          'What do you think of Silvermist?',
        ],
      },
      {
        text: () =>
          `If a monster threatens to overwhelm us, try Parley before wasting potions—a recruited gargoyle or cultist splits enemy agro beautifully!`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'How does parley work?',
          'Tell me about the High Spire.',
          'Ready to advance.',
        ],
      },
    ],
    dungeon_lore: [
      {
        text: (c) =>
          c.town.id === 'silvermist'
            ? `The Drowned Tide-Abbey hums with salt-soaked ley lines—every spell feels twice as crisp down there, though Mire Slimes corrode armor if you linger!`
            : c.town.id === 'emberforge'
              ? `Obsidian Magma Keep runs hot enough to warp cheap staves, yet the Shard density beneath those basalt vaults is astonishing.`
              : `${c.town.dungeonName} sits right atop an ancient Astral fracture. Notice how the floor tiles practically pulse near shrines?`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about the Astral Sigil.',
          'What shops should I visit?',
          'Ready for the next floor.',
        ],
      },
    ],
    astral_isekai_world: [
      {
        text: (c) =>
          `Wait—in your world, people carry glowing glass slates that hold entire libraries without a drop of mana?! You HAVE to explain electricity to me over tea after we clear ${c.town.dungeonName}!`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'I will tell you all about Earth.',
          'How did you study Astral Summoning?',
          'You would love coffee shops.',
        ],
      },
      {
        text: (c) =>
          `That collar sigil of yours bends linguistic resonance in real time. No wonder I got expelled from the High Spire—the Archmages were terrified of real cross-realm magic like yours, ${c.player.name}.`,
        mood: 'scholarly',
        affinityDelta: 2,
        followUps: () => [
          'Their loss is our gain.',
          'Tell me about your expulsion.',
          'Let us test our spells below.',
        ],
      },
    ],
    character_backstory: [
      {
        text: () =>
          `The High Spire elders locked Astral Summoning texts behind three wards. Naturally, I picked all three locks in a single night. Zero regrets—I got to meet an actual outworlder!`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'That explains your fireballs.',
          'Share a story from my world.',
          'Let us talk combat tactics.',
        ],
      },
    ],
    player_class_advice: [
      {
        text: (c) =>
          c.player.classId === 'chronomage'
            ? `Two mages in one squad is pure poetry—boost your INT for brutal Rift Bolts, keep a Mana Phial handy, and let Starfall Nova melt clustered rooms.`
            : c.player.classId === 'astral_blade'
              ? `An Astral Blade pairs wonderfully with my fire! Keep STR and CON high, pop Aegis Ward when surrounded, and I'll cauterize any scratches.`
              : `A Rift Stalker's speed lets you erase enemy mages on Turn 1! Stack DEX, strike with Shadow Ambush Advantage, and leave clean-up to my Ember Lance.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Which shop fits me best?',
          'Tell me about custom armor crests.',
          'Thanks for the breakdown!',
        ],
      },
    ],
    forge_crafting: [
      {
        text: () =>
          `If you visit Thane Brokkr's anvil, try inscribing the Starlight Aegis crest onto Silvermist Silksteel—lightweight AC plus +1 Hit without slowing your step!`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Where do I get Forge Shards?',
          'How do Guild Ranks unlock materials?',
          'Back to party talk.',
        ],
      },
    ],
    warmth_bonding: [
      {
        text: (c) =>
          c.affinity >= 75
            ? `Careful talking like that, ${c.player.name}, or I'll start believing you're the brightest star in this whole realm. Stay safe out there with me, alright?`
            : `Aw, flattery from a genuine outworlder! Keep surviving these floors with me and I'll teach you half the High Spire's forbidden cantrips.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Deal—let us share stories tonight.',
          'What is our tactical priority?',
          'Ready for the next floor.',
        ],
      },
    ],
    banter_tavern: [
      {
        text: () =>
          `Try the Silvermist sea-plum cordial sometime—tastes like lightning and peaches. Last time I ordered two, I accidentally levitated Barnaby’s beer keg to the rafters!`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Haha, I will order a round!',
          'What do you think of Nyx?',
          'Ready for the dungeon.',
        ],
      },
      {
        text: () =>
          `At the High Spire they banned me from singing drinking ballads during alchemy finals. Apparently chanting rhymes about Bigby’s Hand destabilizes healing potions.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Play another tavern ballad!',
          'Tell me about your Spire days.',
          'Back to adventure.',
        ],
      },
    ],
    hostile_provoke: [
      {
        text: () =>
          `Excuse you? I can vaporize a Stone Gargoyle from across the hall—do try keeping your tone a touch warmer before my hair catches sparks.`,
        mood: 'wary',
        affinityDelta: -2,
        followUps: () => [
          'Sorry, rough delve. Truce?',
          'Let us focus on tactics.',
          'How are your wounds holding up?',
        ],
      },
    ],
    farewell: [
      {
        text: () => `Tome tucked, embers banked—lead the way, star-traveler!`,
        mood: 'warm',
        affinityDelta: 0,
        followUps: () => ['Check party readiness.', 'Tell me about this town.', 'Move out!'],
      },
    ],
  },

  nyx: {
    boss_sanctum: [
      {
        text: (c) =>
          `Big ugly boss waiting on Floor ${c.nextBossFloor}, right? Means fat coin and mythic drops. Let Thorne soak the opening blow while I slip behind with Viper Flank.`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'How do we split boss loot?',
          'What is our tactical priority?',
          'Check party readiness.',
        ],
      },
      {
        text: () =>
          `Bosses hate crits and stuns. Pop an Accuracy charm or flanking strike, drop their tempo early, and don't get greedy on low HP.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: (c) => [
          `How do you rate ${c.town.dungeonName}?`,
          'Tell me your backstory.',
          'Any advice on shops?',
        ],
      },
    ],
    wounds_status: [
      {
        text: (c) =>
          `Not a scratch worth whining over—dodging beats bleeding every day of the week. ${hpReadoutNote(c)}`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'Ready for the next chamber?',
          'Teach me your flanking tricks.',
          'How much gold do we need?',
        ],
      },
    ],
    tactics_combat: [
      {
        text: () =>
          `Two rules: never leave an enemy archer alive on Turn 2, and always chase green-arrow upgrades before diving deeper. Dead heroes spend zero gold.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'What do green arrows mean?',
          'Tell me about traps and chests.',
          'How do you rate our party?',
        ],
      },
      {
        text: () =>
          `When an enemy softens up, check if you can Parley them. Even a Skeletor or Stalker holding a choke tile saves us thirty gold in potions.`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'Always thinking about gold, Nyx.',
          'What about fifth-floor bosses?',
          'Ready to move.',
        ],
      },
    ],
    shops_trade_gear: [
      {
        text: (c) =>
          `With ${c.player.gold}g in your pouch, look for green upward arrows in the Armory or Reliquary—don't hoard coins while wearing floor-one scraps! And salvage duplicate common junk for Shards.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Which town has the best gear?',
          'Tell me about custom armor.',
          'What is your cut of the loot?',
        ],
      },
    ],
    dungeon_lore: [
      {
        text: (c) =>
          c.town.id === 'emberforge'
            ? `Obsidian Magma Keep pays the best bounties and drops heavy Forge Shards, assuming the gargoyles don't turn your ribs into gravel.`
            : c.town.id === 'silvermist'
              ? `Drowned Tide-Abbey stinks of brine, though Reliquary rings out of those cloisters fetch absurd silver back in port.`
              : `${c.town.dungeonName} is crawling with skittish goblins and restless bones—easy pickings if you watch chest corners on the mini-map.`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'How are traps looking?',
          'Tell me about your past.',
          'Ready for the next floor.',
        ],
      },
    ],
    character_backstory: [
      {
        text: () =>
          `Grew up picking pockets on the harbor piers before the Guild offered me bounties that paid cleaner—mostly cleaner. Stick with me and you'll never step into a rigged contract.`,
        mood: 'wary',
        affinityDelta: 2,
        followUps: () => [
          'Glad you are on our side, Nyx.',
          'So you really just joined for coin?',
          'Any bounty tips?',
        ],
      },
      {
        text: () =>
          `Alright, truth? Coin matters, sure—but outworlders shake up rusty Guild politics. You actually watch your crew's backs instead of treating scouts like bait.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Always have, always will.',
          'Care for a drink at the tavern?',
          'Let us clear another floor.',
        ],
      },
    ],
    astral_isekai_world: [
      {
        text: () =>
          `Wait—so back in your world, nobody carries daggers to buy groceries? Sounds peaceful... and terribly dull for a Whisperblade. Guess you're stuck slumming it with us!`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'I kinda like this crew.',
          'Tell me about the Guildmasters.',
          'Let us check our gear.',
        ],
      },
    ],
    warmth_bonding: [
      {
        text: (c) =>
          c.affinity >= 70
            ? `Look at you getting sentimental on me, ${c.player.name}. Fine—for you, I waive my usual treasure tax. Mostly.`
            : `Not bad, boss. You pay fair, fight smart, and don't freeze when blades come out. Best crew I've run with in years.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Cheers to that, Nyx.',
          'Check party readiness.',
          'Back into the dungeon?',
        ],
      },
    ],
    banter_tavern: [
      {
        text: () =>
          `If you're buying the honey-mead, I'm drinking. Just don't let Barnaby rope us into three-dice poker—the dwarf cheats with weighted ivory... and yes, I already swapped two of them for carved turnips.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'You actually swapped his dice?!',
          'What do you think of Thorne?',
          'Ready for action.',
        ],
      },
      {
        text: () =>
          `Fun tavern rule: whenever some lute-strumming bard starts singing about seducing a pit-fiend, check your coin pouch twice. You're welcome.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Haha, fair warning!',
          'What is my cut of the loot?',
          'Let us head out.',
        ],
      },
    ],
    hostile_provoke: [
      {
        text: () =>
          `Whoa—easy with the lip, hero. Keep talking like I'm dead weight and you can check the next trapdoor with your own boots.`,
        mood: 'wary',
        affinityDelta: -2,
        followUps: () => [
          'Fair enough—no offense meant.',
          'Let us stick to tactics.',
          'Check party readiness.',
        ],
      },
    ],
    farewell: [
      {
        text: () => `Daggers oiled, shadows waiting. Don't trip on your cloak!`,
        mood: 'amused',
        affinityDelta: 0,
        followUps: () => ['Wait—one more thing.', 'Ready to go.', 'See you inside.'],
      },
    ],
  },

  guildmaster_oakhaven: {
    dungeon_lore: [
      {
        text: () =>
          `Ashenveil Catacombs beneath Oakhaven begin gently—goblins, skeletons, and mire slimes—yet every fifth floor houses a Sanctum Boss guarding ancient Guild banners and Mythic iron.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'How do Guild Ranks and perks work?',
          'Tell me about Silvermist and Emberforge.',
          'Any advice before our next delve?',
        ],
      },
    ],
    guild_ranks_bounties: [
      {
        text: (c) =>
          `Complete regional Bounties and slay Sanctum Wardens to raise your Rank from F toward Sovereign Rank S. Every tier boosts shop discounts (currently ${c.rankInfo.shopDiscountPct}%), bounty gold (+${c.rankInfo.bountyBonusPct}%), rest stipends (+${c.rankInfo.restStipendGold}g), and Forge masterwork tiers!`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'How do I earn Forge Shards?',
          'Can I travel to other towns?',
          'What about fifth-floor bosses?',
        ],
      },
    ],
    tactics_combat: [
      {
        text: (c) =>
          `Recruit up to four heroes at the Tavern or parley dungeon foes, stock Healing Draughts at Willow's Apothecary, and watch your mini-map—stairs only unlock their safest path once you've swept nearby chambers.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: (c) => [
          'Tell me about custom armor.',
          `What lurks in ${c.town.dungeonName}?`,
          'Tell me about the Astral Circle.',
        ],
      },
    ],
    town_travel_map: [
      {
        text: () =>
          `Our Caravan and Waystone link Oakhaven Bastion with moonlit Silvermist Harbor and volcanic Emberforge Citadel. Each town boasts its own Guildhall, three specialized shops, and a unique dungeon biome!`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'Which town fits my level?',
          'How do Guild Ranks carry over?',
          'Thank you, Guildmaster.',
        ],
      },
    ],
    forge_crafting: [
      {
        text: () =>
          `Step up to the Guild Forge with gold and Forge Shards. Salvage unwanted dungeon finds right at the anvil, then pick a metal tier and Crest rune to smith custom armor stronger than store-bought steel.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'What materials can I unlock?',
          'How do Guild Ranks boost forging?',
          'Off to the shops!',
        ],
      },
    ],
    astral_isekai_world: [
      {
        text: (c) =>
          `I pulled you out of the glowing circle beside our hearthstone, ${c.player.name}. That Astral mark on your collar hasn't blazed in three centuries—something deep in the Rift chose you for a reason.`,
        mood: 'scholarly',
        affinityDelta: 2,
        followUps: () => [
          'Will clearing the Rift send me home?',
          'Who else knows about the Astral Sigil?',
          'I will honor Oakhaven.',
        ],
      },
    ],
  },

  guildmaster_silvermist: {
    dungeon_lore: [
      {
        text: () =>
          `Beneath our harbor bells lies the Drowned Tide-Abbey (recommended Lv.3+). Ash Cultists, Mire Slimes, and Shadow Stalkers prowl its flooded cloisters, guarding potent Spell Foci and high-mana relics.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'How do Guild Ranks and perks work?',
          'Tell me about Silvermist Silksteel.',
          'Any advice before our next delve?',
        ],
      },
    ],
    guild_ranks_bounties: [
      {
        text: (c) =>
          `Rank ${c.rankInfo.rank} carries weight across all three towns. Moonwell bounties scale with your Guild tier—at Rank E+ you unlock Silvermist Silksteel, and Rank C guarantees Rare treasures in every reliquary.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'What shops are in Silvermist?',
          'What lurks in Drowned Tide-Abbey?',
          'Tell me about the Sunken Bell.',
        ],
      },
    ],
    character_backstory: [
      {
        text: () =>
          `Decades ago the Tide-Abbey sank in a single moonless night while its choir kept ringing underwater. I guard Silvermist's tide-charts so delvers return with relics—not drown chasing echoes.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'We will chart the Abbey safely.',
          'Tell me about Moonwell Reliquary.',
          'Any advice before our next delve?',
        ],
      },
    ],
  },

  guildmaster_emberforge: {
    dungeon_lore: [
      {
        text: () =>
          `Obsidian Magma Keep ain't for soft boots (recommended Lv.5+)! Stone Gargoyles and Shadow Stalkers pack iron hides, yet every vault down there bleeds Forge Shards and heavy Rare plate.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about custom-forged armor.',
          'How do Guild Ranks and perks work?',
          'Any advice before our next delve?',
        ],
      },
    ],
    forge_crafting: [
      {
        text: () =>
          `Hah! Now you're speaking dwarven! Crush spare dungeon gear into Forge Shards, hammer Obsidian Plate at Rank D or Astral Mythril at Rank B+, and stamp a Bulwark or Vanguard Crest for bonus AC and Hit!`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'What Rank unlocks Astral Mythril?',
          'Tell me about Torin and Vex.',
          'Ready to raid Magma Keep!',
        ],
      },
    ],
    guild_ranks_bounties: [
      {
        text: (c) =>
          `Crucible Iron-Guild pays handsomely for bold hammers. At Rank ${c.rankInfo.rank} you pocket +${c.rankInfo.bountyBonusPct}% extra bounty gold and +${c.rankInfo.forgeBonusAc} bonus AC on every piece forged at our anvil!`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'What lurks in Obsidian Magma Keep?',
          'What shops should I check?',
          'May the anvil sing true!',
        ],
      },
    ],
  },

  merchant_armory: {
    shops_trade_gear: [
      {
        text: (c) =>
          `Welcome to ${c.town.shops.armory.name}! Notice the bright green upward arrows in my rack—those show exact AC, Attack, or Stat upgrades over what you're wearing right now. Plus your Rank & CHA shave ${Math.min(40, c.rankInfo.shopDiscountPct + Math.max(0, Math.floor((c.player.baseStats.CHA - 10) / 2) * 4))}% off prices!`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: (c) => [
          `What specialties does ${c.town.name} carry?`,
          'Tell me about custom-forged armor.',
          'Any rare stock arriving soon?',
        ],
      },
      {
        text: (c) =>
          `${c.town.name} prizes ${c.town.lootSpecialty}. Check our rack after every dungeon crawl—or tap Refresh Stock if you’re hunting shiny armor that doesn’t still smell faintly of goblin tears.`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: () => [
          'Should I sell or salvage spare gear?',
          'How do Guild Discounts stack?',
          'Thanks, I will browse the rack.',
        ],
      },
    ],
    forge_crafting: [
      {
        text: () =>
          `Store-bought steel saves lives, aye, but nothing beats visiting the Forge Anvil! Bring Forge Shards from salvaged gear and pick a metal tier and Crest tailored to your exact fighting style.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'Where do I get Forge Shards?',
          'What shops carry potions?',
          'Tell me about rare stock.',
        ],
      },
    ],
  },

  merchant_apothecary: {
    shops_trade_gear: [
      {
        text: (c) =>
          `${c.town.shops.apothecary.name} keeps your blood inside your boots! Grab Ruby Draughts, Mana Phials, or Vitality Charms before diving into ${c.town.dungeonName}—one timely potion beats three funerals.`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: (c) => [
          `What specialties does ${c.town.name} carry?`,
          'Tell me about custom-forged armor.',
          'Any rare stock arriving soon?',
        ],
      },
    ],
    wounds_status: [
      {
        text: (c) =>
          `${hpReadoutNote(c)} Rest at the Tavern hearth to restore full HP/MP for free, and keep quick potions strapped to your belt for mid-boss emergencies!`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'What potions should I carry?',
          'Do Guild discounts apply here?',
          'Thank you!',
        ],
      },
    ],
  },

  merchant_reliquary: {
    shops_trade_gear: [
      {
        text: (c) =>
          `${c.town.shops.reliquary.name} deals strictly in enchanted rings, amulets, and spell foci. Once you reach Guild Rank C or higher, I keep Rare relics on velvet display every single cycle!`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: (c) => [
          `What specialties does ${c.town.name} carry?`,
          'Tell me about custom-forged armor.',
          'Any rare stock arriving soon?',
        ],
      },
    ],
    astral_isekai_world: [
      {
        text: () =>
          `Your collar's Astral resonance makes half my display trinkets hum! Rings and Amulets may look small, yet those +2 INT or +2 DEX bonuses swing whole boss encounters.`,
        mood: 'scholarly',
        affinityDelta: 2,
        followUps: () => [
          'Which accessory fits my class?',
          'Tell me about rare stock.',
          'Thank you!',
        ],
      },
    ],
  },

  dungeon_ally: {
    boss_sanctum: [
      {
        text: (c) =>
          `*${c.targetName} thumps chest in fierce loyalty.* Big crown-beast sleeps on Floor ${c.nextBossFloor}! We strike together—I stay beside you till we climb back to town light!`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'How are your wounds holding up?',
          'What is our tactical priority?',
          'Stay close, sworn ally.',
        ],
      },
    ],
    wounds_status: [
      {
        text: (c) =>
          `*${c.targetName} flexes scarred limbs.* Still standing strong, ${c.player.name}! As long as our oath holds inside ${c.town.dungeonName}, my claws belong to your banner.`,
        mood: 'resolute',
        affinityDelta: 2,
        followUps: () => [
          'Ready for the next chamber?',
          'What is our tactical priority?',
          'Glad you joined our party.',
        ],
      },
    ],
    tactics_combat: [
      {
        text: (c) =>
          `*${c.targetName} points toward the nearest shadows.* You command the opening strike, Pact-Keeper! I'll rush whatever ugly fiend threatens our backline.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'How are your wounds holding up?',
          'Ready for the next chamber?',
          'Good instincts, ally.',
        ],
      },
    ],
    party_parley: [
      {
        text: () =>
          `Look, normally I eat adventurers, alright? Mostly boots and armor buckles. But your speech rolled so high my knees buckled—besides, the dungeon cafeteria smells awful anyway. Only one strongest beast gets to tag along, and clearly I’m gorgeous AND terrifying!`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Glad to have your muscle!',
          'Ready for the next chamber?',
          'Try not to eat my boots.',
        ],
      },
    ],
    warmth_bonding: [
      {
        text: (c) =>
          `*${c.targetName} gives an unexpectedly proud thumbs-up.* Most Guild delvers scream first and poke ribs later. Honestly? Marching beside ${c.player.name} beats sitting in a damp dungeon waiting to get crit-rolled by a goblin.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'How are your wounds holding up?',
          'Ready for the next chamber?',
          'Hold the line!',
        ],
      },
    ],
  },
};

function getGenericTopicPool(
  archetype: SpeakerArchetype,
  topic: TopicId
): DialogueEntry[] {
  const isThorne = archetype === 'thorne';
  const isLyra = archetype === 'lyra';
  const isNyx = archetype === 'nyx';
  const isAlly = archetype === 'dungeon_ally';
  const isGuildmaster = archetype.startsWith('guildmaster');
  const isMerchant = archetype.startsWith('merchant');

  if (topic === 'greetings') {
    return [
      {
        text: (c) =>
          isAlly
            ? `*${c.targetName} salutes sharply—almost knocking over a sconce.* Ready for orders, ${c.player.name}! Please don't send me first into a mimic chest.`
            : isGuildmaster
              ? `Well met, ${c.player.name}. Try not to track slime onto the Guild carpet in ${c.town.name}—our janitor just unionized.`
              : isMerchant
                ? `Step closer, ${c.player.name}! Looking to spend some of that ${c.player.gold}g, or just eyeing my merchandise while pretending you're "comparing stats"?`
                : isLyra
                  ? `Hey ${c.player.name}! Eyebrows still intact? Mine grew back mostly even. Ask away—tactics, lore, or tavern gossip!`
                  : isNyx
                    ? `Keep your voice low and your coin purse buckled, ${c.player.name}. What bad idea are we committing to next?`
                    : `At your side, ${c.player.name}. Just remember: if a chest winks at you, hit it with a polearm before hugging it.`,
        mood: 'amused',
        affinityDelta: 1,
        followUps: (c) => [
          `How is ${c.town.dungeonName}?`,
          'What is our tactical priority?',
          'Care for a tavern drink joke?',
        ],
      },
    ];
  }

  if (topic === 'town_travel_map') {
    return [
      {
        text: (c) =>
          `You're currently stationed in ${c.town.name} (${c.town.subtitle}). Use the Caravan or Waystone anytime to fast-travel between Oakhaven Bastion, Silvermist Harbor (Lv.3+), and Emberforge Citadel (Lv.5+)—and watch your corner mini-map inside dungeons!`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: (c) => [
          `What lurks in ${c.town.dungeonName}?`,
          `What specialties does ${c.town.name} carry?`,
          'How do Guild Ranks work?',
        ],
      },
    ];
  }

  if (topic === 'player_class_advice') {
    return [
      {
        text: (c) =>
          `At Lv.${c.player.level} as an ${c.player.className}, your ${c.weaponName} and ${c.armorName} keep you nimble. Prioritize green-arrow gear upgrades, save potions for 5th-floor Boss Sanctums, and keep a balanced 4-member party.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about custom armor.',
          'What is our tactical priority?',
          'How do Guild Ranks work?',
        ],
      },
    ];
  }

  if (topic === 'party_parley') {
    return [
      {
        text: () =>
          `You can field up to 4 party members at once. Recruit Sir Thorne, Lyra, and Nyx at the Guild Tavern—or Parley weakened foes inside dungeons so the mightiest sworn monster fights beside you until you return to town!`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'What is our tactical priority?',
          'How do fifth-floor bosses work?',
          'Check party readiness.',
        ],
      },
    ];
  }

  if (topic === 'forge_crafting') {
    return [
      {
        text: (c) =>
          `Forge crafting turns gold and salvaged Forge Shards (${c.player.forgeShards} on hand) into custom Armor, Helms, Boots, or Shields. Higher Guild Ranks unlock stronger materials—from Tempered Steel up to Astral Mythril—and add bonus AC!`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'How do Guild Ranks work?',
          'Where do I get Forge Shards?',
          'What shops are in town?',
        ],
      },
    ];
  }

  if (topic === 'shops_trade_gear') {
    return [
      {
        text: (c) =>
          `${c.town.name} hosts three distinct Guild shops: an Armory, an Apothecary, and a Reliquary. Look for green upward arrows marking items that boost your AC, Damage, or Stats—and higher Guild Rank plus CHA unlocks up to 40% off!`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about custom armor.',
          'How do Guild Ranks work?',
          'What lurks in the dungeon?',
        ],
      },
    ];
  }

  if (topic === 'guild_ranks_bounties') {
    return [
      {
        text: (c) =>
          `You hold Guild Rank ${c.rankInfo.rank} (${c.rankInfo.title}). Claiming Bounties and slaying Bosses increases your Guild XP, granting permanent shop discounts, higher bounty payouts, rest stipends, and Forge masterwork bonuses.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about custom armor.',
          'What about fifth-floor bosses?',
          'Any advice before our next delve?',
        ],
      },
    ];
  }

  if (topic === 'boss_sanctum') {
    return [
      {
        text: (c) =>
          `Every 5th floor (${c.nextBossFloor}, 10, 15...) opens into a Sanctum guarded by a major Boss like The Bone Sovereign or Abyssal Warden. Bring a full 4-hero party, healing potions, and stuns before crossing that threshold!`,
        mood: 'urgent',
        affinityDelta: 1,
        followUps: () => [
          'What is our tactical priority?',
          'How are your wounds holding up?',
          'Tell me about custom armor.',
        ],
      },
    ];
  }

  if (topic === 'wounds_status') {
    return [
      {
        text: (c) =>
          `${hpReadoutNote(c)} Rest by the Guild Tavern hearth whenever you return to town to restore full HP, Mana, and collect your Guild Watch Stipend.`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'What is our tactical priority?',
          'Check shops before leaving.',
          'Ready for the next chamber?',
        ],
      },
    ];
  }

  if (topic === 'tactics_combat') {
    return [
      {
        text: (c) =>
          `Tap enemies or tiles to move and strike cleanly. Funnel foes into corridors, save high-MP skills for armored threats, and watch the turn bar so ${c.player.name} finishes priority targets before they act.`,
        mood: 'resolute',
        affinityDelta: 1,
        followUps: () => [
          'How do fifth-floor bosses work?',
          'Tell me about Parley.',
          'Check green-arrow upgrades.',
        ],
      },
    ];
  }

  if (topic === 'dungeon_lore') {
    return [
      {
        text: (c) =>
          `${c.town.dungeonName} (${c.town.dungeonSubtitle}) favors ${c.town.lootSpecialty.toLowerCase()}. Keep an eye on your mini-map for unexplored vaults, shrines, treasure chests, and the stairs down!`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: (c) => [
          `What Boss awaits on Floor ${c.nextBossFloor}?`,
          'How do I unlock stronger armor?',
          'Tell me about the other towns.',
        ],
      },
    ];
  }

  if (topic === 'character_backstory') {
    return [
      {
        text: (c) =>
          `Everyone inside ${c.town.guildName} carries scars from the Rift. Keep climbing the Guild Ranks with us, ${c.player.name}, and more of our history—and the realm's secrets—will open before you.`,
        mood: 'warm',
        affinityDelta: 1,
        followUps: () => [
          'Tell me about the Astral Sigil.',
          'What lurks in the dungeon?',
          'Care for a drink later?',
        ],
      },
    ];
  }

  if (topic === 'astral_isekai_world') {
    return [
      {
        text: (c) =>
          `Your Astral Sigil lets you walk between ${c.town.name} and the deepest sanctums without losing your mind to Rift static. Whatever brought you across worlds, ${c.player.name}, the Guild is glad you landed here.`,
        mood: 'scholarly',
        affinityDelta: 1,
        followUps: () => [
          'How do Guild Ranks work?',
          'What is our tactical priority?',
          'Thank you.',
        ],
      },
    ];
  }

  if (topic === 'warmth_bonding') {
    return [
      {
        text: (c) =>
          `Your steady leadership keeps morale high across ${c.town.name}, ${c.player.name}. Don't hesitate to lean on the Guild whenever the deep gets rough.`,
        mood: 'warm',
        affinityDelta: 2,
        followUps: () => [
          'Ready for the next delve!',
          'Any advice for my build?',
          'Tell me about this town.',
        ],
      },
    ];
  }

  if (topic === 'banter_tavern') {
    return [
      {
        text: (c) =>
          `Once this bounty board is cleared, first tankard at the ${c.town.name} hearth is on the Guild's stipend! Just promise not to roll a Nat 1 trying to climb onto the barstool.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Deal! Pour the ale!',
          'What is our tactical priority?',
          'Tell me about the crew.',
        ],
      },
      {
        text: (c) =>
          `Barnaby swears a purple-hatted gnome bard wandered through ${c.town.name} last Tuesday, insulted the mayor’s mustache in three octaves, and paid his bar tab with an invisible spectral hand.`,
        mood: 'amused',
        affinityDelta: 2,
        followUps: () => [
          'Sounds like my kind of bard.',
          'Any rumors from the dungeon?',
          'Back to preparations.',
        ],
      },
    ];
  }

  if (topic === 'hostile_provoke') {
    return [
      {
        text: () =>
          `Save that edge for the monsters below—courtesy keeps blades sharper and shop prices lower inside Guild walls.`,
        mood: 'wary',
        affinityDelta: -2,
        followUps: () => [
          'Apologies. Let us reset.',
          'Show me your best advice.',
          'How are Guild discounts calculated?',
        ],
      },
    ];
  }

  if (topic === 'farewell') {
    return [
      {
        text: (c) =>
          isThorne
            ? `May your shield hold, ${c.player.name}.`
            : isLyra
              ? `Don't get singed without me, ${c.player.name}!`
              : isNyx
                ? `Watch your pockets down there, boss.`
                : `Safe delves beneath ${c.town.dungeonName}, ${c.player.name}.`,
        mood: 'resolute',
        affinityDelta: 0,
        followUps: () => ['Wait—one quick question.', 'Check party readiness.', 'See you soon.'],
      },
    ];
  }

  // general_fallback — rich cycling responses incorporating live player context & optional topic word
  return [
    {
      text: (c) => {
        const wordHint = extractTopicHint(c.rawWords);
        const prefix = wordHint ? `About "${wordHint}"—` : '';
        if (isThorne) {
          return `${prefix}keep your guard up in ${c.locationLabel}. We have ${c.player.forgeShards ?? 0} Forge Shards and ${c.player.gold}g ready—prep smart before pushing toward Floor ${c.nextBossFloor}.`;
        }
        if (isLyra) {
          return `${prefix}curious question, ${c.player.name}! Here in ${c.locationLabel}, mana flows thick—check our spells, upgrade any green-arrow gear, and keep ${c.town.dungeonName} guessing.`;
        }
        if (isNyx) {
          return `${prefix}interesting angle, boss. In ${c.locationLabel}, watch corners on the mini-map, grab any green-arrow upgrades, and don't miss Sanctum loot on Floor ${c.nextBossFloor}.`;
        }
        if (isGuildmaster) {
          return `${prefix}the Guild watches every step through ${c.town.dungeonName}. Complete Bounties to climb past Rank ${c.rankInfo.rank} (${c.rankInfo.title}), forge custom armor, and prepare for Floor ${c.nextBossFloor}'s Sanctum.`;
        }
        if (isMerchant) {
          return `${prefix}every piece in ${c.town.name} serves a delve. Compare items using the green upgrade arrows, salvage extras for Forge Shards, and make the most of your Rank ${c.rankInfo.rank} discount!`;
        }
        return `${prefix}*${c.targetName} nods keenly.* My steel and claws stand ready in ${c.locationLabel}, ${c.player.name}. Point the way!`;
      },
      mood: isLyra ? 'scholarly' : isNyx ? 'amused' : 'resolute',
      affinityDelta: 1,
      followUps: (c) => [
        `What lurks in ${c.town.dungeonName}?`,
        'Tell me about custom-forged armor.',
        'What is our tactical priority?',
      ],
    },
    {
      text: (c) =>
        `Right now you're Lv.${c.player.level} ${c.player.className} at Rank ${c.rankInfo.rank} with ${c.player.hp}/${c.player.maxHp} HP. ${c.inDungeon ? `Keep clearing chambers toward Floor ${c.dungeonFloor + 1}—the Sanctum boss waits on Floor ${c.nextBossFloor}.` : `Visit the Armory, Apothecary, Reliquary, or Forge before stepping into ${c.town.dungeonName}.`}`,
      mood: 'scholarly',
      affinityDelta: 1,
      followUps: () => [
        'How do Guild Ranks work?',
        'How do fifth-floor bosses work?',
        'Check party readiness.',
      ],
    },
    {
      text: (c) =>
        `Remember: ${ARMOR_MATERIALS[Math.min(ARMOR_MATERIALS.length - 1, c.player.guildRankIndex >= 4 ? 3 : c.player.guildRankIndex >= 2 ? 2 : 1)].name} can be forged once you gather enough shards, and up to four allies can march together—including the strongest monster you parley!`,
      mood: 'warm',
      affinityDelta: 1,
      followUps: () => [
        'How does parley work?',
        'Tell me about the other towns.',
        'Discuss combat tactics.',
      ],
    },
  ];
}

export function generateRandomNpcQuest(
  targetId: string,
  targetName: string,
  townId: TownId,
  playerLevel: number,
  guildRankIndex: number,
  dungeonFloor = 1
): BountyQuest {
  const town = TOWNS[townId] ?? TOWNS.oakhaven;
  const killTarget = 4 + Math.min(8, Math.floor(playerLevel * 0.7) + guildRankIndex);
  const floorTarget = Math.max(dungeonFloor + 1, Math.min(25, Math.floor(playerLevel / 2) + 2));

  const templates: Array<{
    title: string;
    description: string;
    type: BountyQuest['type'];
    target: number;
    goldMult: number;
    xpMult: number;
    bonusShards: number;
  }> = [
    {
      title: `${targetName}'s Pest Control`,
      description: `${targetName} swears the monsters in ${town.dungeonName} have started leaving bad Yelp reviews. Cull ${killTarget} hostiles to restore peace.`,
      type: 'kills',
      target: killTarget,
      goldMult: 1,
      xpMult: 1,
      bonusShards: 1,
    },
    {
      title: `Evict the Unlicensed Undead`,
      description: `A skeleton union moved into ${town.dungeonName} without a permit. Defeat ${killTarget} dungeon foes for ${targetName}.`,
      type: 'kills',
      target: killTarget,
      goldMult: 1.1,
      xpMult: 1.05,
      bonusShards: 1,
    },
    {
      title: `${targetName}'s Lost Tankard`,
      description: `${targetName} "tactically misplaced" an enchanted pewter mug somewhere down on Floor ${floorTarget} of ${town.dungeonName}. Reach Floor ${floorTarget}.`,
      type: 'floor',
      target: floorTarget,
      goldMult: 1.15,
      xpMult: 1.2,
      bonusShards: 2,
    },
    {
      title: `Survey the Deep Archives`,
      description: `Map the lower stonework of ${town.dungeonName} all the way down to Floor ${floorTarget} and bring back proof it isn't sinking.`,
      type: 'floor',
      target: floorTarget,
      goldMult: 1.2,
      xpMult: 1.25,
      bonusShards: 2,
    },
    {
      title: `Serve an Eviction Notice`,
      description: `The Sanctum Boss in ${town.dungeonName} is behind on three centuries of dungeon rent. Defeat any Floor-5 Sanctum Boss for ${targetName}.`,
      type: 'boss',
      target: 1,
      goldMult: 1.65,
      xpMult: 1.6,
      bonusShards: 3,
    },
  ];

  const pick = templates[Math.floor(Math.random() * templates.length)];
  const baseGold = 55 + playerLevel * 18 + guildRankIndex * 24;
  const baseXp = 25 + playerLevel * 5 + guildRankIndex * 8;

  return {
    id: `npc_q_${targetId}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    title: pick.title,
    description: pick.description,
    type: pick.type,
    townId,
    requiredRankIndex: 0,
    target: pick.target,
    progress: pick.type === 'floor' && dungeonFloor >= pick.target ? dungeonFloor : 0,
    rewardGold: Math.round(baseGold * pick.goldMult),
    rewardGuildXp: Math.round(baseXp * pick.xpMult),
    rewardShards: pick.bonusShards + Math.floor(guildRankIndex / 2),
    completed: pick.type === 'floor' && dungeonFloor >= pick.target,
    claimed: false,
  };
}

export function generateNpcDialogueReply(input: DialogueQueryInput): DialogueReplyResult {
  const archetype = detectSpeakerArchetype(input);
  const topic = detectTopic(input.playerMessage);

  const town = TOWNS[input.currentTownId] ?? TOWNS.oakhaven;
  const rankInfo = GUILD_RANKS[input.player.guildRankIndex] ?? GUILD_RANKS[0];
  const nextRank = GUILD_RANKS[input.player.guildRankIndex + 1];
  const hpPct = Math.round((input.player.hp / Math.max(1, input.player.maxHp)) * 100);
  const mpPct = Math.round((input.player.mp / Math.max(1, input.player.maxMp)) * 100);
  const inDungeon = input.locationLabel.toLowerCase().includes('floor');
  const nextBossFloor = Math.max(5, Math.ceil(Math.max(1, input.dungeonFloor) / 5) * 5);

  const normalizedMsg = input.playerMessage.toLowerCase();
  const asksForQuest = /\b(quest|quests|errand|errands|job|jobs|contract|contracts|work)\b/.test(
    normalizedMsg
  );

  if (asksForQuest) {
    const offeredQuest = generateRandomNpcQuest(
      input.targetId,
      input.targetName,
      input.currentTownId,
      input.player.level,
      input.player.guildRankIndex,
      input.dungeonFloor
    );
    return {
      reply: `Glad you asked, ${input.player.name}! I happen to have a fresh contract right here: "${offeredQuest.title}" — ${offeredQuest.description}`,
      mood: 'urgent',
      affinityDelta: 1,
      suggestedReplies: [
        'Got any other rumors?',
        'What is our tactical priority?',
        'Any boss warnings ahead?',
      ],
      offeredQuest,
    };
  }

  const ctx: LiveContext = {
    player: input.player,
    targetName: input.targetName,
    targetRole: input.targetRole,
    affinity: input.affinity,
    town,
    rankInfo,
    nextRank,
    hpPct,
    mpPct,
    dungeonFloor: input.dungeonFloor,
    locationLabel: input.locationLabel,
    inDungeon,
    nextBossFloor,
    weaponName: input.player.equipment.MainHand?.name ?? 'starter weapon',
    armorName: input.player.equipment.Armor?.name ?? 'traveler tunic',
    rawWords: input.playerMessage.split(/\s+/),
  };

  const specificBank = DIALOGUE_BANK[archetype]?.[topic];
  const fallbackBank = getGenericTopicPool(archetype, topic);
  const candidates: DialogueEntry[] =
    specificBank && specificBank.length > 0 ? specificBank : fallbackBank;

  const alreadySpoken = new Set(
    input.history.filter((m) => m.sender === 'npc').map((m) => m.text.trim())
  );

  let chosen = candidates.find((entry) => !alreadySpoken.has(entry.text(ctx).trim()));
  if (!chosen) {
    // Also check generic pool so repeated questions on the same topic still yield fresh dialogue
    const freshFallback = fallbackBank.find((entry) => !alreadySpoken.has(entry.text(ctx).trim()));
    if (freshFallback && topic !== 'general_fallback') {
      chosen = freshFallback;
    } else {
      const idx = input.history.length % candidates.length;
      chosen = candidates[idx];
    }
  }

  let replyText = chosen.text(ctx);
  if (topic === 'general_fallback') {
    const wordHint = extractTopicHint(ctx.rawWords);
    if (wordHint && !replyText.toLowerCase().includes(wordHint)) {
      replyText = `On the matter of "${wordHint}"—${replyText.charAt(0).toLowerCase()}${replyText.slice(1)}`;
    }
  }

  return {
    reply: replyText,
    mood: chosen.mood,
    affinityDelta: chosen.affinityDelta,
    suggestedReplies: chosen.followUps(ctx),
  };
}
