

export enum AppView {
  HOME = 'HOME',
  VOCABULARY = 'VOCABULARY',
  CONVERSATION = 'CONVERSATION',
  GRAMMAR = 'GRAMMAR',
  PRONUNCIATION = 'PRONUNCIATION',
  COURSES = 'COURSES',
  STUDY_PLAN = 'STUDY_PLAN',
  TOEIC = 'TOEIC',
  LOGIN = 'LOGIN',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface VocabularyWord {
  word: string;
  definition: string;
  example: string;
  translation: string;
  exampleTranslation: string;
}

export interface VocabularyHistoryItem {
  id: string;
  topic: string;
  words: VocabularyWord[];
  timestamp: number;
}

export interface GrammarCorrection {
  correctedText: string;
  explanation: string;
}

export interface User {
  name: string;
  role: string;
}

// --- Course Types ---

export interface Course {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: string;
  topic: string; // Topic to pass to Gemini API
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  titleKey: string;
}

export interface HomeworkExercise {
  type: string; // e.g. 'fill-in-the-blank', 'multiple-choice'
  question: string;
  answer: string;
  options?: string[];
  explanation: {
    en: string;
    vi: string;
  };
}

export interface LessonContent {
  vocabulary: {
    word: string;
    definition: string;
    example: string;
  }[];
  grammar: {
    point: string;
    explanation: string;
  };
  dialogue: {
    speaker: string;
    line: string;
  }[];
  exercise: {
    type: string;
    question: string;
    answer: string;
  };
  homework: HomeworkExercise[];
}

export interface CourseIntroContent {
  introduction: {
    en: string;
    vi: string;
  };
  objectives: {
    en: string[];
    vi: string[];
  };
}

// --- Study Plan Types ---
export type AppFeature = 'VOCABULARY' | 'CONVERSATION' | 'GRAMMAR' | 'PRONUNCIATION' | 'COURSES';

export interface DailyTask {
  activity: string;
  description: string;
  feature: AppFeature;
}

export type StudyPlan = Record<string, DailyTask[]>;

// --- TOEIC Types ---
export interface TOEICQuestion {
  section: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}