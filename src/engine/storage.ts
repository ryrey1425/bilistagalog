import Dexie, { type Table } from 'dexie';
import type {
  BackupPayload,
  DictionaryEntry,
  ExamResult,
  SRSCard,
  StudyNote,
  UserProgress,
  UserSettings,
  VoiceLessonRecording,
} from '../types';
import { INITIAL_STARTER_CARDS } from './srs';

const SCHEMA_VERSION = 1;
const SETTINGS_LS_KEY = 'bilistagalog_settings_v1';
const SPATIAL_THEME_MIGRATED_KEY = 'bilistagalog_spatial_dark_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  diacriticMode: 'learner',
  colorGrammar: true,
  registerMode: 'colloquial',
  speechRate: 1.0,
  soundEnabled: true,
  strictFormalGrading: false,
  aiProvider: 'gemini',
  aiApiKey: '',
};

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streakDays: 1,
  lastActiveDate: todayISO(),
  completedLessonIds: [],
  wpmHistory: [],
  speedBlitzBest: { score: 0, wpm: 0, combo: 0 },
  gauntletBest: { score: 0, wpm: 0, combo: 0 },
};

interface KVRecord {
  key: string;
  value: unknown;
}

class BilisTagalogDB extends Dexie {
  srsCards!: Table<SRSCard, string>;
  examResults!: Table<ExamResult, string>;
  customDictionary!: Table<DictionaryEntry, string>;
  notes!: Table<StudyNote, string>;
  voiceRecordings!: Table<VoiceLessonRecording, string>;
  kv!: Table<KVRecord, string>;

  constructor() {
    super('BilisTagalogDB');
    this.version(1).stores({
      srsCards: 'id, root, dueDate, isLeech, sourceModuleId',
      examResults: 'id, examId, timestamp, category',
      customDictionary: 'id, word, root',
      kv: 'key',
    });
    this.version(2).stores({
      srsCards: 'id, root, dueDate, isLeech, sourceModuleId',
      examResults: 'id, examId, timestamp, category',
      customDictionary: 'id, word, root',
      notes: 'id, updatedAt, pinned',
      kv: 'key',
    });
    this.version(3).stores({
      srsCards: 'id, root, dueDate, isLeech, sourceModuleId',
      examResults: 'id, examId, timestamp, category',
      customDictionary: 'id, word, root',
      notes: 'id, updatedAt, pinned',
      voiceRecordings: 'id, phraseKey, category, createdAt',
      kv: 'key',
    });
  }
}

