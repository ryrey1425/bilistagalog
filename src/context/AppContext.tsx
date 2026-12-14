import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  DictionaryEntry,
  ExamResult,
  RouteName,
  SRSCard,
  SRSRating,
  StudyNote,
  UserProgress,
  UserSettings,
  VoiceLessonRecording,
} from '../types';
import {
  DEFAULT_PROGRESS,
  deleteSRSCardById,
  deleteStudyNoteById,
  deleteVoiceRecordingById,
  exportBackupJSON,
  importBackupJSON,
  loadAllState,
  loadSettingsSync,
  persistCustomDictionaryEntry,
  persistExamResult,
  persistProgress,
  persistSRSCard,
  persistSRSCardsBulk,
  persistSettings,
  persistStudyNote,
  persistVoiceRecording,
  persistVoiceRecordingsBulk,
  resetAllProgress,
  STARTER_NOTES,
  todayISO,
} from '../engine/storage';
import { createSRSCard, INITIAL_STARTER_CARDS, reviewSRSCard } from '../engine/srs';
import { playRecordedAudio, speakTagalog } from '../engine/audio';
import { normalizeTagalog } from '../utils/diacritics';

export interface ActiveWordPopoverState {
  word: string;
  anchorRect: { top: number; left: number; bottom: number; width: number };
}

export interface QuickVoiceRecorderTarget {
  tagalog: string;
  tagalogStressed?: string;
  english: string;
  explanation?: string;
}

interface AppContextValue {
  isHydrated: boolean;
  route: RouteName;
  routeParam: string | null;
  navigate: (route: RouteName, param?: string | null) => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  progress: UserProgress;
  addXp: (amount: number) => void;
  markLessonCompleted: (lessonId: string) => void;
  recordTypingStats: (wpm: number, accuracy: number) => void;
  updateSpeedBest: (kind: 'blitz' | 'gauntlet', stats: { score: number; wpm: number; combo: number }) => void;
  markFastTrackDoneToday: () => void;
  srsCards: SRSCard[];
  addSRSCard: (card: SRSCard) => void;
  addSRSCardsBulk: (cards: SRSCard[]) => void;
  rateSRSCard: (cardId: string, rating: SRSRating) => void;
  removeSRSCard: (cardId: string) => void;
  examResults: ExamResult[];
  saveExamResult: (result: ExamResult) => void;
  customDictionary: DictionaryEntry[];
  addCustomDictionaryEntry: (entry: DictionaryEntry) => void;
  notes: StudyNote[];
  saveStudyNote: (note: StudyNote) => void;
  deleteStudyNote: (noteId: string) => void;
  quickCaptureToNotes: (title: string, content: string, tags?: string[], linkedContext?: string) => void;
  notesDrawerOpen: boolean;
  setNotesDrawerOpen: (open: boolean) => void;
  voiceRecordings: VoiceLessonRecording[];
  saveVoiceRecording: (rec: VoiceLessonRecording) => void;
  importVoicePack: (recs: VoiceLessonRecording[]) => void;
  deleteVoiceRecording: (id: string) => void;
  findVoiceForPhrase: (tagalogText: string) => VoiceLessonRecording | undefined;
  quickVoiceTarget: QuickVoiceRecorderTarget | null;
  openQuickVoiceRecorder: (target: QuickVoiceRecorderTarget) => void;
  closeQuickVoiceRecorder: () => void;
  confettiTrigger: number;
  fireConfetti: () => void;
  dictionaryModalOpen: boolean;
  setDictionaryModalOpen: (open: boolean) => void;
  dictionaryModalQuery: string;
  openDictionaryModal: (initialQuery?: string) => void;
  wordPopover: ActiveWordPopoverState | null;
  openWordPopover: (word: string, rect: DOMRect) => void;
  closeWordPopover: () => void;
  speak: (text: string, overrideRate?: 0.75 | 1.0) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  exportBackup: () => Promise<string>;
  importBackup: (json: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  remedialCardsQueue: SRSCard[] | null;
  setRemedialCardsQueue: (cards: SRSCard[] | null) => void;
}

const VALID_ROUTES: Set<RouteName> = new Set([
  'dashboard',
  'learn',
  'fast-track',
  'speak',
  'voice-studio',
  'srs',
  'exams',
  'dictionary',
  'affix-lab',
  'roleplay',
  'notes',
  'settings',
]);

function parseHash(): { route: RouteName; param: string | null } {
  if (typeof window === 'undefined') return { route: 'dashboard', param: null };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'dashboard', param: null };
  const [first, ...rest] = raw.split('/');
  const route = VALID_ROUTES.has(first as RouteName) ? (first as RouteName) : 'dashboard';
  const param = rest.length ? decodeURIComponent(rest.join('/')) : null;
  return { route, param };
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialHash = parseHash();
  const [isHydrated, setIsHydrated] = useState(false);
  const [route, setRoute] = useState<RouteName>(initialHash.route);
  const [routeParam, setRouteParam] = useState<string | null>(initialHash.param);

