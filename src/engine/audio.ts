import { MusicMotif, TimeOfDay, WeatherKind } from '../types/game';
import { audioVault, offlineVoiceEngine } from './offlineVoice';

export type MusicScene = 'title' | 'guild' | 'dungeon' | 'combat';

export type DjAudioMode = 'offline_voice' | 'gemini_cloud' | 'chime';

export type TrackCategory =
  | 'critical_role'
  | 'dnd_realms'
  | 'ethereal_choral'
  | 'anime_themes'
  | 'power_glove_dmc';

export type OrchestrationStyle =
  | 'vocal_anthem'
  | 'vocal_ethereal_choir'
  | 'vocal_tavern_bard'
  | 'anime_op_rock'
  | 'power_glove_dmc'
  | 'power_glove_boss'
  | 'power_glove_secrets';

export type RadioStationId =
  | 'nightcall_synth'
  | 'radio_ashenveil_talk'
  | 'waterdeep_tavern'
  | 'cathedral_choral'
  | 'isekai_overdrive';

export type AiVoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export interface RadioStation {
  id: RadioStationId;
  frequency: string;
  name: string;
  djName: string;
  djTitle: string;
  genreLabel: string;
  tagline: string;
  accentHex: string;
  voicePitch: number;
  voiceRate: number;
  aiVoiceName: AiVoiceName;
  aiGender: 'female' | 'male';
  aiAccentLabel: string;
  aiVoiceStyle: string;
}

export const AI_VOICE_CAST: Array<{
  id: AiVoiceName;
  label: string;
  gender: 'female' | 'male';
  timbre: string;
}> = [
  { id: 'Zephyr', label: 'Zephyr · Smoky Velvet Alto', gender: 'female', timbre: 'Warm nocturnal velvet' },
  { id: 'Kore', label: 'Kore · Poised Soprano', gender: 'female', timbre: 'Crisp aristocratic clarity' },
  { id: 'Puck', label: 'Puck · Quick-Witted Tenor', gender: 'male', timbre: 'Bright kinetic charm' },
  { id: 'Fenrir', label: 'Fenrir · Gravelly Baritone', gender: 'male', timbre: 'Booming hearth resonance' },
  { id: 'Charon', label: 'Charon · Crisp Dramatic Lead', gender: 'male', timbre: 'Focused incisive punch' },
];

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'nightcall_synth',
    frequency: '88.4 FM',
    name: 'Nightcall Synthwave FM',
    djName: 'Vesper "Chrome" Vance',
    djTitle: 'Nocturnal Analog Host',
    genreLabel: 'Power Glove "Secrets" & DMC Darksynth',
    tagline: 'Rain-slicked arpeggios, smoked-glass melancholy, and late-night dungeon drives.',
    accentHex: '#A855F7',
    voicePitch: 0.94,
    voiceRate: 0.94,
    aiVoiceName: 'Zephyr',
    aiGender: 'female',
    aiAccentLabel: 'French-Noir Velvet',
    aiVoiceStyle:
      'Velvety, smoky French-accented female late-night FM radio host; intimate unhurried cadence, subtle breathy pauses, sultry analog warmth.',
  },
  {
    id: 'radio_ashenveil_talk',
    frequency: '98.8 FM',
    name: 'The Prancing Wyvern Talk FM',
    djName: 'Bramwell Quirk',
    djTitle: 'Bard & Shock-Jock Extraordinaire',
    genreLabel: 'Comedy Call-Ins & Ad Spoofs',
    tagline: 'Late-night astral confessions where unlucky adventurers get roasted live on air.',
    accentHex: '#E87A7A',
    voicePitch: 1.02,
    voiceRate: 1.03,
    aiVoiceName: 'Puck',
    aiGender: 'male',
    aiAccentLabel: 'London Cockney Shock-Jock',
    aiVoiceStyle:
      'Quick-witted London Cockney accented male late-night radio host; razor-sharp comedic timing, lively wry inflection, charismatic banter and crisp chuckles.',
  },
  {
    id: 'waterdeep_tavern',
    frequency: '103.5 FM',
    name: 'Waterdeep Tavern Folk',
    djName: 'Barnaby "Two-Pints" Oak',
    djTitle: 'Master of Ale & Ballads',
    genreLabel: 'Critical Role & Waterdeep Drinking Songs',
    tagline: 'Bawdy tavern choruses, theatrical rhymes, and strictly zero sobriety checks.',
    accentHex: '#D4A359',
    voicePitch: 0.88,
    voiceRate: 0.97,
    aiVoiceName: 'Fenrir',
    aiGender: 'male',
    aiAccentLabel: 'Scottish Highlands Baritone',
    aiVoiceStyle:
      'Booming warm Scottish Highlands accented male tavern broadcaster; hearty gravelly storyteller warmth, joyful rolling cadence and rich laughter.',
  },
  {
    id: 'cathedral_choral',
    frequency: '101.1 FM',
    name: 'Sanctuary Choral',
    djName: 'Abbess Seraphina',
    djTitle: 'Keeper of the Sacred Bell',
    genreLabel: 'Ethereal & Sacred Cathedral Choirs',
    tagline: 'Hallowed vocal polyphony for deep crypts, flooded abbeys, and solemn vigils.',
    accentHex: '#6BA4E8',
    voicePitch: 1.06,
    voiceRate: 0.91,
    aiVoiceName: 'Kore',
    aiGender: 'female',
    aiAccentLabel: 'Oxford RP Liturgical Soprano',
    aiVoiceStyle:
      'Poised British Oxford Received Pronunciation female abbess announcer; serene crystal-clear aristocratic diction with subtle dry humor.',
  },
  {
    id: 'isekai_overdrive',
    frequency: '107.7 FM',
    name: 'Tokyo Rift Overdrive',
    djName: 'Kaito Flash',
    djTitle: 'High-Tempo Arena Hypeman',
    genreLabel: 'Anime OP & Arena Anthems',
    tagline: 'Relentless battle hymns, sakuga J-rock leads, and maximum boss momentum.',
    accentHex: '#52B788',
    voicePitch: 1.06,
    voiceRate: 1.06,
    aiVoiceName: 'Charon',
    aiGender: 'male',
    aiAccentLabel: 'Tokyo Arena Announcer',
    aiVoiceStyle:
      'Electrifying Japanese-Tokyo accented male anime arena announcer; punchy rhythmic hype delivery, crisp consonant energy and dramatic emphasis.',
  },
];

export interface RadioBroadcastLine {
  speaker: string;
  role: 'dj' | 'caller' | 'sponsor';
  text: string;
  pitch: number;
  rate: number;
  voiceHint?: 'female' | 'male' | 'gravel' | 'bright';
  aiVoiceName?: AiVoiceName;
  aiVoiceStyle?: string;
  accentLabel?: string;
}

export interface RadioBroadcastSegment {
  id: string;
  stationId: RadioStationId;
  kind: 'dj_banter' | 'call_in' | 'sponsor_ad';
  title: string;
  lines: RadioBroadcastLine[];
}

export interface ActiveBroadcastState {
  stationId: RadioStationId;
  stationName: string;
  frequency: string;
  djName: string;
  title: string;
  kind: 'dj_banter' | 'call_in' | 'sponsor_ad';
  speaker: string;
  role: 'dj' | 'caller' | 'sponsor';
  accentLabel?: string;
  text: string;
  lineIndex: number;
  totalLines: number;
  synthPending?: boolean;
}

export const RADIO_BROADCAST_SEGMENTS: RadioBroadcastSegment[] = [
  {
    id: 'quirk_monologue_traffic',
    stationId: 'radio_ashenveil_talk',
    kind: 'dj_banter',
    title: 'Bramwell Quirk · Sub-Level Traffic & Mimic Weather',
    lines: [
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Good midnight, Ashenveil! <breath> You are dialed into ninety-eight point eight, The Prancing Wyvern, with yours truly—Bramwell Quirk.',
        pitch: 1.0,
        rate: 1.02,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Quick stairwell traffic alert before our next song... Avoid the East Catacombs spiral stairs! Some level-two mage dropped a permanent Fog Cloud, and now four skeletons and a Gelatinous Cube are stuck in a three-cart pileup! <laugh>',
        pitch: 0.96,
        rate: 1.04,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Also—light drizzle of acid slime expected near Emberforge Vaults. Leave your silk cloaks at home, folks. Phone lines are wide open!',
        pitch: 1.02,
        rate: 1.01,
      },
    ],
  },
  {
    id: 'quirk_call_alistair',
    stationId: 'radio_ashenveil_talk',
    kind: 'call_in',
    title: 'Line 1 · Sir Alistair of the Endless Pack',
    lines: [
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Line one, you are live on The Prancing Wyvern! <breath> Deep breath, champ—what tragic life choice brings you to my booth tonight?',
        pitch: 1.01,
        rate: 1.03,
      },
      {
        speaker: 'Sir Alistair',
        role: 'caller',
        voiceHint: 'bright',
        aiVoiceName: 'Charon',
        accentLabel: 'Posh Knightly British',
        aiVoiceStyle:
          'Indignant upper-crust British knight caller speaking fast and flustered into an astral radio line; theatrical outrage and breathless dignity.',
        text: 'Quirk! <gasp> I meticulously packed forty-two torches, three sacks of ball bearings, two cast-iron skillets, and an emotional-support badger into the Obsidian Vault—and a three-foot kobold still sprinted off with my silver mirror!',
        pitch: 1.08,
        rate: 1.06,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Wait... let me get this straight. <laugh> You marched into an active dungeon carrying three hundred pounds of kitchen hardware?! Alistair, your armor sounded like a cutlery drawer tumbling down a staircase!',
        pitch: 0.98,
        rate: 1.03,
      },
    ],
  },
  {
    id: 'quirk_call_fizzwick',
    stationId: 'radio_ashenveil_talk',
    kind: 'call_in',
    title: 'Line 2 · Fizzwick Ink-Fingers (Trap Guild)',
    lines: [
      {
        speaker: 'Fizzwick Ink-Fingers',
        role: 'caller',
        voiceHint: 'bright',
        aiVoiceName: 'Puck',
        accentLabel: 'Fast New York Gnome Tinker',
        aiVoiceStyle:
          'Fast-talking exasperated New York accented gnome engineer on a call-in line; sharp comic disbelief, expressive inflection.',
        text: 'Quirk! Do you have any idea how insulting modern adventurers are? I spent six weeks calibrating a brass pendulum hallway—six weeks!—and a barbarian strolled down the middle eating a mutton leg!',
        pitch: 1.12,
        rate: 1.07,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Oof, rough Yelp review for the Trap Guild, Fizzwick... <laugh> Wait—did you paint the pressure plates bright crimson again?',
        pitch: 0.96,
        rate: 1.01,
      },
      {
        speaker: 'Fizzwick Ink-Fingers',
        role: 'caller',
        voiceHint: 'bright',
        aiVoiceName: 'Puck',
        accentLabel: 'Fast New York Gnome Tinker',
        aiVoiceStyle:
          'Defensive, rapid New York accented engineer insisting loudly on dungeon safety compliance.',
        text: 'They are heritage danger runes! Guild safety code requires high-visibility brass!',
        pitch: 1.14,
        rate: 1.08,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Mate, every rogue in Waterdeep treats your corridors like an amusement park ride—and charges admission! Spring for camouflaged stone next quarter.',
        pitch: 1.01,
        rate: 1.04,
      },
    ],
  },
  {
    id: 'quirk_call_grunn',
    stationId: 'radio_ashenveil_talk',
    kind: 'call_in',
    title: 'Line 3 · Grunn Boulderchew (Beholder Owner)',
    lines: [
      {
        speaker: 'Grunn Boulderchew',
        role: 'caller',
        voiceHint: 'gravel',
        aiVoiceName: 'Fenrir',
        accentLabel: 'Slow Gravelly Nordic Ogre',
        aiVoiceStyle:
          'Deep slow gravelly Nordic accented ogre gently whispering into a tiny enchanted stone phone; earnest bewildered innocence.',
        text: 'Hey Quirk... <breath> Grunn got small kitchen problem. Last week I found cute floating purple artichoke sleeping in the caldera. Looked lonely, so I carried it home...',
        pitch: 0.86,
        rate: 0.92,
      },
      {
        speaker: 'Grunn Boulderchew',
        role: 'caller',
        voiceHint: 'gravel',
        aiVoiceName: 'Fenrir',
        accentLabel: 'Slow Gravelly Nordic Ogre',
        aiVoiceStyle:
          'Deep gravelly Nordic ogre sounding genuinely panicked as his pet shoots lasers.',
        text: 'Now it grew ten angry eyeballs and shoots green disintegration rays at my wooden spoons whenever supper is five minutes late! <gasp>',
        pitch: 0.88,
        rate: 0.94,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Grunn, you absolute sweetheart, that is not produce—you adopted an adolescent Beholder! <laugh> Toss it three goat shanks, throw a wool blanket over the big central eye, and NEVER ask if your tunic fits!',
        pitch: 1.0,
        rate: 1.03,
      },
    ],
  },
  {
    id: 'quirk_call_lyssandra',
    stationId: 'radio_ashenveil_talk',
    kind: 'call_in',
    title: 'Line 4 · Prof. Lyssandra Vane (Wizard Spire)',
    lines: [
      {
        speaker: 'Prof. Lyssandra Vane',
        role: 'caller',
        voiceHint: 'female',
        aiVoiceName: 'Kore',
        accentLabel: 'Transatlantic Academic Female',
        aiVoiceStyle:
          'Articulate, breathless transatlantic-accented female wizard professor calling from mid-air debris; brisk witty urgency.',
        text: 'Bramwell, thank stars you picked up! Look—I only wanted a faster morning brew, so I cast Haste on my silver tea kettle... <breath>',
        pitch: 1.08,
        rate: 1.04,
      },
      {
        speaker: 'Prof. Lyssandra Vane',
        role: 'caller',
        voiceHint: 'female',
        aiVoiceName: 'Kore',
        accentLabel: 'Transatlantic Academic Female',
        aiVoiceStyle:
          'Stressed, wry academic female sorceress explaining a temporal catastrophe over Earl Grey.',
        text: 'And somehow the temporal feedback hurled my entire stone wizard tower three weeks into next Tuesday! My tabby cat is still locked inside Thursday!',
        pitch: 1.11,
        rate: 1.06,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Hold on, Professor—you tore a hole in Silvermist real estate over Earl Grey?! <laugh> Look on the bright side: nobody can serve your eviction notice until Friday after next!',
        pitch: 1.01,
        rate: 1.02,
      },
    ],
  },
  {
    id: 'quirk_call_vexxil',
    stationId: 'radio_ashenveil_talk',
    kind: 'call_in',
    title: 'Line 5 · Vexxil & The Preachy Dagger',
    lines: [
      {
        speaker: 'Vexxil the Reluctant',
        role: 'caller',
        voiceHint: 'male',
        aiVoiceName: 'Puck',
        accentLabel: 'Sly Dublin Irish Rogue',
        aiVoiceStyle:
          'Hushed, sly Dublin Irish male rogue whispering hurriedly from behind an alleyway barrel; dry ironic annoyance.',
        text: 'Quirk, mate, I got fleeced by a blindfolded peddler. Bought a sleek obsidian dagger, drew it in a quiet alley—and the blade started shouting a twenty-minute sermon on civic honesty!',
        pitch: 0.95,
        rate: 1.01,
      },
      {
        speaker: 'Bramwell Quirk',
        role: 'dj',
        voiceHint: 'male',
        text: 'Oof! Nothing ruins a stealth ambush quite like a knife reciting paladin tax law. <laugh> Leave the sanctimonious cutlery in a fountain and buy quiet steel!',
        pitch: 1.02,
        rate: 1.04,
      },
    ],
  },
  {
    id: 'quirk_ad_mimic_insurance',
    stationId: 'radio_ashenveil_talk',
    kind: 'sponsor_ad',
    title: 'Sponsor · BiteBack Mimic Insurance',
    lines: [
      {
        speaker: 'Merchant Announcer',
        role: 'sponsor',
        voiceHint: 'gravel',
        aiVoiceName: 'Charon',
        accentLabel: 'Punchy Mid-Atlantic Radio Announcer',
        aiVoiceStyle:
          'Slick 1950s mid-Atlantic radio commercial announcer; crisp theatrical persuasion followed by fast cheeky fine-print warning.',
        text: 'Ever reach inside an ornate gilded treasure chest, only to discover sixty razor-sharp teeth attached to an irritable mahogany tongue? <gasp>',
        pitch: 0.95,
        rate: 1.02,
      },
      {
        speaker: 'Merchant Announcer',
        role: 'sponsor',
        voiceHint: 'gravel',
        aiVoiceName: 'Charon',
        accentLabel: 'Punchy Mid-Atlantic Radio Announcer',
        aiVoiceStyle:
          'Fast charismatic mid-Atlantic pitchman delivering rapid comic fine-print terms.',
        text: 'Switch to BiteBack Mimic Insurance today! Covering chewed gauntlets, missing thumbs, and undignified high-pitched shrieks since the Second Calamity. Terms exclude poking chests with your bare nose.',
        pitch: 0.97,
        rate: 1.06,
      },
    ],
  },
  {
    id: 'nightcall_vesper_secrets',
    stationId: 'nightcall_synth',
    kind: 'dj_banter',
    title: 'Vesper Vance · Midnight Synth Check',
    lines: [
      {
        speaker: 'Vesper "Chrome" Vance',
        role: 'dj',
        voiceHint: 'female',
        text: 'You are tuned to eighty-eight point four... Nightcall Synth. <breath> Rain streaking down obsidian glass, neon runes humming softly beneath your boots.',
        pitch: 0.92,
        rate: 0.92,
      },
      {
        speaker: 'Vesper "Chrome" Vance',
        role: 'dj',
        voiceHint: 'female',
        text: 'Keep your collar high, check the ward on your blade... and let this warm analog pulse carry you safely across the next floor.',
        pitch: 0.94,
        rate: 0.91,
      },
    ],
  },
  {
    id: 'nightcall_caller_shadow',
    stationId: 'nightcall_synth',
    kind: 'call_in',
    title: 'Nightcall Listener · The Midnight Courier',
    lines: [
      {
        speaker: 'Midnight Courier',
        role: 'caller',
        voiceHint: 'male',
        aiVoiceName: 'Fenrir',
        accentLabel: 'Weathered Southern Noir Rider',
        aiVoiceStyle:
          'Low, weathered American Southern-drawl noir rider calling in over storm static; weary, poetic warmth.',
        text: 'Vesper... <breath> Riding hard through Emberforge ash storms tonight with two tired horses and a sealed vampire bounty humming in my saddlebag.',
        pitch: 0.91,
        rate: 0.94,
      },
      {
        speaker: 'Midnight Courier',
        role: 'caller',
        voiceHint: 'male',
        aiVoiceName: 'Fenrir',
        accentLabel: 'Weathered Southern Noir Rider',
        aiVoiceStyle:
          'Low Southern-drawl noir rider thanking the late-night host softly.',
        text: 'That Power Glove synth cut kept my hands steady through the canyon ambush. Play something icy for the last ten miles.',
        pitch: 0.93,
        rate: 0.95,
      },
      {
        speaker: 'Vesper "Chrome" Vance',
        role: 'dj',
        voiceHint: 'female',
        text: 'Keep your lantern shuttered, courier... <breath> Dawn waits for nobody in the Ashenveil. This next track is dialed straight into your midnight road.',
        pitch: 0.93,
        rate: 0.91,
      },
    ],
  },
  {
    id: 'nightcall_ad_alchemyst',
    stationId: 'nightcall_synth',
    kind: 'sponsor_ad',
    title: 'Sponsor · Chrome-Elixir 1986',
    lines: [
      {
        speaker: 'Celeste Noir',
        role: 'sponsor',
        voiceHint: 'female',
        aiVoiceName: 'Zephyr',
        accentLabel: 'Sleek Parisian-Synth Commercial Female',
        aiVoiceStyle:
          'Ultra-cool Parisian-accented female synthwave commercial voiceover; silky whisper confidence.',
        text: 'Need to cast three high-tier spells while wearing dark sunglasses inside a pitch-black crypt? Uncork Chrome-Elixir Nineteen Eighty-Six... <breath> zero mana crash, crisp midnight blueberry finish.',
        pitch: 0.96,
        rate: 0.97,
      },
    ],
  },
  {
    id: 'tavern_barnaby_banter',
    stationId: 'waterdeep_tavern',
    kind: 'dj_banter',
    title: 'Barnaby · Flagon & Fang Live',
    lines: [
      {
        speaker: 'Barnaby "Two-Pints" Oak',
        role: 'dj',
        voiceHint: 'gravel',
        text: 'Ho there, travelers! <laugh> Welcome back to one-oh-three point five Waterdeep Tavern Radio, broadcasting from the only booth with a sticky oak floor!',
        pitch: 0.88,
        rate: 0.97,
      },
      {
        speaker: 'Barnaby "Two-Pints" Oak',
        role: 'dj',
        voiceHint: 'gravel',
        text: 'Big round of applause for the paladin at table four who just rolled a natural one trying to wink across the taproom! Someone slide him a honey ale and cue up the fiddles!',
        pitch: 0.9,
        rate: 0.99,
      },
    ],
  },
  {
    id: 'tavern_caller_pip',
    stationId: 'waterdeep_tavern',
    kind: 'call_in',
    title: 'Caller · Pip the Purple-Hatted Gnome',
    lines: [
      {
        speaker: 'Pip the Gnome Bard',
        role: 'caller',
        voiceHint: 'bright',
        aiVoiceName: 'Kore',
        accentLabel: 'Sprightly Welsh Female Troubadour',
        aiVoiceStyle:
          'Cheeky, musical Welsh-accented female gnome bard calling from atop a tavern chandelier; sparkling mischief and glee.',
        text: 'Barnaby darling! Kindly tell the town watch that my floating spectral purple hand was summoned strictly for theatrical applause—and NOT for relocating pickled eggs into my hat! <laugh>',
        pitch: 1.1,
        rate: 1.04,
      },
      {
        speaker: 'Barnaby "Two-Pints" Oak',
        role: 'dj',
        voiceHint: 'gravel',
        text: 'Wait—you nicked seven whole jars?! <laugh> Pip, keep your ghostly fingers off my bar snacks before I lock you inside an empty ale keg! Raise your mugs, folks!',
        pitch: 0.89,
        rate: 0.98,
      },
    ],
  },
  {
    id: 'cathedral_abbess_interlude',
    stationId: 'cathedral_choral',
    kind: 'dj_banter',
    title: 'Abbess Seraphina · Quiet Nave Dispatch',
    lines: [
      {
        speaker: 'Abbess Seraphina',
        role: 'dj',
        voiceHint: 'female',
        text: 'Grace and iron upon your blade. <breath> You are listening to one-oh-one point one Sanctuary Choral.',
        pitch: 1.04,
        rate: 0.9,
      },
      {
        speaker: 'Abbess Seraphina',
        role: 'dj',
        voiceHint: 'female',
        text: 'A gentle sanctuary reminder before descending into the Sunken Abbey... kindly wipe the mire-slime off your greaves at the threshold. Our novice acolytes only mop the nave once a century.',
        pitch: 1.02,
        rate: 0.91,
      },
      {
        speaker: 'Abbess Seraphina',
        role: 'dj',
        voiceHint: 'female',
        text: 'May the sacred choir steady your breath—and replenish your mana—against what waits below.',
        pitch: 1.05,
        rate: 0.89,
      },
    ],
  },
  {
    id: 'isekai_kaito_hype',
    stationId: 'isekai_overdrive',
    kind: 'dj_banter',
    title: 'Kaito Flash · Boss Opening Hype',
    lines: [
      {
        speaker: 'Kaito Flash',
        role: 'dj',
        voiceHint: 'bright',
        text: 'Yo, delvers! One-oh-seven point seven Tokyo Rift Overdrive coming in blazing hot! Boss doors dead ahead—do NOT blink!',
        pitch: 1.08,
        rate: 1.07,
      },
      {
        speaker: 'Kaito Flash',
        role: 'dj',
        voiceHint: 'bright',
        text: 'Remember the sacred rule of the fifth floor: <breath> if you do not shout the name of your ultimate attack, it deals half damage! Uncork a mana phial and shatter your limits!',
        pitch: 1.1,
        rate: 1.08,
      },
    ],
  },
];

