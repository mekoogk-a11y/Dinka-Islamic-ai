export type AppView =
  | 'home'
  | 'chat'
  | 'foundations'
  | 'quran'
  | 'hadith'
  | 'seerah'
  | 'arabic'
  | 'daily'
  | 'quiz'
  | 'admin'
  | 'about';

export type InterfaceLanguage = 'dinka' | 'en' | 'ar';

export type UserRole = 'user' | 'dinka_reviewer' | 'islamic_reviewer' | 'super_admin';

export type DinkaReviewStatus = 'awaiting_native_review' | 'in_review' | 'approved';

export type AIProviderId = 'gemini' | 'openai';

export interface DialectInfo {
  id: string;
  code: string;
  name: string;
  region: string;
  status: 'active' | 'reviewing' | 'planned';
  notes: string;
}

export interface SurahSummary {
  number: number;
  arabicName: string;
  transliteration: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahCount: number;
  topics: string[];
}

export interface VerifiedVerse {
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  englishMeaning: string;
  tafsirSummary: string;
  tafsirReference: string;
  dinkaGuideNote: string;
  dinkaReviewStatus: DinkaReviewStatus;
}

export interface HadithEntry {
  id: string;
  collection:
    | 'Sahih al-Bukhari'
    | 'Sahih Muslim'
    | 'Sunan Abu Dawud'
    | "Jami' at-Tirmidhi"
    | "Sunan an-Nasa'i"
    | 'Sunan Ibn Majah';
  number: string;
  chapter: string;
  arabicText: string;
  englishMeaning: string;
  grading: 'Sahih' | 'Hasan Sahih';
  practicalLessons: string[];
  dinkaReviewNote: string;
  dinkaReviewStatus: DinkaReviewStatus;
  topics: string[];
}

export interface EducationalItem {
  id: string;
  number: number;
  title: string;
  arabicTerm: string;
  transliteration: string;
  summary: string;
  practicalSteps: string[];
  examples: string[];
  evidenceRef: string;
  evidenceArabic?: string;
  dinkaReviewNote: string;
  dinkaReviewStatus: DinkaReviewStatus;
  miniQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface SeerahChapter {
  id: string;
  number: number;
  period: string;
  title: string;
  arabicTitle: string;
  summary: string;
  keyEvents: string[];
  lessons: string[];
  reference: string;
  dinkaReviewNote: string;
  dinkaReviewStatus: DinkaReviewStatus;
}

export interface ArabicLetter {
  id: string;
  letter: string;
  name: string;
  transliteration: string;
  soundGuide: string;
  dinkaHint: string;
  exampleArabic: string;
  exampleMeaning: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
}

export interface ArabicVocabItem {
  id: string;
  category: 'islamic' | 'daily' | 'expression';
  arabic: string;
  transliteration: string;
  english: string;
  dinkaNote: string;
  dinkaReviewStatus: DinkaReviewStatus;
}

export interface DailyLifeLesson {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string;
  category: 'worship' | 'manners' | 'family' | 'ethics';
  summary: string;
  steps: { label: string; arabic?: string; detail: string }[];
  reference: string;
  dinkaReviewNote: string;
  dinkaReviewStatus: DinkaReviewStatus;
}

export interface QuizQuestion {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'daily';
  topic: string;
  prompt: string;
  arabicTerm?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
  dinkaReviewNote: string;
}

export interface LearningStage {
  id: string;
  number: number;
  title: string;
  arabicTitle: string;
  goal: string;
  targetView: AppView;
  subTab?: string;
  estimatedMinutes: number;
}

export interface KnowledgeDoc {
  id: string;
  sourceType: 'quran' | 'hadith' | 'pillar' | 'iman' | 'tawheed' | 'seerah' | 'daily' | 'arabic';
  title: string;
  reference: string;
  arabicText?: string;
  content: string;
  keywords: string[];
  dinkaReviewStatus: DinkaReviewStatus;
}

export interface BookmarkRecord {
  id: string;
  itemType: 'quran' | 'hadith' | 'seerah' | 'lesson' | 'arabic';
  itemId: string;
  title: string;
  reference: string;
  createdAt: string;
}

export interface TranslationDraft {
  id: string;
  ownerId: string;
  sourceType: 'pillar' | 'iman' | 'tawheed' | 'quran' | 'hadith' | 'seerah' | 'arabic' | 'daily' | 'quiz';
  sourceId: string;
  dialectCode: string;
  arabicRef: string;
  englishText: string;
  dinkaText: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote: string;
  updatedAt: string;
}

export interface FeedbackEntry {
  id: string;
  ownerId: string;
  topic: string;
  message: string;
  dialectCode: string;
  status: 'open' | 'reviewed';
  createdAt: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider: 'gemini' | 'openai' | 'rag';
  dialectId: string;
  citations: Array<{
    title: string;
    reference: string;
    sourceType: string;
    arabicText?: string;
    dinkaReviewStatus: string;
  }>;
  createdAt: string;
  isError?: boolean;
}

export interface ProviderStatusResponse {
  defaultProvider: AIProviderId;
  providers: {
    gemini: {
      configured: boolean;
      model: string;
      label: string;
    };
    openai: {
      configured: boolean;
      model: string;
      label: string;
    };
  };
  voiceStatus: {
    dinkaSttAvailable: boolean;
    dinkaTtsAvailable: boolean;
    note: string;
  };
}
