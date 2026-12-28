import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  Star,
  Flag,
  Lightbulb,
  SkipForward,
  Pause,
  X,
  ArrowRight,
  Sparkles,
  BookOpen,
  RotateCcw,
  Award,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ChapterId, Question } from '../types';
import { QUESTION_MAP } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { shuffleOptions, getMasteryLabel } from '../utils/srs';
import { evaluateWrittenDefinition, RubricEvaluation } from '../utils/rubric';
import { playSound } from '../utils/sound';
import { formatDuration } from '../utils/time';
import { useT } from '../utils/i18n';

export interface PracticeConfig {
  id?: string;
  mode: string;
  title: string;
  questionIds: string[];
  definitionLevel?: 1 | 2 | 3;
  startIndex?: number;
  initialElapsedSeconds?: number;
  initialAnswers?: Record<string, { correct: boolean; score?: number }>;
}

interface PracticeSessionProps {
  config: PracticeConfig;
  onExit: () => void;
}

export const PracticeSession: React.FC<PracticeSessionProps> = ({ config, onExit }) => {
  const {
    store,
    recordAnswer,
    toggleFavorite,
    toggleHard,
    recordSession,
    setPausedSession,
    updateSettings,
  } = useAppStore();
  const { t, lang } = useT();

  const [sessionId] = useState(() => config.id ?? `sess_${Date.now()}`);
  const [queue, setQueue] = useState<string[]>(() => config.questionIds);
  const [currentIndex, setCurrentIndex] = useState(config.startIndex ?? 0);
  const [elapsedSeconds, setElapsedSeconds] = useState(config.initialElapsedSeconds ?? 0);
  const [startedAt] = useState(() => Date.now());
  const [results, setResults] = useState<Record<string, { correct: boolean; score?: number }>>(
    () => config.initialAnswers ?? {}
  );
  const [requeuedIds, setRequeuedIds] = useState<Set<string>>(() => new Set());

  // Per-question UI state
  const [selectedDisplayIndices, setSelectedDisplayIndices] = useState<number[]>([]);
  const [blankInputs, setBlankInputs] = useState<string[]>([]);
  const [writtenInput, setWrittenInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [partialScore, setPartialScore] = useState<number | null>(null);
  const [rubricEval, setRubricEval] = useState<RubricEvaluation | null>(null);
  const [manualOverrideScore, setManualOverrideScore] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [finished, setFinished] = useState(false);
  const questionStartRef = useRef<number>(Date.now());
  const blankInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const currentId = queue[currentIndex];
  const question: Question | undefined = currentId ? QUESTION_MAP[currentId] : undefined;
  const progress = currentId ? store.progress[currentId] : undefined;

  const effectiveDefLevel: 1 | 2 | 3 =
    config.definitionLevel ?? (question?.type === 'definition' ? 1 : 1);

  // Shuffle options deterministically per question appearance
  const shuffledData = useMemo(() => {
    if (!question?.options) return null;
    if (question.type === 'true_false') {
      // Keep True / False cleanly ordered or randomized? Requirement says randomize options.
      return shuffleOptions(question.options);
    }
    return shuffleOptions(question.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentId]);

  // Reset per-question state when moving to next question
  useEffect(() => {
    setSelectedDisplayIndices([]);
    setBlankInputs(
      question?.fillBlanks ? Array(question.fillBlanks.length).fill('') : []
    );
    setWrittenInput('');
    setSubmitted(false);
    setIsCorrect(false);
    setPartialScore(null);
    setRubricEval(null);
    setManualOverrideScore(null);
    setShowHint(false);
    questionStartRef.current = Date.now();
    blankInputRefs.current = [];
    if (question?.type === 'definition' && effectiveDefLevel === 2) {
      setTimeout(() => {
        blankInputRefs.current[0]?.focus();
      }, 0);
    }
  }, [currentIndex, currentId, question?.fillBlanks, question?.type, effectiveDefLevel]);

  // Timer
  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [finished]);

  const handleSelectOption = (displayIdx: number) => {
    if (submitted || !question) return;
    if (question.type === 'multiple_choice') {
      setSelectedDisplayIndices((prev) =>
        prev.includes(displayIdx)
          ? prev.filter((i) => i !== displayIdx)
          : [...prev, displayIdx]
      );
    } else {
      setSelectedDisplayIndices([displayIdx]);
    }
  };

  const handleSubmit = () => {
    if (submitted || !question) return;
    const spentSec = Math.max(3, Math.round((Date.now() - questionStartRef.current) / 1000));

    let correct = false;
    let scoreRatio: number | null = null;
    let userAnswerSummary = '';

    if (question.type === 'definition' && effectiveDefLevel === 2 && question.fillBlanks) {
      const targets = question.fillBlanks;
      let hits = 0;
      targets.forEach((target, idx) => {
        const userVal = (blankInputs[idx] ?? '').trim().toLowerCase();
        const t = target.trim().toLowerCase();
        if (userVal === t || (t.length >= 5 && userVal.includes(t.slice(0, -1)))) {
          hits += 1;
        }
      });
      scoreRatio = targets.length > 0 ? hits / targets.length : 0;
      correct = hits === targets.length;
      userAnswerSummary = blankInputs.join(', ');
    } else if (question.type === 'definition' && effectiveDefLevel === 3) {
      const ev = evaluateWrittenDefinition(
        writtenInput,
        question.rubric,
        String(question.correctAnswer)
      );
      setRubricEval(ev);
      correct = ev.isPassing;
      scoreRatio = ev.score / 4;
      userAnswerSummary = writtenInput.trim() || '(empty)';
    } else if (shuffledData) {
      if (selectedDisplayIndices.length === 0) return;

      const selectedOriginalIndices = selectedDisplayIndices.map(
        (dIdx) => shuffledData.originalIndices[dIdx]
      );
      userAnswerSummary = selectedDisplayIndices
        .map((dIdx) => shuffledData.shuffled[dIdx])
        .join(' | ');

      if (question.type === 'multiple_choice') {
        const expected = Array.isArray(question.correctAnswer)
          ? [...question.correctAnswer].sort((a, b) => a - b)
          : [];
        const actual = [...selectedOriginalIndices].sort((a, b) => a - b);
        const exactMatch =
          expected.length === actual.length &&
          expected.every((val, i) => val === actual[i]);
        correct = exactMatch;

        if (store.settings.partialCreditInPractice && !exactMatch) {
          const rightSelected = actual.filter((v) => expected.includes(v)).length;
          const wrongSelected = actual.filter((v) => !expected.includes(v)).length;
          scoreRatio = Math.max(0, (rightSelected - wrongSelected) / Math.max(1, expected.length));
        } else {
          scoreRatio = exactMatch ? 1 : 0;
        }
      } else {
        const expectedIdx =
          question.type === 'definition' ? 0 : (question.correctAnswer as number);
        correct = selectedOriginalIndices[0] === expectedIdx;
        scoreRatio = correct ? 1 : 0;
      }
    }

    setSubmitted(true);
    setIsCorrect(correct);
    setPartialScore(scoreRatio);

    playSound(correct ? 'correct' : 'incorrect', store.settings.soundEnabled);
    recordAnswer(question.id, correct, sessionId, userAnswerSummary, spentSec);

    setResults((prev) => ({
      ...prev,
      [question.id]: { correct, score: scoreRatio ?? (correct ? 1 : 0) },
    }));

    // Re-queue incorrect question a few items later so Shin practices Active Recall!
    if (!correct && !requeuedIds.has(question.id)) {
      setRequeuedIds((prev) => new Set(prev).add(question.id));
      setQueue((prev) => {
        const next = [...prev];
        const insertAt = Math.min(next.length, currentIndex + 4);
        next.splice(insertAt, 0, question.id);
        return next;
      });
    }
  };

  const handleManualOverride = (scoreOutOf4: number) => {
    if (!question) return;
    setManualOverrideScore(scoreOutOf4);
    const passed = scoreOutOf4 >= 2.5;
    setIsCorrect(passed);
    setPartialScore(scoreOutOf4 / 4);
    recordAnswer(question.id, passed, sessionId, `${writtenInput.trim()} [Self-graded: ${scoreOutOf4}/4]`, 5);
    setResults((prev) => ({
      ...prev,
      [question.id]: { correct: passed, score: scoreOutOf4 / 4 },
    }));
  };

  const finishSession = () => {
    setFinished(true);
    setPausedSession(null);
    playSound('complete', store.settings.soundEnabled);

    const uniqueEntries = Object.entries(results);
    const chapters = Array.from(
      new Set(
        uniqueEntries
          .map(([id]) => QUESTION_MAP[id]?.chapter)
          .filter(Boolean) as ChapterId[]
      )
    );
    recordSession({
      id: sessionId,
      mode: config.mode,
      startedAt,
      endedAt: Date.now(),
      durationSeconds: elapsedSeconds,
      totalQuestions: uniqueEntries.length,
      correctQuestions: uniqueEntries.filter(([, r]) => r.correct).length,
      chapters,
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 >= queue.length) {
      finishSession();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleSkip = () => {
    if (currentIndex + 1 >= queue.length) {
      finishSession();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePauseAndSave = () => {
    setPausedSession({
      id: sessionId,
      mode: config.mode,
      title: config.title,
      questionIds: queue,
      currentIndex,
      answers: results,
      startedAt,
      elapsedSeconds,
      definitionLevel: config.definitionLevel,
    });
    onExit();
  };

  // Keyboard shortcuts (disabled when typing in input/textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        e.preventDefault();
        setShowExitConfirm(true);
        return;
      }

      if (isTyping || finished || showExitConfirm) return;

      if (!submitted && shuffledData && ['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < shuffledData.shuffled.length) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!submitted) {
          handleSubmit();
        } else {
          handleNext();
        }
      } else if (e.key === ' ' && submitted) {
        e.preventDefault();
        handleNext();
      } else if (e.key.toLowerCase() === 'f' && question) {
        e.preventDefault();
        toggleFavorite(question.id);
      } else if (e.key.toLowerCase() === 'h' && !submitted) {
        e.preventDefault();
        setShowHint(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (finished || !question) {
    const entries = Object.values(results);
    const total = entries.length;
    const correct = entries.filter((e) => e.correct).length;
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <div className="max-w-2xl mx-auto py-10 px-4 animate-fade-in">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-8 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
            <Award className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('session_complete')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {config.title}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl bg-slate-50 dark:bg-[#171926] p-4">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {correct}/{total}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t('correct')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#171926] p-4">
              <div className="text-2xl font-bold text-indigo-500 dark:text-indigo-400">
                {acc}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t('accuracy')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#171926] p-4">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {formatDuration(elapsedSeconds)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t('study_time')}</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              onClick={onExit}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
            >
              {t('back_to_hub')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const masteryInfo = getMasteryLabel(progress?.mastery ?? 'not_learned');
  const progressPct = Math.round(((currentIndex + (submitted ? 1 : 0)) / queue.length) * 100);

  const highlightKeywords = (text: string) => {
    if (!submitted || question.keywords.length === 0) return text;
    let result: React.ReactNode[] = [text];
    question.keywords.forEach((kw) => {
      if (!kw || kw.length < 3) return;
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'gi');
      result = result.flatMap((part, idx) => {
        if (typeof part !== 'string') return [part];
        return part.split(regex).map((seg, i) =>
          seg.toLowerCase() === kw.toLowerCase() ? (
            <mark
              key={`${kw}-${idx}-${i}`}
              className="rounded bg-indigo-500/25 px-1 text-indigo-700 dark:text-indigo-200 font-medium"
            >
              {seg}
            </mark>
          ) : (
            seg
          )
        );
      });
    });
    return result;
  };

  const getOptionStateClasses = (displayIdx: number) => {
    const isSelected = selectedDisplayIndices.includes(displayIdx);
    if (!submitted) {
      return isSelected
        ? 'border-indigo-500 bg-indigo-500/10 text-slate-900 dark:text-white ring-1 ring-indigo-500/40'
        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171926]/80 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200';
    }

    const origIdx = shuffledData!.originalIndices[displayIdx];
    const isOptionCorrect =
      question.type === 'multiple_choice'
        ? Array.isArray(question.correctAnswer) && question.correctAnswer.includes(origIdx)
        : question.type === 'definition'
          ? origIdx === 0
          : origIdx === question.correctAnswer;

    if (isOptionCorrect) {
      return 'border-emerald-500/70 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200';
    }
    if (isSelected && !isOptionCorrect) {
      return 'border-rose-500/70 bg-rose-500/10 text-rose-700 dark:text-rose-200';
    }
    return 'border-slate-200/60 dark:border-slate-800/60 opacity-55 text-slate-500 dark:text-slate-400';
  };

  return (
    <div className="max-w-3xl mx-auto py-4 px-2 sm:px-4 space-y-5 animate-fade-in">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowExitConfirm(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            title="Exit (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
          <div>
            <div className="text-xs font-medium text-indigo-500 dark:text-indigo-400">
              {config.title}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t('question_of', { cur: currentIndex + 1, total: queue.length })} · {formatDuration(elapsedSeconds)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => updateSettings({ focusMode: !store.settings.focusMode })}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Focus Mode"
          >
            {store.settings.focusMode ? (
              <Minimize2 className="h-4 w-4 text-indigo-400" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => toggleFavorite(question.id)}
            className={`rounded-lg p-2 transition-colors ${
              progress?.isFavorite
                ? 'text-amber-400 bg-amber-500/10'
                : 'text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
            title="Favorite (F)"
          >
            <Star className={`h-4 w-4 ${progress?.isFavorite ? 'fill-amber-400' : ''}`} />
          </button>
          <button
            onClick={() => toggleHard(question.id)}
            className={`rounded-lg p-2 transition-colors ${
              progress?.isHard
                ? 'text-rose-400 bg-rose-500/10'
                : 'text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
            title="Mark as Hard"
          >
            <Flag className={`h-4 w-4 ${progress?.isHard ? 'fill-rose-400' : ''}`} />
          </button>
          <button
            onClick={handlePauseAndSave}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title="Pause and save session"
          >
            <Pause className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('pause')}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Question Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 sm:p-8 shadow-sm space-y-6">
        {/* Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              {question.chapter} · {question.subtopic}
            </span>
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              {question.type === 'single_choice'
                ? t('single_choice_badge')
                : question.type === 'multiple_choice'
                  ? t('multiple_choice_badge')
                  : question.type === 'true_false'
                    ? t('true_false_badge')
                    : t('definition_level_badge', { lvl: effectiveDefLevel })}
            </span>
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400">
              {question.difficulty}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${masteryInfo.bgClass}`}
          >
            <span>{masteryInfo.emoji}</span>
            <span>{lang === 'es' ? masteryInfo.labelEs : masteryInfo.label}</span>
          </span>
        </div>

        {/* Question Prompt */}
        <div className="space-y-2">
          <h3 className="text-lg sm:text-xl font-semibold leading-relaxed text-slate-900 dark:text-white">
            {highlightKeywords(question.question)}
          </h3>
          {question.type === 'multiple_choice' && !submitted && (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              {t('multiple_hint_msg')}
            </p>
          )}
        </div>

        {/* Optional Hint (only when requested before answering) */}
        {showHint && !submitted && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-200 flex items-start gap-2.5">
            <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <span className="font-semibold">Hint: </span>
              {question.memoryTrick
                ? question.memoryTrick
                : `Think about key concepts: ${question.keywords.slice(0, 2).join(', ')}.`}
            </div>
          </div>
        )}

        {/* Answer Area */}
        {question.type === 'definition' && effectiveDefLevel === 2 && question.fillBlankTemplate ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 dark:bg-[#171926] p-5 text-base leading-loose text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800">
              {question.fillBlankTemplate.split('___').map((segment, idx, arr) => (
                <React.Fragment key={idx}>
                  <span>{segment}</span>
                  {idx < arr.length - 1 && (
                    <input
                      ref={(el) => {
                        blankInputRefs.current[idx] = el;
                      }}
                      type="text"
                      disabled={submitted}
                      value={blankInputs[idx] ?? ''}
                      onChange={(e) => {
                        const copy = [...blankInputs];
                        copy[idx] = e.target.value;
                        setBlankInputs(copy);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === ' ') {
                          e.preventDefault();
                          if (idx + 1 < arr.length - 1) {
                            blankInputRefs.current[idx + 1]?.focus();
                          }
                        } else if (e.key === 'Backspace' && !(blankInputs[idx] ?? '') && idx > 0) {
                          e.preventDefault();
                          blankInputRefs.current[idx - 1]?.focus();
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          const nextEmpty = blankInputs.findIndex((v, i) => i > idx && !v.trim());
                          if (nextEmpty !== -1) {
                            blankInputRefs.current[nextEmpty]?.focus();
                          } else if (!blankInputs.every((v) => v.trim().length === 0)) {
                            handleSubmit();
                          }
                        }
                      }}
                      placeholder={`blank ${idx + 1}`}
                      className={`mx-1.5 inline-block w-36 rounded-lg border px-2.5 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        submitted
                          ? (blankInputs[idx] ?? '').trim().toLowerCase() ===
                            (question.fillBlanks?.[idx] ?? '').toLowerCase()
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                            : 'border-rose-500 bg-rose-500/10 text-rose-400'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0d0e16] text-slate-900 dark:text-white'
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
            {!submitted && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'es'
                  ? 'Atajo rápido: pulsa Espacio para saltar al siguiente espacio en blanco · Enter para confirmar.'
                  : 'Quick tip: press Space to jump to the next blank · Enter to confirm.'}
              </p>
            )}
            {submitted && question.fillBlanks && (
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t('expected_keywords')}{' '}
                <span className="font-semibold text-emerald-500 dark:text-emerald-400">
                  {question.fillBlanks.join(' · ')}
                </span>
              </div>
            )}
          </div>
        ) : question.type === 'definition' && effectiveDefLevel === 3 ? (
          <div className="space-y-3">
            <textarea
              rows={4}
              disabled={submitted}
              value={writtenInput}
              onChange={(e) => setWrittenInput(e.target.value)}
              placeholder={t('written_placeholder', { term: question.term ?? '' })}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] p-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('written_offline_note')}
            </p>
          </div>
        ) : shuffledData ? (
          <div className="space-y-2.5">
            {shuffledData.shuffled.map((optText, dIdx) => {
              const isSelected = selectedDisplayIndices.includes(dIdx);
              return (
                <button
                  key={dIdx}
                  disabled={submitted}
                  onClick={() => handleSelectOption(dIdx)}
                  className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm transition-all flex items-start gap-3 ${getOptionStateClasses(
                    dIdx
                  )}`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500 text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {dIdx + 1}
                  </span>
                  <span className="leading-relaxed">{optText}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Action Row */}
        {!submitted ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>{t('hint')} (H)</span>
              </button>
              <button
                onClick={handleSkip}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{t('skip')}</span>
              </button>
            </div>
            <button
              onClick={handleSubmit}
              disabled={
                question.type === 'definition' && effectiveDefLevel === 3
                  ? writtenInput.trim().length === 0
                  : question.type === 'definition' && effectiveDefLevel === 2
                    ? blankInputs.every((v) => v.trim().length === 0)
                    : selectedDisplayIndices.length === 0
              }
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20"
            >
              {t('confirm_answer')}
            </button>
          </div>
        ) : (
          /* Feedback Panel */
          <div className="space-y-4 pt-2 animate-fade-in">
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                isCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-500" />
                )}
                <div>
                  <div className="font-semibold text-sm">
                    {isCorrect ? t('correct_banner') : t('incorrect_banner')}
                  </div>
                  {partialScore !== null && question.type === 'multiple_choice' && !isCorrect && (
                    <div className="text-xs opacity-80">
                      {t('partial_credit_label')}: {Math.round(partialScore * 100)}%
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-md bg-black/10 dark:bg-white/10 px-2 py-0.5 font-medium">
                  {question.sourceOrigin}
                </span>
                {question.examYear && (
                  <span className="rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 px-2 py-0.5 font-semibold">
                    {t('verified_exam', { year: question.examYear })}
                  </span>
                )}
              </div>
            </div>

            {/* Level 3 Written Rubric Breakdown */}
            {question.type === 'definition' && effectiveDefLevel === 3 && rubricEval && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#171926] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('offline_rubric_title')}
                  </span>
                  <span className="text-sm font-bold text-indigo-500 dark:text-indigo-400">
                    {manualOverrideScore ?? rubricEval.score} / 4 pts
                  </span>
                </div>

                {rubricEval.presentConcepts.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-emerald-500">{t('present_concepts')}</div>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 list-disc list-inside">
                      {rubricEval.presentConcepts.map((c, i) => (
                        <li key={i}>{c.labelEs} ({c.concept})</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rubricEval.missingConcepts.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-rose-400">{t('missing_concepts')}</div>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 list-disc list-inside">
                      {rubricEval.missingConcepts.map((c, i) => (
                        <li key={i}>{c.labelEs} ({c.concept})</li>
                      ))}
                    </ul>
                  </div>
                )}

                {rubricEval.grammarNotes.length > 0 && (
                  <div className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                    <span className="font-semibold">{t('grammar_notes')} </span>
                    {rubricEval.grammarNotes.join(' ')}
                  </div>
                )}

                <div className="rounded-lg bg-indigo-500/10 p-3 text-xs text-slate-800 dark:text-slate-200">
                  <div className="font-semibold text-indigo-600 dark:text-indigo-300 mb-1">
                    {t('model_answer_en')}
                  </div>
                  {String(question.correctAnswer)}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('manual_override')}
                  </span>
                  {[0, 1, 2, 3, 4].map((val) => (
                    <button
                      key={val}
                      onClick={() => handleManualOverride(val)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        (manualOverrideScore ?? rubricEval.score) === val
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {val}/4
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Explanation in Spanish */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#171926]/80 p-4 space-y-3 text-sm">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400 mb-1">
                  {t('explanation_title')}
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {question.explanationEs}
                </p>
              </div>

              {question.incorrectOptionsExplanation &&
                Object.keys(question.incorrectOptionsExplanation).length > 0 &&
                question.options && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t('why_others_wrong')}
                    </div>
                    {Object.entries(question.incorrectOptionsExplanation).map(([origIdxStr, reason]) => {
                      const origIdx = Number(origIdxStr);
                      const optText = question.options?.[origIdx];
                      return (
                        <div key={origIdx} className="text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-medium text-rose-500 dark:text-rose-400">
                            • {optText}:
                          </span>{' '}
                          {reason}
                        </div>
                      );
                    })}
                  </div>
                )}

              {question.memoryTrick && (
                <div className="rounded-lg bg-violet-500/10 border border-violet-500/25 px-3.5 py-2.5 text-xs text-violet-700 dark:text-violet-200 flex items-start gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-violet-500" />
                  <div>
                    <span className="font-semibold">{t('memory_trick')} </span>
                    {question.memoryTrick}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{t('source')} {question.sourceReference}</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {question.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20"
              >
                <span>{currentIndex + 1 >= queue.length ? t('finish_session') : t('next_question')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Keyboard Shortcuts Footer */}
      <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] text-slate-400 dark:text-slate-500">
        <span>1–4 Select</span>
        <span>·</span>
        <span>Enter Confirm</span>
        <span>·</span>
        <span>Space Next</span>
        <span>·</span>
        <span>F Favorite</span>
        <span>·</span>
        <span>H Hint</span>
        <span>·</span>
        <span>Esc Exit</span>
      </div>

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              {t('leave_session_title')}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('leave_session_desc')}
            </p>
            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handlePauseAndSave}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('pause_and_save')}</span>
              </button>
              <button
                onClick={onExit}
                className="px-3.5 py-2 rounded-xl text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white"
              >
                {t('exit_now')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
