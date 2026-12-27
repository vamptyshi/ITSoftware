import React, { useEffect, useState } from 'react';
import {
  Clock,
  Flag,
  FileCheck2,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
  Sliders,
} from 'lucide-react';
import { ALL_QUESTIONS, QUESTION_MAP } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { ExamAnswerRecord, ExamSimulationRecord, Question } from '../types';
import { shuffleArray, shuffleOptions } from '../utils/srs';
import { evaluateWrittenDefinition } from '../utils/rubric';
import { formatTimerMMSS } from '../utils/time';
import { playSound } from '../utils/sound';
import { useT } from '../utils/i18n';

interface ExamItem {
  question: Question;
  maxPoints: number;
  shuffledOptions?: string[];
  originalIndices?: number[];
}

export const ExamSimulatorPage: React.FC = () => {
  const { store, recordExam, recordAnswer } = useAppStore();
  const { t } = useT();

  // Setup state
  const [stage, setStage] = useState<'setup' | 'running' | 'review'>('setup');
  const [isCustom, setIsCustom] = useState(false);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(45);
  const [scCount, setScCount] = useState(6);
  const [mcCount, setMcCount] = useState(2);
  const [tfCount, setTfCount] = useState(3);
  const [dfCount, setDfCount] = useState(5);

  // Active exam state
  const [items, setItems] = useState<ExamItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | number[] | string>>({});
  const [flagged, setFlagged] = useState<Set<string>>(() => new Set());
  const [remainingSeconds, setRemainingSeconds] = useState(45 * 60);
  const [examStartedAt, setExamStartedAt] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [latestRecord, setLatestRecord] = useState<ExamSimulationRecord | null>(null);

  const startExam = (custom: boolean) => {
    const nSC = custom ? scCount : 6;
    const nMC = custom ? mcCount : 2;
    const nTF = custom ? tfCount : 3;
    const nDF = custom ? dfCount : 5;

    const scPool = shuffleArray(ALL_QUESTIONS.filter((q) => q.type === 'single_choice')).slice(0, nSC);
    const mcPool = shuffleArray(ALL_QUESTIONS.filter((q) => q.type === 'multiple_choice')).slice(0, nMC);
    const tfPool = shuffleArray(ALL_QUESTIONS.filter((q) => q.type === 'true_false')).slice(0, nTF);
    const dfPool = shuffleArray(ALL_QUESTIONS.filter((q) => q.type === 'definition')).slice(0, nDF);

    const built: ExamItem[] = [];

    scPool.forEach((q) => {
      const s = shuffleOptions(q.options ?? []);
      built.push({ question: q, maxPoints: 2, shuffledOptions: s.shuffled, originalIndices: s.originalIndices });
    });
    mcPool.forEach((q) => {
      const s = shuffleOptions(q.options ?? []);
      built.push({ question: q, maxPoints: 4, shuffledOptions: s.shuffled, originalIndices: s.originalIndices });
    });
    tfPool.forEach((q, idx) => {
      const s = shuffleOptions(q.options ?? ['True', 'False']);
      // Official 2024/2025 distribution: 3 T/F = 3, 3, 4 points (10 total)
      const pts = !custom && nTF === 3 ? (idx === 2 ? 4 : 3) : 3;
      built.push({ question: q, maxPoints: pts, shuffledOptions: s.shuffled, originalIndices: s.originalIndices });
    });
    dfPool.forEach((q) => {
      built.push({ question: q, maxPoints: 4 });
    });

    setItems(built);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged(new Set());
    setRemainingSeconds(timeLimitMinutes * 60);
    setExamStartedAt(Date.now());
    setShowSubmitConfirm(false);
    setLatestRecord(null);
    setStage('running');
  };

  // Countdown timer during exam
  useEffect(() => {
    if (stage !== 'running') return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          gradeAndSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, items, answers]);

  const gradeAndSubmit = () => {
    const examSessionId = `exam_${Date.now()}`;
    const breakdown = {
      singleChoice: { earned: 0, max: 0, correct: 0, total: 0 },
      multipleChoice: { earned: 0, max: 0, correct: 0, total: 0 },
      trueFalse: { earned: 0, max: 0, correct: 0, total: 0 },
      definition: { earned: 0, max: 0, correct: 0, total: 0 },
    };

    const gradedAnswers: ExamAnswerRecord[] = [];
    let totalPoints = 0;
    let earnedPoints = 0;

    items.forEach((item) => {
      const q = item.question;
      const rawAns = answers[q.id] ?? null;
      totalPoints += item.maxPoints;

      let isCorrect = false;
      let pts = 0;

      if (q.type === 'single_choice' || q.type === 'true_false') {
        const bucket = q.type === 'single_choice' ? breakdown.singleChoice : breakdown.trueFalse;
        bucket.max += item.maxPoints;
        bucket.total += 1;
        if (typeof rawAns === 'number' && item.originalIndices) {
          const origIdx = item.originalIndices[rawAns];
          isCorrect = origIdx === q.correctAnswer;
          if (isCorrect) {
            pts = item.maxPoints;
            bucket.correct += 1;
          }
        }
        bucket.earned += pts;
      } else if (q.type === 'multiple_choice') {
        // Strict grading in Exam Mode!
        breakdown.multipleChoice.max += item.maxPoints;
        breakdown.multipleChoice.total += 1;
        if (Array.isArray(rawAns) && item.originalIndices) {
          const selectedOrig = rawAns.map((d) => item.originalIndices![d]).sort((a, b) => a - b);
          const expected = Array.isArray(q.correctAnswer)
            ? [...q.correctAnswer].sort((a, b) => a - b)
            : [];
          isCorrect =
            expected.length === selectedOrig.length &&
            expected.every((v, i) => v === selectedOrig[i]);
          if (isCorrect) {
            pts = item.maxPoints;
            breakdown.multipleChoice.correct += 1;
          }
        }
        breakdown.multipleChoice.earned += pts;
      } else if (q.type === 'definition') {
        breakdown.definition.max += item.maxPoints;
        breakdown.definition.total += 1;
        const text = typeof rawAns === 'string' ? rawAns : '';
        const ev = evaluateWrittenDefinition(text, q.rubric, String(q.correctAnswer));
        pts = ev.score;
        isCorrect = ev.isPassing;
        if (isCorrect) breakdown.definition.correct += 1;
        breakdown.definition.earned += pts;
      }

      earnedPoints += pts;
      gradedAnswers.push({
        questionId: q.id,
        userAnswer: rawAns,
        isCorrect,
        pointsEarned: pts,
        maxPoints: item.maxPoints,
      });

      recordAnswer(q.id, isCorrect, examSessionId, rawAns !== null ? String(rawAns) : '(unanswered)', 25);
    });

    const record: ExamSimulationRecord = {
      id: examSessionId,
      date: Date.now(),
      durationSeconds: Math.max(1, Math.round((Date.now() - examStartedAt) / 1000)),
      timeLimitMinutes,
      totalPoints,
      earnedPoints: Math.round(earnedPoints * 10) / 10,
      isCustom,
      breakdown,
      answers: gradedAnswers,
    };

    recordExam(record);
    setLatestRecord(record);
    setShowSubmitConfirm(false);
    setStage('review');
    playSound('complete', store.settings.soundEnabled);
  };

  // ==================== STAGE 1: SETUP ====================
  if (stage === 'setup') {
    const customTotal = scCount * 2 + mcCount * 4 + tfCount * 3 + dfCount * 4;
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('exam_title')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('exam_sub')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Official 2024/2025 50-Point Format */}
          <div className="rounded-2xl border border-indigo-500/40 bg-white dark:bg-[#12131f] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-500 dark:text-indigo-300">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>{t('official_format')}</span>
                </span>
                <span className="text-lg font-bold text-slate-900 dark:text-white">50 {t('points')}</span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>6 × Single Choice (2 pts)</span>
                  <span className="font-semibold">12 pts</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>2 × Multiple Choice (4 pts, strict)</span>
                  <span className="font-semibold">8 pts</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>3 × True or False (3, 3, 4 pts)</span>
                  <span className="font-semibold">10 pts</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span>5 × Written Definitions (4 pts)</span>
                  <span className="font-semibold">20 pts</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('timer_minutes')}
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(Math.max(5, Number(e.target.value)))}
                  className="w-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <button
              onClick={() => {
                setIsCustom(false);
                startExam(false);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{t('start_official_exam')}</span>
            </button>
          </div>

          {/* Custom Simulation */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <Sliders className="h-4 w-4 text-violet-400" />
                  <span>{t('custom_exam_builder')}</span>
                </span>
                <span className="text-sm font-bold text-violet-500">{customTotal} {t('points')}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { label: 'Single Choice (2 pts)', val: scCount, set: setScCount, max: 30 },
                  { label: 'Multiple Choice (4 pts)', val: mcCount, set: setMcCount, max: 15 },
                  { label: 'True / False (3 pts)', val: tfCount, set: setTfCount, max: 20 },
                  { label: 'Definitions (4 pts)', val: dfCount, set: setDfCount, max: 15 },
                ].map((f) => (
                  <div key={f.label} className="space-y-1">
                    <label className="text-slate-500 dark:text-slate-400">{f.label}</label>
                    <input
                      type="number"
                      min={0}
                      max={f.max}
                      value={f.val}
                      onChange={(e) => f.set(Math.max(0, Math.min(f.max, Number(e.target.value))))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] px-3 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              disabled={customTotal === 0}
              onClick={() => {
                setIsCustom(true);
                startExam(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#171926] hover:bg-indigo-600 hover:text-white hover:border-indigo-600 disabled:opacity-40 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{t('start_custom_exam')}</span>
            </button>
          </div>
        </div>

        {/* Exam History */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <History className="h-4 w-4 text-indigo-400" />
            <span>{t('simulation_history')} ({store.exams.length})</span>
          </div>

          {store.exams.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('no_exams_history')}
            </p>
          ) : (
            <div className="space-y-2">
              {store.exams.map((ex) => {
                const pct = Math.round((ex.earnedPoints / Math.max(1, ex.totalPoints)) * 100);
                return (
                  <div
                    key={ex.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-[#171926] px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {ex.isCustom ? 'Custom Exam' : 'Official 50-Pt Simulation'} ·{' '}
                        {new Date(ex.date).toLocaleString()}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                        SC {ex.breakdown.singleChoice.earned}/{ex.breakdown.singleChoice.max} · MC{' '}
                        {ex.breakdown.multipleChoice.earned}/{ex.breakdown.multipleChoice.max} · T/F{' '}
                        {ex.breakdown.trueFalse.earned}/{ex.breakdown.trueFalse.max} · Def{' '}
                        {ex.breakdown.definition.earned}/{ex.breakdown.definition.max}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-sm font-bold ${
                          pct >= 80
                            ? 'text-emerald-500'
                            : pct >= 60
                              ? 'text-amber-500'
                              : 'text-rose-500'
                        }`}
                      >
                        {ex.earnedPoints}/{ex.totalPoints} ({pct}%)
                      </span>
                      <button
                        onClick={() => {
                          setLatestRecord(ex);
                          setStage('review');
                        }}
                        className="px-3 py-1 rounded-lg bg-indigo-600/15 text-indigo-500 dark:text-indigo-300 font-semibold hover:bg-indigo-600/25"
                      >
                        {t('review_btn')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== STAGE 2: RUNNING EXAM ====================
  if (stage === 'running' && items[currentIdx]) {
    const item = items[currentIdx];
    const q = item.question;
    const currentAns = answers[q.id];
    const answeredCount = Object.keys(answers).filter((k) => {
      const v = answers[k];
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === 'string') return v.trim().length > 0;
      return v !== undefined && v !== null;
    }).length;

    const toggleFlag = () => {
      setFlagged((prev) => {
        const next = new Set(prev);
        if (next.has(q.id)) next.delete(q.id);
        else next.add(q.id);
        return next;
      });
    };

    const selectOption = (dIdx: number) => {
      if (q.type === 'multiple_choice') {
        const cur = Array.isArray(currentAns) ? currentAns : [];
        const next = cur.includes(dIdx) ? cur.filter((x) => x !== dIdx) : [...cur, dIdx];
        setAnswers((prev) => ({ ...prev, [q.id]: next }));
      } else {
        setAnswers((prev) => ({ ...prev, [q.id]: dIdx }));
      }
    };

    return (
      <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
        {/* Exam Top Header */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Question {currentIdx + 1} / {items.length}
            </span>
            <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-xs font-semibold text-indigo-500">
              {item.maxPoints} pts
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t('answered')}: {answeredCount}/{items.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-sm font-bold ${
                remainingSeconds < 300
                  ? 'bg-rose-500/15 text-rose-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTimerMMSS(remainingSeconds)}
            </span>

            <button
              onClick={() => setShowSubmitConfirm(true)}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              {t('submit_exam')}
            </button>
          </div>
        </div>

        {/* Question Navigator Pills */}
        <div className="flex flex-wrap gap-1.5">
          {items.map((it, idx) => {
            const val = answers[it.question.id];
            const isAns =
              Array.isArray(val)
                ? val.length > 0
                : typeof val === 'string'
                  ? val.trim().length > 0
                  : val !== undefined;
            const isFlg = flagged.has(it.question.id);
            return (
              <button
                key={it.question.id}
                onClick={() => setCurrentIdx(idx)}
                className={`relative h-9 w-9 rounded-xl text-xs font-bold border transition-all ${
                  idx === currentIdx
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : isAns
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] text-slate-500'
                }`}
              >
                {idx + 1}
                {isFlg && (
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Question Surface (No answers/hints shown!) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {q.type === 'single_choice'
                ? 'Single Choice (1 answer)'
                : q.type === 'multiple_choice'
                  ? 'Multiple Choice (Strict — Select ALL correct answers)'
                  : q.type === 'true_false'
                    ? 'True or False'
                    : 'Written Definition (English — 4 points)'}
            </span>

            <button
              onClick={toggleFlag}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                flagged.has(q.id)
                  ? 'bg-amber-500/15 text-amber-500'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Flag className={`h-3.5 w-3.5 ${flagged.has(q.id) ? 'fill-amber-400' : ''}`} />
              <span>{flagged.has(q.id) ? t('flagged') : t('flag_for_review')}</span>
            </button>
          </div>

          <h3 className="text-lg font-semibold leading-relaxed text-slate-900 dark:text-white">
            {q.question}
          </h3>

          {q.type === 'definition' ? (
            <textarea
              rows={5}
              value={typeof currentAns === 'string' ? currentAns : ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
              placeholder={`Write the English definition of "${q.term}"...`}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] p-4 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          ) : (
            <div className="space-y-2.5">
              {(item.shuffledOptions ?? []).map((optText, dIdx) => {
                const isSelected = Array.isArray(currentAns)
                  ? currentAns.includes(dIdx)
                  : currentAns === dIdx;
                return (
                  <button
                    key={dIdx}
                    onClick={() => selectOption(dIdx)}
                    className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/10 text-slate-900 dark:text-white ring-1 ring-indigo-500/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      {dIdx + 1}
                    </span>
                    <span>{optText}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-40"
            >
              {t('previous')}
            </button>
            {currentIdx + 1 < items.length ? (
              <button
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                {t('next')}
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitConfirm(true)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                {t('finish_and_submit')}
              </button>
            )}
          </div>
        </div>

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-500">
                <AlertTriangle className="h-5 w-5" />
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {t('submit_modal_title')}
                </h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('submit_modal_desc', {
                  ans: answeredCount,
                  tot: items.length,
                  flagText: flagged.size > 0 ? ` (${flagged.size} ★)` : '',
                })}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t('keep_reviewing')}
                </button>
                <button
                  onClick={gradeAndSubmit}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  {t('confirm_and_grade')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== STAGE 3: REVIEW & BREAKDOWN ====================
  if (stage === 'review' && latestRecord) {
    const pct = Math.round((latestRecord.earnedPoints / Math.max(1, latestRecord.totalPoints)) * 100);
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                {t('exam_results')}
              </span>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {latestRecord.earnedPoints} / {latestRecord.totalPoints} pts ({pct}%)
              </h2>
            </div>
            <button
              onClick={() => setStage('setup')}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              {t('back_to_exam_sim')}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Single Choice', d: latestRecord.breakdown.singleChoice },
              { label: 'Multiple Choice', d: latestRecord.breakdown.multipleChoice },
              { label: 'True / False', d: latestRecord.breakdown.trueFalse },
              { label: 'Definitions', d: latestRecord.breakdown.definition },
            ].map((cat) => (
              <div key={cat.label} className="rounded-xl bg-slate-50 dark:bg-[#171926] p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">{cat.label}</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {cat.d.earned} / {cat.d.max}
                </div>
                <div className="text-[11px] text-slate-400">
                  {cat.d.correct}/{cat.d.total} {t('passed')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Full Answer Review */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t('detailed_review')}
          </h3>
          {latestRecord.answers.map((ans, idx) => {
            const q = QUESTION_MAP[ans.questionId];
            if (!q) return null;
            const correctText =
              q.type === 'definition'
                ? String(q.correctAnswer)
                : q.type === 'multiple_choice' && Array.isArray(q.correctAnswer)
                  ? q.correctAnswer.map((i) => q.options?.[i]).join(' | ')
                  : q.options?.[q.correctAnswer as number] ?? '';

            return (
              <div
                key={ans.questionId}
                className={`rounded-2xl border p-5 bg-white dark:bg-[#12131f] space-y-2.5 ${
                  ans.isCorrect
                    ? 'border-emerald-500/30'
                    : 'border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold">
                    {ans.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-500" />
                    )}
                    <span>
                      Q{idx + 1} · {q.chapter} ({q.type.replace('_', ' ')})
                    </span>
                  </span>
                  <span className="font-bold">
                    {ans.pointsEarned} / {ans.maxPoints} pts
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-900 dark:text-white">{q.question}</p>

                <div className="text-xs space-y-1">
                  <div>
                    <span className="font-semibold text-emerald-500">{t('correct_answer')} </span>
                    <span className="text-slate-700 dark:text-slate-200">{correctText}</span>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-indigo-400">{t('explanation')} </span>
                    {q.explanationEs}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};
