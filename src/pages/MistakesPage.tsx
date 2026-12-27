import React, { useMemo, useState } from 'react';
import { AlertCircle, Play, CheckCircle2 } from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { getMasteryLabel, shuffleArray } from '../utils/srs';
import { PracticeConfig } from '../components/PracticeSession';
import { useT } from '../utils/i18n';

interface MistakesPageProps {
  onStartPractice: (config: PracticeConfig) => void;
}

export const MistakesPage: React.FC<MistakesPageProps> = ({ onStartPractice }) => {
  const { store } = useAppStore();
  const { t, lang } = useT();
  const [hideMastered, setHideMastered] = useState(true);

  const mistakes = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      const p = store.progress[q.id];
      if (!p || p.incorrectCount === 0) return false;
      if (hideMastered && p.mastery === 'mastered') return false;
      return true;
    }).sort((a, b) => {
      const pa = store.progress[a.id];
      const pb = store.progress[b.id];
      return (pb?.incorrectCount ?? 0) - (pa?.incorrectCount ?? 0);
    });
  }, [store.progress, hideMastered]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('mistakes_title')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('mistakes_sub')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={hideMastered}
              onChange={(e) => setHideMastered(e.target.checked)}
              className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{t('hide_mastered')}</span>
          </label>
          <button
            disabled={mistakes.length === 0}
            onClick={() =>
              onStartPractice({
                mode: 'review_mistakes',
                title: `${t('mistakes_title')} (${mistakes.length})`,
                questionIds: shuffleArray(mistakes.map((q) => q.id)),
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{t('practice_all', { n: mistakes.length })}</span>
          </button>
        </div>
      </div>

      {mistakes.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-12 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t('no_mistakes_title')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t('no_mistakes_desc')}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {mistakes.map((q) => {
            const p = store.progress[q.id]!;
            const mInfo = getMasteryLabel(p.mastery);
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-semibold text-indigo-500">
                      {q.chapter} · {q.subtopic}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${mInfo.bgClass}`}>
                      <span>{mInfo.emoji}</span>
                      <span>{lang === 'es' ? mInfo.labelEs : mInfo.label}</span>
                    </span>
                    <span className="text-rose-500 font-semibold flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {t('errors_of_attempts', { err: p.incorrectCount, att: p.attempts })}
                    </span>
                    {p.lastAnsweredAt && (
                      <span className="text-slate-400">
                        Last: {new Date(p.lastAnsweredAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {q.question}
                  </p>

                  {p.lastUserAnswer && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-rose-400">{t('last_answer')} </span>
                      {p.lastUserAnswer}
                    </div>
                  )}
                </div>

                <button
                  onClick={() =>
                    onStartPractice({
                      mode: 'review_mistakes_single',
                      title: `${q.subtopic}`,
                      questionIds: [q.id],
                    })
                  }
                  className="shrink-0 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  {t('retry_now')}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
