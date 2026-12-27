import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { ALL_QUESTIONS } from '../data/questions';
import { CHAPTERS } from '../data/chapters';
import { useAppStore } from '../store/useAppStore';
import { formatDuration } from '../utils/time';
import { useT } from '../utils/i18n';

const MASTERY_COLORS = ['#f43f5e', '#f97316', '#f59e0b', '#10b981'];

export const StatisticsPage: React.FC = () => {
  const { store } = useAppStore();
  const { t } = useT();

  const data = useMemo(() => {
    const byChapter = CHAPTERS.map((ch) => {
      const qs = ALL_QUESTIONS.filter((q) => q.chapter === ch.id);
      let att = 0;
      let cor = 0;
      let ans = 0;
      let mas = 0;
      qs.forEach((q) => {
        const p = store.progress[q.id];
        if (p && p.attempts > 0) {
          ans += 1;
          att += p.attempts;
          cor += p.correctCount;
          if (p.mastery === 'mastered') mas += 1;
        }
      });
      return {
        name: ch.code,
        accuracy: att > 0 ? Math.round((cor / att) * 100) : 0,
        studied: Math.round((ans / Math.max(1, qs.length)) * 100),
        mastered: Math.round((mas / Math.max(1, qs.length)) * 100),
      };
    });

    const types: { key: string; label: string }[] = [
      { key: 'single_choice', label: 'Single Choice' },
      { key: 'multiple_choice', label: 'Multiple Choice' },
      { key: 'true_false', label: 'True / False' },
      { key: 'definition', label: 'Definitions' },
    ];
    const byType = types.map((t) => {
      const qs = ALL_QUESTIONS.filter((q) => q.type === t.key);
      let att = 0;
      let cor = 0;
      qs.forEach((q) => {
        const p = store.progress[q.id];
        if (p && p.attempts > 0) {
          att += p.attempts;
          cor += p.correctCount;
        }
      });
      return {
        name: t.label,
        accuracy: att > 0 ? Math.round((cor / att) * 100) : 0,
        total: qs.length,
      };
    });

    const masteryCounts = { not_learned: 0, learning: 0, reviewing: 0, mastered: 0 };
    ALL_QUESTIONS.forEach((q) => {
      const m = store.progress[q.id]?.mastery ?? 'not_learned';
      masteryCounts[m] += 1;
    });
    const masteryPie = [
      { name: 'Not Learned', value: masteryCounts.not_learned },
      { name: 'Learning', value: masteryCounts.learning },
      { name: 'Reviewing', value: masteryCounts.reviewing },
      { name: 'Mastered', value: masteryCounts.mastered },
    ];

    const daily = Object.values(store.dailyActivity)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((d) => ({
        date: d.date.slice(5),
        answered: d.questionsAnswered,
        accuracy:
          d.questionsAnswered > 0
            ? Math.round((d.correctAnswers / d.questionsAnswered) * 100)
            : 0,
      }));

    const examHistory = [...store.exams]
      .reverse()
      .map((ex, idx) => ({
        name: `Exam #${idx + 1}`,
        scorePct: Math.round((ex.earnedPoints / Math.max(1, ex.totalPoints)) * 100),
        points: ex.earnedPoints,
      }));

    return { byChapter, byType, masteryPie, daily, examHistory };
  }, [store.progress, store.dailyActivity, store.exams]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t('stats_title')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('stats_sub')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Accuracy by Chapter */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('chart_chapter')}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byChapter}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12131f',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="studied" name="Studied %" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="mastered" name="Mastered %" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mastery Distribution */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('chart_mastery', { n: ALL_QUESTIONS.length })}
          </h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.masteryPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {data.masteryPie.map((_, idx) => (
                    <Cell key={idx} fill={MASTERY_COLORS[idx]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12131f',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {data.masteryPie.map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: MASTERY_COLORS[idx] }}
                />
                {entry.name}: <strong>{entry.value}</strong>
              </span>
            ))}
          </div>
        </div>

        {/* Accuracy by Question Type */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('chart_type')}
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byType} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                <YAxis type="category" dataKey="name" width={105} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12131f',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Activity & Exam History */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {data.examHistory.length > 0 ? t('chart_exam_hist') : t('chart_daily')}
          </h3>
          <div className="h-60">
            {data.examHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.examHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#12131f',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Line type="monotone" dataKey="scorePct" name="Score %" stroke="#10b981" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            ) : data.daily.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#12131f',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar dataKey="answered" name="Answered" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                {t('no_trends_yet')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Session History Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {t('session_history')} ({store.sessions.length})
        </h3>
        {store.sessions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('no_session_records')}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                  <th className="py-2 pr-4">{t('col_date')}</th>
                  <th className="py-2 pr-4">{t('col_mode')}</th>
                  <th className="py-2 pr-4">{t('col_score')}</th>
                  <th className="py-2 pr-4">{t('col_duration')}</th>
                  <th className="py-2">{t('col_chapters')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {store.sessions.slice(0, 15).map((s) => (
                  <tr key={s.id} className="text-slate-700 dark:text-slate-300">
                    <td className="py-2.5 pr-4">{new Date(s.endedAt).toLocaleString()}</td>
                    <td className="py-2.5 pr-4 capitalize">{s.mode.replace(/_/g, ' ')}</td>
                    <td className="py-2.5 pr-4 font-semibold">
                      {s.correctQuestions}/{s.totalQuestions}
                    </td>
                    <td className="py-2.5 pr-4">{formatDuration(s.durationSeconds)}</td>
                    <td className="py-2.5">{s.chapters.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
