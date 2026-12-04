// ============================================================================
// EMBERHEARTH · OFFLINE VOICE PROFILES & PERSISTENT AUDIO VAULT
// Provides 100% offline speech synthesis with tailored acoustic persona profiles
// and permanent IndexedDB storage to eliminate repeat API calls & data usage.
// ============================================================================

export type OfflineVoiceId =
  | 'Zephyr'
  | 'Kore'
  | 'Puck'
  | 'Fenrir'
  | 'Charon'
  | 'Lyra'
  | 'Torvald'
  | 'Vespera'
  | 'Brother Corvin'
  | 'Barnaby'
  | 'Sister Judith'
  | 'Old Silas';

export interface OfflineAcousticProfile {
  id: OfflineVoiceId;
  label: string;
  gender: 'female' | 'male';
  timbre: string;
  pitch: number;
  rate: number;
  volume: number;
  preferredLocales: string[];
  preferredVoiceKeywords: string[];
  avoidKeywords: string[];
}

export const OFFLINE_VOICE_PROFILES: Record<OfflineVoiceId, OfflineAcousticProfile> = {
  Zephyr: {
    id: 'Zephyr',
    label: 'Zephyr · Smoky Velvet Alto',
    gender: 'female',
    timbre: 'Warm nocturnal velvet alto',
    pitch: 0.82,
    rate: 0.94,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-US', 'en-CA', 'en-AU'],
    preferredVoiceKeywords: ['female', 'serena', 'stephanie', 'victoria', 'karen', 'samantha', 'natural', 'uk'],
    avoidKeywords: ['child', 'junior', 'male', 'david', 'alex'],
  },
  Kore: {
    id: 'Kore',
    label: 'Kore · Poised Soprano',
    gender: 'female',
    timbre: 'Crisp aristocratic clarity soprano',
    pitch: 1.20,
    rate: 1.02,
    volume: 1.0,
    preferredLocales: ['en-IE', 'en-GB', 'en-US'],
    preferredVoiceKeywords: ['female', 'fiona', 'moira', 'samantha', 'zira', 'clarity'],
    avoidKeywords: ['male', 'deep', 'baritone'],
  },
  Puck: {
    id: 'Puck',
    label: 'Puck · Quick-Witted Tenor',
    gender: 'male',
    timbre: 'Bright kinetic tenor',
    pitch: 1.16,
    rate: 1.15,
    volume: 1.0,
    preferredLocales: ['en-US', 'en-GB', 'en-CA'],
    preferredVoiceKeywords: ['male', 'daniel', 'alex', 'junior', 'guy', 'light'],
    avoidKeywords: ['female', 'grandpa', 'deep'],
  },
  Fenrir: {
    id: 'Fenrir',
    label: 'Fenrir · Booming Hearth Baritone',
    gender: 'male',
    timbre: 'Deep booming gravelly baritone',
    pitch: 0.64,
    rate: 0.88,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-US', 'en-AU'],
    preferredVoiceKeywords: ['male', 'fred', 'oliver', 'david', 'deep', 'george', 'bass'],
    avoidKeywords: ['female', 'child', 'high'],
  },
  Charon: {
    id: 'Charon',
    label: 'Charon · Dramatic Lead Baritone',
    gender: 'male',
    timbre: 'Crisp dramatic lead baritone',
    pitch: 0.94,
    rate: 1.04,
    volume: 1.0,
    preferredLocales: ['en-US', 'en-GB'],
    preferredVoiceKeywords: ['male', 'tom', 'daniel', 'richard', 'natural'],
    avoidKeywords: ['female', 'whisper'],
  },
  // Dedicated Callers
  Lyra: {
    id: 'Lyra',
    label: 'Lyra · Bright High Soprano',
    gender: 'female',
    timbre: 'Energetic young adventurer',
    pitch: 1.14,
    rate: 1.06,
    volume: 1.0,
    preferredLocales: ['en-US', 'en-GB'],
    preferredVoiceKeywords: ['female', 'samantha', 'victoria'],
    avoidKeywords: ['male'],
  },
  Torvald: {
    id: 'Torvald',
    label: 'Torvald · Grizzled Dwarf Baritone',
    gender: 'male',
    timbre: 'Gruff ancient mountain dwarf',
    pitch: 0.58,
    rate: 0.84,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-AU'],
    preferredVoiceKeywords: ['male', 'deep', 'fred', 'george'],
    avoidKeywords: ['female', 'child'],
  },
  Vespera: {
    id: 'Vespera',
    label: 'Vespera · Velvet Shadow Alto',
    gender: 'female',
    timbre: 'Mysterious low-toned rogue',
    pitch: 0.86,
    rate: 0.92,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-US'],
    preferredVoiceKeywords: ['female', 'serena', 'karen'],
    avoidKeywords: ['male'],
  },
  'Brother Corvin': {
    id: 'Brother Corvin',
    label: 'Brother Corvin · Solemn Tenor',
    gender: 'male',
    timbre: 'Gentle contemplative friar',
    pitch: 0.92,
    rate: 0.90,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-US'],
    preferredVoiceKeywords: ['male', 'daniel', 'oliver'],
    avoidKeywords: ['female'],
  },
  Barnaby: {
    id: 'Barnaby',
    label: 'Barnaby · Raspy Goblin Tenor',
    gender: 'male',
    timbre: 'High-pitched manic merchant',
    pitch: 1.36,
    rate: 1.24,
    volume: 1.0,
    preferredLocales: ['en-US', 'en-GB'],
    preferredVoiceKeywords: ['male', 'junior', 'alex'],
    avoidKeywords: ['female'],
  },
  'Sister Judith': {
    id: 'Sister Judith',
    label: 'Sister Judith · Stern Abbess Alto',
    gender: 'female',
    timbre: 'Commanding ecclesiastical matron',
    pitch: 1.04,
    rate: 0.96,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-US'],
    preferredVoiceKeywords: ['female', 'victoria', 'karen'],
    avoidKeywords: ['male'],
  },
  'Old Silas': {
    id: 'Old Silas',
    label: 'Old Silas · Weathered Bard Baritone',
    gender: 'male',
    timbre: 'Wheezy ancient tavern storyteller',
    pitch: 0.70,
    rate: 0.82,
    volume: 1.0,
    preferredLocales: ['en-GB', 'en-AU'],
    preferredVoiceKeywords: ['male', 'george', 'fred'],
    avoidKeywords: ['female'],
  },
};

