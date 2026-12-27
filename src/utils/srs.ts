import { MasteryState, QuestionProgress } from '../types';

export const DEFAULT_SRS_INTERVALS_MINUTES = [10, 60, 240, 720, 1440]; // 10m, 1h, 4h, 12h, 24h

export function createInitialProgress(questionId: string): QuestionProgress {
  return {
    questionId,
    mastery: 'not_learned',
    attempts: 0,
    correctCount: 0,
    incorrectCount: 0,
    consecutiveCorrect: 0,
    consecutiveSessionIds: [],
    lastAnsweredAt: null,
    nextReviewAt: null,
    intervalIndex: 0,
    isFavorite: false,
    isHard: false,
  };
}

/**
 * Active Recall + Short-Term Spaced Repetition Engine
 * Rules:
 * - New question starts as 'not_learned'
 * - 1st correct -> 'learning'
 * - 2nd consecutive correct -> 'reviewing'
 * - 3rd consecutive correct across DIFFERENT sessions -> 'mastered'
 * - Incorrect answer drops mastery level & resets streak
 */
export function updateQuestionProgress(
  prev: QuestionProgress | undefined,
  questionId: string,
  isCorrect: boolean,
  sessionId: string,
  intervalsMinutes: number[] = DEFAULT_SRS_INTERVALS_MINUTES,
  lastUserAnswer?: string,
  now: number = Date.now()
): QuestionProgress {
  const base = prev ? { ...prev } : createInitialProgress(questionId);
  const safeIntervals =
    intervalsMinutes.length > 0 ? intervalsMinutes : DEFAULT_SRS_INTERVALS_MINUTES;

  base.attempts += 1;
  base.lastAnsweredAt = now;
  if (lastUserAnswer !== undefined) {
    base.lastUserAnswer = lastUserAnswer;
  }

  if (isCorrect) {
    base.correctCount += 1;
    base.consecutiveCorrect += 1;

    const distinctSessions = base.consecutiveSessionIds.includes(sessionId)
      ? [...base.consecutiveSessionIds]
      : [...base.consecutiveSessionIds, sessionId];
    base.consecutiveSessionIds = distinctSessions;

    if (base.consecutiveCorrect >= 3 && distinctSessions.length >= 2) {
      base.mastery = 'mastered';
    } else if (base.consecutiveCorrect >= 2) {
      base.mastery = 'reviewing';
    } else {
      base.mastery = 'learning';
    }

    const nextIdx = Math.min(base.intervalIndex, safeIntervals.length - 1);
    const delayMinutes = safeIntervals[nextIdx];
    base.nextReviewAt = now + delayMinutes * 60 * 1000;
    base.intervalIndex = Math.min(base.intervalIndex + 1, safeIntervals.length - 1);
  } else {
    base.incorrectCount += 1;
    base.consecutiveCorrect = 0;
    base.consecutiveSessionIds = [];
    base.intervalIndex = 0;

    // Reduce mastery level
    if (base.mastery === 'mastered') {
      base.mastery = 'reviewing';
    } else if (base.mastery === 'reviewing') {
      base.mastery = 'learning';
    } else {
      base.mastery = 'not_learned';
    }

    // Re-appear soon (short-term interval)
    base.nextReviewAt = now + safeIntervals[0] * 60 * 1000;
  }

  return base;
}

export function isDueForReview(
  progress: QuestionProgress | undefined,
  now: number = Date.now()
): boolean {
  if (!progress || progress.attempts === 0) return false;
  if (progress.nextReviewAt === null) return false;
  return progress.nextReviewAt <= now;
}

export function getMasteryLabel(mastery: MasteryState): {
  label: string;
  labelEs: string;
  emoji: string;
  colorClass: string;
  bgClass: string;
} {
  switch (mastery) {
    case 'mastered':
      return {
        label: 'Mastered',
        labelEs: 'Dominada',
        emoji: '🟢',
        colorClass: 'text-emerald-400',
        bgClass: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
      };
    case 'reviewing':
      return {
        label: 'Reviewing',
        labelEs: 'Repasando',
        emoji: '🟡',
        colorClass: 'text-amber-400',
        bgClass: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
      };
    case 'learning':
      return {
        label: 'Learning',
        labelEs: 'Aprendiendo',
        emoji: '🟠',
        colorClass: 'text-orange-400',
        bgClass: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
      };
    default:
      return {
        label: 'Not Learned',
        labelEs: 'Sin aprender',
        emoji: '🔴',
        colorClass: 'text-rose-400',
        bgClass: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
      };
  }
}

/**
 * Fisher-Yates shuffle returning a new array + original index mapping
 */
export function shuffleOptions(options: string[]): {
  shuffled: string[];
  originalIndices: number[];
} {
  const indexed = options.map((text, idx) => ({ text, idx }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    shuffled: indexed.map((item) => item.text),
    originalIndices: indexed.map((item) => item.idx),
  };
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
