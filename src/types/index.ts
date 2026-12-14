export type GrammarRole =
  | 'focus'
  | 'nonfocus'
  | 'direction'
  | 'enclitic'
  | 'linker'
  | 'negator'
  | 'normal';

export type VerbAspect =
  | 'infinitive'
  | 'completed'
  | 'incompleted'
  | 'contemplated';

export type VerbFocus =
  | 'actor'
  | 'object'
  | 'locative'
  | 'benefactive'
  | 'instrumental';

export type RegisterMode = 'colloquial' | 'formal';
export type DiacriticMode = 'learner' | 'native';
export type SkillAxis =
  | 'vocabulary'
  | 'markers'
  | 'aspects'
  | 'enclitics'
  | 'listening';

export type RouteName =
  | 'dashboard'
  | 'learn'
  | 'fast-track'
  | 'speak'
  | 'voice-studio'
  | 'srs'
  | 'exams'
  | 'dictionary'
  | 'affix-lab'
  | 'roleplay'
  | 'notes'
  | 'settings';

export type VoiceCategory =
  | 'sweet'
  | 'everyday'
  | 'food'
  | 'family'
  | 'slang'
  | 'pronunciation';

export interface VoiceLessonRecording {
  id: string;
  phraseKey: string; // normalized Tagalog text so it automatically overrides TTS anywhere in the app!
  tagalog: string;
  tagalogStressed?: string;
  english: string;
  explanation: string;
  speakerName: string; // e.g., "Mahal" or custom name
  category: VoiceCategory;
  audioDataUrl: string; // base64 data URL (audio/webm, audio/mp4, audio/mpeg, etc.)
  durationSec: number;
  createdAt: number;
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  linkedContext?: string; // e.g., "Module 4 · Object-Focus" or "Root: kain"
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  stressedForm: string;
  root: string;
  affixes: string[];
  partOfSpeech:
    | 'noun'
    | 'verb'
    | 'adjective'
    | 'pronoun'
    | 'marker'
    | 'enclitic'
    | 'linker'
    | 'negator'
    | 'adverb'
    | 'number'
    | 'interrogative'
    | 'conjunction'
    | 'phrase'
    | 'interjection';
  focus?: VerbFocus;
  englishGlosses: string[];
  register: 'neutral' | 'formal' | 'colloquial';
  colloquialVariant?: string;
  exampleTL: string;
  exampleTLStressed: string;
  exampleEN: string;
  notes: string;
  relatedFamily: string[];
  isCustom?: boolean;
}

export interface MorphologicalSegment {
  text: string;
  kind: 'prefix' | 'infix' | 'reduplication' | 'root' | 'suffix' | 'hyphen';
  label: string;
}

export interface MorphologyAnalysis {
  original: string;
  normalized: string;
  root: string;
  affixes: string[];
  reduplication: string | null;
  aspect: VerbAspect | null;
  focus: VerbFocus | null;
  segments: MorphologicalSegment[];
  explanation: string;
  confidence: 'high' | 'medium' | 'root-only';
}

export type DrillType =
  | 'en_to_tl'
  | 'tl_to_en'
  | 'conjugation'
  | 'marker_slot'
  | 'dictation'
  | 'scramble';

export interface DrillItem {
  id: string;
  type: DrillType;
  prompt: string;
  promptSubtext?: string;
  targetTL: string;
  targetTLStressed: string;
  acceptedAnswers: string[];
  formalVariant?: string;
  colloquialVariant?: string;
  englishTranslation: string;
  hint: string;
  root?: string;
  affix?: string;
  aspect?: VerbAspect;
  grammarNote: string;
  skillAxis: SkillAxis;
  slotSentence?: string;
  scrambleTokens?: string[];
}

export interface ConceptBlock {
  heading: string;
  body: string;
  highlightTable?: {
    headers: string[];
    rows: string[][];
  };
  tip?: string;
  deepDive?: {
    title: string;
    explanation: string;
    commonPitfall: string;
  };
}

export interface RegisterComparison {
  formal: string;
  formalStressed: string;
  colloquial: string;
  english: string;
  note: string;
}

export interface LessonExample {
  tl: string;
  tlStressed: string;
  en: string;
  breakdown: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  conceptBlocks: ConceptBlock[];
  registerComparisons?: RegisterComparison[];
  examples: LessonExample[];
  drills: DrillItem[];
}

export interface Module {
  id: string;
  number: number;
  title: string;
  tagline: string;
  description: string;
  keyTakeaways: string[];
  lessons: Lesson[];
}

export type ExamQuestionType =
  | 'translation'
  | 'conjugation_table'
  | 'cloze'
  | 'dictation'
  | 'spot_error'
  | 'reading';

export interface ExamQuestion {
  id: string;
  type: ExamQuestionType;
  skillAxis: SkillAxis;
  moduleNumber: number;
  prompt: string;
  passageTL?: string;
  passageTLStressed?: string;
  buggySentence?: string;
  clozeTemplate?: string;
  clozeBlanks?: { expected: string; accepted: string[]; hint?: string }[];
  conjugationRoot?: string;
  conjugationAffix?: string;
  conjugationMeaning?: string;
  conjugationTargets?: {
    infinitive: string;
    completed: string;
    incompleted: string;
    contemplated: string;
  };
  targetAnswer: string;
  targetStressed?: string;
  acceptedAnswers?: string[];
  audioText?: string;
  explanation: string;
  englishGloss?: string;
  root?: string;
}