export interface EpicTrack {
  id: string;
  scene: MusicScene;
  category: TrackCategory;
  stationId: RadioStationId;
  categoryLabel: string;
  title: string;
  subtitle: string;
  bpm: number;
  rootMidi: number;
  scaleIntervals: number[];
  modeLabel: string;
  mood: string;
  style: OrchestrationStyle;
  chords: number[][];
  melody: number[]; // semitone offsets (-99 = rest)
  hasVocals?: boolean;
  vocalLead?: 'soprano' | 'tenor' | 'anime_lead' | 'bard_baritone' | 'choral_choir';
  vocalistName?: string;
  lyrics?: string[];
  audioUrl?: string;
  audioStartSec?: number;
}

type RawEpicTrack = Omit<EpicTrack, 'stationId'> & { stationId?: RadioStationId };

const RAW_SOUNDTRACK_CATALOG: RawEpicTrack[] = [
  // ── I. CRITICAL ROLE INSPIRED CAMPAIGN ANTHEMS ──
  {
    id: 'cr_your_turn_to_roll',
    scene: 'guild',
    category: 'critical_role',
    categoryLabel: 'Critical Role',
    title: 'Your Turn to Roll (Campaign Overture)',
    subtitle: 'Critical Role inspired anthem — heroic lead singing, war drums & party choir',
    bpm: 112,
    rootMidi: 50,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'D Minor Heroic',
    mood: 'critical role anthem',
    style: 'vocal_anthem',
    hasVocals: true,
    audioUrl: '/audio/kraghammer_campaign.mp3',
    vocalLead: 'tenor',
    vocalistName: 'Exandria Campaign Choir & Garrick the Lore-Singer',
    chords: [
      [0, 7, 12, 15, 19],
      [-5, 2, 7, 12, 17],
      [-3, 4, 8, 15, 20],
      [-2, 5, 10, 14, 19],
    ],
    melody: [12, 12, 15, 17, 19, 19, 17, 15, 14, 14, 15, 17, 15, 14, 12, -99],
    lyrics: [
      'The shadows fall upon the stone, our path is forged in blood and bone...',
      'Draw your blade and cast the dice, no glory won without a price!',
      'Rise together, stand or fall—it is your turn to heed the call!',
      'Emberhearth! The die is cast, through the rift we ride at last!',
    ],
  },
  {
    id: 'cr_whitestone_requiem',
    scene: 'dungeon',
    category: 'critical_role',
    categoryLabel: 'Critical Role',
    title: 'Whitestone Sun-Tree Requiem',
    subtitle: 'Sweeping Exandrian campaign vocals & dramatic orchestral strings',
    bpm: 118,
    rootMidi: 52,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'E Minor Campaign',
    mood: 'critical role campaign',
    style: 'vocal_anthem',
    hasVocals: true,
    audioUrl: '/audio/whitestone_critical_role.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Whitestone Sanctuary Chorale',
    chords: [
      [0, 7, 12, 15, 19],
      [3, 10, 15, 19, 22],
      [-2, 5, 10, 14, 17],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 15, 19, 22, 24, 22, 19, 15, 17, 19, 22, 24, 22, 19, 15, 12],
    lyrics: [
      'Through Whitestone streets the bells proclaim, the righteous wrath that breaks the chain!',
      'By the Sun Tree standing tall, the tyrants break and tyrants fall!',
      'Raise the banner, strike the pyre, our vengeance burns with holy fire!',
      'Stand as one against the night, until the darkness yields to light!',
    ],
  },
  {
    id: 'cr_scanlan_bigbys_hand',
    scene: 'guild',
    category: 'critical_role',
    categoryLabel: 'Critical Role',
    title: "Bigby's Purple Hand (Scanlan's Tavern Ballad)",
    subtitle: 'Cheeky Scanlan Shorthalt drinking song — lute jigs, tavern claps & shameless verses',
    bpm: 126,
    rootMidi: 55,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
    modeLabel: 'G Mixolydian Bard',
    mood: 'comical drinking song',
    style: 'vocal_tavern_bard',
    hasVocals: true,
    audioUrl: '/audio/tavern_folk.mp3',
    audioStartSec: 46,
    vocalLead: 'bard_baritone',
    vocalistName: 'Tabletop Folk Ensemble & Tavern Chorus',
    chords: [
      [0, 7, 12, 16, 19],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 11, 14],
      [0, 7, 12, 16, 19],
    ],
    melody: [12, 16, 19, 19, 21, 19, 16, 14, 12, 14, 16, 19, 14, 12, 7, -99],
    lyrics: [
      'Oh I seduced the pit-fiend, I stole the duke’s best spoon, then high-fived a goblin with Bigby’s Hand at noon!',
      'Pour the ale, ring the bell, every crit’s a miracle—and every Nat 1’s someone else’s fault as well!',
      'Purple velvet doublet and a shameless little grin, if charisma rolls a twenty then the tavern keepers win!',
      'So clink your sticky tankards till the paladin complains—Grog is arm-wrestling an owlbear once again!',
    ],
  },
  {
    id: 'cr_scanlan_nat_one_ale',
    scene: 'guild',
    category: 'critical_role',
    categoryLabel: 'Critical Role',
    title: "Nat 1 at the Flagon & Fang (Drinking Song)",
    subtitle: 'Rowdy tavern folk ballad — pre-recorded acoustic vocal harmonies & lute',
    bpm: 120,
    rootMidi: 53,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
    modeLabel: 'F Mixolydian Frolic',
    mood: 'rowdy bard comedy',
    style: 'vocal_tavern_bard',
    hasVocals: true,
    audioUrl: '/audio/ballad_of_waterdeep.mp3',
    audioStartSec: 54,
    vocalLead: 'bard_baritone',
    vocalistName: 'The Flagon & Fang Folk Choir',
    chords: [
      [0, 7, 12, 16, 19],
      [-5, 2, 7, 12, 16],
      [-7, 0, 5, 9, 12],
      [-2, 5, 10, 14, 19],
    ],
    melody: [12, 14, 16, 14, 12, 19, 17, 16, 14, 16, 19, 21, 19, 16, 14, -99],
    lyrics: [
      'I rolled a sneaky twenty—straight onto a bear trap’s nose! Now my enchanted boots are oozing goblin toes!',
      'Bartender refill my tankard, put it on Vex’s tab—while Thorne pretends he didn’t kiss that mimic slab!',
      'Cast a glowing purple illusion, yell a terribly rhyming cue—if the dragon doesn’t laugh, we run right out the flue!',
      'Raise a frothy goblet to disastrous dungeon stealth—may our terrible decisions never hurt our hit-point health!',
    ],
  },

  // ── II. DUNGEONS & DRAGONS INSPIRED REALMS & WATERDEEP BALLADS ──
  {
    id: 'dnd_ballad_of_waterdeep',
    scene: 'guild',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: 'Ballad of Waterdeep',
    subtitle: 'D&D Forgotten Realms troubadour ballad with authentic baritone vocals & lute',
    bpm: 96,
    rootMidi: 55,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
    modeLabel: 'G Mixolydian Folk',
    mood: 'd&d bard ballad',
    style: 'vocal_tavern_bard',
    hasVocals: true,
    audioUrl: '/audio/ballad_of_waterdeep.mp3',
    vocalLead: 'bard_baritone',
    vocalistName: 'Barnaby the Red & Waterdeep Bards',
    chords: [
      [0, 7, 12, 16, 19],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 14, 19],
      [0, 7, 12, 16, 19],
    ],
    melody: [12, 14, 16, 19, 17, 16, 14, 12, 14, 16, 14, 12, 9, 12, 14, -99],
    lyrics: [
      'Pour another flagon high, for the brave who never die!',
      'With a shattered shield and a rusted crest, we gave the ancient dragon no rest!',
      'Sing of gold and dungeons deep, where the forgotten kings still sleep!',
      'Drink to the party bold tonight, until the morning brings the light!',
    ],
  },
  {
    id: 'dnd_battle_of_waterdeep_choir',
    scene: 'combat',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: 'Battle of Waterdeep (War Chorus)',
    subtitle: 'Pre-recorded Renaissance battle choir ("La Guerre") — rallying human voices, horns & war cries',
    bpm: 132,
    rootMidi: 53,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
    modeLabel: 'F Lydian Battle Chorus',
    mood: 'waterdeep battle vocals',
    style: 'vocal_anthem',
    hasVocals: true,
    audioUrl: '/audio/la_guerre_battle_choir.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Waterdeep City Watch Polyphonic Choir',
    chords: [
      [0, 7, 12, 16, 19],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 11, 14],
      [0, 7, 12, 16, 19],
    ],
    melody: [12, 16, 19, 19, 17, 16, 14, 12, 16, 19, 21, 19, 17, 16, 14, 12],
    lyrics: [
      'Sound the brass along the high bastion wall, Waterdeep answers the war-horn call!',
      'Stand shoulder to shoulder, lift banner and spear—let the raiding host tremble in fear!',
      'Drums thunder across the Dock Ward stone, no guild blade fights this night alone!',
      'Cry victory! Break their vanguard line—until the dawn stars brightly shine!',
    ],
  },
  {
    id: 'dnd_tourdion_waterdeep_ale',
    scene: 'guild',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: 'Tourdion: Claret of Waterdeep (Choral Drinking Song)',
    subtitle: 'Pre-recorded 4-part human vocal choir singing the classic Renaissance wine & tavern ballad',
    bpm: 124,
    rootMidi: 50,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'D Dorian Tavern Choir',
    mood: 'waterdeep choral drinking song',
    style: 'vocal_tavern_bard',
    hasVocals: true,
    audioUrl: '/audio/tourdion_tavern_choir.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Harmonica Vocal Ensemble (Waterdeep Choir)',
    chords: [
      [0, 7, 12, 15, 19],
      [-2, 5, 10, 14, 17],
      [-4, 3, 10, 14, 19],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 14, 15, 17, 15, 14, 12, 10, 12, 14, 15, 14, 12, 10, 12, -99],
    lyrics: [
      'Quand je bois du vin clairet, tout tourne au cabaret—spin the tavern round in Waterdeep tonight!',
      'Pour the red vintage and roast the savory boar, leave all your dungeon bruises by the door!',
      'Four voices rising above the crackling oak hearth, singing the finest drinking song on earth!',
      'Drink deep my companions, tomorrow we delve again—here’s to stout hearts and ruby-red cheer!',
    ],
  },
  {
    id: 'dnd_pastime_good_company',
    scene: 'guild',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: 'Pastime with Good Company (Guild Feast)',
    subtitle: 'Pre-recorded live human chorale performing the spirited Tudor tavern & fellowship anthem',
    bpm: 110,
    rootMidi: 55,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'G Dorian Fellowship',
    mood: 'waterdeep tavern choir',
    style: 'vocal_tavern_bard',
    hasVocals: true,
    audioUrl: '/audio/pastime_good_company.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'DWS Chorale & Waterdeep Minstrels',
    chords: [
      [0, 7, 12, 15, 19],
      [-2, 5, 10, 14, 19],
      [3, 10, 15, 19, 22],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 14, 15, 14, 12, 10, 12, 14, 15, 17, 15, 14, 12, 10, 7, -99],
    lyrics: [
      'Pastime with good company, I love and shall until I die—grudge who lust, but none deny!',
      'To hunt, to sing, to dance beside the Yawning Portal stair, with stout allies who banish care!',
      'Company with honesty is virtue, vice to flee—good fellowship guides our guild across the sea!',
      'Raise up the song until the rafters echo clear, no brighter band of heroes gathers here!',
    ],
  },
  {
    id: 'dnd_yawning_portal_hearth',
    scene: 'guild',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: 'Yawning Portal Hearthfire',
    subtitle: 'Rousing D&D tavern ballad with choral tankard chants & acoustic strings',
    bpm: 104,
    rootMidi: 52,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
    modeLabel: 'E Dorian Tavern',
    mood: 'tavern folk singing',
    style: 'vocal_tavern_bard',
    hasVocals: true,
    audioUrl: '/audio/tavern_folk.mp3',
    vocalLead: 'bard_baritone',
    vocalistName: 'Emberhearth Tavern Troupe',
    chords: [
      [0, 7, 15, 19, 22],
      [-4, 3, 11, 14, 19],
      [3, 10, 15, 19, 26],
      [-2, 5, 14, 17, 21],
    ],
    melody: [12, 14, 15, 19, 17, 15, 14, -99, 10, 12, 14, 15, 14, 12, 7, -99],
    lyrics: [
      'Clink your tankards, hoist them grand, to the boldest delvers in the land!',
      'Roaring fire and foaming ale, listen closely to our tale!',
      'From Oakhaven to Silvermist peak, we conquer monsters that we seek!',
      'A warm hearth welcomes all who roam, in Emberhearth you have a home!',
    ],
  },
  {
    id: 'dnd_heroes_return_waterdeep',
    scene: 'guild',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: "Heroes' Return to Waterdeep",
    subtitle: 'Triumphant D&D campaign return ballad — warm horns, folk strings & guild fanfare',
    bpm: 98,
    rootMidi: 53,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 11],
    modeLabel: 'F Major Heroic',
    mood: 'waterdeep triumph',
    style: 'vocal_anthem',
    hasVocals: false,
    audioUrl: '/audio/heroes_return_ballad.mp3',
    vocalistName: 'Tabletop RPG Music Orchestral Ensemble',
    chords: [
      [0, 7, 12, 16, 19],
      [-5, 2, 7, 11, 14],
      [-3, 4, 9, 12, 16],
      [-7, 0, 5, 9, 12],
    ],
    melody: [12, 14, 16, 19, 21, 19, 16, 14, 12, 16, 19, 24, 21, 19, 16, -99],
  },
  {
    id: 'dnd_colosseum_gladiators',
    scene: 'combat',
    category: 'dnd_realms',
    categoryLabel: 'D&D Realms',
    title: 'Gladiators of the Abyssal Ring',
    subtitle: 'D&D arena battle choir with thunderous war drums & heroic brass',
    bpm: 126,
    rootMidi: 48,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'C Minor Gladiator',
    mood: 'd&d battle choir',
    style: 'vocal_anthem',
    hasVocals: true,
    audioUrl: '/audio/battle_gladiators.mp3',
    vocalLead: 'tenor',
    vocalistName: 'Gladiator War Choir',
    chords: [
      [0, 7, 12, 15, 19],
      [-4, 3, 8, 15, 20],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 15, 19, 20, 19, 17, 15, 14, 17, 19, 22, 19, 17, 14, 12, -99],
    lyrics: [
      'Morituri te salutant! Strike for the golden crown!',
      'Steel upon the colosseum stone, no champion backs down!',
      'Roll for initiative, let steel and fury roar!',
      'Glory to the adventurers upon the crimson floor!',
    ],
  },

  // ── III. ETHEREAL & SACRED CHORAL COMPOSITIONS ──
  {
    id: 'choral_ave_verum_corpus',
    scene: 'title',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Ave Verum Corpus (Sanctuary Choir)',
    subtitle: 'Authentic human vocal polyphony by Stile Antico — luminous sacred Renaissance choir',
    bpm: 52,
    rootMidi: 55,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'G Minor Sacred',
    mood: 'sacred polyphonic choir',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/ave_verum_chorus.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Stile Antico Vocal Ensemble',
    chords: [
      [0, 7, 12, 15, 19],
      [-2, 5, 10, 14, 19],
      [-4, 3, 10, 15, 22],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 15, 14, 12, -99, 15, 17, 19, 17, 15, 14, -99, 12, 10, 12, -99],
    lyrics: [
      'Ave verum corpus, natum de Maria Virgine...',
      'Vere passum, immolatum in cruce pro homine...',
      'Miserere mei, miserere nobis in the quiet starlit nave...',
      'O dulcis, o pie, o sanctum lumen in aeternum...',
    ],
  },
  {
    id: 'choral_cantique_sacred_choir',
    scene: 'title',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Cantique de Jean Racine (Cathedral Choir)',
    subtitle: 'Pre-recorded mixed cathedral choir & organ — soaring ethereal French sacred hymn',
    bpm: 60,
    rootMidi: 49,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 11],
    modeLabel: 'Db Major Celestial',
    mood: 'ethereal cathedral',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/cantique_sacred_choir.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Cathedral Chamber Choir & Organ',
    chords: [
      [0, 7, 12, 16, 19],
      [-3, 4, 9, 12, 16],
      [5, 12, 16, 19, 24],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 14, 16, 19, -99, 17, 16, 14, 12, -99, 11, 12, 16, 14, 12, -99],
    lyrics: [
      'Verbe égal au Très-Haut, notre unique espérance...',
      'Jour éternel de la terre et des cieux, de la paisible nuit nous rompons le silence...',
      'Répands sur nous le feu de ta grâce puissante, que tout l’enfer fuie au son de ta voix...',
      'Daigne jeter les yeux sur ce peuple fidèle, qui chante à jamais ta céleste gloire...',
    ],
  },
  {
    id: 'choral_caligaverunt_crypts',
    scene: 'dungeon',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Caligaverunt: Tenebrae of the Ruins',
    subtitle: 'Haunting live human cathedral choir (Victoria) — grim sacred lament for dark ossuaries',
    bpm: 48,
    rootMidi: 45,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'A Minor Tenebrae',
    mood: 'dark sacred crypt choir',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/caligaverunt_cathedral.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Sanctuary Tenebrae Choir',
    chords: [
      [0, 7, 12, 15, 19],
      [-4, 3, 10, 14, 19],
      [-5, 2, 7, 12, 17],
      [-7, 0, 5, 8, 12],
    ],
    melody: [12, 14, 15, 12, -99, 10, 12, 14, 10, -99, 8, 10, 12, 10, 8, -99],
    lyrics: [
      'Caligaverunt oculi mei a fletu meo...',
      'Attendite et videte si est dolor sicut dolor meus...',
      'Through shadowed vaults and ancient bone, the silent candles weep...',
      'O vos omnes qui transitis per viam, keep vigil in the deep...',
    ],
  },
  {
    id: 'choral_salve_regina',
    scene: 'dungeon',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Salve Regina (Astral Abbey Voices)',
    subtitle: 'Pre-recorded live choir (Les Petits Chanteurs de Passy) — pure soaring soprano & abbey chant',
    bpm: 56,
    rootMidi: 50,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'D Dorian Abbey',
    mood: 'pure angelic chant',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/salve_regina_choir.mp3',
    vocalLead: 'soprano',
    vocalistName: 'Les Petits Chanteurs de Passy',
    chords: [
      [0, 7, 12, 15, 22],
      [-2, 5, 10, 14, 19],
      [-4, 3, 10, 15, 22],
      [-5, 2, 7, 14, 19],
    ],
    melody: [12, 14, 15, 17, 15, 14, 12, -99, 10, 12, 14, 15, 14, 12, 10, -99],
    lyrics: [
      'Salve Regina, Mater misericordiae, vita, dulcedo et spes nostra...',
      'Ad te clamamus exsules, through sunken stone and midnight mist...',
      'Illos tuos misericordes oculos ad nos converte...',
      'O clemens, o pia, o dulcis stella maris...',
    ],
  },
  {
    id: 'choral_song_of_the_elves',
    scene: 'title',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Song of the Silver Spire',
    subtitle: 'Ethereal high-soprano singing, elven choir & shimmering Celtic harp',
    bpm: 54,
    rootMidi: 48,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'C Dorian Sacred',
    mood: 'ethereal soprano',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/song_of_the_elves.mp3',
    vocalLead: 'soprano',
    vocalistName: 'Lady Lunaria & Sanctuary Chorale',
    chords: [
      [0, 7, 12, 15, 22],
      [-2, 5, 10, 14, 19],
      [-4, 3, 10, 15, 22],
      [-5, 2, 7, 14, 19],
    ],
    melody: [12, 15, 19, -99, 17, 15, 14, -99, 12, 14, 15, -99, 10, 12, 14, -99],
    lyrics: [
      'Aeterna stella, dona nobis requiem in astris...',
      'O lux caelestis, guide our spirits through the mist...',
      'Sanctum sanctum, ancient guardians watch the deep...',
      'Until the dawn awakes the fallen from their sleep...',
    ],
  },

  // ── ETHEREAL LORD OF THE RINGS INSPIRED COMPOSITIONS ──
  {
    id: 'lotr_lothlorien_golden_wood',
    scene: 'guild',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Lothlórien: Hymn of the Golden Wood',
    subtitle: 'Ethereal Sindarin elven vocalise, shimmering golden harp arpeggios & starlight choir',
    bpm: 50,
    rootMidi: 54,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'F# Aeolian Elven',
    mood: 'ethereal elven sanctuary',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '',
    vocalLead: 'soprano',
    vocalistName: 'Lady Galadriel & Golden Wood Chorale',
    stationId: 'cathedral_choral',
    chords: [
      [0, 7, 12, 15, 22],
      [-2, 5, 10, 14, 19],
      [-4, 3, 10, 15, 22],
      [-5, 2, 7, 14, 19],
    ],
    melody: [12, 15, 17, 19, -99, 17, 15, 14, 12, -99, 10, 12, 15, 14, 12, -99],
    lyrics: [
      'I Ambar hen... silivren penna míriel o menel aglar elenath...',
      'Beneath the golden mallorn boughs, the whispers of the elder stars awaken...',
      'Ai! laurië lantar lassi súrinen, in golden twilight time stands still...',
      'Rest now, ring-bearer, no shadow enters where the white lady walks...',
    ],
  },
  {
    id: 'lotr_rivendell_evening_star',
    scene: 'title',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Rivendell: Haven of the Evening Star',
    subtitle: 'Serene Celtic harp, solo soprano & tranquil waterfalls of the Last Homely House',
    bpm: 56,
    rootMidi: 50,
    scaleIntervals: [0, 2, 4, 6, 7, 9, 11],
    modeLabel: 'D Lydian Celestial',
    mood: 'peaceful starlit sanctuary',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '',
    vocalLead: 'soprano',
    vocalistName: 'Elrond’s Chamber Chorale & Silver Flutes',
    stationId: 'cathedral_choral',
    chords: [
      [0, 7, 12, 16, 22],
      [-3, 4, 9, 12, 16],
      [5, 12, 16, 19, 24],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 14, 16, 19, -99, 18, 16, 14, 12, -99, 11, 12, 16, 14, 12, -99],
    lyrics: [
      'A Elbereth Gilthoniel, silivren penna míriel from starlit eaves afar...',
      'Soft falls the evening light upon the whispering waters of Imladris...',
      'O star of the evening, shine on our perilous road with gentle grace...',
      'Here is peace, traveler, until the breaking of the world...',
    ],
  },
  {
    id: 'lotr_moria_khazad_dum',
    scene: 'dungeon',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Khazad-dûm: Pillars of the Deep',
    subtitle: 'Resonant low dwarven choral chants, cathedral reverb & ancient stone cavern echoes',
    bpm: 46,
    rootMidi: 43,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'G Minor Phrygian Deep',
    mood: 'ancient colossal stone halls',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '',
    vocalLead: 'choral_choir',
    vocalistName: 'Dwarven Ancestral Choir of Moria',
    stationId: 'cathedral_choral',
    chords: [
      [0, 7, 12, 15, 19],
      [-2, 5, 10, 14, 19],
      [-4, 3, 10, 14, 19],
      [-5, 2, 7, 12, 17],
    ],
    melody: [12, 10, 8, 7, -99, 8, 10, 12, 15, 14, 12, -99, 7, 8, 10, -99],
    lyrics: [
      'The world was young, the mountains green, no stain yet on the Moon was seen...',
      'A king he was on carven throne, in many-pillared halls of stone...',
      'Baruk Khazâd! Khazâd ai-mênu! Through dark subterranean vaults we hold...',
      'Unfathomed deep the shadows sleep, where ancient dwarven hammers ring no more...',
    ],
  },
  {
    id: 'lotr_grey_havens_valinor',
    scene: 'guild',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'The Grey Havens: White Ships of the West',
    subtitle: 'Bittersweet ethereal farewell chorale, crystal chimes & rolling ocean swell of the Undying Lands',
    bpm: 52,
    rootMidi: 46,
    scaleIntervals: [0, 2, 4, 5, 7, 9, 10],
    modeLabel: 'Bb Lydian Departure',
    mood: 'transcendent peaceful farewell',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '',
    vocalLead: 'soprano',
    vocalistName: 'Círdan’s Coastal Ensemble & Sanctuary Sopranos',
    stationId: 'cathedral_choral',
    chords: [
      [0, 7, 12, 16, 19],
      [-3, 4, 9, 12, 16],
      [5, 12, 16, 21, 24],
      [-5, 2, 7, 12, 16],
    ],
    melody: [12, 14, 16, 19, 21, 19, 16, -99, 14, 16, 19, 16, 14, 12, 11, -99],
    lyrics: [
      'Lay down your sweet and weary head, the night is falling, you have come to journey’s end...',
      'White shores are calling, you and I will meet again beneath the starlit sky...',
      'All shall fade, but beyond the western sea a greener country waits under a swift sunrise...',
      'Namárië... sail into the light, where sorrow turns to eternal joy...',
    ],
  },
  {
    id: 'choral_world_song',
    scene: 'title',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'The World Song (Celestial Choir)',
    subtitle: 'Expansive ethereal choral harmonies & resonant cathedral reverberation',
    bpm: 58,
    rootMidi: 48,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'C Minor Choral',
    mood: 'celestial choir',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/the_world_song.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'The World Choir of Emberhearth',
    chords: [
      [0, 7, 12, 15, 19],
      [-4, 3, 10, 15, 22],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 14, 19],
    ],
    melody: [12, 15, 19, 17, 15, 14, 12, -99, 10, 12, 15, 17, 19, -99, 15, -99],
    lyrics: [
      'Hear the ancient song of earth, the cosmic womb that gave us birth...',
      'Through endless rifts the stars descend, a hymn of glory without end...',
      'O delvers walk the sacred floor, beyond the gates of evermore...',
      'In harmony our souls unite, bathed in eternal astral light...',
    ],
  },
  {
    id: 'choral_machina_angelica',
    scene: 'dungeon',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Machina Angelica',
    subtitle: 'Haunting cathedral soprano & sacred Latin choir echoing through sunken vaults',
    bpm: 50,
    rootMidi: 45,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'A Aeolian Angelic',
    mood: 'sacred cathedral',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/machina_angelica.mp3',
    vocalLead: 'soprano',
    vocalistName: 'Cathedral Chorale & Soprano Angelica',
    chords: [
      [0, 7, 12, 15, 22],
      [-4, 3, 10, 14, 19],
      [5, 12, 17, 20, 26],
      [-5, 2, 7, 12, 17],
    ],
    melody: [12, 15, 19, 17, 15, 14, 12, -99, 8, 10, 12, 15, 14, 12, 7, -99],
    lyrics: [
      'Veni sancte spiritus, in profundis lachrymosa...',
      'Through ancient crypts of obsidian, our sacred vow shall stand...',
      'Dona nobis requiem, illuminate this dark land...',
      'Gloria in excelsis, the dawn shall rise again...',
    ],
  },
  {
    id: 'choral_sacred_dreaming_spheres',
    scene: 'title',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Sacred Space Among Dreaming Spheres',
    subtitle: 'Ethereal sanctuary voices, temple chimes & shimmering astral harmonics',
    bpm: 52,
    rootMidi: 50,
    scaleIntervals: [0, 2, 4, 7, 9],
    modeLabel: 'D Celestial Pentatonic',
    mood: 'ethereal sanctuary',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/sacred_dreaming_spheres.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Sanctuary Choir of the Dreaming Spheres',
    chords: [
      [0, 7, 12, 16, 19],
      [-2, 5, 10, 14, 19],
      [5, 12, 16, 19, 24],
      [-5, 2, 7, 12, 16],
    ],
    melody: [12, 16, 19, 14, -99, 12, 14, 16, 19, -99, 21, 19, 16, 14, 12, -99],
    lyrics: [
      'Among the dreaming spheres the ancient sanctuary sleeps in silver light...',
      'Sacred echoes drift across flooded arches in the velvet night...',
      'Breathe in stillness before the descent into forgotten ruins...',
      'Let the astral hymn guard every step through shadow and stone...',
    ],
  },
  {
    id: 'choral_elven_oath',
    scene: 'dungeon',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'The Elven Oath',
    subtitle: 'Reverent sylvan & sacred sanctuary choir beneath moonlit stone arches',
    bpm: 56,
    rootMidi: 48,
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'C Dorian Sacred',
    mood: 'elven sacred choir',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/elven_oath_choir.mp3',
    vocalLead: 'soprano',
    vocalistName: 'Silvermist Elven Choir',
    chords: [
      [0, 7, 12, 15, 22],
      [-4, 3, 10, 15, 22],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 12, 17],
    ],
    melody: [12, 14, 15, 19, -99, 17, 15, 14, 12, -99, 10, 12, 15, 14, 12, -99],
    lyrics: [
      'By root and starlight, the ancient oath remains unbroken...',
      'Sacred vows carved deep into decaying temple stone...',
      'Walk gently where forgotten guardians whisper in the dark...',
      'Dawn remembers every promise made beneath the silver spire...',
    ],
  },
  {
    id: 'choral_hallowed_lands',
    scene: 'dungeon',
    category: 'ethereal_choral',
    categoryLabel: 'Ethereal & Choral',
    title: 'Hallowed Lands of the Sunken Abbey',
    subtitle: 'Sacred cathedral organ, deep sanctuary voices & echoing gothic stone',
    bpm: 54,
    rootMidi: 45,
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'A Minor Cathedral',
    mood: 'hallowed abbey choir',
    style: 'vocal_ethereal_choir',
    hasVocals: true,
    audioUrl: '/audio/hallowed_lands_choir.mp3',
    vocalLead: 'choral_choir',
    vocalistName: 'Drowned Abbey Sanctuary Choir',
    chords: [
      [0, 7, 12, 15, 19],
      [-4, 3, 10, 14, 19],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 12, 17],
    ],
    melody: [12, 15, 17, 19, -99, 15, 14, 12, 10, -99, 8, 10, 12, 14, 12, -99],
    lyrics: [
      'Hallowed stones beneath dark tidewaters hold the ancient psalm...',
      'Candlelight trembles across mossy pillars and sunken choir stalls...',
      'Raise a solemn hymn for fallen knights of the first watch...',
      'Even in ruin, the sacred choir sings beyond the veil...',
    ],
  },

  // ── IV. ANIME-STYLE ISEKAI & ACTION THEMES (INSTRUMENTAL) ──
  {
    id: 'anime_astral_ignition',
    scene: 'title',
    category: 'anime_themes',
    stationId: 'isekai_overdrive',
    categoryLabel: 'Anime Themes',
    title: 'Hikari no Horizon (Anime OP Instrumental)',
    subtitle: 'Soaring isekai anime OP — J-Rock lead synth, sparkling piano arps & dramatic strings',
    bpm: 138,
    rootMidi: 54, // F#3
    scaleIntervals: [0, 2, 4, 6, 7, 9, 11],
    modeLabel: 'F# Major Anime OP',
    mood: 'anime isekai opening',
    style: 'anime_op_rock',
    hasVocals: false,
    chords: [
      [0, 7, 12, 16, 19],
      [-5, 2, 7, 11, 14],
      [-3, 4, 9, 12, 16],
      [-7, 0, 5, 9, 12],
    ],
    melody: [12, 16, 19, 23, 24, 23, 19, 16, 19, 21, 23, 24, 21, 19, 16, -99],
  },
  {
    id: 'anime_crimson_eclipse',
    scene: 'combat',
    category: 'anime_themes',
    stationId: 'isekai_overdrive',
    categoryLabel: 'Anime Themes',
    title: 'Crimson Eclipse Overdrive (Sakuga Instrumental)',
    subtitle: 'High-stakes anime climax battle theme with blazing J-rock riffs & driving drums',
    bpm: 142,
    rootMidi: 52, // E3
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'E Minor Sakuga',
    mood: 'anime boss clash',
    style: 'anime_op_rock',
    hasVocals: false,
    chords: [
      [0, 7, 12, 15, 19],
      [3, 10, 15, 19, 22],
      [-2, 5, 10, 14, 17],
      [-5, 2, 7, 11, 14],
    ],
    melody: [12, 15, 19, 22, 24, 22, 19, 15, 17, 19, 22, 24, 26, 24, 22, 19],
  },

  // ── V. POWER GLOVE ("SECRETS" PLAYLIST) & DEVIL MAY CRY DARKSYNTH ──
  {
    id: 'pg_secrets_neon_catacombs',
    scene: 'dungeon',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / Secrets Synth',
    title: 'Secrets of the Neon Abyss (Power Glove Style)',
    subtitle: 'Hypnotic "Secrets" feat. Ella Thompson vibe — pulsing analog sub-arps, glassy FM bells & moody pads',
    bpm: 102,
    rootMidi: 45, // A2
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'A Minor Analog Noir',
    mood: 'power glove secrets',
    style: 'power_glove_secrets',
    chords: [
      [0, 7, 12, 15, 19],
      [-4, 3, 8, 12, 19],
      [3, 10, 15, 19, 24],
      [-2, 5, 10, 14, 19],
    ],
    melody: [12, -99, 15, 19, 17, -99, 15, 14, 12, -99, 10, 12, 15, -99, 14, -99],
  },
  {
    id: 'pg_midnight_veil_ella',
    scene: 'guild',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / Secrets Synth',
    title: 'Midnight Veil (Secrets feat. Ella Echo Tribute)',
    subtitle: 'Lush nocturnal Juno arps, dreamy soprano synth-vocal hook & nostalgic 80s neon warmth',
    bpm: 104,
    rootMidi: 43, // G2
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'G Minor Midnight Synth',
    mood: 'secrets synthwave vocal',
    style: 'power_glove_secrets',
    hasVocals: true,
    vocalLead: 'soprano',
    vocalistName: 'Vesper Synth & Ella Echo Harmonic',
    chords: [
      [0, 7, 12, 15, 19],
      [-5, 2, 7, 12, 17],
      [-4, 3, 10, 14, 19],
      [-2, 5, 10, 14, 19],
    ],
    melody: [15, -99, 19, 17, 15, 14, -99, 12, 15, -99, 19, 22, 19, 17, 15, -99],
    lyrics: [
      'Hold your breath beneath the silver streetlights as the midnight tape rewinds...',
      'Secrets echoing across the harbor in soft analog neon...',
      'We kept the lanterns burning in the velvet haze until dawn...',
      'Drift through the quiet static where forgotten melodies belong...',
    ],
  },
  {
    id: 'pg_glass_rain_whitestone',
    scene: 'dungeon',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / Secrets Synth',
    title: 'Glass Rain Over Whitestone (Analog Noir)',
    subtitle: 'Melancholic "Secrets"-style midnight synth — crystalline plucks, gated reverb snare & warm sub-pulse',
    bpm: 96,
    rootMidi: 49, // C#3
    scaleIntervals: [0, 2, 3, 5, 7, 8, 11],
    modeLabel: 'C# Minor Cassette',
    mood: 'analog rain synthwave',
    style: 'power_glove_secrets',
    hasVocals: true,
    vocalLead: 'soprano',
    vocalistName: 'Nightcall Analog Ensemble',
    chords: [
      [0, 7, 12, 15, 19],
      [3, 10, 15, 19, 22],
      [-4, 3, 8, 12, 19],
      [-2, 5, 10, 14, 17],
    ],
    melody: [12, 15, -99, 19, 17, 15, -99, 14, 12, 14, 15, -99, 17, 15, 14, -99],
    lyrics: [
      'Raindrops trace glowing circuits over wet cobblestones...',
      'Every secret kept behind locked doors hums in minor chords...',
      'Warm synthesizer haze drifting through the quiet night...',
      'Follow the glowing horizon past the sleeping bastion walls...',
    ],
  },
  {
    id: 'pg_velvet_rewind_1986',
    scene: 'title',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / Secrets Synth',
    title: 'Velvet Rewind 1986 (Retro Highway)',
    subtitle: 'VHS dreamwave & dreamy retro pads in the lineage of Power Glove "Secrets"',
    bpm: 108,
    rootMidi: 48, // C3
    scaleIntervals: [0, 2, 3, 5, 7, 8, 10],
    modeLabel: 'C Minor Dreamwave',
    mood: 'vhs retro synth',
    style: 'power_glove_secrets',
    chords: [
      [0, 7, 12, 15, 19],
      [-4, 3, 8, 15, 19],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 12, 15],
    ],
    melody: [12, 14, 15, -99, 19, 17, 15, 14, 15, 17, 19, -99, 15, 14, 12, -99],
  },
  {
    id: 'pg_chrome_horizon_drive',
    scene: 'guild',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / Secrets Synth',
    title: 'Chrome Horizon (Midnight Drive)',
    subtitle: 'Sleek synthwave cruiser — rolling 8th-note bass, brass synth swells & crisp retro snare',
    bpm: 116,
    rootMidi: 42, // F#2
    scaleIntervals: [0, 2, 3, 5, 7, 9, 10],
    modeLabel: 'F# Dorian Outrun',
    mood: 'midnight drive synth',
    style: 'power_glove_secrets',
    chords: [
      [0, 7, 12, 15, 19],
      [-2, 5, 10, 14, 19],
      [3, 10, 15, 19, 22],
      [-5, 2, 7, 12, 17],
    ],
    melody: [12, 15, 17, 19, -99, 17, 15, 14, 12, 15, 19, 21, 19, 17, 15, -99],
  },
  {
    id: 'dmc_crimson_trigger',
    scene: 'combat',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / DMC',
    title: 'Crimson Trigger (Power Glove / DMC)',
    subtitle: 'Devil May Cry inspired darksynth combat — snarling analog sub-arp & distorted cyber-lead',
    bpm: 134,
    rootMidi: 40, // E2
    scaleIntervals: [0, 1, 3, 5, 7, 8, 10],
    modeLabel: 'E Phrygian Darksynth',
    mood: 'stylish devil hunter',
    style: 'power_glove_dmc',
    chords: [
      [0, 7, 12, 15, 19],
      [1, 8, 13, 17, 20],
      [-2, 5, 10, 14, 19],
      [-5, 2, 7, 11, 15],
    ],
    melody: [12, -99, 15, 19, 20, 19, 15, 13, 12, 15, 19, 24, 22, 20, 19, 15],
  },
  {
    id: 'dmc_limbo_hunter',
    scene: 'dungeon',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / DMC',
    title: 'Limbo Hunter (DMC Darksynth)',
    subtitle: 'Moody Power Glove retro-noir pulsing bassline, rain-slick synth brass & industrial kicks',
    bpm: 108,
    rootMidi: 38, // D2
    scaleIntervals: [0, 2, 3, 5, 7, 8, 11],
    modeLabel: 'D Harmonic Darksynth',
    mood: 'limbo noir stalk',
    style: 'power_glove_dmc',
    chords: [
      [0, 7, 12, 15, 19],
      [5, 12, 17, 20, 24],
      [-4, 3, 8, 14, 19],
      [-5, 2, 7, 11, 16],
    ],
    melody: [12, -99, 14, 15, 19, -99, 20, 19, 15, 14, 11, 12, -99, 15, 14, -99],
  },
  {
    id: 'dmc_son_of_sparda',
    scene: 'combat',
    category: 'power_glove_dmc',
    stationId: 'nightcall_synth',
    categoryLabel: 'Power Glove / DMC',
    title: 'Son of Sparda — SSS Overdrive',
    subtitle: 'Boss Devil Trigger: aggressive industrial metal-synth, choral screams & double-kick assault',
    bpm: 146,
    rootMidi: 43, // G2
    scaleIntervals: [0, 1, 4, 5, 7, 8, 10],
    modeLabel: 'G Phrygian Dominant',
    mood: 'sss boss overdrive',
    style: 'power_glove_boss',
    chords: [
      [0, 7, 12, 16, 19],
      [1, 8, 13, 17, 20],
      [5, 12, 17, 20, 24],
      [-5, 2, 7, 11, 16],
    ],
    melody: [12, 16, 19, 24, 23, 20, 19, 16, 17, 19, 20, 24, 25, 24, 20, 19],
  },
];

