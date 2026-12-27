import React, { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { DEFINITION_QUESTIONS } from '../data/questions';
import { CHAPTERS } from '../data/chapters';
import { ChapterId } from '../types';
import { useT } from '../utils/i18n';

export const GlossaryPage: React.FC = () => {
  const { t } = useT();
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState<ChapterId | 'ALL'>('ALL');
  const [onlyPastExam, setOnlyPastExam] = useState(false);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEFINITION_QUESTIONS.filter((item) => {
      if (chapter !== 'ALL' && item.chapter !== chapter) return false;
      if (onlyPastExam && !item.examYear) return false;
      if (!q) return true;
      return (
        (item.term ?? '').toLowerCase().includes(q) ||
        String(item.correctAnswer).toLowerCase().includes(q) ||
        item.explanationEs.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).sort((a, b) => (a.term ?? '').localeCompare(b.term ?? ''));
  }, [query, chapter, onlyPastExam]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t('glossary_title')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('glossary_sub', { n: DEFINITION_QUESTIONS.length })}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('glossary_search')}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={chapter}
          onChange={(e) => setChapter(e.target.value as ChapterId | 'ALL')}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          <option value="ALL">{t('all_chapters')}</option>
          {CHAPTERS.filter((c) => c.id !== 'T10').map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} · {c.shortTitle}
            </option>
          ))}
        </select>

        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyPastExam}
            onChange={(e) => setOnlyPastExam(e.target.checked)}
            className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
          />
          <span>{t('past_exam_only')}</span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                {item.term}
              </h3>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {item.chapter}
                </span>
                {item.examYear && (
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-500">
                    {item.examYear} Exam
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
              {String(item.correctAnswer)}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {item.explanationEs}
            </p>

            {item.confusedWith && (
              <div className="text-[11px] text-rose-500 dark:text-rose-400">
                <strong>{t('confused_with')}</strong> {item.confusedWith}
              </div>
            )}

            {item.memoryTrick && (
              <div className="rounded-lg bg-violet-500/10 px-3 py-2 text-[11px] text-violet-700 dark:text-violet-200 flex items-start gap-1.5">
                <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-violet-400" />
                <span>{item.memoryTrick}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