  const [settings, setSettings] = useState<UserSettings>(() => loadSettingsSync());
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [srsCards, setSrsCards] = useState<SRSCard[]>(INITIAL_STARTER_CARDS);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [customDictionary, setCustomDictionary] = useState<DictionaryEntry[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>(STARTER_NOTES);
  const [voiceRecordings, setVoiceRecordings] = useState<VoiceLessonRecording[]>([]);
  const [quickVoiceTarget, setQuickVoiceTarget] = useState<QuickVoiceRecorderTarget | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  const [dictionaryModalOpen, setDictionaryModalOpen] = useState(false);
  const [dictionaryModalQuery, setDictionaryModalQuery] = useState('');
  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);
  const [wordPopover, setWordPopover] = useState<ActiveWordPopoverState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [remedialCardsQueue, setRemedialCardsQueue] = useState<SRSCard[] | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Apply dark/light class to <html>
  useEffect(() => {
    const rootEl = document.documentElement;
    if (settings.theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [settings.theme]);

  // Hydrate from IndexedDB, then auto-merge any voice pack bundled in public/voices/mahal-pack.json
  useEffect(() => {
    let mounted = true;
    void loadAllState().then(async (data) => {
      if (!mounted) return;
      setSettings(data.settings);
      setProgress(data.progress);
      setSrsCards(data.srsCards);
      setExamResults(data.examResults);
      setCustomDictionary(data.customDictionary);
      setNotes(data.notes);
      setVoiceRecordings(data.voiceRecordings);
      setIsHydrated(true);

      try {
        const res = await fetch('./voices/mahal-pack.json', { cache: 'no-cache' });
        if (!res.ok) return;
        const json = (await res.json()) as
          | VoiceLessonRecording[]
          | { recordings?: VoiceLessonRecording[] };
        const bundled = Array.isArray(json) ? json : json.recordings ?? [];
        if (!mounted || bundled.length === 0) return;

        const existingIds = new Set(data.voiceRecordings.map((v) => v.id));
        const additions = bundled.filter(
          (v) => v && v.id && v.audioDataUrl && !existingIds.has(v.id)
        );
        if (additions.length > 0) {
          const merged = [...additions, ...data.voiceRecordings].sort(
            (a, b) => b.createdAt - a.createdAt
          );
          setVoiceRecordings(merged);
          await persistVoiceRecordingsBulk(additions);
        }
      } catch {
        // Offline or no bundled voice pack yet — graceful no-op
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Hash navigation listener
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setRouteParam(parsed.param);
      setWordPopover(null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl + K (Dictionary), Alt + N (Notes Drawer), Esc (close popovers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setWordPopover(null);
        setDictionaryModalOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesDrawerOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setWordPopover(null);
        setDictionaryModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((nextRoute: RouteName, param: string | null = null) => {
    setRoute(nextRoute);
    setRouteParam(param);
    setWordPopover(null);
    const targetHash = param ? `#/${nextRoute}/${encodeURIComponent(param)}` : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void persistSettings(next);
      return next;
    });
  }, []);

  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;
    setProgress((prev) => {
      const next: UserProgress = {
        ...prev,
        xp: prev.xp + amount,
        lastActiveDate: todayISO(),
      };
      void persistProgress(next);
      return next;
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      const next: UserProgress = {
        ...prev,
        xp: prev.xp + 50,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
        lastActiveDate: todayISO(),
      };
      void persistProgress(next);
      return next;
    });
  }, []);

  const recordTypingStats = useCallback((wpm: number, accuracy: number) => {
    if (!Number.isFinite(wpm) || !Number.isFinite(accuracy)) return;
    setProgress((prev) => {
      const point = {
        date: todayISO(),
        wpm: Math.max(1, Math.round(wpm)),
        accuracy: Math.max(0, Math.min(100, Math.round(accuracy))),
      };
      const history = [...prev.wpmHistory, point].slice(-20);
      const next: UserProgress = { ...prev, wpmHistory: history, lastActiveDate: todayISO() };
      void persistProgress(next);
      return next;
    });
  }, []);

  const updateSpeedBest = useCallback(
    (kind: 'blitz' | 'gauntlet', stats: { score: number; wpm: number; combo: number }) => {
      setProgress((prev) => {
        const key = kind === 'blitz' ? 'speedBlitzBest' : 'gauntletBest';
        const cur = prev[key];
        const nextBest = {
          score: Math.max(cur.score, stats.score),
          wpm: Math.max(cur.wpm, stats.wpm),
          combo: Math.max(cur.combo, stats.combo),
        };
        const next: UserProgress = { ...prev, [key]: nextBest, lastActiveDate: todayISO() };
        void persistProgress(next);
        return next;
      });
    },
    []
  );

  const markFastTrackDoneToday = useCallback(() => {
    setProgress((prev) => {
      const next: UserProgress = {
        ...prev,
        xp: prev.xp + 100,
        dailyFastTrackCompletedDate: todayISO(),
        lastActiveDate: todayISO(),
      };
      void persistProgress(next);
      return next;
    });
  }, []);

  const addSRSCard = useCallback(
    (card: SRSCard) => {
      setSrsCards((prev) => {
        const exists = prev.some(
          (c) => c.id === card.id || c.backTL.toLowerCase() === card.backTL.toLowerCase()
        );
        if (exists) {
          showToast(`"${card.backTL}" is already in your SRS deck.`);
          return prev;
        }
        const next = [card, ...prev];
        void persistSRSCard(card);
        showToast(`Added "${card.backTL}" to your SRS typing deck!`);
        return next;
      });
    },
    [showToast]
  );

  const addSRSCardsBulk = useCallback(
    (cards: SRSCard[]) => {
      if (!cards.length) return;
      setSrsCards((prev) => {
        const existingBack = new Set(prev.map((c) => c.backTL.toLowerCase()));
        const uniqueNew = cards.filter((c) => !existingBack.has(c.backTL.toLowerCase()));
        if (!uniqueNew.length) {
          showToast('All missed items are already in your SRS deck.');
          return prev;
        }
        void persistSRSCardsBulk(uniqueNew);
        showToast(`Added ${uniqueNew.length} item${uniqueNew.length === 1 ? '' : 's'} to your SRS deck!`);
        return [...uniqueNew, ...prev];
      });
    },
    [showToast]
  );

  const rateSRSCard = useCallback((cardId: string, rating: SRSRating) => {
    setSrsCards((prev) => {
      const next = prev.map((c) => {
        if (c.id !== cardId) return c;
        const updated = reviewSRSCard(c, rating);
        void persistSRSCard(updated);
        return updated;
      });
      return next;
    });
  }, []);

  const removeSRSCard = useCallback(
    (cardId: string) => {
      setSrsCards((prev) => prev.filter((c) => c.id !== cardId));
      void deleteSRSCardById(cardId);
      showToast('Removed card from SRS deck.');
    },
    [showToast]
  );

  const saveExamResult = useCallback((result: ExamResult) => {
    setExamResults((prev) => [result, ...prev]);
    void persistExamResult(result);
    setProgress((prev) => {
      const next: UserProgress = {
        ...prev,
        xp: prev.xp + (result.passed ? 120 : 45),
        placementLevel:
          result.category === 'placement' && result.recommendedLevel
            ? result.recommendedLevel
            : prev.placementLevel,
        recommendedModuleNumber:
          result.category === 'placement' && result.recommendedModuleNumber
            ? result.recommendedModuleNumber
            : prev.recommendedModuleNumber,
        lastActiveDate: todayISO(),
      };
      void persistProgress(next);
      return next;
    });
  }, []);

  const addCustomDictionaryEntry = useCallback(
    (entry: DictionaryEntry) => {
      const enriched: DictionaryEntry = { ...entry, isCustom: true };
      setCustomDictionary((prev) => [enriched, ...prev.filter((e) => e.id !== enriched.id)]);
      void persistCustomDictionaryEntry(enriched);
      const srs = createSRSCard({
        id: `custom-${enriched.id}`,
        frontEN: enriched.englishGlosses.join(', '),
        backTL: enriched.word,
        backTLStressed: enriched.stressedForm || enriched.word,
        root: enriched.root || enriched.word,
        affixes: enriched.affixes,
        grammarNote: enriched.notes || 'Saved custom dictionary word.',
        acceptedAnswers: [enriched.word],
      });
      setSrsCards((prev) => {
        if (prev.some((c) => c.backTL.toLowerCase() === srs.backTL.toLowerCase())) return prev;
        void persistSRSCard(srs);
        return [srs, ...prev];
      });
      showToast(`Saved "${enriched.word}" to Dictionary & SRS deck!`);
    },
    [showToast]
  );

  const saveStudyNote = useCallback((note: StudyNote) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === note.id);
      const next = exists
        ? prev.map((n) => (n.id === note.id ? note : n))
        : [note, ...prev];
      return next.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
    });
    void persistStudyNote(note);
  }, []);

  const deleteStudyNote = useCallback(
    (noteId: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      void deleteStudyNoteById(noteId);
      showToast('Note deleted.');
    },
    [showToast]
  );

  const quickCaptureToNotes = useCallback(
    (title: string, content: string, tags: string[] = [], linkedContext?: string) => {
      const now = Date.now();
      const note: StudyNote = {
        id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        content,
        tags,
        linkedContext,
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      saveStudyNote(note);
      showToast(`Saved "${title}" to your Study Notes!`);
    },
    [saveStudyNote, showToast]
  );

  const openDictionaryModal = useCallback((initialQuery = '') => {
    setDictionaryModalQuery(initialQuery);
    setWordPopover(null);
    setDictionaryModalOpen(true);
  }, []);

  const openWordPopover = useCallback((word: string, rect: DOMRect) => {
    setWordPopover({
      word,
      anchorRect: {
        top: rect.top,
        left: rect.left,
        bottom: rect.bottom,
        width: rect.width,
      },
    });
  }, []);

  const closeWordPopover = useCallback(() => {
    setWordPopover(null);
  }, []);

  const findVoiceForPhrase = useCallback(
    (tagalogText: string): VoiceLessonRecording | undefined => {
      const key = normalizeTagalog(tagalogText);
      if (!key) return undefined;
      return voiceRecordings.find((v) => v.phraseKey === key);
    },
    [voiceRecordings]
  );

  const saveVoiceRecording = useCallback(
    (rec: VoiceLessonRecording) => {
      setVoiceRecordings((prev) => {
        const filtered = prev.filter((r) => r.id !== rec.id);
        return [rec, ...filtered];
      });
      void persistVoiceRecording(rec);
      showToast(`Saved ${rec.speakerName}'s voice for "${rec.tagalog}"!`);
    },
    [showToast]
  );

  const importVoicePack = useCallback(
    (recs: VoiceLessonRecording[]) => {
      if (!recs.length) return;
      setVoiceRecordings((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const fresh = recs.filter((r) => !existingIds.has(r.id));
        void persistVoiceRecordingsBulk(fresh);
        showToast(`Imported ${fresh.length} voice lesson${fresh.length === 1 ? '' : 's'}!`);
        return [...fresh, ...prev];
      });
    },
    [showToast]
  );

  const deleteVoiceRecording = useCallback(
    (id: string) => {
      setVoiceRecordings((prev) => prev.filter((r) => r.id !== id));
      void deleteVoiceRecordingById(id);
      showToast('Voice recording deleted.');
    },
    [showToast]
  );

  const openQuickVoiceRecorder = useCallback((target: QuickVoiceRecorderTarget) => {
    setWordPopover(null);
    setQuickVoiceTarget(target);
  }, []);

  const closeQuickVoiceRecorder = useCallback(() => {
    setQuickVoiceTarget(null);
  }, []);

  const fireConfetti = useCallback(() => {
    setConfettiTrigger((n) => n + 1);
  }, []);

  const speak = useCallback(
    (text: string, overrideRate?: 0.75 | 1.0) => {
      const rate = overrideRate ?? settings.speechRate;
      const recorded = findVoiceForPhrase(text);
      if (recorded && recorded.audioDataUrl) {
        playRecordedAudio(recorded.audioDataUrl, rate);
        return;
      }
      speakTagalog(text, rate);
    },
    [settings.speechRate, findVoiceForPhrase]
  );

  const exportBackup = useCallback(async () => {
    return exportBackupJSON({
      settings,
      progress,
      srsCards,
      examResults,
      customDictionary,
      notes,
      voiceRecordings,
    });
  }, [settings, progress, srsCards, examResults, customDictionary, notes, voiceRecordings]);

  const importBackup = useCallback(
    async (json: string) => {
      const payload = await importBackupJSON(json);
      setSettings(payload.settings);
      setProgress(payload.progress);
      setSrsCards(payload.srsCards);
      setExamResults(payload.examResults);
      setCustomDictionary(payload.customDictionary);
      if (payload.notes) setNotes(payload.notes);
      if (payload.voiceRecordings) setVoiceRecordings(payload.voiceRecordings);
      showToast('Backup restored successfully!');
    },
    [showToast]
  );

  const resetProgress = useCallback(async () => {
    await resetAllProgress();
    setProgress(DEFAULT_PROGRESS);
    setSrsCards(INITIAL_STARTER_CARDS);
    setExamResults([]);
    setCustomDictionary([]);
    setNotes(STARTER_NOTES);
    setVoiceRecordings([]);
    showToast('Progress reset to fresh starter state.');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        route,
        routeParam,
        navigate,
        settings,
        updateSettings,
        progress,
        addXp,
        markLessonCompleted,
        recordTypingStats,
        updateSpeedBest,
        markFastTrackDoneToday,
        srsCards,
        addSRSCard,
        addSRSCardsBulk,
        rateSRSCard,
        removeSRSCard,
        examResults,
        saveExamResult,
        customDictionary,
        addCustomDictionaryEntry,
        notes,
        saveStudyNote,
        deleteStudyNote,
        quickCaptureToNotes,
        notesDrawerOpen,
        setNotesDrawerOpen,
        voiceRecordings,
        saveVoiceRecording,
        importVoicePack,
        deleteVoiceRecording,
        findVoiceForPhrase,
        quickVoiceTarget,
        openQuickVoiceRecorder,
        closeQuickVoiceRecorder,
        confettiTrigger,
        fireConfetti,
        dictionaryModalOpen,
        setDictionaryModalOpen,
        dictionaryModalQuery,
        openDictionaryModal,
        wordPopover,
        openWordPopover,
        closeWordPopover,
        speak,
        toastMessage,
        showToast,
        exportBackup,
        importBackup,
        resetProgress,
        remedialCardsQueue,
        setRemedialCardsQueue,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
