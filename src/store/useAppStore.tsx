import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ActivePausedSession,
  AppSettings,
  ExamSimulationRecord,
  FlashcardProgress,
  StudySessionRecord,
  UserStore,
} from '../types';
import {
  createInitialProgress,
  DEFAULT_SRS_INTERVALS_MINUTES,
  updateQuestionProgress,
} from '../utils/srs';
import { getGuangzhouDateString } from '../utils/time';

const STORAGE_KEY = 'scut_itpm_exam_trainer_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'es',
  soundEnabled: true,
  dailyGoal: 40,
  examDateISO: '2026-12-30T09:00:00+08:00',
  srsIntervalsMinutes: DEFAULT_SRS_INTERVALS_MINUTES,
  partialCreditInPractice: true,
  focusMode: false,
};

function createEmptyStore(): UserStore {
  return {
    version: 1,
    progress: {},
    flashcards: {},
    sessions: [],
    exams: [],
    dailyActivity: {},
    settings: { ...DEFAULT_SETTINGS },
    pausedSession: null,
  };
}

function loadStore(): UserStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw) as Partial<UserStore>;
    return {
      version: 1,
      progress: parsed.progress ?? {},
      flashcards: parsed.flashcards ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      exams: Array.isArray(parsed.exams) ? parsed.exams : [],
      dailyActivity: parsed.dailyActivity ?? {},
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      pausedSession: parsed.pausedSession ?? null,
    };
  } catch {
    return createEmptyStore();
  }
}

interface AppStoreContextValue {
  store: UserStore;
  recordAnswer: (
    questionId: string,
    isCorrect: boolean,
    sessionId: string,
    lastUserAnswer?: string,
    studySecondsDelta?: number
  ) => void;
  toggleFavorite: (questionId: string) => void;
  toggleHard: (questionId: string) => void;
  rateFlashcard: (questionId: string, rating: 'again' | 'hard' | 'good' | 'easy') => void;
  recordSession: (session: StudySessionRecord) => void;
  recordExam: (exam: ExamSimulationRecord) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  setPausedSession: (session: ActivePausedSession | null) => void;
  advanceDueReviews: () => void;
  exportJSON: () => string;
  importJSON: (jsonText: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<UserStore>(() => loadStore());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    const root = document.documentElement;
    if (store.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [store.settings.theme]);

  const recordAnswer = useCallback(
    (
      questionId: string,
      isCorrect: boolean,
      sessionId: string,
      lastUserAnswer?: string,
      studySecondsDelta: number = 15
    ) => {
      setStore((prev) => {
        const updatedProgress = updateQuestionProgress(
          prev.progress[questionId],
          questionId,
          isCorrect,
          sessionId,
          prev.settings.srsIntervalsMinutes,
          lastUserAnswer
        );
        const todayKey = getGuangzhouDateString();
        const prevDay = prev.dailyActivity[todayKey] ?? {
          date: todayKey,
          questionsAnswered: 0,
          correctAnswers: 0,
          studySeconds: 0,
        };
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [questionId]: updatedProgress,
          },
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: {
              date: todayKey,
              questionsAnswered: prevDay.questionsAnswered + 1,
              correctAnswers: prevDay.correctAnswers + (isCorrect ? 1 : 0),
              studySeconds: prevDay.studySeconds + studySecondsDelta,
            },
          },
        };
      });
    },
    []
  );

  const toggleFavorite = useCallback((questionId: string) => {
    setStore((prev) => {
      const current = prev.progress[questionId] ?? createInitialProgress(questionId);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [questionId]: { ...current, isFavorite: !current.isFavorite },
        },
      };
    });
  }, []);

  const toggleHard = useCallback((questionId: string) => {
    setStore((prev) => {
      const current = prev.progress[questionId] ?? createInitialProgress(questionId);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [questionId]: { ...current, isHard: !current.isHard },
        },
      };
    });
  }, []);

  const rateFlashcard = useCallback(
    (questionId: string, rating: 'again' | 'hard' | 'good' | 'easy') => {
      setStore((prev) => {
        const current: FlashcardProgress = prev.flashcards[questionId] ?? {
          questionId,
          reviews: 0,
          nextReviewAt: null,
          intervalMinutes: 10,
        };
        const intervals = prev.settings.srsIntervalsMinutes;
        let nextMinutes = intervals[0] ?? 10;
        if (rating === 'again') nextMinutes = Math.max(5, intervals[0] ?? 10);
        else if (rating === 'hard') nextMinutes = intervals[1] ?? 60;
        else if (rating === 'good') nextMinutes = intervals[2] ?? 240;
        else if (rating === 'easy') nextMinutes = intervals[intervals.length - 1] ?? 1440;

        const now = Date.now();
        const todayKey = getGuangzhouDateString();
        const prevDay = prev.dailyActivity[todayKey] ?? {
          date: todayKey,
          questionsAnswered: 0,
          correctAnswers: 0,
          studySeconds: 0,
        };

        return {
          ...prev,
          flashcards: {
            ...prev.flashcards,
            [questionId]: {
              questionId,
              reviews: current.reviews + 1,
              lastRating: rating,
              intervalMinutes: nextMinutes,
              nextReviewAt: now + nextMinutes * 60 * 1000,
            },
          },
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: {
              date: todayKey,
              questionsAnswered: prevDay.questionsAnswered + 1,
              correctAnswers: prevDay.correctAnswers + (rating === 'again' ? 0 : 1),
              studySeconds: prevDay.studySeconds + 20,
            },
          },
        };
      });
    },
    []
  );

  const recordSession = useCallback((session: StudySessionRecord) => {
    setStore((prev) => ({
      ...prev,
      sessions: [session, ...prev.sessions].slice(0, 100),
    }));
  }, []);

  const recordExam = useCallback((exam: ExamSimulationRecord) => {
    setStore((prev) => ({
      ...prev,
      exams: [exam, ...prev.exams].slice(0, 50),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const setPausedSession = useCallback((pausedSession: ActivePausedSession | null) => {
    setStore((prev) => ({ ...prev, pausedSession }));
  }, []);

  const advanceDueReviews = useCallback(() => {
    setStore((prev) => {
      const now = Date.now();
      const updated = { ...prev.progress };
      for (const id of Object.keys(updated)) {
        if (updated[id].attempts > 0 && updated[id].mastery !== 'mastered') {
          updated[id] = { ...updated[id], nextReviewAt: now - 1000 };
        }
      }
      return { ...prev, progress: updated };
    });
  }, []);

  const exportJSON = useCallback(() => {
    return JSON.stringify(store, null, 2);
  }, [store]);

  const importJSON = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<UserStore>;
      if (!parsed || typeof parsed !== 'object' || !parsed.progress) {
        return { ok: false, error: 'El archivo JSON no tiene el formato válido del entrenador.' };
      }
      setStore({
        version: 1,
        progress: parsed.progress ?? {},
        flashcards: parsed.flashcards ?? {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        exams: Array.isArray(parsed.exams) ? parsed.exams : [],
        dailyActivity: parsed.dailyActivity ?? {},
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        pausedSession: parsed.pausedSession ?? null,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error al parsear JSON. Verifica que el archivo no esté corrupto.' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setStore((prev) => ({
      ...createEmptyStore(),
      settings: prev.settings,
    }));
  }, []);

  return (
    <AppStoreContext.Provider
      value={{
        store,
        recordAnswer,
        toggleFavorite,
        toggleHard,
        rateFlashcard,
        recordSession,
        recordExam,
        updateSettings,
        setPausedSession,
        advanceDueReviews,
        exportJSON,
        importJSON,
        resetAllProgress,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