// ============================================================================
// INDEXED-DB DEDICATED OFFLINE DJ AUDIO VAULT (v2)
// Stores decoded/binary WAV audio clips + metadata indexes permanently in
// browser IndexedDB, auto-migrating any legacy vault or localStorage clips.
// ============================================================================

const DB_NAME = 'emberhearth_dj_audio_db_v2';
const DB_VERSION = 1;
const STORE_CLIPS = 'dj_clips';
const STORE_META = 'meta';
const LEGACY_DB_NAME = 'emberhearth_audio_vault_v1';
const LEGACY_STORE_NAME = 'voice_clips';

export interface DjClipMetadata {
  voiceName?: string;
  stationId?: string;
  textPreview?: string;
}

export interface DjAudioVaultRecord {
  key: string;
  buffer: ArrayBuffer;
  byteLength: number;
  voiceName: string;
  stationId: string;
  textPreview: string;
  createdAt: number;
  lastPlayedAt: number;
}

export interface DjVaultDetailedStats {
  count: number;
  totalBytes: number;
  migratedCount: number;
  stations: Record<string, number>;
  voices: Record<string, number>;
}

class AudioStorageVault {
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private migrationPromise: Promise<number> | null = null;
  private cachedMigratedCount = 0;

  private openDb(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return Promise.resolve(null);
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_CLIPS)) {
            const clipStore = db.createObjectStore(STORE_CLIPS, { keyPath: 'key' });
            clipStore.createIndex('by_station', 'stationId', { unique: false });
            clipStore.createIndex('by_voice', 'voiceName', { unique: false });
            clipStore.createIndex('by_lastPlayed', 'lastPlayedAt', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORE_META)) {
            db.createObjectStore(STORE_META, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          void this.migrateLegacyVault(db);
          resolve(db);
        };
        req.onerror = () => {
          console.warn('[AudioVault] Failed to open IndexedDB v2, falling back to memory cache.');
          resolve(null);
        };
      } catch {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  private async readMetaMigration(db: IDBDatabase): Promise<{ done: boolean; count: number }> {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_META, 'readonly');
        const store = tx.objectStore(STORE_META);
        const req = store.get('legacy_migration');
        req.onsuccess = () => {
          const rec = req.result as { done?: boolean; migratedCount?: number } | undefined;
          resolve({ done: Boolean(rec?.done), count: rec?.migratedCount ?? 0 });
        };
        req.onerror = () => resolve({ done: false, count: 0 });
      } catch {
        resolve({ done: false, count: 0 });
      }
    });
  }

  private async writeMetaMigration(db: IDBDatabase, migratedCount: number): Promise<void> {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_META, 'readwrite');
        tx.objectStore(STORE_META).put({
          id: 'legacy_migration',
          done: true,
          migratedCount,
          migratedAt: Date.now(),
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async readAllLegacyDbClips(): Promise<Array<{ key: string; buffer: ArrayBuffer }>> {
    if (typeof window === 'undefined' || !window.indexedDB) return [];
    try {
      if (typeof window.indexedDB.databases === 'function') {
        const dbs = await window.indexedDB.databases();
        if (!dbs.some((d) => d.name === LEGACY_DB_NAME)) {
          return [];
        }
      }
    } catch {
      // Proceed cautiously if databases() is unsupported
    }

    return new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(LEGACY_DB_NAME);
        req.onerror = () => resolve([]);
        req.onupgradeneeded = () => {
          // Do not create an empty store if the legacy DB did not exist
          req.transaction?.abort();
          resolve([]);
        };
        req.onsuccess = () => {
          const legacyDb = req.result;
          if (!legacyDb.objectStoreNames.contains(LEGACY_STORE_NAME)) {
            legacyDb.close();
            resolve([]);
            return;
          }
          try {
            const tx = legacyDb.transaction(LEGACY_STORE_NAME, 'readonly');
            const store = tx.objectStore(LEGACY_STORE_NAME);
            const entries: Array<{ key: string; buffer: ArrayBuffer }> = [];
            const cursorReq = store.openCursor();
            cursorReq.onsuccess = () => {
              const cursor = cursorReq.result;
              if (!cursor) {
                legacyDb.close();
                resolve(entries);
                return;
              }
              const key = String(cursor.key);
              const val = cursor.value;
              if (val instanceof ArrayBuffer && val.byteLength >= 64) {
                entries.push({ key, buffer: val.slice(0) });
              } else if (val && typeof val === 'object' && val.buffer instanceof ArrayBuffer && val.buffer.byteLength >= 64) {
                entries.push({ key, buffer: val.buffer.slice(0) });
              }
              cursor.continue();
            };
            cursorReq.onerror = () => {
              legacyDb.close();
              resolve(entries);
            };
          } catch {
            legacyDb.close();
            resolve([]);
          }
        };
      } catch {
        resolve([]);
      }
    });
  }

  private readLegacyLocalStorageClips(): Array<{ key: string; buffer: ArrayBuffer }> {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const results: Array<{ key: string; buffer: ArrayBuffer }> = [];
    const keysToDelete: string[] = [];
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        if (!k.startsWith('emberhearth_tts_') && !k.startsWith('tts_clip_')) continue;
        const raw = window.localStorage.getItem(k);
        if (!raw || raw.length < 32) continue;
        try {
          const base64 = raw.startsWith('data:') ? raw.split(',')[1] ?? '' : raw;
          const bin = window.atob(base64);
          const bytes = new Uint8Array(bin.length);
          for (let j = 0; j < bin.length; j++) {
            bytes[j] = bin.charCodeAt(j);
          }
          if (bytes.buffer.byteLength >= 64) {
            results.push({ key: k, buffer: bytes.buffer });
            keysToDelete.push(k);
          }
        } catch {
          // Ignore malformed legacy entry
        }
      }
      keysToDelete.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // Ignore storage access errors
    }
    return results;
  }

  public async migrateLegacyVault(existingDb?: IDBDatabase | null): Promise<number> {
    if (this.migrationPromise) return this.migrationPromise;
    this.migrationPromise = (async () => {
      const db = existingDb ?? (await this.openDb());
      if (!db) return 0;

      const metaStatus = await this.readMetaMigration(db);
      if (metaStatus.done) {
        this.cachedMigratedCount = metaStatus.count;
        return metaStatus.count;
      }

      const [legacyIdbClips, legacyLsClips] = await Promise.all([
        this.readAllLegacyDbClips(),
        Promise.resolve(this.readLegacyLocalStorageClips()),
      ]);
      const combined = [...legacyIdbClips, ...legacyLsClips];

      if (combined.length > 0) {
        await new Promise<void>((resolve) => {
          try {
            const tx = db.transaction(STORE_CLIPS, 'readwrite');
            const store = tx.objectStore(STORE_CLIPS);
            const now = Date.now();
            for (const item of combined) {
              const voicePart = item.key.includes('::') ? item.key.split('::')[0] : 'Zephyr';
              const rec: DjAudioVaultRecord = {
                key: item.key,
                buffer: item.buffer,
                byteLength: item.buffer.byteLength,
                voiceName: voicePart || 'Zephyr',
                stationId: 'legacy_migrated',
                textPreview: 'Migrated DJ voice clip',
                createdAt: now,
                lastPlayedAt: now,
              };
              store.put(rec);
            }
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          } catch {
            resolve();
          }
        });
      }

      this.cachedMigratedCount = combined.length;
      await this.writeMetaMigration(db, combined.length);
      return combined.length;
    })();

    return this.migrationPromise;
  }

  public async getClip(key: string): Promise<ArrayBuffer | null> {
    const db = await this.openDb();
    if (!db) return null;
    await this.migrateLegacyVault(db);

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_CLIPS, 'readwrite');
        const store = tx.objectStore(STORE_CLIPS);
        const req = store.get(key);
        req.onsuccess = () => {
          const val = req.result as DjAudioVaultRecord | ArrayBuffer | undefined;
          if (!val) {
            resolve(null);
            return;
          }
          if (val instanceof ArrayBuffer) {
            resolve(val);
            return;
          }
          if (val.buffer instanceof ArrayBuffer) {
            try {
              store.put({
                ...val,
                lastPlayedAt: Date.now(),
              });
            } catch {
              // ignore touch errors
            }
            resolve(val.buffer);
            return;
          }
          resolve(null);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  public async putClip(key: string, buffer: ArrayBuffer, meta?: DjClipMetadata): Promise<void> {
    const db = await this.openDb();
    if (!db) return;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_CLIPS, 'readwrite');
        const store = tx.objectStore(STORE_CLIPS);
        const copy = buffer.slice(0);
        const now = Date.now();
        const voiceGuess = meta?.voiceName || (key.includes('::') ? key.split('::')[0] : 'Zephyr');
        const record: DjAudioVaultRecord = {
          key,
          buffer: copy,
          byteLength: copy.byteLength,
          voiceName: voiceGuess,
          stationId: meta?.stationId || 'realm_fm',
          textPreview: (meta?.textPreview || '').slice(0, 90),
          createdAt: now,
          lastPlayedAt: now,
        };
        store.put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  public async getDetailedStats(): Promise<DjVaultDetailedStats> {
    const db = await this.openDb();
    if (!db) {
      return { count: 0, totalBytes: 0, migratedCount: 0, stations: {}, voices: {} };
    }
    await this.migrateLegacyVault(db);

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_CLIPS, 'readonly');
        const store = tx.objectStore(STORE_CLIPS);
        let count = 0;
        let totalBytes = 0;
        const stations: Record<string, number> = {};
        const voices: Record<string, number> = {};

        const cursorReq = store.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor) {
            resolve({
              count,
              totalBytes,
              migratedCount: this.cachedMigratedCount,
              stations,
              voices,
            });
            return;
          }
          const rec = cursor.value as DjAudioVaultRecord | ArrayBuffer;
          count += 1;
          if (rec instanceof ArrayBuffer) {
            totalBytes += rec.byteLength;
          } else {
            const bytes = rec.byteLength ?? rec.buffer?.byteLength ?? 0;
            totalBytes += bytes;
            const st = rec.stationId || 'realm_fm';
            const vc = rec.voiceName || 'Zephyr';
            stations[st] = (stations[st] ?? 0) + 1;
            voices[vc] = (voices[vc] ?? 0) + 1;
          }
          cursor.continue();
        };
        cursorReq.onerror = () =>
          resolve({
            count: 0,
            totalBytes: 0,
            migratedCount: this.cachedMigratedCount,
            stations: {},
            voices: {},
          });
      } catch {
        resolve({
          count: 0,
          totalBytes: 0,
          migratedCount: this.cachedMigratedCount,
          stations: {},
          voices: {},
        });
      }
    });
  }

  public async getStats(): Promise<{ count: number; totalBytes: number; migratedCount: number }> {
    const detailed = await this.getDetailedStats();
    return {
      count: detailed.count,
      totalBytes: detailed.totalBytes,
      migratedCount: detailed.migratedCount,
    };
  }

  public async pruneOldest(
    maxBytes = 15 * 1024 * 1024
  ): Promise<{ removedCount: number; freedBytes: number }> {
    const db = await this.openDb();
    if (!db) return { removedCount: 0, freedBytes: 0 };

    const stats = await this.getStats();
    if (stats.totalBytes <= maxBytes) {
      return { removedCount: 0, freedBytes: 0 };
    }

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_CLIPS, 'readwrite');
        const store = tx.objectStore(STORE_CLIPS);
        const index = store.index('by_lastPlayed');
        let remainingBytes = stats.totalBytes;
        let removedCount = 0;
        let freedBytes = 0;

        const cursorReq = index.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor || remainingBytes <= maxBytes) {
            resolve({ removedCount, freedBytes });
            return;
          }
          const rec = cursor.value as DjAudioVaultRecord;
          const bytes = rec.byteLength ?? rec.buffer?.byteLength ?? 0;
          cursor.delete();
          remainingBytes -= bytes;
          freedBytes += bytes;
          removedCount += 1;
          cursor.continue();
        };
        cursorReq.onerror = () => resolve({ removedCount, freedBytes });
      } catch {
        resolve({ removedCount: 0, freedBytes: 0 });
      }
    });
  }

  public async clear(): Promise<void> {
    const db = await this.openDb();
    if (!db) return;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_CLIPS, 'readwrite');
        const store = tx.objectStore(STORE_CLIPS);
        store.clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}

