import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Clock,
  Target,
  CheckCircle2,
  Play,
  Sparkles,
  AlertTriangle,
  Zap,
  History,
  ArrowRight,
  CalendarClock,
  BookOpen,
  FileText,
} from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions';
import { CHAPTERS } from '../data/chapters';
import { useAppStore } from '../store/useAppStore';
import { isDueForReview, shuffleArray } from '../utils/srs';
import {
  computeDailyStreak,
  formatDuration,
  getCountdownToExam,
  getGuangzhouDateString,
} from '../utils/time';
import { NavSection } from '../types';
import { PracticeConfig } from '../components/PracticeSession';
import { useT } from '../utils/i18n';

interface DashboardProps {
  onNavigate: (section: NavSection) => void;
  onStartPractice: (config: PracticeConfig) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onStartPractice }) => {
  const { store } = useAppStore();
  const { t, lang } = useT();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const countdown = getCountdownToExam(store.settings.examDateISO, nowMs);

  const stats = useMemo(() => {
    const total = ALL_QUESTIONS.length;
    let answered = 0;
    let mastered = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;
    let dueCount = 0;

    for (const q of ALL_QUESTIONS) {
      const p = store.progress[q.id];
      if (p && p.attempts > 0) {
        answered += 1;
        totalAttempts += p.attempts;
        totalCorrect += p.correctCount;
        if (p.mastery === 'mastered') mastered += 1;
        if (isDueForReview(p, nowMs)) dueCount += 1;
      }
    }

    const totalStudySeconds = Object.values(store.dailyActivity).reduce(
      (sum, d) => sum + d.studySeconds,
      0
    );
    const todayKey = getGuangzhouDateString();
    const todayAnswered = store.dailyActivity[todayKey]?.questionsAnswered ?? 0;

    const chapterPerf = CHAPTERS.map((ch) => {
      const qs = ALL_QUESTIONS.filter((q) => q.chapter === ch.id);
      let att = 0;
      let cor = 0;
      let ans = 0;
      qs.forEach((q) => {
        const p = store.progress[q.id];
        if (p && p.attempts > 0) {
          ans += 1;
          att += p.attempts;
          cor += p.correctCount;
        }
      });
      return {
        chapter: ch,
        accuracy: att > 0 ? Math.round((cor / att) * 100) : null,
        studiedPct: Math.round((ans / Math.max(1, qs.length)) * 100),
      };
    });

    const attemptedWeak = chapterPerf
      .filter((c) => c.accuracy !== null)
      .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100))
      .slice(0, 3);

    return {
      total,
      answered,
      mastered,
      studiedPct: Math.round((answered / total) * 100),
      masteredPct: Math.round((mastered / total) * 100),
      accuracyPct: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
      dueCount,
      totalStudySeconds,
      todayAnswered,
      streak: computeDailyStreak(store.dailyActivity),
      weakestChapters: attemptedWeak,
    };
  }, [store.progress, store.dailyActivity, nowMs]);

  const lastExam = store.exams[0];

  const handleStartDueReviews = () => {
    const dueIds = ALL_QUESTIONS.filter((q) => isDueForReview(store.progress[q.id])).map((q) => q.id);
    if (dueIds.length === 0) return;
    onStartPractice({
      mode: 'due_review',
      title: lang === 'es' ? 'Repaso Espaciado (SRS)' : 'Spaced Repetition — Due Reviews',
      questionIds: shuffleArray(dueIds),
    });
  };

  const handleStartHighPriority = () => {
    const ids = ALL_QUESTIONS.filter((q) => q.priority === 'Very High Priority').map((q) => q.id);
    onStartPractice({
      mode: 'high_priority',
      title: lang === 'es' ? 'Conceptos de Alta Prioridad' : 'High Priority Exam Concepts',
      questionIds: shuffleArray(ids).slice(0, 25),
    });
  };

  const handleStartPastExams = () => {
    const ids = ALL_QUESTIONS.filter(
      (q) => q.sourceOrigin === 'Past Exam Recall' || q.sourceOrigin === 'Adapted Exam Question'
    ).map((q) => q.id);
    onStartPractice({
      mode: 'past_exam',
      title: lang === 'es' ? 'Exámenes Anteriores (2020–2025)' : 'Past Exam Mode (2020–2025)',
      questionIds: shuffleArray(ids),
    });
  };

  const handleRecommendedNext = () => {
    if (store.pausedSession) {
      onStartPractice({
        id: store.pausedSession.id,
        mode: store.pausedSession.mode,
        title: store.pausedSession.title,
        questionIds: store.pausedSession.questionIds,
        startIndex: store.pausedSession.currentIndex,
        initialElapsedSeconds: store.pausedSession.elapsedSeconds,
        initialAnswers: store.pausedSession.answers,
        definitionLevel: store.pausedSession.definitionLevel,
      });
      return;
    }
    if (stats.dueCount > 0) {
      handleStartDueReviews();
      return;
    }
    const unseenHigh = ALL_QUESTIONS.filter(
      (q) =>
        q.priority === 'Very High Priority' &&
        (!store.progress[q.id] || store.progress[q.id].attempts === 0)
    ).map((q) => q.id);
    const ids =
      unseenHigh.length > 0
        ? unseenHigh.slice(0, 20)
        : shuffleArray(ALL_QUESTIONS.map((q) => q.id)).slice(0, 20);
    onStartPractice({
      mode: 'recommended',
      title: lang === 'es' ? 'Sesión Recomendada (Active Recall)' : 'Recommended Active Recall Session',
      questionIds: ids,
    });
  };

  const dailyPct = Math.min(
    100,
    Math.round((stats.todayAnswered / Math.max(1, store.settings.dailyGoal)) * 100)
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Countdown */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-gradient-to-br from-white via-white to-indigo-50/60 dark:from-[#12131f] dark:via-[#12131f] dark:to-indigo-950/30 p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('badge_exam')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t('welcome')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
              {stats.answered === 0
                ? t('dash_empty_sub', { total: stats.total })
                : t('dash_active_sub', {
                    answered: stats.answered,
                    total: stats.total,
                    mastered: stats.mastered,
                  })}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0d0e16]/90 px-5 py-4 min-w-[260px]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
              <CalendarClock className="h-3.5 w-3.5 text-indigo-400" />
              <span>{t('countdown_title')}</span>
            </div>
            {countdown.isPast ? (
              <div className="text-lg font-bold text-emerald-400">{t('exam_day_msg')}</div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: t('days'), val: countdown.days },
                  { label: t('hrs'), val: countdown.hours },
                  { label: t('min'), val: countdown.minutes },
                  { label: t('sec'), val: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-slate-100 dark:bg-[#171926] py-2 px-1"
                  >
                    <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                      {String(unit.val).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Primary CTA Row */}
        <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800/80">
          <button
            onClick={handleRecommendedNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>
              {store.pausedSession
                ? `${t('resume_prefix')}: ${store.pausedSession.title}`
                : stats.dueCount > 0
                  ? t('review_due_btn', { n: stats.dueCount })
                  : t('continue_studying')}
            </span>
          </button>

          <button
            onClick={handleStartHighPriority}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171926] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors"
          >
            <Zap className="h-4 w-4 text-amber-400" />
            <span>{t('high_priority_mode')}</span>
          </button>

          <button
            onClick={handleStartPastExams}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171926] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors"
          >
            <History className="h-4 w-4 text-violet-400" />
            <span>{t('past_exam_mode')}</span>
          </button>

          <button
            onClick={() => onNavigate('top25')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 text-sm font-semibold transition-colors"
          >
            <Flame className="h-4 w-4 text-rose-500" />
            <span>{lang === 'es' ? 'Top 25 Definiciones Final' : 'Top 25 Final Definitions'}</span>
          </button>

          <button
            onClick={() => onNavigate('top15-sa')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-violet-500/35 bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-300 text-sm font-semibold transition-colors"
          >
            <FileText className="h-4 w-4 text-violet-500" />
            <span>{lang === 'es' ? 'Top 15 Short Answers' : 'Top 15 Short Answers'}</span>
          </button>

          <button
            onClick={() => onNavigate('exam')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-sm font-medium transition-colors"
          >
            <span>{t('exam_sim_50')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('content_studied')}
            </span>
            <BookOpen className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats.studiedPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ({stats.answered} / {stats.total})
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-indigo-500" style={{ width: `${stats.studiedPct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('overall_accuracy')}
            </span>
            <Target className="h-4 w-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats.accuracyPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t('correct_rate')}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-sky-500" style={{ width: `${stats.accuracyPct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('questions_mastered')}
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-500 dark:text-emerald-400">
              {stats.masteredPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ({stats.mastered} / {stats.total})
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${stats.masteredPct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('daily_goal_streak')}
            </span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.todayAnswered}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {' '}/ {store.settings.dailyGoal} {t('today')}
              </span>
            </div>
            <span className="text-xs font-semibold text-amber-500 dark:text-amber-400">
              {stats.streak}{t('streak_suffix')}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-amber-500" style={{ width: `${dailyPct}%` }} />
          </div>
        </div>
      </div>

      {/* Secondary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t('activity_snapshot')}
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800/80">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Clock className="h-4 w-4 text-indigo-400" />
                {t('total_study_time')}
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatDuration(stats.totalStudySeconds)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800/80">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                {t('due_for_review')}
              </span>
              <button
                disabled={stats.dueCount === 0}
                onClick={handleStartDueReviews}
                className="font-semibold text-amber-500 dark:text-amber-400 disabled:opacity-40 hover:underline"
              >
                {stats.dueCount} {t('questions_unit')}
              </button>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500 dark:text-slate-400">{t('last_exam_score')}</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {lastExam
                  ? `${lastExam.earnedPoints} / ${lastExam.totalPoints} (${Math.round(
                      (lastExam.earnedPoints / lastExam.totalPoints) * 100
                    )}%)`
                  : t('no_exams_yet')}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t('weakest_topics')}
            </h3>
            <button
              onClick={() => onNavigate('weak-topics')}
              className="text-xs text-indigo-500 dark:text-indigo-400 hover:underline"
            >
              {t('view_all')}
            </button>
          </div>
          {stats.weakestChapters.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('no_weaknesses_yet')}
            </p>
          ) : (
            <div className="space-y-3">
              {stats.weakestChapters.map((item) => (
                <div key={item.chapter.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.chapter.code} · {item.chapter.shortTitle}
                    </span>
                    <span className="font-semibold text-rose-500 dark:text-rose-400">
                      {item.accuracy}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-rose-500"
                      style={{ width: `${item.accuracy ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t('recent_sessions')}
            </h3>
            <button
              onClick={() => onNavigate('statistics')}
              className="text-xs text-indigo-500 dark:text-indigo-400 hover:underline"
            >
              {t('full_stats')}
            </button>
          </div>
          {store.sessions.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('no_sessions_yet')}
            </p>
          ) : (
            <div className="space-y-2.5">
              {store.sessions.slice(0, 4).map((s) => {
                const pct =
                  s.totalQuestions > 0
                    ? Math.round((s.correctQuestions / s.totalQuestions) * 100)
                    : 0;
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-[#171926] px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                        {s.mode.replace(/_/g, ' ')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {s.correctQuestions}/{s.totalQuestions} · {formatDuration(s.durationSeconds)}
                      </div>
                    </div>
                    <span
                      className={`font-semibold ${
                        pct >= 80
                          ? 'text-emerald-500'
                          : pct >= 60
                            ? 'text-amber-500'
                            : 'text-rose-500'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
        {t('metrics_disclaimer')}
      </p>
    </div>
  );
};
