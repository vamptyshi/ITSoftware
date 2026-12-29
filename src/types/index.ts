export type ChapterId =
  | 'T1'
  | 'T2'
  | 'T3'
  | 'T4'
  | 'T5'
  | 'T6'
  | 'T7'
  | 'T8'
  | 'T9'
  | 'T10';

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'definition';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Exam Level';

export type ExamPriority =
  | 'Very High Priority'
  | 'High Priority'
  | 'Medium Priority'
  | 'Low Priority';

export type SourceOrigin =
  | 'Past Exam Recall'
  | 'Adapted Exam Question'
  | 'Original Practice Question';

export type MasteryState =
  | 'not_learned'
  | 'learning'
  | 'reviewing'
  | 'mastered';

export interface RubricConcept {
  concept: string;
  labelEs: string;
  synonyms: string[];
  weight: number;
}

export interface Question {
  id: string;
  chapter: ChapterId;
  topic: string;
  subtopic: string;
  type: QuestionType;
  difficulty: Difficulty;
  priority: ExamPriority;
  question: string;
  /** For single_choice, multiple_choice, true_false, and definition Level 1 */
  options?: string[];
  /**
   * For single_choice / true_false: index (number) into options
   * For multiple_choice: array of indices (number[]) into options
   * For definition: canonical short definition string in English
   */
  correctAnswer: number | number[] | string;
  /** For definition questions: the term being defined */
  term?: string;
  /** For definition Level 2 (Fill in the Blanks): template with ___ placeholders and target blanks */
  fillBlankTemplate?: string;
  fillBlanks?: string[];
  /** For definition Level 3 (Written Answer): essential rubric concepts */
  rubric?: RubricConcept[];
  /** For flashcards / glossary */
  example?: string;
  confusedWith?: string;
  explanationEs: string;
  incorrectOptionsExplanation?: Record<number, string>;
  keywords: string[];
  memoryTrick?: string;
  sourceReference: string;
  sourceOrigin: SourceOrigin;
  examYear?: string;
}

export interface ChapterMeta {
  id: ChapterId;
  code: string;
  title: string;
  shortTitle: string;
  lectures: string;
  priority: ExamPriority;
  estimatedMinutes: number;
  subtopics: string[];
}

export interface QuestionProgress {
  questionId: string;
  mastery: MasteryState;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  consecutiveCorrect: number;
  /** Distinct session IDs where consecutive correct answers were achieved */
  consecutiveSessionIds: string[];
  lastAnsweredAt: number | null;
  nextReviewAt: number | null;
  intervalIndex: number;
  lastUserAnswer?: string;
  isFavorite: boolean;
  isHard: boolean;
}

export interface FlashcardProgress {
  questionId: string;
  reviews: number;
  lastRating?: 'again' | 'hard' | 'good' | 'easy';
  nextReviewAt: number | null;
  intervalMinutes: number;
}

export interface StudySessionRecord {
  id: string;
  mode: string;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
  totalQuestions: number;
  correctQuestions: number;
  chapters: ChapterId[];
}

export interface ExamAnswerRecord {
  questionId: string;
  userAnswer: number | number[] | string | null;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
  selfGraded?: boolean;
}

export interface ExamSimulationRecord {
  id: string;
  date: number;
  durationSeconds: number;
  timeLimitMinutes: number;
  totalPoints: number;
  earnedPoints: number;
  isCustom: boolean;
  breakdown: {
    singleChoice: { earned: number; max: number; correct: number; total: number };
    multipleChoice: { earned: number; max: number; correct: number; total: number };
    trueFalse: { earned: number; max: number; correct: number; total: number };
    definition: { earned: number; max: number; correct: number; total: number };
  };
  answers: ExamAnswerRecord[];
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD in Asia/Shanghai
  questionsAnswered: number;
  correctAnswers: number;
  studySeconds: number;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  language: 'es' | 'en';
  soundEnabled: boolean;
  dailyGoal: number;
  examDateISO: string; // Default: 2026-12-30T09:00:00+08:00
  srsIntervalsMinutes: number[]; // Default: [10, 60, 240, 720, 1440]
  partialCreditInPractice: boolean;
  focusMode: boolean;
}

export interface ActivePausedSession {
  id: string;
  mode: string;
  title: string;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, { correct: boolean; score?: number }>;
  startedAt: number;
  elapsedSeconds: number;
  definitionLevel?: 1 | 2 | 3;
}

export interface UserStore {
  version: number;
  progress: Record<string, QuestionProgress>;
  flashcards: Record<string, FlashcardProgress>;
  sessions: StudySessionRecord[];
  exams: ExamSimulationRecord[];
  dailyActivity: Record<string, DailyActivity>;
  settings: AppSettings;
  pausedSession: ActivePausedSession | null;
}

export type NavSection =
  | 'dashboard'
  | 'study'
  | 'flashcards'
  | 'definitions'
  | 'top25'
  | 'top15-sa'
  | 'mistakes'
  | 'weak-topics'
  | 'exam'
  | 'glossary'
  | 'statistics'
  | 'settings';