export const audioVault = new AudioStorageVault();

// ============================================================================
// OFFLINE ACOUSTIC SPEECH SYNTHESIS ENGINE
// Routes speech through the browser's speech synthesis engine tailored with
// precision voice profile parameters (pitch, speed, timber, accent matching).
// ============================================================================

export class OfflineVoiceEngine {
  private voicesLoaded = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private speechEndedHandler: (() => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.initVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          this.initVoices();
        };
      }
    }
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        this.cachedVoices = v;
        this.voicesLoaded = true;
      }
    } catch {
      // Ignore voice loading issues
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (!this.voicesLoaded) {
      this.initVoices();
    }
    return this.cachedVoices;
  }

  public isAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public normalizeProsody(text: string): string {
    return text
      .replace(/—/g, ', ')
      .replace(/!{2,}/g, '!')
      .replace(/\b(Ah|Oh|Well|Listen|Hark|Lo|Behold),?\s+/gi, '$1, ')
      .replace(/\.{3,}/g, '... ');
  }

  public pickBestVoice(profile: OfflineAcousticProfile): SpeechSynthesisVoice | null {
    const voices = this.getVoices();
    if (voices.length === 0) return null;

    let bestVoice: SpeechSynthesisVoice | null = null;
    let bestScore = -999;

    const femaleKeywords = ['female', 'woman', 'samantha', 'victoria', 'karen', 'serena', 'stephanie', 'zira', 'fiona', 'moira', 'natural', 'siri'];
    const maleKeywords = ['male', 'guy', 'david', 'alex', 'daniel', 'george', 'oliver', 'fred', 'mark', 'richard', 'tom', 'james'];

    for (const v of voices) {
      const name = (v.name || '').toLowerCase();
      const lang = (v.lang || '').toLowerCase();
      let score = 0;

      // Strict gender adherence
      if (profile.gender === 'female') {
        if (maleKeywords.some((mk) => name.includes(mk) && !name.includes('female'))) {
          score -= 60;
        }
        if (femaleKeywords.some((fk) => name.includes(fk))) {
          score += 35;
        }
      } else {
        if (femaleKeywords.some((fk) => name.includes(fk) && !name.includes('male'))) {
          score -= 60;
        }
        if (maleKeywords.some((mk) => name.includes(mk))) {
          score += 35;
        }
      }

      // Locale matching
      for (let i = 0; i < profile.preferredLocales.length; i++) {
        const pref = profile.preferredLocales[i].toLowerCase();
        if (lang === pref) {
          score += 35 - i * 5;
          break;
        } else if (lang.startsWith(pref.slice(0, 2))) {
          score += 18 - i * 3;
          break;
        }
      }

      // Keyword matching
      for (const kw of profile.preferredVoiceKeywords) {
        if (name.includes(kw)) {
          score += 25;
        }
      }

      // Avoid keywords
      for (const akw of profile.avoidKeywords) {
        if (name.includes(akw)) {
          score -= 40;
        }
      }

      // Natural/Neural/Enhanced system voices
      if (
        name.includes('natural') ||
        name.includes('neural') ||
        name.includes('enhanced') ||
        name.includes('premium') ||
        name.includes('online') ||
        name.includes('wavenet')
      ) {
        score += 30;
      }

      if (score > bestScore) {
        bestScore = score;
        bestVoice = v;
      }
    }

    return bestVoice ?? voices[0];
  }

  public cancelSpeech() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
    if (this.speechEndedHandler) {
      const handler = this.speechEndedHandler;
      this.speechEndedHandler = null;
      handler();
    }
    this.currentUtterance = null;
  }

  public speak(
    text: string,
    profileId: OfflineVoiceId | string,
    onEnd: () => void,
    onError?: (err: Error) => void
  ): { cancel: () => void; estimatedDurationMs: number } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd();
      return { cancel: () => {}, estimatedDurationMs: 0 };
    }

    this.cancelSpeech();

    const profile: OfflineAcousticProfile =
      OFFLINE_VOICE_PROFILES[profileId as OfflineVoiceId] || OFFLINE_VOICE_PROFILES.Zephyr;

    const matchedVoice = this.pickBestVoice(profile);
    const normalizedText = this.normalizeProsody(text);
    const utterance = new SpeechSynthesisUtterance(normalizedText);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.pitch = profile.pitch;
    utterance.rate = profile.rate;
    utterance.volume = profile.volume;
    utterance.lang = matchedVoice?.lang || profile.preferredLocales[0] || 'en-US';

    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      this.currentUtterance = null;
      this.speechEndedHandler = null;
      onEnd();
    };

    utterance.onend = finish;
    utterance.onerror = (ev) => {
      if (ev.error !== 'canceled' && ev.error !== 'interrupted') {
        onError?.(new Error(`Offline speech error: ${ev.error}`));
      }
      finish();
    };

    this.currentUtterance = utterance;
    this.speechEndedHandler = finish;

    // Estimate duration based on word count & rate (average 150 words/min = 2.5 words/sec)
    const wordCount = Math.max(1, text.split(/\s+/).length);
    const effectiveWps = 2.5 * profile.rate;
    const estimatedDurationMs = Math.round((wordCount / effectiveWps) * 1000) + 600;

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      onError?.(err instanceof Error ? err : new Error('Failed to speak with offline synthesizer.'));
      finish();
    }

    return {
      cancel: () => {
        if (!completed) {
          this.cancelSpeech();
        }
      },
      estimatedDurationMs,
    };
  }
}

export const offlineVoiceEngine = new OfflineVoiceEngine();