export const EPIC_SOUNDTRACK_CATALOG: EpicTrack[] = RAW_SOUNDTRACK_CATALOG.map((t) => ({
  ...t,
  stationId:
    t.stationId ??
    (t.category === 'power_glove_dmc'
      ? 'nightcall_synth'
      : t.category === 'ethereal_choral'
      ? 'cathedral_choral'
      : t.category === 'anime_themes' || t.scene === 'combat'
      ? 'isekai_overdrive'
      : 'waterdeep_tavern'),
}));

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterComp: DynamicsCompressorNode | null = null;
  private reverbSend: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private _muted = false;
  public get muted(): boolean {
    return this._muted;
  }
  public set muted(val: boolean) {
    this._muted = val;
    if (this.audioEl) {
      this.audioEl.muted = val;
    }
    if (val) {
      this.clearSpinTimers();
      this.stopBroadcast(false);
    }
    if (this.weatherGain && this.ctx) {
      this.weatherGain.gain.setTargetAtTime(val ? 0.0001 : 0.015, this.ctx.currentTime, 0.1);
    }
    if (val && this.weatherPulseTimer !== null) {
      window.clearInterval(this.weatherPulseTimer);
      this.weatherPulseTimer = null;
    } else if (!val && this.musicEnabled) {
      this.updateWeatherLayer();
    }
  }
  public musicEnabled = false;

  private audioEl: HTMLAudioElement | null = null;
  private activeAudioUrl: string | null = null;
  private activeTrackKey: string | null = null;
  private musicTimer: number | null = null;
  private trackSpinTimer: number | null = null;
  private broadcastTimer: number | null = null;
  private speechHeartbeatTimer: number | null = null;
  private stationIntroTimer: number | null = null;
  private broadcastSessionId = 0;
  private activeTtsSource: AudioBufferSourceNode | null = null;
  private ttsWavCache = new Map<string, ArrayBuffer>();
  private ttsInFlight = new Map<string, Promise<ArrayBuffer>>();
  private ttsConfigured: boolean | null = null;
  private ttsStatusChecked = false;
  private activeBroadcastError: string | null = null;
  private boothBedCleanup: (() => void) | null = null;
  private djAudioMode: DjAudioMode = 'offline_voice';
  private stationVoiceOverrides: Partial<Record<RadioStationId, AiVoiceName>> = {};
  private weatherGain: GainNode | null = null;
  private weatherNoise: AudioBufferSourceNode | null = null;
  private weatherFilter: BiquadFilterNode | null = null;
  private weatherLfoOsc: OscillatorNode | null = null;
  private weatherLfoGain: GainNode | null = null;
  private weatherPulseTimer: number | null = null;
  private isIndoors = false;
  private indoorHasHearth = false;
  private currentScene: MusicScene = 'title';
  private currentWeather: WeatherKind = 'Clear';
  private currentTime: TimeOfDay = 'Night';
  private currentDungeonTheme: 'catacombs' | 'obsidian_keep' | 'sunken_abbey' | null = null;
  private isBossEncounter = false;
  private stepIdx = 0;
  private stepsOnCurrentTrack = 0;
  private rotationTimeout: number | null = null;
  private lastTrackByScene: Partial<Record<MusicScene, string>> = {};
  private lastTrackByStation: Partial<Record<RadioStationId, string>> = {};
  private lastSegmentByStation: Partial<Record<RadioStationId, string>> = {};

  public activeStationId: RadioStationId | null = null;
  public autoDjBreaksEnabled = true;
  public activeBroadcast: ActiveBroadcastState | null = null;

  public activeTrack: EpicTrack =
    EPIC_SOUNDTRACK_CATALOG.find((t) => t.audioUrl && t.scene === 'title') ??
    EPIC_SOUNDTRACK_CATALOG[0];
  public pinnedTrackId: string | null = null; // null = Auto-rotating scene score
  private aiMotifOverride: MusicMotif | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedMode = window.localStorage.getItem('emberhearth_dj_mode');
        if (savedMode === 'offline_voice' || savedMode === 'gemini_cloud' || savedMode === 'chime') {
          this.djAudioMode = savedMode;
        } else if (savedMode === 'voice') {
          this.djAudioMode = 'offline_voice';
        }
        const savedVoices = window.localStorage.getItem('emberhearth_station_ai_voices');
        if (savedVoices) {
          this.stationVoiceOverrides = JSON.parse(savedVoices);
        }
      } catch {
        // Ignore storage errors
      }
      this.refreshTtsStatus().catch(() => {});
    }
  }

  public activeMotif: MusicMotif = {
    title: this.activeTrack.title,
    bpm: this.activeTrack.bpm,
    rootMidi: this.activeTrack.rootMidi,
    scaleIntervals: this.activeTrack.scaleIntervals,
    mood: this.activeTrack.mood,
  };

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((fn) => fn());
  }

  public getTracks(): EpicTrack[] {
    return EPIC_SOUNDTRACK_CATALOG;
  }

  public getActiveTrack(): EpicTrack {
    return this.activeTrack;
  }

  public isAutoTrackMode(): boolean {
    return this.pinnedTrackId === null;
  }

  public currentLyricIndex = 0;

  private getEffectiveAudioUrl(track: EpicTrack): string | undefined {
    return track.audioUrl;
  }

  public hasRealAudioForTrack(trackId: string): boolean {
    const track = EPIC_SOUNDTRACK_CATALOG.find((t) => t.id === trackId);
    return Boolean(track?.audioUrl);
  }

  public getCurrentLyric(): string {
    const lyrics = this.activeTrack.lyrics;
    if (!this.activeTrack.hasVocals || !lyrics?.length) return '';
    return lyrics[this.currentLyricIndex % lyrics.length] ?? '';
  }

  public getCurrentTrackLyrics(): string[] {
    return this.activeTrack.lyrics ?? [];
  }

  public getCurrentLyricIndex(): number {
    return this.currentLyricIndex;
  }

  public isVocalTrackActive(): boolean {
    return Boolean(this.activeTrack.hasVocals);
  }

  public getVocalistName(): string | undefined {
    return this.activeTrack.vocalistName;
  }

  public getVocalTracks(): EpicTrack[] {
    return EPIC_SOUNDTRACK_CATALOG.filter((t) => t.hasVocals);
  }

  public getRadioStations(): RadioStation[] {
    return RADIO_STATIONS;
  }

  public getActiveStation(): RadioStation {
    const targetId = this.activeStationId ?? this.activeTrack.stationId;
    return RADIO_STATIONS.find((s) => s.id === targetId) ?? RADIO_STATIONS[0];
  }

  public getActiveBroadcast(): ActiveBroadcastState | null {
    return this.activeBroadcast;
  }

  public getBroadcastError(): string | null {
    return this.activeBroadcastError;
  }

  public isTtsConfigured(): boolean | null {
    return this.ttsConfigured;
  }

  public async refreshTtsStatus(): Promise<boolean> {
    if (typeof fetch === 'undefined') return false;
    try {
      const resp = await fetch('/api/tts/status');
      if (!resp.ok) {
        this.ttsConfigured = false;
        this.ttsStatusChecked = true;
        this.notifyListeners();
        return false;
      }
      const data = (await resp.json()) as { configured?: boolean };
      this.ttsConfigured = Boolean(data?.configured);
      this.ttsStatusChecked = true;
      this.notifyListeners();
      return this.ttsConfigured;
    } catch {
      if (!this.ttsStatusChecked) {
        this.ttsConfigured = false;
        this.ttsStatusChecked = true;
        this.notifyListeners();
      }
      return false;
    }
  }

  public isAutoDjBreaksEnabled(): boolean {
    return this.autoDjBreaksEnabled;
  }

  public setAutoDjBreaks(enabled: boolean) {
    this.autoDjBreaksEnabled = enabled;
    if (!enabled) {
      this.stopBroadcast(true);
    }
    if (this.musicEnabled) {
      this.restartSequencer();
    }
    this.notifyListeners();
  }

  public setDungeonTheme(theme: 'catacombs' | 'obsidian_keep' | 'sunken_abbey' | null) {
    this.currentDungeonTheme = theme;
    if (this.musicEnabled) {
      this.updateWeatherLayer();
    }
  }

  public getDjAudioMode(): DjAudioMode {
    return this.djAudioMode;
  }

  public setDjAudioMode(mode: DjAudioMode) {
    this.djAudioMode = mode;
    if (mode === 'chime' || mode === 'offline_voice') {
      this.activeBroadcastError = null;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('emberhearth_dj_mode', mode);
      } catch {
        // Ignore storage errors
      }
    }
    this.notifyListeners();
  }

  public getStationVoiceName(stationId: RadioStationId): AiVoiceName | null {
    return this.stationVoiceOverrides[stationId] ?? null;
  }

  public setStationVoiceOverride(stationId: RadioStationId, voiceName: AiVoiceName | null) {
    if (voiceName) {
      this.stationVoiceOverrides[stationId] = voiceName;
    } else {
      delete this.stationVoiceOverrides[stationId];
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          'emberhearth_station_ai_voices',
          JSON.stringify(this.stationVoiceOverrides)
        );
      } catch {
        // Ignore storage errors
      }
    }
    this.notifyListeners();
  }

  public getVoiceCast(): typeof AI_VOICE_CAST {
    return AI_VOICE_CAST;
  }

  private clearSpinTimers() {
    if (this.trackSpinTimer !== null) {
      window.clearTimeout(this.trackSpinTimer);
      this.trackSpinTimer = null;
    }
    if (this.rotationTimeout !== null) {
      window.clearTimeout(this.rotationTimeout);
      this.rotationTimeout = null;
    }
    if (this.stationIntroTimer !== null) {
      window.clearTimeout(this.stationIntroTimer);
      this.stationIntroTimer = null;
    }
  }

  public setAutoTrackMode() {
    this.clearSpinTimers();
    this.activeStationId = null;
    this.pinnedTrackId = null;
    this.aiMotifOverride = null;
    this.stopBroadcast(false);
    this.pickSceneTrack(this.currentScene, this.isBossEncounter, true);
    if (this.musicEnabled) {
      this.restartSequencer();
    }
    this.notifyListeners();
  }

  public selectStation(stationId: RadioStationId, triggerIntro = true) {
    this.clearSpinTimers();
    this.stopBroadcast(false);
    this.activeStationId = stationId;
    this.pinnedTrackId = null;
    this.aiMotifOverride = null;
    this.playRadioStaticBurst(0.22);
    this.playStationJingle(stationId);
    this.pickStationTrack(stationId, true);
    if (!this.musicEnabled) {
      this.toggleMusic(true);
    } else {
      this.restartSequencer();
    }
    if (triggerIntro) {
      this.stationIntroTimer = window.setTimeout(() => {
        this.stationIntroTimer = null;
        if (this.activeStationId === stationId && this.musicEnabled && !this.muted) {
          this.startRadioBreak(stationId, false);
        }
      }, 620);
    }
    this.notifyListeners();
  }

  public nextStation() {
    const curIdx = RADIO_STATIONS.findIndex(
      (s) => s.id === (this.activeStationId ?? this.activeTrack.stationId)
    );
    const next = RADIO_STATIONS[(curIdx + 1) % RADIO_STATIONS.length];
    this.selectStation(next.id, true);
  }

  public prevStation() {
    const curIdx = RADIO_STATIONS.findIndex(
      (s) => s.id === (this.activeStationId ?? this.activeTrack.stationId)
    );
    const prev =
      RADIO_STATIONS[(curIdx - 1 + RADIO_STATIONS.length) % RADIO_STATIONS.length];
    this.selectStation(prev.id, true);
  }

  public triggerCallInBreak(stationId?: RadioStationId) {
    const targetStation = stationId ?? this.activeStationId ?? this.activeTrack.stationId;
    this.clearSpinTimers();
    if (!this.musicEnabled) {
      this.musicEnabled = true;
      this.startAmbienceLoop();
    }
    this.startRadioBreak(targetStation, false);
  }

  public skipBroadcastSegment() {
    this.clearSpinTimers();
    this.stopBroadcast(true);
    if (this.musicEnabled) {
      this.advanceToNextRadioTrack();
    }
  }

  public selectTrack(trackId: string, enableIfOff = true) {
    const found = EPIC_SOUNDTRACK_CATALOG.find((t) => t.id === trackId);
    if (!found) return;
    this.stopBroadcast(false);
    this.activeStationId = null;
    this.pinnedTrackId = found.id;
    this.aiMotifOverride = null;
    this.applyTrack(found);
    if (enableIfOff && !this.musicEnabled) {
      this.toggleMusic(true);
    } else if (this.musicEnabled) {
      this.restartSequencer();
    }
    this.notifyListeners();
  }

  public nextTrack() {
    if (this.activeStationId) {
      this.stopBroadcast(false);
      this.pickStationTrack(this.activeStationId, true);
      if (this.musicEnabled) this.restartSequencer();
      this.notifyListeners();
      return;
    }
    const idx = EPIC_SOUNDTRACK_CATALOG.findIndex((t) => t.id === this.activeTrack.id);
    const next = EPIC_SOUNDTRACK_CATALOG[(idx + 1) % EPIC_SOUNDTRACK_CATALOG.length];
    this.selectTrack(next.id, true);
  }

  public prevTrack() {
    if (this.activeStationId) {
      const stationTracks = this.getStationTracks(this.activeStationId);
      const idx = stationTracks.findIndex((t) => t.id === this.activeTrack.id);
      const prev =
        stationTracks[(idx - 1 + stationTracks.length) % stationTracks.length] ??
        EPIC_SOUNDTRACK_CATALOG[0];
      this.stopBroadcast(false);
      this.applyTrack(prev);
      if (this.musicEnabled) this.restartSequencer();
      this.notifyListeners();
      return;
    }
    const idx = EPIC_SOUNDTRACK_CATALOG.findIndex((t) => t.id === this.activeTrack.id);
    const prev =
      EPIC_SOUNDTRACK_CATALOG[
        (idx - 1 + EPIC_SOUNDTRACK_CATALOG.length) % EPIC_SOUNDTRACK_CATALOG.length
      ];
    this.selectTrack(prev.id, true);
  }

  public getStationTracks(stationId: RadioStationId): EpicTrack[] {
    if (stationId === 'radio_ashenveil_talk') {
      // Talk station spins chill Power Glove synthwave & tavern ballads between caller skits
      return EPIC_SOUNDTRACK_CATALOG.filter(
        (t) =>
          t.id === 'pg_secrets_neon_catacombs' ||
          t.id === 'pg_midnight_veil_ella' ||
          t.id === 'cr_scanlan_bigbys_hand'
      );
    }
    const matches = EPIC_SOUNDTRACK_CATALOG.filter((t) => t.stationId === stationId);
    return matches.length > 0 ? matches : EPIC_SOUNDTRACK_CATALOG;
  }

  private pickStationTrack(stationId: RadioStationId, forceRotate = false): boolean {
    const pool = this.getStationTracks(stationId);
    if (pool.length === 0) return false;
    const currentInPool = pool.some((t) => t.id === this.activeTrack.id);
    if (currentInPool && !forceRotate) return false;
    const lastId = currentInPool ? this.activeTrack.id : this.lastTrackByStation[stationId];
    const lastIdx = lastId ? pool.findIndex((t) => t.id === lastId) : -1;
    const chosen = pool[(lastIdx + 1) % pool.length];
    const changed = chosen.id !== this.activeTrack.id;
    this.applyTrack(chosen);
    this.lastTrackByStation[stationId] = chosen.id;
    return changed;
  }

  private applyTrack(track: EpicTrack) {
    this.activeTrack = track;
    this.stepsOnCurrentTrack = 0;
    this.lastTrackByScene[track.scene] = track.id;
    this.lastTrackByStation[track.stationId] = track.id;
    this.activeMotif = {
      title: track.title,
      bpm: track.bpm,
      rootMidi: track.rootMidi,
      scaleIntervals: track.scaleIntervals,
      mood: track.mood,
    };
  }

  private pickSceneTrack(
    scene: MusicScene,
    isBoss = false,
    forceRotate = false
  ): boolean {
    if (this.activeStationId) {
      return this.pickStationTrack(this.activeStationId, forceRotate);
    }

    if (this.pinnedTrackId) {
      const pinned = EPIC_SOUNDTRACK_CATALOG.find((t) => t.id === this.pinnedTrackId);
      if (pinned) {
        const changed = pinned.id !== this.activeTrack.id;
        this.applyTrack(pinned);
        return changed;
      }
    }

    if (scene === 'combat' && isBoss) {
      const bossTrack =
        EPIC_SOUNDTRACK_CATALOG.find((t) => t.id === 'dmc_son_of_sparda') ??
        EPIC_SOUNDTRACK_CATALOG[0];
      const changed = bossTrack.id !== this.activeTrack.id;
      if (changed) this.applyTrack(bossTrack);
      return changed;
    }

    const allCandidates = EPIC_SOUNDTRACK_CATALOG.filter(
      (t) => t.scene === scene && (scene !== 'combat' || t.id !== 'dmc_son_of_sparda')
    );
    const vocalCandidates = allCandidates.filter((t) => Boolean(t.audioUrl));
    const candidates = vocalCandidates.length > 0 ? vocalCandidates : allCandidates;
    if (candidates.length === 0) return false;

    const currentStillMatches = candidates.some((c) => c.id === this.activeTrack.id);
    if (currentStillMatches && !forceRotate) {
      return false;
    }

    const lastId = currentStillMatches ? this.activeTrack.id : this.lastTrackByScene[scene];
    const lastIdx = lastId ? candidates.findIndex((c) => c.id === lastId) : -1;
    let chosen: EpicTrack;
    if (lastIdx !== -1) {
      chosen = candidates[(lastIdx + 1) % candidates.length];
    } else if (scene === 'title') {
      chosen =
        this.currentTime === 'Night'
          ? candidates[0]
          : this.currentTime === 'Dawn'
            ? candidates[1] ?? candidates[0]
            : candidates[2] ?? candidates[0];
    } else if (scene === 'guild') {
      chosen =
        this.currentTime === 'Dusk' || this.currentWeather === 'Misty Rain'
          ? candidates[1] ?? candidates[0]
          : candidates[0];
    } else if (scene === 'dungeon') {
      chosen = candidates[0];
    } else {
      chosen = candidates[0];
    }

    const changed = chosen.id !== this.activeTrack.id;
    this.applyTrack(chosen);
    return changed;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.setupMasterGraph(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private setupMasterGraph(ctx: AudioContext) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.knee.value = 18;
    comp.ratio.value = 4.2;
    comp.attack.value = 0.006;
    comp.release.value = 0.25;

    const master = ctx.createGain();
    master.gain.value = 0.94;
    master.connect(comp);
    comp.connect(ctx.destination);

    // Stereo cathedral impulse response (~2.8s warm concert hall)
    const irLength = Math.floor(ctx.sampleRate * 2.8);
    const irBuffer = ctx.createBuffer(2, irLength, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = irBuffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < irLength; i++) {
        const t = i / irLength;
        const envelope = Math.pow(1 - t, 2.6) * (i < 440 ? i / 440 : 1);
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * envelope * 0.5;
      }
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = irBuffer;

    const reverbLp = ctx.createBiquadFilter();
    reverbLp.type = 'lowpass';
    reverbLp.frequency.value = 3600;

    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.46;

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 1;
    reverbSend.connect(convolver);
    convolver.connect(reverbLp);
    reverbLp.connect(reverbReturn);
    reverbReturn.connect(master);

    // Ethereal stereo echo delay
    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.34;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayLp = ctx.createBiquadFilter();
    delayLp.type = 'lowpass';
    delayLp.frequency.value = 2200;
    const delayReturn = ctx.createGain();
    delayReturn.gain.value = 0.27;

    const delaySend = ctx.createGain();
    delaySend.gain.value = 1;
    delaySend.connect(delayNode);
    delayNode.connect(delayLp);
    delayLp.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayLp.connect(delayReturn);
    delayReturn.connect(master);
    delayReturn.connect(reverbSend);

    this.masterComp = comp;
    this.masterGain = master;
    this.reverbSend = reverbSend;
    this.delaySend = delaySend;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 1.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      out[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  /** Lush stereo-chorus string & cathedral choir pad with analog filter sweep & sub-anchor */
  private playPadChord(midiNotes: number[], duration: number, peak = 0.04, withSubBass = true) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.15;
    filter.frequency.setValueAtTime(290, now);
    filter.frequency.linearRampToValueAtTime(1420, now + duration * 0.44);
    filter.frequency.exponentialRampToValueAtTime(320, now + duration);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.linearRampToValueAtTime(peak, now + Math.min(1.15, duration * 0.28));
    chordGain.gain.setValueAtTime(peak * 0.88, now + duration * 0.68);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const revBus = ctx.createGain();
    revBus.gain.value = 0.92;

    filter.connect(chordGain);
    chordGain.connect(this.masterGain);
    chordGain.connect(revBus);
    revBus.connect(this.reverbSend);

    // Subtle stereo chorus pan drift for analog Juno/Prophet width
    const createPanner = (panVal: number): AudioNode => {
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(panVal, now);
        panner.connect(filter);
        return panner;
      }
      return filter;
    };

    const leftBus = createPanner(-0.36);
    const rightBus = createPanner(0.36);

    midiNotes.forEach((midi, idx) => {
      const baseFreq = midiToFreq(midi);
      const detunes = idx === 0 ? [-5, 5] : [-10, 10];
      detunes.forEach((cents, subIdx) => {
        const osc = ctx.createOscillator();
        const vGain = ctx.createGain();
        osc.type = subIdx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.detune.setValueAtTime(cents, now);
        vGain.gain.value = (subIdx === 0 ? 0.36 : 0.64) / midiNotes.length;
        osc.connect(vGain);
        vGain.connect(subIdx === 0 ? leftBus : rightBus);
        osc.start(now);
        osc.stop(now + duration + 0.08);
      });
    });

    if (withSubBass && midiNotes.length > 0) {
      const subMidi = Math.max(28, midiNotes[0] - 12);
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(midiToFreq(subMidi), now);
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, now);
      sGain.gain.linearRampToValueAtTime(peak * 0.98, now + 0.45);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      sub.connect(sGain);
      sGain.connect(this.masterGain);
      sub.start(now);
      sub.stop(now + duration + 0.08);
    }
  }

  /** Plucked Celtic harp / lute note */
  private playHarpNote(midi: number, duration = 1.9, peak = 0.052, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(5000, freq * 6.5), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.6), now + duration * 0.75);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const fund = ctx.createOscillator();
    fund.type = 'triangle';
    fund.frequency.setValueAtTime(freq, now);

    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2, now);
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.28, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.02, now + duration * 0.45);

    fund.connect(lp);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(lp);
    lp.connect(env);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.72;
    const delSend = ctx.createGain();
    delSend.gain.value = 0.36;

    env.connect(this.masterGain);
    env.connect(revSend);
    env.connect(delSend);
    revSend.connect(this.reverbSend);
    delSend.connect(this.delaySend);

    fund.start(now);
    shimmer.start(now);
    fund.stop(now + duration + 0.06);
    shimmer.stop(now + duration + 0.06);
  }

  /** Driving bowed spiccato string ostinato for epic tension & combat momentum */
  private playStringStaccato(midi: number, duration = 0.24, peak = 0.048) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq, now);
    osc2.detune.setValueAtTime(9, now);

    const bp = ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(1950, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(bp);
    osc2.connect(bp);
    bp.connect(env);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.5;
    env.connect(this.masterGain);
    env.connect(revSend);
    revSend.connect(this.reverbSend);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  /** Warm, velvety Skyrim-inspired bowed cello / viola solo voice (zero brass rasp) */
  private playCelloNote(midi: number, duration = 2.6, peak = 0.038, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    const bow = ctx.createOscillator();
    bow.type = 'sawtooth';
    bow.frequency.setValueAtTime(freq * 0.996, now);
    bow.frequency.linearRampToValueAtTime(freq, now + 0.18);

    const core = ctx.createOscillator();
    core.type = 'triangle';
    core.frequency.setValueAtTime(freq, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 4.2;
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, now + 0.45);
    lfo.connect(lfoGain);
    lfoGain.connect(bow.frequency);
    lfoGain.connect(core.frequency);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.85;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.linearRampToValueAtTime(840, now + Math.min(0.55, duration * 0.34));
    filter.frequency.exponentialRampToValueAtTime(310, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + Math.min(0.32, duration * 0.24));
    env.gain.setValueAtTime(peak * 0.82, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const bowGain = ctx.createGain();
    bowGain.gain.value = 0.34;
    const coreGain = ctx.createGain();
    coreGain.gain.value = 0.72;

    bow.connect(bowGain);
    core.connect(coreGain);
    bowGain.connect(filter);
    coreGain.connect(filter);
    filter.connect(env);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.9;
    env.connect(this.masterGain);
    env.connect(revSend);
    revSend.connect(this.reverbSend);

    bow.start(now);
    core.start(now);
    lfo.start(now);
    bow.stop(now + duration + 0.08);
    core.stop(now + duration + 0.08);
    lfo.stop(now + duration + 0.08);
  }

  /** Breathful Nordic wooden flute / pastoral alto recorder */
  private playWoodwindNote(midi: number, duration = 2.0, peak = 0.028, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    const flute = ctx.createOscillator();
    flute.type = 'sine';
    flute.frequency.setValueAtTime(freq, now);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    const oGain = ctx.createGain();
    oGain.gain.value = 0.09;

    const breath = ctx.createBufferSource();
    breath.buffer = this.getNoiseBuffer(ctx);
    const breathBp = ctx.createBiquadFilter();
    breathBp.type = 'bandpass';
    breathBp.Q.value = 3.4;
    breathBp.frequency.value = Math.min(2600, freq * 1.9);
    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.0001, now);
    breathGain.gain.linearRampToValueAtTime(peak * 0.28, now + 0.07);
    breathGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.45, duration * 0.45));

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 4.5;
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0045, now + 0.35);
    lfo.connect(lfoGain);
    lfoGain.connect(flute.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.11);
    env.gain.setValueAtTime(peak * 0.78, now + duration * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    flute.connect(env);
    overtone.connect(oGain);
    oGain.connect(env);
    breath.connect(breathBp);
    breathBp.connect(breathGain);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.85;
    const delSend = ctx.createGain();
    delSend.gain.value = 0.35;

    env.connect(this.masterGain);
    env.connect(revSend);
    env.connect(delSend);
    breathGain.connect(this.masterGain);
    breathGain.connect(revSend);
    revSend.connect(this.reverbSend);
    delSend.connect(this.delaySend);

    flute.start(now);
    overtone.start(now);
    breath.start(now);
    lfo.start(now);
    flute.stop(now + duration + 0.06);
    overtone.stop(now + duration + 0.06);
    breath.stop(now + duration + 0.06);
    lfo.stop(now + duration + 0.06);
  }

  /** Intimate medieval wooden lute pluck for taverns & quiet dungeon chambers */
  private playLuteNote(midi: number, duration = 1.65, peak = 0.044, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2600, freq * 4.5), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.25), now + duration * 0.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const gut = ctx.createOscillator();
    gut.type = 'triangle';
    gut.frequency.setValueAtTime(freq, now);

    const woodBody = ctx.createOscillator();
    woodBody.type = 'sine';
    woodBody.frequency.setValueAtTime(freq * 2, now);
    const woodGain = ctx.createGain();
    woodGain.gain.setValueAtTime(0.18, now);
    woodGain.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.3);

    gut.connect(lp);
    woodBody.connect(woodGain);
    woodGain.connect(lp);
    lp.connect(env);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.68;
    const delSend = ctx.createGain();
    delSend.gain.value = 0.25;

    env.connect(this.masterGain);
    env.connect(revSend);
    env.connect(delSend);
    revSend.connect(this.reverbSend);
    delSend.connect(this.delaySend);

    gut.start(now);
    woodBody.start(now);
    gut.stop(now + duration + 0.05);
    woodBody.stop(now + duration + 0.05);
  }

  /** Warm, distant orchestral French Horn — used sparingly for heroic crests & battle accents */
  private playHornNote(midi: number, duration = 2.0, peak = 0.028, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.994, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.16);

    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(freq, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 4.2;
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.005, now + 0.5);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(bodyOsc.frequency);

    const brassFilter = ctx.createBiquadFilter();
    brassFilter.type = 'lowpass';
    brassFilter.Q.value = 0.9;
    brassFilter.frequency.setValueAtTime(240, now);
    brassFilter.frequency.linearRampToValueAtTime(860, now + Math.min(0.45, duration * 0.3));
    brassFilter.frequency.exponentialRampToValueAtTime(340, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + Math.min(0.28, duration * 0.24));
    env.gain.setValueAtTime(peak * 0.8, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.38;
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.68;

    osc.connect(oscGain);
    oscGain.connect(brassFilter);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(brassFilter);
    brassFilter.connect(env);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.95;
    env.connect(this.masterGain);
    env.connect(revSend);
    revSend.connect(this.reverbSend);

    osc.start(now);
    bodyOsc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.08);
    bodyOsc.stop(now + duration + 0.08);
    lfo.stop(now + duration + 0.08);
  }

  /** Restrained octave brass crest for boss & finale climaxes */
  private playBrassSection(midi: number, duration = 1.5, peak = 0.026) {
    this.playHornNote(midi, duration, peak, 0);
    this.playHornNote(midi + 12, duration * 0.88, peak * 0.42, 0.025);
  }

  /** Ethereal bell / cathedral chime */
  private playEtherealBell(midi: number, duration = 2.2, peak = 0.024, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    [1, 2.0, 3.01].forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, now);
      const partialPeak = peak / (idx * 1.8 + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(partialPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration / (idx + 1));
      osc.connect(gain);
      gain.connect(this.reverbSend!);
      gain.connect(this.delaySend!);
      if (idx === 0) gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  /** Orchestral timpani kettle drum & Nordic taiko boom */
  private playTimpani(midi = 38, accent = false, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);
    const peak = accent ? 0.16 : 0.1;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.45, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.14);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 1.98, now);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(peak * 0.32, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

    // Mallet felt transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(accent ? 780 : 520, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(accent ? 0.075 : 0.045, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.72;

    osc.connect(env);
    overtone.connect(oGain);
    oGain.connect(env);
    noise.connect(lp);
    lp.connect(nGain);

    env.connect(this.masterGain);
    nGain.connect(this.masterGain);
    env.connect(revSend);
    nGain.connect(revSend);
    revSend.connect(this.reverbSend);

    osc.start(now);
    overtone.start(now);
    noise.start(now);
    osc.stop(now + 0.75);
    overtone.stop(now + 0.28);
    noise.stop(now + 0.13);
  }

  /** Deep Nordic war drum (punchy leather skin transient + sub thump) */
  private playWarDrum(accent = false, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const peak = accent ? 0.16 : 0.1;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 122 : 104, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.22);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(peak, now + 0.008);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(accent ? 920 : 620, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.11);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(accent ? 0.09 : 0.05, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.55;

    osc.connect(oscGain);
    noise.connect(filter);
    filter.connect(noiseGain);
    oscGain.connect(this.masterGain);
    noiseGain.connect(this.masterGain);
    oscGain.connect(revSend);
    noiseGain.connect(revSend);
    revSend.connect(this.reverbSend);

    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.38);
    noise.stop(now + 0.14);
  }

  /**
   * Authentic Singing Vocal Formant Synthesis
   * Models the human vocal tract (glottal source + 4 resonant vowel formants + natural vibrato & breathiness)
   * Capable of Soprano, Heroic Tenor, Anime J-Rock Lead, Tavern Bard Baritone, and Sacred Choral voices
   */
  private playVocalFormantNote(
    midi: number,
    duration = 2.2,
    peak = 0.054,
    lead: 'soprano' | 'tenor' | 'anime_lead' | 'bard_baritone' | 'choral_choir' = 'tenor',
    delayOffset = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    // Formant frequency configurations [F1, F2, F3, F4]
    const formants =
      lead === 'soprano'
        ? [820, 1340, 2850, 3700]
        : lead === 'anime_lead'
          ? [560, 1920, 2800, 3600]
          : lead === 'bard_baritone'
            ? [640, 1120, 2400, 3200]
            : lead === 'choral_choir'
              ? [360, 920, 2200, 3100]
              : [520, 980, 2500, 3400]; // tenor

    // Glottal vocal source (sawtooth or warm triangle for choral)
    const glottal = ctx.createOscillator();
    glottal.type = lead === 'choral_choir' ? 'triangle' : 'sawtooth';
    glottal.frequency.setValueAtTime(freq * 0.985, now);
    glottal.frequency.exponentialRampToValueAtTime(freq, now + 0.08);

    // Sub-harmonic sine oscillator for vocal chest resonance & presence
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq, now);

    // Human vocal vibrato LFO (~5.4Hz with natural swell)
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vibrato.frequency.value = lead === 'soprano' ? 5.8 : 5.3;
    vibGain.gain.setValueAtTime(0, now);
    vibGain.gain.linearRampToValueAtTime(0, now + 0.14);
    vibGain.gain.linearRampToValueAtTime(freq * 0.016, now + Math.min(0.5, duration * 0.5));
    vibrato.connect(vibGain);
    vibGain.connect(glottal.frequency);
    vibGain.connect(subOsc.frequency);

    // Breathiness / aspiration noise
    const breath = ctx.createBufferSource();
    breath.buffer = this.getNoiseBuffer(ctx);
    const breathFilter = ctx.createBiquadFilter();
    breathFilter.type = 'bandpass';
    breathFilter.frequency.value = 2400;
    breathFilter.Q.value = 3.2;
    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.006, now);
    breathGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    breath.connect(breathFilter);
    breathFilter.connect(breathGain);

    // Master vocal envelope
    const vocalEnv = ctx.createGain();
    vocalEnv.gain.setValueAtTime(0.0001, now);
    vocalEnv.gain.linearRampToValueAtTime(peak, now + Math.min(0.12, duration * 0.22));
    vocalEnv.gain.setValueAtTime(peak * 0.88, now + duration * 0.7);
    vocalEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Formant filter bank (4 parallel bandpass filters)
    const voiceMix = ctx.createGain();
    voiceMix.gain.value = 0.55;
    glottal.connect(voiceMix);
    subOsc.connect(voiceMix);

    formants.forEach((fHz, i) => {
      const fFilter = ctx.createBiquadFilter();
      fFilter.type = 'bandpass';
      fFilter.frequency.value = fHz;
      fFilter.Q.value = 5.5 + i * 1.8;
      const fGain = ctx.createGain();
      fGain.gain.value = 1.0 / (i + 1);
      voiceMix.connect(fFilter);
      fFilter.connect(fGain);
      fGain.connect(vocalEnv);
    });

    breathGain.connect(vocalEnv);

    // Reverb send for concert stage & cathedral acoustics
    const revSend = ctx.createGain();
    revSend.gain.value = lead === 'soprano' || lead === 'choral_choir' ? 0.78 : 0.58;
    vocalEnv.connect(this.masterGain);
    vocalEnv.connect(revSend);
    revSend.connect(this.reverbSend);

    glottal.start(now);
    subOsc.start(now);
    vibrato.start(now);
    breath.start(now);

    glottal.stop(now + duration + 0.1);
    subOsc.stop(now + duration + 0.1);
    vibrato.stop(now + duration + 0.1);
    breath.stop(now + duration + 0.1);
  }

  /** Snarling analog chorus darksynth pulsing bass with tube saturation & resonant sweep */
  private playDarksynthBass(midi: number, duration = 0.22, peak = 0.085) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.detune.setValueAtTime(-7, now);

    const osc1b = ctx.createOscillator();
    osc1b.type = 'sawtooth';
    osc1b.frequency.setValueAtTime(freq, now);
    osc1b.detune.setValueAtTime(7, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 0.5, now);

    const warmth = ctx.createWaveShaper();
    const curve = new Float32Array(128);
    for (let i = 0; i < 128; i++) {
      const x = (i * 2) / 128 - 1;
      curve[i] = Math.tanh(x * 1.9);
    }
    warmth.curve = curve;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 4.6;
    lp.frequency.setValueAtTime(1780, now);
    lp.frequency.exponentialRampToValueAtTime(145, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const subMix = ctx.createGain();
    subMix.gain.value = 0.42;
    const oscMix = ctx.createGain();
    oscMix.gain.value = 0.62;

    osc1.connect(oscMix);
    osc1b.connect(oscMix);
    oscMix.connect(warmth);
    osc2.connect(subMix);
    subMix.connect(warmth);
    warmth.connect(lp);
    lp.connect(env);

    env.connect(this.masterGain);
    osc1.start(now);
    osc1b.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.04);
    osc1b.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
  }

  /** Glassy stereo-chorus 80s retro-synth pluck/bell for nocturnal synthwave atmosphere */
  private playCrystalSynth(midi: number, duration = 0.65, peak = 0.042, delayOffset = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;

    const now = ctx.currentTime + delayOffset;
    const freq = midiToFreq(midi);

    const carrier = ctx.createOscillator();
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(freq, now);

    const glass = ctx.createOscillator();
    glass.type = 'sine';
    glass.frequency.setValueAtTime(freq * 2.004, now);
    glass.detune.setValueAtTime(-6, now);

    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 3, now);
    shimmer.detune.setValueAtTime(8, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 2.1;
    lp.frequency.setValueAtTime(4600, now);
    lp.frequency.exponentialRampToValueAtTime(640, now + duration);

    const gGain = ctx.createGain();
    gGain.gain.setValueAtTime(0.34, now);
    gGain.gain.exponentialRampToValueAtTime(0.018, now + duration * 0.58);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.16, now);
    sGain.gain.exponentialRampToValueAtTime(0.005, now + duration * 0.28);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    carrier.connect(lp);
    glass.connect(gGain);
    gGain.connect(lp);
    shimmer.connect(sGain);
    sGain.connect(lp);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.88;
    const delSend = ctx.createGain();
    delSend.gain.value = 0.58;

    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime(((midi % 7) - 3) * 0.14, now);
      lp.connect(env);
      env.connect(pan);
      pan.connect(this.masterGain);
      pan.connect(revSend);
      pan.connect(delSend);
    } else {
      lp.connect(env);
      env.connect(this.masterGain);
      env.connect(revSend);
      env.connect(delSend);
    }

    revSend.connect(this.reverbSend);
    delSend.connect(this.delaySend);

    carrier.start(now);
    glass.start(now);
    shimmer.start(now);
    carrier.stop(now + duration + 0.05);
    glass.stop(now + duration + 0.05);
    shimmer.stop(now + duration + 0.05);
  }

  /** Distorted electric cyber-guitar / DMC supersaw lead with resonant formant sweep & stereo spread */
  private playDistortedSynthLead(midi: number, duration = 0.42, peak = 0.055) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;

    const now = ctx.currentTime;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.detune.setValueAtTime(-9, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq, now);
    osc2.detune.setValueAtTime(10, now);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(freq * 0.5, now);

    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 3.4);
    }
    shaper.curve = curve;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.linearRampToValueAtTime(2050, now + duration * 0.35);
    bp.frequency.exponentialRampToValueAtTime(1250, now + duration);
    bp.Q.value = 1.05;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.setValueAtTime(peak * 0.8, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.25;

    osc1.connect(shaper);
    osc2.connect(shaper);
    oscSub.connect(subGain);
    subGain.connect(shaper);
    shaper.connect(bp);
    bp.connect(env);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.58;
    const delSend = ctx.createGain();
    delSend.gain.value = 0.42;

    env.connect(this.masterGain);
    env.connect(revSend);
    env.connect(delSend);
    revSend.connect(this.reverbSend);
    delSend.connect(this.delaySend);

    osc1.start(now);
    osc2.start(now);
    oscSub.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
    oscSub.stop(now + duration + 0.05);
  }

  /** Crisp analog metallic hi-hat for driving rock and synthwave grooves */
  private playHiHat(open = false, delayOffset = 0, peak = 0.032) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const dur = open ? 0.16 : 0.048;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6400, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(peak, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(hp);
    hp.connect(env);
    env.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + dur + 0.02);
  }

  /** Punchy industrial gated snare for Power Glove / DMC & Anime rock beats */
  private playIndustrialSnare(delayOffset = 0, peak = 0.09) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const now = ctx.currentTime + delayOffset;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1100, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(peak, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, now);
    body.frequency.exponentialRampToValueAtTime(85, now + 0.1);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(peak * 0.9, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.72;

    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.masterGain);
    nGain.connect(revSend);
    body.connect(bGain);
    bGain.connect(this.masterGain);
    revSend.connect(this.reverbSend);

    noise.start(now);
    body.start(now);
    noise.stop(now + 0.18);
    body.stop(now + 0.12);
  }

  public unlock() {
    this.ensureContext();
  }

  public toggleMusic(force?: boolean): boolean {
    this.musicEnabled = force ?? !this.musicEnabled;
    if (this.musicEnabled) {
      this.startAmbienceLoop();
    } else {
      this.stopAmbienceLoop();
    }
    this.notifyListeners();
    return this.musicEnabled;
  }

  public setScene(
    scene: MusicScene,
    weather: WeatherKind,
    timeOfDay: TimeOfDay,
    options?: { motif?: MusicMotif; isBoss?: boolean }
  ) {
    const prevScene = this.currentScene;
    const prevBoss = this.isBossEncounter;
    this.currentScene = scene;
    this.currentWeather = weather;
    this.currentTime = timeOfDay;
    this.isBossEncounter = Boolean(options?.isBoss);

    let trackChanged = false;
    if (options?.motif) {
      this.aiMotifOverride = options.motif;
      this.activeMotif = options.motif;
      trackChanged = true;
    } else {
      this.aiMotifOverride = null;
      const shouldRotate =
        scene !== prevScene || Boolean(options?.isBoss) !== prevBoss;
      if (shouldRotate) {
        trackChanged = this.pickSceneTrack(scene, Boolean(options?.isBoss), scene !== prevScene);
      }
    }

    if (this.musicEnabled) {
      this.updateWeatherLayer();
      if (trackChanged || this.musicTimer === null) {
        this.restartSequencer();
      }
    }
    this.notifyListeners();
  }

  public setIndoorState(isIndoors: boolean, hasHearth = false) {
    if (this.isIndoors === isIndoors && this.indoorHasHearth === hasHearth) return;
    this.isIndoors = isIndoors;
    this.indoorHasHearth = hasHearth;
    if (this.musicEnabled && !this.muted) {
      this.updateWeatherLayer();
    }
  }

  public async requestAiMotif(
    scene: MusicScene,
    floor: number,
    weather: WeatherKind,
    timeOfDay: TimeOfDay
  ): Promise<MusicMotif> {
    this.currentScene = scene;
    this.currentWeather = weather;
    this.currentTime = timeOfDay;
    this.isBossEncounter = floor % 5 === 0;
    if (this.pinnedTrackId) {
      return this.activeMotif;
    }
    this.aiMotifOverride = null;
    const changed = this.pickSceneTrack(scene, this.isBossEncounter, true);
    if (this.musicEnabled) {
      this.updateWeatherLayer();
      if (changed || this.musicTimer === null) {
        this.restartSequencer();
      }
    }
    this.notifyListeners();
    return this.activeMotif;
  }

  private startAmbienceLoop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.updateWeatherLayer();
    this.restartSequencer();
  }

  private stopHtmlAudio() {
    if (this.audioEl) {
      this.audioEl.onended = null;
      try {
        this.audioEl.pause();
      } catch {
        // ignore pause errors
      }
    }
  }

  private duckBackgroundAudio(ducked: boolean) {
    if (!this.audioEl) return;
    this.audioEl.volume = ducked ? 0.14 : 0.72;
  }

  /** Distinct 100% offline Web Audio FM station jingles & bumpers */
  public playStationJingle(stationId: RadioStationId) {
    if (this.muted) return;
    if (stationId === 'nightcall_synth') {
      this.playCrystalSynth(57, 0.42, 0.045, 0);
      this.playCrystalSynth(64, 0.48, 0.042, 0.11);
      this.playCrystalSynth(69, 0.6, 0.045, 0.22);
    } else if (stationId === 'radio_ashenveil_talk') {
      this.playIndustrialSnare(0.02, 0.04);
      this.playLuteNote(62, 0.28, 0.042, 0.04);
      this.playLuteNote(67, 0.34, 0.045, 0.14);
      this.playEtherealBell(74, 0.55, 0.032, 0.24);
    } else if (stationId === 'waterdeep_tavern') {
      this.playLuteNote(60, 0.3, 0.045, 0);
      this.playLuteNote(64, 0.32, 0.045, 0.09);
      this.playHarpNote(67, 0.45, 0.042, 0.18);
      this.playHornNote(55, 0.5, 0.035, 0.22);
    } else if (stationId === 'cathedral_choral') {
      this.playEtherealBell(64, 0.7, 0.035, 0);
      this.playEtherealBell(71, 0.8, 0.035, 0.14);
      this.playPadChord([52, 59, 64], 0.9, 0.028, true);
    } else {
      this.playDistortedSynthLead(64, 0.2, 0.04);
      this.playDistortedSynthLead(71, 0.24, 0.045);
      this.playCrystalSynth(76, 0.38, 0.045, 0.14);
    }
  }

  /** Punchy tri-tone brass FM radio airhorn for The Prancing Wyvern soundboard */
  public playRadioAirhorn() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.delaySend) return;
    const now = ctx.currentTime;
    const blasts = [0, 0.16, 0.32];
    const freqs = [349.23, 440, 523.25];
    blasts.forEach((off, bIdx) => {
      const dur = bIdx === 2 ? 0.42 : 0.12;
      freqs.forEach((hz) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(hz, now + off);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, now + off);
        bp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.042, now + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
        osc.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain!);
        g.connect(this.delaySend!);
        osc.start(now + off);
        osc.stop(now + off + dur + 0.02);
      });
    });
  }

  /** Cheerful bardic studio rimshot + mocking lute trill for Talk FM comedy cues */
  public playStudioChuckle() {
    if (this.muted) return;
    this.playIndustrialSnare(0, 0.055);
    [67, 71, 74, 79].forEach((midi, i) => {
      this.playLuteNote(midi, 0.28, 0.042, 0.05 + i * 0.065);
    });
    this.playEtherealBell(83, 0.45, 0.025, 0.3);
  }

  /** FM radio tuning static burst & carrier click for GTA station switching and call-in transitions */
  public playRadioStaticBurst(duration = 0.22) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.frequency.exponentialRampToValueAtTime(950, now + duration);
    bp.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.065, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const beep = ctx.createOscillator();
    beep.type = 'sine';
    beep.frequency.setValueAtTime(1280, now);
    beep.frequency.setValueAtTime(1760, now + 0.055);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.025, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    beep.connect(bGain);
    bGain.connect(this.masterGain);

    noise.start(now);
    beep.start(now);
    noise.stop(now + duration + 0.02);
    beep.stop(now + 0.14);
  }

  private startRadioBoothBed(stationId: RadioStationId) {
    this.stopRadioBoothBed();
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Gentle analog FM carrier & warm room ambiance behind DJ speech
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    noise.loop = true;

    const eqBand = ctx.createBiquadFilter();
    eqBand.type = 'bandpass';
    eqBand.frequency.setValueAtTime(
      stationId === 'cathedral_choral'
        ? 900
        : stationId === 'nightcall_synth'
          ? 1250
          : 1550,
      now
    );
    eqBand.Q.value = 1.1;

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, now);
    bedGain.gain.linearRampToValueAtTime(0.0065, now + 0.18);

    const warmthOsc = ctx.createOscillator();
    warmthOsc.type = 'sine';
    warmthOsc.frequency.setValueAtTime(
      stationId === 'cathedral_choral'
        ? 110
        : stationId === 'nightcall_synth'
          ? 65.4
          : 82.4,
      now
    );
    const warmthGain = ctx.createGain();
    warmthGain.gain.setValueAtTime(0.0001, now);
    warmthGain.gain.linearRampToValueAtTime(0.0055, now + 0.25);

    noise.connect(eqBand);
    eqBand.connect(bedGain);
    bedGain.connect(this.masterGain);
    warmthOsc.connect(warmthGain);
    warmthGain.connect(this.masterGain);

    noise.start(now);
    warmthOsc.start(now);

    this.boothBedCleanup = () => {
      try {
        const stopAt = ctx.currentTime + 0.12;
        bedGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        warmthGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        noise.stop(stopAt);
        warmthOsc.stop(stopAt);
      } catch {
        // Ignore already-stopped AudioNode
      }
    };
  }

  private stopRadioBoothBed() {
    if (this.boothBedCleanup) {
      const cleanup = this.boothBedCleanup;
      this.boothBedCleanup = null;
      cleanup();
    }
  }

  private stopActiveTtsSource() {
    if (this.activeTtsSource) {
      try {
        this.activeTtsSource.onended = null;
        this.activeTtsSource.stop();
        this.activeTtsSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.activeTtsSource = null;
    }
  }

  public stopBroadcast(restoreAudio = true) {
    this.broadcastSessionId += 1;
    this.stopActiveTtsSource();
    offlineVoiceEngine.cancelSpeech();
    this.stopRadioBoothBed();
    if (this.broadcastTimer !== null) {
      window.clearTimeout(this.broadcastTimer);
      this.broadcastTimer = null;
    }
    if (this.speechHeartbeatTimer !== null) {
      window.clearInterval(this.speechHeartbeatTimer);
      this.speechHeartbeatTimer = null;
    }
    if (this.activeBroadcast !== null || this.activeBroadcastError !== null) {
      this.activeBroadcast = null;
      this.activeBroadcastError = null;
      this.notifyListeners();
    }
    if (restoreAudio && this.musicEnabled) {
      this.duckBackgroundAudio(false);
    }
  }

  private advanceToNextRadioTrack() {
    if (!this.musicEnabled) return;
    if (this.activeStationId) {
      this.pickStationTrack(this.activeStationId, true);
    } else if (!this.pinnedTrackId) {
      this.pickSceneTrack(this.currentScene, this.isBossEncounter, true);
    }
    this.restartSequencer();
    this.notifyListeners();
  }

  private startRadioBreak(stationId: RadioStationId, advanceAfter: boolean) {
    if (this.trackSpinTimer !== null) {
      window.clearTimeout(this.trackSpinTimer);
      this.trackSpinTimer = null;
    }
    const pool = RADIO_BROADCAST_SEGMENTS.filter((s) => s.stationId === stationId);
    const candidates =
      pool.length > 0
        ? pool
        : RADIO_BROADCAST_SEGMENTS.filter((s) => s.stationId === 'radio_ashenveil_talk');
    if (candidates.length === 0) {
      if (advanceAfter) this.advanceToNextRadioTrack();
      return;
    }

    const lastSegId = this.lastSegmentByStation[stationId];
    const lastIdx = lastSegId ? candidates.findIndex((s) => s.id === lastSegId) : -1;
    const segment = candidates[(lastIdx + 1) % candidates.length];
    this.lastSegmentByStation[stationId] = segment.id;

    this.playBroadcastLines(segment.lines, segment.title, segment.kind, stationId, () => {
      if (advanceAfter && this.musicEnabled) {
        this.playRadioStaticBurst(0.16);
        this.advanceToNextRadioTrack();
      }
    });
  }

  public playCallerSkit(
    lines: RadioBroadcastLine[],
    title: string,
    stationId: RadioStationId = 'radio_ashenveil_talk',
    onComplete?: () => void
  ) {
    this.clearSpinTimers();
    this.playBroadcastLines(lines, title, 'call_in', stationId, onComplete);
  }

  private resolveLineVoice(
    line: RadioBroadcastLine,
    station: RadioStation
  ): { voiceName: AiVoiceName; style: string; accentLabel: string } {
    if (line.role === 'dj') {
      const override = this.stationVoiceOverrides[station.id];
      return {
        voiceName: override ?? station.aiVoiceName,
        style: line.aiVoiceStyle ?? station.aiVoiceStyle,
        accentLabel: override
          ? AI_VOICE_CAST.find((c) => c.id === override)?.label ?? station.aiAccentLabel
          : station.aiAccentLabel,
      };
    }

    const fallbackVoice: AiVoiceName =
      line.voiceHint === 'female'
        ? 'Kore'
        : line.voiceHint === 'gravel'
          ? 'Fenrir'
          : line.voiceHint === 'bright'
            ? 'Puck'
            : 'Charon';

    return {
      voiceName: line.aiVoiceName ?? fallbackVoice,
      style:
        line.aiVoiceStyle ??
        (line.role === 'sponsor'
          ? 'Upbeat vintage fantasy radio jingle announcer with crisp comedic punch.'
          : 'Expressive adventurer calling into a late-night fantasy radio broadcast.'),
      accentLabel:
        line.accentLabel ??
        (line.role === 'sponsor' ? 'Studio Announcer' : 'Astral Call-In'),
    };
  }

  private getTtsCacheKey(voiceName: AiVoiceName, style: string, text: string): string {
    return `${voiceName}::${style.slice(0, 120)}::${text}`;
  }

  private async fetchTtsAudioBuffer(
    voiceName: AiVoiceName,
    style: string,
    text: string,
    stationId: RadioStationId | string = 'realm_fm'
  ): Promise<ArrayBuffer> {
    const key = this.getTtsCacheKey(voiceName, style, text);
    const cached = this.ttsWavCache.get(key);
    if (cached) {
      // Refresh LRU ordering
      this.ttsWavCache.delete(key);
      this.ttsWavCache.set(key, cached);
      return cached;
    }

    // Check persistent disk vault before network
    try {
      const diskCached = await audioVault.getClip(key);
      if (diskCached && diskCached.byteLength >= 64) {
        if (this.ttsWavCache.size >= 64) {
          const oldest = this.ttsWavCache.keys().next().value;
          if (oldest) this.ttsWavCache.delete(oldest);
        }
        this.ttsWavCache.set(key, diskCached);
        return diskCached;
      }
    } catch {
      // Fall through to network
    }

    const existing = this.ttsInFlight.get(key);
    if (existing) {
      return existing;
    }

    const req = (async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 16000);
      try {
        const resp = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ voiceName, style, text }),
          signal: controller.signal,
        });

        if (!resp.ok) {
          let errMsg = `Voice studio returned HTTP ${resp.status}.`;
          try {
            const payload = (await resp.json()) as { error?: string };
            if (payload?.error) errMsg = payload.error;
          } catch {
            // Keep default HTTP error message
          }
          if (resp.status === 503) {
            this.ttsConfigured = false;
          }
          throw new Error(errMsg);
        }

        const wavBuffer = await resp.arrayBuffer();
        if (wavBuffer.byteLength < 64) {
          throw new Error('Received empty voice clip from TTS service.');
        }

        this.ttsConfigured = true;
        if (this.ttsWavCache.size >= 64) {
          const oldest = this.ttsWavCache.keys().next().value;
          if (oldest) this.ttsWavCache.delete(oldest);
        }
        this.ttsWavCache.set(key, wavBuffer);
        // Persist to dedicated IndexedDB v2 vault so it is NEVER downloaded again
        void audioVault.putClip(key, wavBuffer, {
          voiceName,
          stationId,
          textPreview: text.slice(0, 90),
        });
        return wavBuffer;
      } finally {
        window.clearTimeout(timeoutId);
        this.ttsInFlight.delete(key);
      }
    })();

    this.ttsInFlight.set(key, req);
    return req;
  }

  private prefetchBroadcastLine(line: RadioBroadcastLine | undefined, station: RadioStation) {
    if (!line || this.djAudioMode !== 'gemini_cloud' || this.muted || this.ttsConfigured === false) {
      return;
    }
    const resolved = this.resolveLineVoice(line, station);
    this.fetchTtsAudioBuffer(resolved.voiceName, resolved.style, line.text, station.id).catch(() => {
      // Non-blocking warm-up; errors surface only on active line playback
    });
  }

  private async playWavThroughRadioChain(
    wavBuf: ArrayBuffer,
    stationId: RadioStationId,
    session: number,
    onEnded: () => void
  ): Promise<number> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) {
      throw new Error('Audio output is unavailable in this browser.');
    }
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const decoded = await ctx.decodeAudioData(wavBuf.slice(0));
    if (session !== this.broadcastSessionId || this.muted) {
      return 0;
    }

    this.stopActiveTtsSource();

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = decoded;

    // Broadcast radio studio EQ chain: roll sub rumble, boost presence, apply FM/AM bandwidth
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(stationId === 'waterdeep_tavern' ? 92 : 140, now);

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowshelf';
    warmth.frequency.setValueAtTime(stationId === 'cathedral_choral' ? 200 : 240, now);
    warmth.gain.setValueAtTime(stationId === 'cathedral_choral' ? 1.5 : 2.5, now);

    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.setValueAtTime(2600, now);
    presence.Q.setValueAtTime(1.0, now);
    presence.gain.setValueAtTime(3.1, now);

    const radioLp = ctx.createBiquadFilter();
    radioLp.type = 'lowpass';
    radioLp.frequency.setValueAtTime(stationId === 'radio_ashenveil_talk' ? 4300 : 7800, now);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(1.12, now);

    const revSend = ctx.createGain();
    revSend.gain.setValueAtTime(
      stationId === 'cathedral_choral'
        ? 0.36
        : stationId === 'nightcall_synth'
          ? 0.19
          : 0.09,
      now
    );

    source.connect(hp);
    hp.connect(warmth);
    warmth.connect(presence);
    presence.connect(radioLp);
    radioLp.connect(voiceGain);
    voiceGain.connect(this.masterGain);
    voiceGain.connect(revSend);
    revSend.connect(this.reverbSend);

    this.activeTtsSource = source;
    source.onended = () => {
      if (this.activeTtsSource === source) {
        this.activeTtsSource = null;
      }
      if (session === this.broadcastSessionId) {
        onEnded();
      }
    };

    source.start(now);
    return Math.max(1200, Math.round(decoded.duration * 1000));
  }

  private playRadioPersonaCue(stationId: RadioStationId, role: 'dj' | 'caller' | 'sponsor') {
    if (this.muted) return;
    if (role === 'caller') {
      this.playHarpNote(76, 0.24, 0.028, 0);
      this.playHarpNote(83, 0.3, 0.025, 0.085);
      return;
    }
    if (stationId === 'radio_ashenveil_talk') {
      this.playIndustrialSnare(0, 0.028);
      this.playLuteNote(67, 0.32, 0.03, 0.04);
    } else if (stationId === 'nightcall_synth') {
      this.playCrystalSynth(64, 0.44, 0.026, 0);
    } else if (stationId === 'waterdeep_tavern') {
      this.playLuteNote(62, 0.34, 0.03, 0);
    } else if (stationId === 'cathedral_choral') {
      this.playEtherealBell(74, 0.58, 0.025);
    } else {
      this.playDistortedSynthLead(69, 0.28, 0.026);
    }
  }

  private playBardicChimeCadence(stationId: RadioStationId, role: 'dj' | 'caller' | 'sponsor') {
    if (this.muted) return;
    if (role === 'caller') {
      [74, 79, 83].forEach((m, i) => this.playHarpNote(m, 0.38, 0.035, i * 0.08));
      return;
    }
    if (stationId === 'nightcall_synth') {
      [64, 67, 71, 76].forEach((m, i) => this.playCrystalSynth(m, 0.45, 0.028, i * 0.09));
    } else if (stationId === 'cathedral_choral') {
      [64, 71, 76].forEach((m, i) => this.playEtherealBell(m, 0.65, 0.028, i * 0.11));
    } else if (stationId === 'waterdeep_tavern') {
      [62, 66, 69, 74].forEach((m, i) => this.playLuteNote(m, 0.35, 0.035, i * 0.075));
    } else {
      [67, 71, 74].forEach((m, i) => this.playLuteNote(m, 0.32, 0.032, i * 0.07));
    }
  }

  private playBroadcastLines(
    lines: RadioBroadcastLine[],
    title: string,
    kind: 'dj_banter' | 'call_in' | 'sponsor_ad',
    stationId: RadioStationId,
    onComplete?: () => void
  ) {
    if (lines.length === 0) {
      onComplete?.();
      return;
    }
    this.stopBroadcast(false);
    const session = this.broadcastSessionId;
    const station = RADIO_STATIONS.find((s) => s.id === stationId) ?? RADIO_STATIONS[0];

    this.duckBackgroundAudio(true);
    this.playRadioStaticBurst(0.18);
    this.startRadioBoothBed(stationId);

    const runLine = async (idx: number) => {
      if (session !== this.broadcastSessionId) return;
      if (idx >= lines.length) {
        this.stopActiveTtsSource();
        this.stopRadioBoothBed();
        this.activeBroadcast = null;
        if (this.musicEnabled) {
          this.duckBackgroundAudio(false);
        }
        this.notifyListeners();
        onComplete?.();
        return;
      }

      const line = lines[idx];
      const resolved = this.resolveLineVoice(line, station);
      const cacheKey = this.getTtsCacheKey(resolved.voiceName, resolved.style, line.text);
      const willWaitForSynth = this.djAudioMode === 'gemini_cloud' && !this.muted && !this.ttsWavCache.has(cacheKey);

      this.activeBroadcastError = null;
      this.activeBroadcast = {
        stationId,
        stationName: station.name,
        frequency: station.frequency,
        djName: station.djName,
        title,
        kind,
        speaker: line.speaker,
        role: line.role,
        accentLabel: resolved.accentLabel,
        text: line.text,
        lineIndex: idx,
        totalLines: lines.length,
        synthPending: willWaitForSynth,
      };
      this.notifyListeners();
      this.playRadioPersonaCue(stationId, line.role);

      // Warm up the next line in the skit so dialogue flows naturally
      if (idx + 1 < lines.length) {
        this.prefetchBroadcastLine(lines[idx + 1], station);
      }

      let advanced = false;
      const advance = () => {
        if (advanced || session !== this.broadcastSessionId) return;
        advanced = true;
        this.stopActiveTtsSource();
        if (this.broadcastTimer !== null) {
          window.clearTimeout(this.broadcastTimer);
          this.broadcastTimer = null;
        }
        this.broadcastTimer = window.setTimeout(() => {
          void runLine(idx + 1);
        }, 280);
      };

      const captionMs = Math.max(3600, Math.min(12500, line.text.length * 60));

      // 100% Offline Voice Profile Synthesizer (0 MB Data Consumption)
      if (this.djAudioMode === 'offline_voice' && !this.muted) {
        if (this.activeBroadcast) {
          this.activeBroadcast = { ...this.activeBroadcast, synthPending: false };
          this.notifyListeners();
        }
        const speech = offlineVoiceEngine.speak(
          line.text,
          resolved.voiceName,
          () => {
            if (session === this.broadcastSessionId && !advanced) {
              advance();
            }
          },
          (err) => {
            console.warn('[OfflineVoice] Speech failed, using chime cadence:', err);
            this.playBardicChimeCadence(stationId, line.role);
            this.broadcastTimer = window.setTimeout(() => advance(), captionMs);
          }
        );
        this.broadcastTimer = window.setTimeout(() => advance(), speech.estimatedDurationMs + 1200);
        return;
      }

      // Cloud Gemini 3.8 Flash Neural Voice (with permanent IndexedDB caching & offline fallback)
      if (this.djAudioMode === 'gemini_cloud' && !this.muted) {
        try {
          const wavBuf = await this.fetchTtsAudioBuffer(
            resolved.voiceName,
            resolved.style,
            line.text,
            station.id
          );
          if (session !== this.broadcastSessionId || advanced) return;

          if (this.activeBroadcast) {
            this.activeBroadcast = { ...this.activeBroadcast, synthPending: false };
            this.notifyListeners();
          }

          const durationMs = await this.playWavThroughRadioChain(wavBuf, stationId, session, advance);
          if (session !== this.broadcastSessionId || advanced) return;
          this.broadcastTimer = window.setTimeout(() => advance(), durationMs + 900);
          return;
        } catch (err) {
          if (session !== this.broadcastSessionId || advanced) return;
          // Graceful seamless fallback to offline voice profile on network error
          console.warn('[Radio] Cloud voice unavailable, switching seamlessly to offline voice profile:', err);
          if (this.activeBroadcast) {
            this.activeBroadcast = { ...this.activeBroadcast, synthPending: false };
            this.notifyListeners();
          }
          const speech = offlineVoiceEngine.speak(
            line.text,
            resolved.voiceName,
            () => {
              if (session === this.broadcastSessionId && !advanced) {
                advance();
              }
            },
            () => {
              this.playBardicChimeCadence(stationId, line.role);
              this.broadcastTimer = window.setTimeout(() => advance(), captionMs);
            }
          );
          this.broadcastTimer = window.setTimeout(() => advance(), speech.estimatedDurationMs + 1200);
          return;
        }
      }

      if (this.djAudioMode === 'chime') {
        this.playBardicChimeCadence(stationId, line.role);
      }
      this.broadcastTimer = window.setTimeout(() => advance(), captionMs);
    };

    void runLine(0);
  }

  private playHtmlAudio(url: string, startSec = 0, trackKey = url) {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
    }
    const shouldRotateMp3 =
      this.activeStationId !== null || (this.autoDjBreaksEnabled && !this.pinnedTrackId);
    this.audioEl.loop = !shouldRotateMp3;
    this.audioEl.muted = this._muted;
    this.duckBackgroundAudio(Boolean(this.activeBroadcast));
    this.audioEl.onended = () => {
      if (!this.musicEnabled || this.muted) return;
      const stationTarget = this.activeStationId ?? this.activeTrack.stationId;
      if (this.autoDjBreaksEnabled && !this.pinnedTrackId) {
        this.startRadioBreak(stationTarget, true);
      } else {
        this.advanceToNextRadioTrack();
      }
    };
    if (this.activeAudioUrl !== url || this.activeTrackKey !== trackKey) {
      const urlChanged = this.activeAudioUrl !== url;
      this.activeAudioUrl = url;
      this.activeTrackKey = trackKey;
      if (urlChanged) {
        this.audioEl.src = url;
      }
      const applyStartOffset = () => {
        if (!this.audioEl) return;
        try {
          if (startSec > 0 && Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 10) {
            this.audioEl.currentTime = Math.min(startSec, Math.max(0, this.audioEl.duration - 10));
          } else {
            this.audioEl.currentTime = startSec;
          }
        } catch {
          // Ignore seek errors before buffer ready
        }
      };
      if (this.audioEl.readyState >= 1 && !urlChanged) {
        applyStartOffset();
      } else {
        this.audioEl.addEventListener('loadedmetadata', applyStartOffset, { once: true });
      }
    }
    this.audioEl.play().catch(() => {
      // Autoplay blocked until next interaction
    });
  }

  private stopAmbienceLoop() {
    this.stopHtmlAudio();
    this.clearSpinTimers();
    this.stopBroadcast(false);
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.weatherPulseTimer !== null) {
      window.clearInterval(this.weatherPulseTimer);
      this.weatherPulseTimer = null;
    }
    if (this.weatherGain && this.ctx) {
      this.weatherGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
  }

  private playWeatherAccentPulse(ctx: AudioContext) {
    if (this.muted || !this.musicEnabled || !this.masterGain) return;
    const now = ctx.currentTime;
    const damp = this.isIndoors ? 0.35 : 1;

    // Cozy indoor fireplace hearth crackle
    if (this.isIndoors && this.indoorHasHearth && Math.random() < 0.72) {
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = 'triangle';
      const baseF = 160 + Math.random() * 620;
      pop.frequency.setValueAtTime(baseF, now);
      pop.frequency.exponentialRampToValueAtTime(Math.max(60, baseF * 0.45), now + 0.05);
      popGain.gain.setValueAtTime(0.0001, now);
      popGain.gain.linearRampToValueAtTime(0.014, now + 0.005);
      popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      pop.connect(popGain);
      popGain.connect(this.masterGain);
      pop.start(now);
      pop.stop(now + 0.07);
    }

    if (this.currentScene === 'dungeon') {
      // Subterranean spatial soundscape accents
      const theme = this.currentDungeonTheme;
      // Cavern water droplet echo
      if ((theme === 'sunken_abbey' ? Math.random() < 0.65 : Math.random() < 0.32) && this.reverbSend) {
        const drip = ctx.createOscillator();
        const dripGain = ctx.createGain();
        drip.type = 'sine';
        const f = 1450 + Math.random() * 1100;
        drip.frequency.setValueAtTime(f, now);
        drip.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.05);
        dripGain.gain.setValueAtTime(0.0001, now);
        dripGain.gain.linearRampToValueAtTime(0.012, now + 0.004);
        dripGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        drip.connect(dripGain);
        dripGain.connect(this.masterGain);
        dripGain.connect(this.reverbSend);
        drip.start(now);
        drip.stop(now + 0.08);
      }
      // Obsidian Keep: low magma bubble pop
      if (theme === 'obsidian_keep' && Math.random() < 0.42) {
        const bubble = ctx.createOscillator();
        const bGain = ctx.createGain();
        bubble.type = 'sine';
        bubble.frequency.setValueAtTime(110 + Math.random() * 50, now);
        bubble.frequency.exponentialRampToValueAtTime(45, now + 0.12);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(0.016, now + 0.01);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        bubble.connect(bGain);
        bGain.connect(this.masterGain);
        bubble.start(now);
        bubble.stop(now + 0.15);
      }
      // Catacombs: hollow cavern draft whisper
      if (theme === 'catacombs' && Math.random() < 0.28 && this.reverbSend) {
        const draft = ctx.createOscillator();
        const dGain = ctx.createGain();
        draft.type = 'triangle';
        draft.frequency.setValueAtTime(95, now);
        draft.frequency.linearRampToValueAtTime(130, now + 0.4);
        draft.frequency.linearRampToValueAtTime(70, now + 0.9);
        dGain.gain.setValueAtTime(0.0001, now);
        dGain.gain.linearRampToValueAtTime(0.009, now + 0.25);
        dGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
        draft.connect(dGain);
        dGain.connect(this.reverbSend);
        draft.start(now);
        draft.stop(now + 1.0);
      }
      return;
    }

    if (this.currentWeather === 'Misty Rain') {
      // Raindrop patter
      if (Math.random() < 0.8) {
        const drop = ctx.createOscillator();
        const dropGain = ctx.createGain();
        drop.type = 'sine';
        const f = 950 + Math.random() * 1400;
        drop.frequency.setValueAtTime(f, now);
        drop.frequency.exponentialRampToValueAtTime(f * 0.65, now + 0.045);
        dropGain.gain.setValueAtTime(0.0001, now);
        dropGain.gain.linearRampToValueAtTime(0.008 * damp, now + 0.004);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        drop.connect(dropGain);
        dropGain.connect(this.masterGain);
        drop.start(now);
        drop.stop(now + 0.055);
      }
      // Occasional distant thunder roll
      if (Math.random() < 0.14) {
        const th = ctx.createOscillator();
        const thGain = ctx.createGain();
        th.type = 'sine';
        th.frequency.setValueAtTime(62 + Math.random() * 14, now);
        th.frequency.exponentialRampToValueAtTime(36, now + 1.4);
        thGain.gain.setValueAtTime(0.0001, now);
        thGain.gain.linearRampToValueAtTime(0.026 * damp, now + 0.16);
        thGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        th.connect(thGain);
        thGain.connect(this.masterGain);
        th.start(now);
        th.stop(now + 1.55);
      }
    } else if (this.currentWeather === 'Ash Storm' && !this.isIndoors) {
      // Cinder crackle pops in the ash gale
      if (Math.random() < 0.55) {
        const spark = ctx.createOscillator();
        const spGain = ctx.createGain();
        spark.type = 'sawtooth';
        spark.frequency.setValueAtTime(420 + Math.random() * 480, now);
        spGain.gain.setValueAtTime(0.0001, now);
        spGain.gain.linearRampToValueAtTime(0.006, now + 0.005);
        spGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        spark.connect(spGain);
        spGain.connect(this.masterGain);
        spark.start(now);
        spark.stop(now + 0.045);
      }
    } else if (this.currentWeather === 'Starfall' && !this.isIndoors && Math.random() < 0.35) {
      const notes = [83, 86, 88, 91, 95];
      this.playEtherealBell(notes[Math.floor(Math.random() * notes.length)], 0.9, 0.008);
    }
  }

  private updateWeatherLayer() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicEnabled || this.muted || !this.masterGain) return;

    if (!this.weatherNoise) {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.075;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const lfoOsc = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfoOsc.type = 'sine';
      lfoOsc.frequency.value = 0.18;
      lfoGain.gain.value = 0;
      lfoOsc.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfoOsc.start();

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start();

      this.weatherNoise = noise;
      this.weatherFilter = filter;
      this.weatherLfoOsc = lfoOsc;
      this.weatherLfoGain = lfoGain;
      this.weatherGain = gain;
    }

    if (this.weatherPulseTimer === null) {
      this.weatherPulseTimer = window.setInterval(() => {
        if (this.ctx && this.musicEnabled && !this.muted) {
          this.playWeatherAccentPulse(this.ctx);
        }
      }, 650);
    }

    // Keep ambient noise tasteful indoors and during vocal MP3 playback
    if (this.weatherFilter && this.weatherGain) {
      const isVocalMp3 = Boolean(this.getEffectiveAudioUrl(this.activeTrack));
      const indoorFactor = this.isIndoors ? 0.34 : 1.0;
      let targetFreq = this.isIndoors ? 220 : 320;
      let targetGain = (isVocalMp3 ? 0.004 : 0.011) * indoorFactor;
      let lfoSweep = 0;

      if (this.currentScene === 'dungeon' && this.currentDungeonTheme) {
        if (this.currentDungeonTheme === 'obsidian_keep') {
          targetFreq = 155;
          targetGain = isVocalMp3 ? 0.007 : 0.022;
        } else if (this.currentDungeonTheme === 'sunken_abbey') {
          targetFreq = 520;
          targetGain = isVocalMp3 ? 0.007 : 0.02;
        } else {
          targetFreq = 230;
          targetGain = isVocalMp3 ? 0.006 : 0.018;
        }
      } else if (this.currentWeather === 'Misty Rain') {
        targetFreq = this.isIndoors ? 390 : 1450;
        targetGain = (isVocalMp3 ? 0.009 : 0.032) * indoorFactor;
        lfoSweep = this.isIndoors ? 20 : 120;
      } else if (this.currentWeather === 'Ash Storm') {
        targetFreq = this.isIndoors ? 260 : 680;
        targetGain = (isVocalMp3 ? 0.01 : 0.036) * indoorFactor;
        lfoSweep = this.isIndoors ? 60 : 260;
      } else if (this.currentScene === 'dungeon') {
        targetFreq = 260;
        targetGain = isVocalMp3 ? 0.006 : 0.018;
      } else if (this.isIndoors && this.indoorHasHearth) {
        targetFreq = 320;
        targetGain = isVocalMp3 ? 0.005 : 0.014;
      }

      this.weatherFilter.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.5);
      this.weatherGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.5);
      if (this.weatherLfoGain) {
        this.weatherLfoGain.gain.setTargetAtTime(lfoSweep, ctx.currentTime, 0.5);
      }
    }
  }

  private restartSequencer() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.trackSpinTimer !== null) {
      window.clearTimeout(this.trackSpinTimer);
      this.trackSpinTimer = null;
    }
    if (this.rotationTimeout !== null) {
      window.clearTimeout(this.rotationTimeout);
      this.rotationTimeout = null;
    }
    if (!this.musicEnabled) {
      this.stopHtmlAudio();
      return;
    }

    // Stream authentic pre-recorded human-vocal MP3 tracks directly via HTMLAudioElement
    const effectiveUrl = this.getEffectiveAudioUrl(this.activeTrack);
    if (effectiveUrl) {
      this.currentLyricIndex = 0;
      this.playHtmlAudio(effectiveUrl, this.activeTrack.audioStartSec ?? 0, this.activeTrack.id);

      this.musicTimer = window.setInterval(() => {
        const lyrics = this.getCurrentTrackLyrics();
        if (!this.musicEnabled || this.muted || !lyrics.length) return;
        const len = lyrics.length;
        const nextIdx =
          this.audioEl && this.audioEl.duration > 0
            ? Math.floor((this.audioEl.currentTime / Math.max(12, this.audioEl.duration)) * len * 2) % len
            : (this.currentLyricIndex + 1) % len;
        if (nextIdx !== this.currentLyricIndex) {
          this.currentLyricIndex = nextIdx;
          this.notifyListeners();
        }
      }, 3800);

      // Rotate radio tracks cleanly after spin so automated DJ & call-in breaks happen naturally between tracks
      const shouldSpinRadio =
        this.activeStationId !== null || (this.autoDjBreaksEnabled && !this.pinnedTrackId);
      if (shouldSpinRadio) {
        const spinMs = this.activeStationId === 'radio_ashenveil_talk' ? 26000 : 54000;
        this.trackSpinTimer = window.setTimeout(() => {
          this.trackSpinTimer = null;
          if (!this.musicEnabled || this.muted || this.activeBroadcast) return;
          const targetStation = this.activeStationId ?? this.activeTrack.stationId;
          if (this.autoDjBreaksEnabled) {
            this.startRadioBreak(targetStation, true);
          } else {
            this.advanceToNextRadioTrack();
          }
        }, spinMs);
      }
      return;
    }

    this.stopHtmlAudio();

    const motif = this.aiMotifOverride ?? this.activeMotif;
    const stepMs = Math.max(205, Math.round((60 / Math.max(50, motif.bpm)) * 500));

    const triggerTick = () => {
      if (this.muted || !this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const track = this.activeTrack;
      const activeM = this.aiMotifOverride ?? this.activeMotif;
      const scale = activeM.scaleIntervals;
      const nightShift = this.currentTime === 'Night' ? -1 : 0;
      const root = activeM.rootMidi + nightShift;
      const step = this.stepIdx;
      this.stepIdx += 1;
      this.stepsOnCurrentTrack += 1;

      const chordList = track.chords;
      const barIndex = Math.floor(step / 8) % chordList.length;
      const barStep = step % 8;
      const phraseStep = step % 16;
      const chordOffsets = chordList[barIndex];
      const melodyOffset = track.melody[phraseStep % track.melody.length];

      // Lower synth volume slightly while a radio DJ or caller is speaking over the bed
      const bedScale = this.activeBroadcast ? 0.34 : 1;

      // Update real-time singing lyric synchronizer
      if (track.hasVocals && track.lyrics?.length) {
        const lyricIdx = Math.floor(step / 16) % track.lyrics.length;
        if (lyricIdx !== this.currentLyricIndex) {
          this.currentLyricIndex = lyricIdx;
          this.notifyListeners();
        }
      }

      // 1. Lush pad anchor
      if (barStep === 0) {
        const padDur = (stepMs * 8.8) / 1000;
        const padNotes = chordOffsets.slice(0, 4).map((offset) => root + offset);
        const padGain = (track.style.startsWith('power_glove') ? 0.032 : 0.04) * bedScale;
        this.playPadChord(padNotes, padDur, padGain, true);
      }

      // 2. Overhauled collection instrumentation
      switch (track.style) {
        case 'vocal_anthem': {
          if (barStep === 0 || barStep === 4) {
            this.playWarDrum(true);
            this.playTimpani(root - 12 + chordOffsets[0], true);
          } else if (barStep === 2 || barStep === 6) {
            this.playWarDrum(false);
          }
          const off = chordOffsets[barStep % chordOffsets.length];
          this.playStringStaccato(root + 12 + off, 0.22, 0.04 * bedScale);
          if (melodyOffset > -50 && !this.activeBroadcast) {
            const noteDur = (stepMs * 1.9) / 1000;
            this.playVocalFormantNote(root + melodyOffset, noteDur, 0.065, 'tenor');
            if (barStep === 0 && barIndex % 2 === 1) {
              this.playVocalFormantNote(root + melodyOffset + 12, noteDur * 0.8, 0.035, 'choral_choir', 0.04);
            }
          }
          break;
        }

        case 'vocal_ethereal_choir': {
          // Cascading multi-octave Celtic harp arpeggios
          const harpPattern = [0, 2, 4, 1, 3, 2, 4, 1];
          const harpOff = chordOffsets[harpPattern[barStep % harpPattern.length] % chordOffsets.length];
          this.playHarpNote(root + 12 + harpOff, 3.2, (barStep % 2 === 0 ? 0.042 : 0.032) * bedScale);
          if (barStep === 1 || barStep === 5) {
            this.playHarpNote(root + 24 + harpOff, 2.2, 0.02 * bedScale);
          }

          // Shimmering cathedral bell and low crystal drone
          if (barStep === 0) {
            this.playEtherealBell(root + 24 + scale[2 % scale.length], 4.2, 0.026 * bedScale);
            this.playCrystalSynth(root - 12 + chordOffsets[0], 2.8, 0.045 * bedScale);
          } else if (barStep === 4) {
            this.playEtherealBell(root + 24 + scale[4 % scale.length], 3.8, 0.022 * bedScale);
          }

          // Soaring ethereal soprano + choral choir dual-formant resonance
          if (melodyOffset > -50 && !this.activeBroadcast && (barStep === 0 || barStep === 2 || barStep === 4 || barStep === 6)) {
            const noteDur = (stepMs * 2.6) / 1000;
            this.playVocalFormantNote(root + melodyOffset, noteDur, 0.068, 'soprano');
            this.playVocalFormantNote(root + melodyOffset - 12, noteDur, 0.034, 'choral_choir');
            if (barStep === 4) {
              this.playVocalFormantNote(root + melodyOffset + 7, noteDur * 0.7, 0.024, 'soprano', 0.04);
            }
          }
          break;
        }

        case 'vocal_tavern_bard': {
          if (barStep === 0 || barStep === 4) {
            this.playWarDrum(true);
          } else if (barStep === 2 || barStep === 6) {
            this.playWarDrum(false);
          }
          const luteOff = chordOffsets[[0, 2, 4, 1, 3, 2, 4, 0][barStep] % chordOffsets.length];
          this.playLuteNote(root + 12 + luteOff, 1.4, (barStep % 2 === 0 ? 0.048 : 0.036) * bedScale);
          if (barStep % 2 === 1 && melodyOffset > -50) {
            this.playHarpNote(root + 24 + (melodyOffset % 12), 0.45, 0.024 * bedScale);
          }
          if (melodyOffset > -50 && !this.activeBroadcast && (barStep % 2 === 0 || barStep === 5)) {
            const noteDur = (stepMs * 1.75) / 1000;
            this.playVocalFormantNote(root + melodyOffset, noteDur, 0.066, 'bard_baritone');
            if (barStep === 6) {
              this.playVocalFormantNote(root + melodyOffset + 7, noteDur * 0.8, 0.032, 'tenor', 0.03);
            }
          }
          break;
        }

        case 'anime_op_rock': {
          const phraseBar = Math.floor(step / 16) % 2;
          if (barStep === 0 || barStep === 4) {
            this.playWarDrum(true);
          } else if (barStep === 2 || barStep === 6) {
            this.playIndustrialSnare(0, 0.085 * bedScale);
          }
          // Driving hi-hat pulse with upbeat fill on bar turnaround
          this.playHiHat(barStep === 7 && phraseBar === 1, 0, (barStep % 2 === 1 ? 0.028 : 0.018) * bedScale);
          if (barStep === 7 && phraseBar === 1) {
            this.playIndustrialSnare((stepMs * 0.5) / 1000, 0.055 * bedScale);
          }

          const arpIdx = (barStep + phraseBar * 2) % chordOffsets.length;
          const arpNote = root + 12 + chordOffsets[arpIdx];
          this.playStringStaccato(arpNote, 0.21, 0.046 * bedScale);
          if (barStep % 2 === 0 || barStep === 7) {
            const bassOff = barStep === 7 ? chordOffsets[chordOffsets.length - 1] : chordOffsets[0];
            this.playDarksynthBass(root - 12 + bassOff, 0.24, 0.054 * bedScale);
          }
          if (melodyOffset > -50 && !this.activeBroadcast) {
            const noteDur = (stepMs * 1.9) / 1000;
            this.playVocalFormantNote(root + melodyOffset, noteDur, 0.06, 'anime_lead');
            if (barStep % 2 === 0) {
              this.playDistortedSynthLead(root + melodyOffset + (phraseBar === 1 ? 12 : 0), noteDur * 0.78, 0.032);
            }
          }
          break;
        }

        case 'power_glove_dmc':
        case 'power_glove_boss': {
          const isBoss = track.style === 'power_glove_boss';
          const phraseBar = Math.floor(step / 16) % 2;
          if (barStep === 0 || barStep === 4 || (isBoss && barStep === 3)) {
            this.playWarDrum(true);
            if (isBoss && barStep === 0) {
              this.playTimpani(root, true);
            }
          }
          if (barStep === 2 || barStep === 6) {
            this.playIndustrialSnare(0, (isBoss ? 0.105 : 0.088) * bedScale);
          }
          this.playHiHat(barStep === 7, (stepMs * 0.5) / 1000, (isBoss ? 0.032 : 0.024) * bedScale);

          const bassStep =
            barStep === 7 && phraseBar === 1
              ? chordOffsets[chordOffsets.length - 1]
              : barStep % 4 === 3
                ? chordOffsets[1]
                : chordOffsets[0];
          const bassOct = barStep % 2 === 1 && !isBoss ? 12 : 0;
          this.playDarksynthBass(root + bassStep + bassOct, 0.22, (isBoss ? 0.092 : 0.078) * bedScale);
          if (melodyOffset > -50 && !this.activeBroadcast) {
            const dur = (stepMs * 1.55) / 1000;
            this.playDistortedSynthLead(
              root + 12 + melodyOffset + (phraseBar === 1 && barStep >= 6 ? 12 : 0),
              dur,
              isBoss ? 0.062 : 0.05
            );
            if (isBoss && barStep === 0) {
              this.playVocalFormantNote(root + 24 + melodyOffset, dur * 1.65, 0.038, 'choral_choir');
            }
          }
          break;
        }

        case 'power_glove_secrets': {
          // Moody "Secrets"-inspired Power Glove stereo chorus arpeggio + glassy crystal synth + warm gated snare
          const phraseBar = Math.floor(step / 16) % 2;
          const rootBass = root + (barStep === 7 ? chordOffsets[1] : chordOffsets[0]);
          const bassOctave = barStep % 2 === 1 ? 12 : 0;
          this.playDarksynthBass(
            rootBass + bassOctave,
            0.25,
            (barStep % 2 === 0 ? 0.07 : 0.044) * bedScale
          );
          if (barStep === 0 || barStep === 4) {
            this.playWarDrum(true);
          }
          if (barStep === 2 || barStep === 6) {
            this.playIndustrialSnare(0, 0.058 * bedScale);
          }
          this.playHiHat(false, (stepMs * 0.5) / 1000, 0.018 * bedScale);

          // Shimmering stereo crystal arpeggio across chord intervals (A/B harmonic turn)
          const arpOffset = chordOffsets[(barStep * 2 + phraseBar) % chordOffsets.length];
          this.playCrystalSynth(root + 12 + arpOffset, 0.62, 0.028 * bedScale, (stepMs * 0.5) / 1000);
          if (melodyOffset > -50) {
            const dur = (stepMs * 2.25) / 1000;
            this.playCrystalSynth(root + 12 + melodyOffset, dur, 0.048 * bedScale);
            if (barStep === 0 || barStep === 4) {
              this.playCelloNote(root + melodyOffset, dur * 1.3, 0.03 * bedScale);
            }
            if (track.vocalLead === 'soprano' && !this.activeBroadcast && (barStep === 0 || barStep === 3 || barStep === 5)) {
              this.playVocalFormantNote(root + 12 + melodyOffset, dur * 1.2, 0.048, 'soprano');
            }
          }
          break;
        }
      }

      // 3. Auto-rotate tracks smoothly & air DJ / call-in segments between tracks
      const rotationThresholdSteps =
        this.activeStationId === 'radio_ashenveil_talk'
          ? 48
          : track.scene === 'combat'
            ? 112
            : 88;
      const shouldRotate =
        (this.activeStationId !== null || !this.pinnedTrackId) &&
        !this.aiMotifOverride &&
        !(this.currentScene === 'combat' && this.isBossEncounter) &&
        this.stepsOnCurrentTrack >= rotationThresholdSteps &&
        barStep === 7;

      if (shouldRotate && !this.activeBroadcast) {
        if (this.musicTimer !== null) {
          window.clearInterval(this.musicTimer);
          this.musicTimer = null;
        }
        this.rotationTimeout = window.setTimeout(() => {
          this.rotationTimeout = null;
          if (!this.musicEnabled) return;
          const targetStation = this.activeStationId ?? this.activeTrack.stationId;
          if (this.autoDjBreaksEnabled) {
            // Keep subtle synth bed rolling softly while DJ & callers banter, then spin next track
            this.musicTimer = window.setInterval(triggerTick, stepMs);
            this.startRadioBreak(targetStation, true);
          } else {
            this.advanceToNextRadioTrack();
          }
        }, Math.max(400, stepMs));
      }
    };

    triggerTick();
    this.musicTimer = window.setInterval(triggerTick, stepMs);
  }

  /** Soft stone boot footstep with natural organic pitch variation */
  playStep() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const pitchJitter = 0.9 + Math.random() * 0.2;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340 * pitchJitter;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(105 * pitchJitter, now);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.05);
    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.032, now);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    thud.connect(thudGain);
    thudGain.connect(this.masterGain);

    noise.start(now);
    thud.start(now);
    noise.stop(now + 0.065);
    thud.stop(now + 0.065);
  }

  /** Realistic wooden tabletop polyhedral dice tray clatter */
  playDiceRoll() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const tapOffsets = [0, 0.038, 0.084, 0.138, 0.205];
    tapOffsets.forEach((offset, idx) => {
      const t = ctx.currentTime + offset;
      const decay = 0.036 + idx * 0.006;

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1150 + Math.random() * 680, t);
      bp.Q.value = 4.2;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.075 - idx * 0.008, t);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + decay);

      const click = ctx.createOscillator();
      click.type = 'triangle';
      const baseHz = 380 + idx * 55 + Math.random() * 90;
      click.frequency.setValueAtTime(baseHz, t);
      click.frequency.exponentialRampToValueAtTime(baseHz * 0.55, t + decay);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.048, t);
      cGain.gain.exponentialRampToValueAtTime(0.0001, t + decay);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain!);
      nGain.connect(this.reverbSend!);
      click.connect(cGain);
      cGain.connect(this.masterGain!);

      noise.start(t);
      click.start(t);
      noise.stop(t + decay + 0.02);
      click.stop(t + decay + 0.02);
    });
  }

  /** Visceral combat hit: razor blade clang + directional steel sweep + armor impact thud + resonant ring */
  playHit() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;
    const now = ctx.currentTime;

    // Razor steel slash sweep
    const slash = ctx.createBufferSource();
    slash.buffer = this.getNoiseBuffer(ctx);
    const slashFilter = ctx.createBiquadFilter();
    slashFilter.type = 'bandpass';
    slashFilter.Q.value = 2.2;
    slashFilter.frequency.setValueAtTime(4200, now);
    slashFilter.frequency.exponentialRampToValueAtTime(780, now + 0.12);

    const slashGain = ctx.createGain();
    slashGain.gain.setValueAtTime(0.22, now);
    slashGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    // Deep physical armor punch
    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(195, now);
    body.frequency.exponentialRampToValueAtTime(38, now + 0.16);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.24, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    // Metallic blade clang transient & high harmonic chime
    [980, 1640, 2460].forEach((hz, i) => {
      const ring = ctx.createOscillator();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(hz, now + 0.005);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(i === 0 ? 0.045 : 0.024 / (i + 1), now + 0.005);
      rGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      ring.connect(rGain);
      rGain.connect(this.masterGain!);
      rGain.connect(this.reverbSend!);
      ring.start(now + 0.005);
      ring.stop(now + 0.3);
    });

    const revSend = ctx.createGain();
    revSend.gain.value = 0.55;

    slash.connect(slashFilter);
    slashFilter.connect(slashGain);
    slashGain.connect(this.masterGain);
    slashGain.connect(revSend);

    body.connect(bodyGain);
    bodyGain.connect(this.masterGain);
    bodyGain.connect(revSend);
    revSend.connect(this.reverbSend);

    slash.start(now);
    body.start(now);
    slash.stop(now + 0.15);
    body.stop(now + 0.2);
  }

  /** Cinema-grade Critical Strike: heavy steel cleave + sub-bass shockwave + 4-tone resonant chime + heroic brass */
  playCrit() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;
    const now = ctx.currentTime;

    // Devastating double-bladed cleave transient
    const cleave = ctx.createBufferSource();
    cleave.buffer = this.getNoiseBuffer(ctx);
    const cleaveBp = ctx.createBiquadFilter();
    cleaveBp.type = 'bandpass';
    cleaveBp.Q.value = 1.6;
    cleaveBp.frequency.setValueAtTime(5400, now);
    cleaveBp.frequency.exponentialRampToValueAtTime(420, now + 0.18);
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.28, now);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    // Cinematic sub-bass impact boom
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(175, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.34);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.32, now);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    // 4-Tone ringing steel harmonics
    [1280, 1920, 2560, 3840].forEach((hz, idx) => {
      const steel = ctx.createOscillator();
      steel.type = 'sine';
      steel.frequency.setValueAtTime(hz, now);
      const stGain = ctx.createGain();
      stGain.gain.setValueAtTime(0.055 / (idx + 1), now);
      stGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      steel.connect(stGain);
      stGain.connect(this.masterGain!);
      stGain.connect(this.reverbSend!);
      steel.start(now);
      steel.stop(now + 0.68);
    });

    // Heroic brass triad fanfare
    this.playHornNote(69, 0.58, 0.065, 0.03);
    this.playHornNote(76, 0.72, 0.058, 0.08);
    this.playHornNote(81, 0.85, 0.052, 0.14);

    cleave.connect(cleaveBp);
    cleaveBp.connect(cGain);
    cGain.connect(this.masterGain);
    cGain.connect(this.reverbSend);

    sub.connect(sGain);
    sGain.connect(this.masterGain);
    sGain.connect(this.reverbSend);

    cleave.start(now);
    sub.start(now);
    cleave.stop(now + 0.22);
    sub.stop(now + 0.4);
  }

  /** Airy steel/arrow whoosh for missed attacks */
  playMiss() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;
    const now = ctx.currentTime;

    const whoosh = ctx.createBufferSource();
    whoosh.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.4;
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + 0.19);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.35;

    whoosh.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(revSend);
    revSend.connect(this.reverbSend);

    whoosh.start(now);
    whoosh.stop(now + 0.23);
  }

  /** Arcane cast shimmer for offensive/tactical skills */
  playSpell() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend || !this.delaySend) return;
    const now = ctx.currentTime;

    const shimmer = ctx.createBufferSource();
    shimmer.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.Q.value = 3.2;
    hp.frequency.setValueAtTime(900, now);
    hp.frequency.exponentialRampToValueAtTime(3400, now + 0.18);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.0001, now);
    sGain.gain.linearRampToValueAtTime(0.075, now + 0.03);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    shimmer.connect(hp);
    hp.connect(sGain);
    sGain.connect(this.masterGain);
    sGain.connect(this.reverbSend);
    shimmer.start(now);
    shimmer.stop(now + 0.25);

    this.playHarpNote(74, 0.7, 0.048, 0);
    this.playHarpNote(81, 0.85, 0.045, 0.045);
  }

  /** Radiant restorative harp cascade & chime */
  playHeal() {
    if (this.muted) return;
    [72, 76, 79, 84].forEach((midi, idx) => {
      this.playHarpNote(midi, 1.4, 0.058, idx * 0.065);
    });
  }

  /** Crisp realistic clinking gold coins */
  playCoin() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    [0, 0.068].forEach((offset, bounce) => {
      const t = ctx.currentTime + offset;
      const freqs = bounce === 0 ? [2460, 3690, 4910] : [2780, 4170];
      freqs.forEach((hz, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.042 / (i + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(gain);
        gain.connect(this.masterGain!);
        gain.connect(this.reverbSend!);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    });
  }

  /** Nordic brass & string chord level-up fanfare */
  playLevelUp() {
    if (this.muted) return;
    const notes = [62, 69, 74, 78];
    notes.forEach((midi, idx) => {
      this.playHornNote(midi, 1.55, 0.062, idx * 0.11);
      this.playHarpNote(midi + 12, 1.8, 0.044, idx * 0.11);
    });
  }
}

export const soundFx = new SoundEngine();