export interface Exam {
  id: string;
  title: string;
  shortTitle: string;
  category: 'placement' | 'module' | 'fluency';
  moduleNumber?: number;
  description: string;
  timeLimitSeconds: number;
  passingScore: number;
  questions: ExamQuestion[];
}

export interface DiffToken {
  text: string;
  status: 'equal' | 'insert' | 'delete' | 'replace';
  expected?: string;
}

export interface GradeResult {
  isCorrect: boolean;
  isNearMiss: boolean;
  score: number; // 0 to 1
  matchedTarget: string;
  userAnswer: string;
  diffTokens: DiffToken[];
  diagnosticHint: string | null;
  usedAlternateOrder: boolean;
  usedColloquialVariant: boolean;
  diacriticNote: string | null;
}

export interface ExamQuestionResult {
  questionId: string;
  question: ExamQuestion;
  userResponse: string;
  isCorrect: boolean;
  score: number;
  diffTokens: DiffToken[];
  diagnosticHint: string | null;
  subDetails?: { label: string; user: string; expected: string; correct: boolean }[];
}

export interface ExamResult {
  id: string;
  examId: string;
  examTitle: string;
  category: 'placement' | 'module' | 'fluency';
  moduleNumber?: number;
  timestamp: number;
  scorePercent: number;
  passed: boolean;
  strictMode: boolean;
  durationSeconds: number;
  axisScores: Record<SkillAxis, { correct: number; total: number }>;
  questionResults: ExamQuestionResult[];
  recommendedLevel?: string;
  recommendedModuleNumber?: number;
}

export type SRSRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface SRSCard {
  id: string;
  frontEN: string;
  backTL: string;
  backTLStressed: string;
  root: string;
  affixes: string[];
  grammarNote: string;
  acceptedAnswers: string[];
  sourceModuleId?: string;
  easeFactor: number;
  intervalDays: number;
  stability: number;
  repetitions: number;
  lapses: number;
  isLeech: boolean;
  dueDate: number;
  lastReviewed?: number;
  skillAxis: SkillAxis;
}

export interface DialogueChoice {
  id: string;
  textTL: string;
  textTLStressed: string;
  textEN: string;
  registerNote?: string;
  nextNodeId: string;
  feedback?: string;
}

export interface DialogueFreeIntent {
  keywords: string[];
  requiredAny?: string[][];
  nextNodeId: string;
  matchedSampleTL: string;
  feedback: string;
}

export interface DialogueNode {
  id: string;
  speakerTextTL: string;
  speakerTextTLStressed: string;
  speakerTextEN: string;
  culturalNote?: string;
  isEnding?: boolean;
  endingSummary?: string;
  choices: DialogueChoice[];
  freeTypePromptHint: string;
  freeTypeIntents: DialogueFreeIntent[];
  fallbackCoaching: string;
}

export interface DialogueScenario {
  id: string;
  title: string;
  location: string;
  difficulty: 'Beginner' | 'Lower-Intermediate' | 'Conversational';
  culturalTip: string;
  speakerName: string;
  speakerRole: string;
  startNodeId: string;
  nodes: Record<string, DialogueNode>;
}

export interface AffixLabConjugation {
  affix: '-um-' | 'mag-' | 'ma-' | '-in' | 'i-' | '-an' | 'ka-...-an';
  focus: VerbFocus | 'noun-abstract';
  englishShift: string;
  infinitive: string;
  infinitiveStressed: string;
  completed: string;
  completedStressed: string;
  incompleted: string;
  incompletedStressed: string;
  contemplated: string;
  contemplatedStressed: string;
  exampleTL: string;
  exampleTLStressed: string;
  exampleEN: string;
  morphNote: string;
}

export interface AffixLabRoot {
  root: string;
  rootStressed: string;
  coreMeaning: string;
  category: 'daily' | 'movement' | 'communication' | 'food' | 'cognition' | 'social';
  forms: AffixLabConjugation[];
}

export interface UserSettings {
  theme: 'light' | 'dark';
  diacriticMode: DiacriticMode;
  colorGrammar: boolean;
  registerMode: RegisterMode;
  speechRate: 0.75 | 1.0;
  soundEnabled: boolean;
  strictFormalGrading: boolean;
  aiProvider: 'gemini' | 'openai';
  aiApiKey: string;
}

export interface WpmDataPoint {
  date: string;
  wpm: number;
  accuracy: number;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessonIds: string[];
  wpmHistory: WpmDataPoint[];
  speedBlitzBest: { score: number; wpm: number; combo: number };
  gauntletBest: { score: number; wpm: number; combo: number };
  placementLevel?: string;
  recommendedModuleNumber?: number;
  dailyFastTrackCompletedDate?: string;
}

export interface BackupPayload {
  schemaVersion: number;
  exportedAt: string;
  settings: UserSettings;
  progress: UserProgress;
  srsCards: SRSCard[];
  examResults: ExamResult[];
  customDictionary: DictionaryEntry[];
  notes?: StudyNote[];
  voiceRecordings?: VoiceLessonRecording[];
}
