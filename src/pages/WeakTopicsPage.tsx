import React, { useMemo } from 'react';
import { TrendingDown, Play, Sparkles } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { shuffleArray } from '../utils/srs';
import { PracticeConfig } from '../components/PracticeSession';
import { useT } from '../utils/i18n';

interface WeakTopicsPageProps {
  onStartPractice: (config: PracticeConfig) => void;
}

export const WeakTopicsPage: React.FC<WeakTopicsPageProps> = ({ onStartPractice }) => {
  const { store } = useAppStore();
  const { t } = useT();

  const chapterAnalysis = useMemo(() => {
    return CHAPTERS.map((ch) => {
      const qs = ALL_QUESTIONS.filter((q) => q.chapter === ch.id);
      let attempts = 0;
      let correct = 0;
      let errors = 0;
      let answered = 0;

      qs.forEach((q) => {
        const p = store.progress[q.id];
        if (p && p.attempts > 0) {
          answered += 1;
          attempts += p.attempts;
          correct += p.correctCount;
          errors += p.incorrectCount;
        }
      });

      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
      return {
        chapter: ch,
        total: qs.length,
        answered,
        errors,
        accuracy,
        questions: qs,
      };
    }).sort((a, b) => {
      if (a.accuracy === null && b.accuracy === null) return 0;
      if (a.accuracy === null) return 1;
      if (b.accuracy === null) return -1;
      return a.accuracy - b.accuracy;
    });
  }, [store.progress]);

  const handleAdaptiveSession = () => {
    // Weighted selection: missed questions get highest priority, then low-accuracy chapters, then unmastered high-priority
    const weighted: string[] = [];
    const missed = ALL_QUESTIONS.filter((q) => {
      const p = store.progress[q.id];
      return p && p.incorrectCount > 0 && p.mastery !== 'mastered';
    });
    weighted.push(...shuffleArray(missed.map((q) => q.id)));

    const weakChapters = chapterAnalysis
      .filter((c) => c.accuracy !== null && c.accuracy < 80)
      .slice(0, 3);
    for (const wc of weakChapters) {
      const unmastered = wc.questions
        .filter((q) => store.progress[q.id]?.mastery !== 'mastered')
        .map((q) => q.id);
      weighted.push(...shuffleArray(unmastered));
    }

    const deduped = Array.from(new Set(weighted)).slice(0, 20);
    const finalIds =
      deduped.length >= 10
        ? deduped
        : Array.from(
            new Set([
              ...deduped,
              ...shuffleArray(
                ALL_QUESTIONS.filter((q) => q.priority === 'Very High Priority').map((q) => q.id)
              ),
            ])
          ).slice(0, 20);

    onStartPractice({
      mode: 'weak_topics_adaptive',
      title: 'Adaptive Weak-Topics Session',
      questionIds: finalIds,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('weak_title')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('weak_sub')}
          </p>
        </div>

        <button
          onClick={handleAdaptiveSession}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-colors"
        >
          <Sparkles className="h-4 w-4" />
          <span>{t('start_weighted_drill')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {chapterAnalysis.map((item) => {
          const isWeak = item.accuracy !== null && item.accuracy < 75;
          return (
            <div
              key={item.chapter.id}
              className={`rounded-2xl border p-5 bg-white dark:bg-[#12131f] space-y-3 ${
                isWeak
                  ? 'border-rose-500/40'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-xs font-bold text-indigo-500">
                      {item.chapter.code}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.chapter.title}
                    </h3>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('studied_errors', { ans: item.answered, tot: item.total, err: item.errors })}
                  </div>
                </div>

                {item.accuracy !== null ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                      item.accuracy < 70
                        ? 'bg-rose-500/15 text-rose-500'
                        : item.accuracy < 85
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'bg-emerald-500/15 text-emerald-500'
                    }`}
                  >
                    {item.accuracy < 75 && <TrendingDown className="h-3.5 w-3.5" />}
                    {item.accuracy}%
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                    {t('not_started')}
                  </span>
                )}
              </div>

              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${
                    item.accuracy === null
                      ? 'bg-slate-400'
                      : item.accuracy < 70
                        ? 'bg-rose-500'
                        : item.accuracy < 85
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                  }`}
                  style={{ width: `${item.accuracy ?? 0}%` }}
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() =>
                    onStartPractice({
                      mode: `weak_${item.chapter.id}`,
                      title: `Targeted Practice: ${item.chapter.code} ${item.chapter.shortTitle}`,
                      questionIds: shuffleArray(item.questions.map((q) => q.id)),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>{t('drill_chapter')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