export const STARTER_NOTES: StudyNote[] = [
  {
    id: 'note-starter-alignment',
    title: 'Quick Cheat Sheet: The 3-Color Marker System & Focus Flip',
    content:
      '• Emerald (Ang / si / ako / ka) = Sentence TOPIC (the specific spotlighted noun).\n' +
      '• Sky Blue (Ng / ni / ko / mo) = Non-focus doer (in object-focus verbs) OR indefinite object / possessor.\n' +
      '• Amber (Sa / kay / akin / dito) = Location, direction, recipient, or time.\n\n' +
      'Key Insight:\n' +
      '- Actor-focus (-um-, mag-): Kumain AKO (ang) ng mangga (indefinite).\n' +
      '- Object-focus (-in, i-, -an): Kinain KO (ng) ang mangga (specific "THE mango" — native default!).',
    tags: ['markers', 'focus', 'm2', 'm4'],
    linkedContext: 'Core Grammar Reference',
    pinned: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export const db = new BilisTagalogDB();

export function loadSettingsSync(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_LS_KEY);
    if (!raw) {
      localStorage.setItem(SPATIAL_THEME_MIGRATED_KEY, '1');
      return DEFAULT_SETTINGS;
    }
    const parsed = { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
    if (!localStorage.getItem(SPATIAL_THEME_MIGRATED_KEY)) {
      localStorage.setItem(SPATIAL_THEME_MIGRATED_KEY, '1');
      const migrated: UserSettings = { ...parsed, theme: 'dark' };
      localStorage.setItem(SETTINGS_LS_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsSync(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_LS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadAllState(): Promise<{
  settings: UserSettings;
  progress: UserProgress;
  srsCards: SRSCard[];
  examResults: ExamResult[];
  customDictionary: DictionaryEntry[];
  notes: StudyNote[];
  voiceRecordings: VoiceLessonRecording[];
}> {
  const lsSettings = loadSettingsSync();
  try {
    const [kvSettings, kvProgress, srsCards, examResults, customDictionary, notes, voiceRecordings] =
      await Promise.all([
        db.kv.get('settings'),
        db.kv.get('progress'),
        db.srsCards.toArray(),
        db.examResults.orderBy('timestamp').reverse().toArray(),
        db.customDictionary.toArray(),
        db.notes.orderBy('updatedAt').reverse().toArray(),
        db.voiceRecordings.orderBy('createdAt').reverse().toArray(),
      ]);

    const settings: UserSettings = {
      ...DEFAULT_SETTINGS,
      ...((kvSettings?.value as Partial<UserSettings>) ?? {}),
      ...lsSettings,
    };

    let progress: UserProgress = {
      ...DEFAULT_PROGRESS,
      ...((kvProgress?.value as Partial<UserProgress>) ?? {}),
    };

    // Update streak accurately on load
    const today = todayISO();
    if (progress.lastActiveDate !== today) {
      const last = new Date(progress.lastActiveDate + 'T00:00:00');
      const cur = new Date(today + 'T00:00:00');
      const diffDays = Math.round((cur.getTime() - last.getTime()) / (24 * 60 * 60 * 1000));
      if (diffDays === 1) {
        progress = { ...progress, streakDays: progress.streakDays + 1, lastActiveDate: today };
      } else if (diffDays > 1) {
        progress = { ...progress, streakDays: 1, lastActiveDate: today };
      }
      await db.kv.put({ key: 'progress', value: progress });
    }

    let finalCards = srsCards;
    if (finalCards.length === 0) {
      const seededFlag = await db.kv.get('starterSeeded');
      if (!seededFlag) {
        finalCards = INITIAL_STARTER_CARDS;
        await db.srsCards.bulkPut(finalCards);
        await db.kv.put({ key: 'starterSeeded', value: true });
      }
    }

    let finalNotes = notes;
    if (finalNotes.length === 0) {
      const notesSeeded = await db.kv.get('notesSeeded');
      if (!notesSeeded) {
        finalNotes = STARTER_NOTES;
        await db.notes.bulkPut(finalNotes);
        await db.kv.put({ key: 'notesSeeded', value: true });
      }
    }

    return {
      settings,
      progress,
      srsCards: finalCards,
      examResults,
      customDictionary,
      notes: finalNotes,
      voiceRecordings,
    };
  } catch {
    return {
      settings: lsSettings,
      progress: DEFAULT_PROGRESS,
      srsCards: INITIAL_STARTER_CARDS,
      examResults: [],
      customDictionary: [],
      notes: STARTER_NOTES,
      voiceRecordings: [],
    };
  }
}

export async function persistSettings(settings: UserSettings): Promise<void> {
  saveSettingsSync(settings);
  try {
    await db.kv.put({ key: 'settings', value: settings });
  } catch {
    // Fallback already saved in localStorage
  }
}

export async function persistProgress(progress: UserProgress): Promise<void> {
  try {
    await db.kv.put({ key: 'progress', value: progress });
  } catch {
    // Ignore IDB failure in restricted contexts
  }
}

export async function persistSRSCard(card: SRSCard): Promise<void> {
  try {
    await db.srsCards.put(card);
  } catch {
    // Ignore
  }
}

export async function persistSRSCardsBulk(cards: SRSCard[]): Promise<void> {
  try {
    await db.srsCards.bulkPut(cards);
  } catch {
    // Ignore
  }
}

export async function deleteSRSCardById(id: string): Promise<void> {
  try {
    await db.srsCards.delete(id);
  } catch {
    // Ignore
  }
}

export async function persistExamResult(result: ExamResult): Promise<void> {
  try {
    await db.examResults.put(result);
  } catch {
    // Ignore
  }
}

export async function persistCustomDictionaryEntry(entry: DictionaryEntry): Promise<void> {
  try {
    await db.customDictionary.put(entry);
  } catch {
    // Ignore
  }
}

export async function persistStudyNote(note: StudyNote): Promise<void> {
  try {
    await db.notes.put(note);
  } catch {
    // Ignore
  }
}

export async function deleteStudyNoteById(id: string): Promise<void> {
  try {
    await db.notes.delete(id);
  } catch {
    // Ignore
  }
}

export async function persistVoiceRecording(rec: VoiceLessonRecording): Promise<void> {
  try {
    await db.voiceRecordings.put(rec);
  } catch {
    // Ignore
  }
}

export async function persistVoiceRecordingsBulk(recs: VoiceLessonRecording[]): Promise<void> {
  try {
    await db.voiceRecordings.bulkPut(recs);
  } catch {
    // Ignore
  }
}

export async function deleteVoiceRecordingById(id: string): Promise<void> {
  try {
    await db.voiceRecordings.delete(id);
  } catch {
    // Ignore
  }
}

export async function exportBackupJSON(state: {
  settings: UserSettings;
  progress: UserProgress;
  srsCards: SRSCard[];
  examResults: ExamResult[];
  customDictionary: DictionaryEntry[];
  notes: StudyNote[];
  voiceRecordings: VoiceLessonRecording[];
}): Promise<string> {
  // Never export private API key into shareable backup unless user keeps it locally
  const safeSettings: UserSettings = { ...state.settings, aiApiKey: '' };
  const payload: BackupPayload = {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    settings: safeSettings,
    progress: state.progress,
    srsCards: state.srsCards,
    examResults: state.examResults,
    customDictionary: state.customDictionary,
    notes: state.notes,
    voiceRecordings: state.voiceRecordings,
  };
  return JSON.stringify(payload, null, 2);
}

export async function importBackupJSON(rawText: string): Promise<BackupPayload> {
  const parsed = JSON.parse(rawText) as Partial<BackupPayload>;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    typeof parsed.schemaVersion !== 'number' ||
    !parsed.progress ||
    !Array.isArray(parsed.srsCards)
  ) {
    throw new Error('Invalid BilisTagalog backup file format.');
  }

  const currentSettings = loadSettingsSync();
  const mergedSettings: UserSettings = {
    ...DEFAULT_SETTINGS,
    ...(parsed.settings ?? {}),
    aiApiKey: currentSettings.aiApiKey,
  };

  const mergedProgress: UserProgress = {
    ...DEFAULT_PROGRESS,
    ...parsed.progress,
  };

  const srsCards = parsed.srsCards;
  const examResults = Array.isArray(parsed.examResults) ? parsed.examResults : [];
  const customDictionary = Array.isArray(parsed.customDictionary) ? parsed.customDictionary : [];
  const notes = Array.isArray(parsed.notes) ? parsed.notes : STARTER_NOTES;
  const voiceRecordings = Array.isArray(parsed.voiceRecordings) ? parsed.voiceRecordings : [];

  await db.transaction(
    'rw',
    [db.srsCards, db.examResults, db.customDictionary, db.notes, db.voiceRecordings, db.kv],
    async () => {
      await db.srsCards.clear();
      await db.examResults.clear();
      await db.customDictionary.clear();
      await db.notes.clear();
      await db.voiceRecordings.clear();
      if (srsCards.length) await db.srsCards.bulkPut(srsCards);
      if (examResults.length) await db.examResults.bulkPut(examResults);
      if (customDictionary.length) await db.customDictionary.bulkPut(customDictionary);
      if (notes.length) await db.notes.bulkPut(notes);
      if (voiceRecordings.length) await db.voiceRecordings.bulkPut(voiceRecordings);
      await db.kv.put({ key: 'settings', value: mergedSettings });
      await db.kv.put({ key: 'progress', value: mergedProgress });
      await db.kv.put({ key: 'starterSeeded', value: true });
      await db.kv.put({ key: 'notesSeeded', value: true });
    }
  );

  saveSettingsSync(mergedSettings);

  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    settings: mergedSettings,
    progress: mergedProgress,
    srsCards,
    examResults,
    customDictionary,
    notes,
    voiceRecordings,
  };
}

export async function resetAllProgress(): Promise<void> {
  await db.transaction(
    'rw',
    [db.srsCards, db.examResults, db.customDictionary, db.notes, db.voiceRecordings, db.kv],
    async () => {
      await db.srsCards.clear();
      await db.examResults.clear();
      await db.customDictionary.clear();
      await db.notes.clear();
      await db.voiceRecordings.clear();
      await db.kv.put({ key: 'progress', value: DEFAULT_PROGRESS });
      await db.srsCards.bulkPut(INITIAL_STARTER_CARDS);
      await db.notes.bulkPut(STARTER_NOTES);
      await db.kv.put({ key: 'starterSeeded', value: true });
      await db.kv.put({ key: 'notesSeeded', value: true });
    }
  );
}
