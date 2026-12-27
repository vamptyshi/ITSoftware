import React, { useState } from 'react';
import { CheckSquare, Type, PenTool, Play, Sparkles } from 'lucide-react';
import { DEFINITION_QUESTIONS } from '../data/questions';
import { CHAPTERS } from '../data/chapters';
import { ChapterId } from '../types';
import { shuffleArray } from '../utils/srs';
import { PracticeConfig } from '../components/PracticeSession';
import { useT } from '../utils/i18n';

interface DefinitionsPageProps {
  onStartPractice: (config: PracticeConfig) => void;
}

export const DefinitionsPage: React.FC<DefinitionsPageProps> = ({ onStartPractice }) => {
  const { t } = useT();
  const [chapter, setChapter] = useState<ChapterId | 'ALL'>('ALL');
  const [onlyPastExams, setOnlyPastExams] = useState(false);

  const pool = DEFINITION_QUESTIONS.filter((q) => {
    if (chapter !== 'ALL' && q.chapter !== chapter) return false;
    if (onlyPastExams && q.sourceOrigin !== 'Past Exam Recall' && q.sourceOrigin !== 'Adapted Exam Question') {
      return false;
    }
    return true;
  });

  const launchLevel = (level: 1 | 2 | 3) => {
    if (pool.length === 0) return;
    const labels = {
      1: t('lvl1_title'),
      2: t('lvl2_title'),
      3: t('lvl3_title'),
    };
    onStartPractice({
      mode: `definitions_L${level}`,
      title: labels[level],
      questionIds: shuffleArray(pool.map((q) => q.id)),
      definitionLevel: level,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('definitions_title')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('definitions_sub')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={chapter}
            onChange={(e) => setChapter(e.target.value as ChapterId | 'ALL')}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">{t('all_chapters')} ({DEFINITION_QUESTIONS.length})</option>
            {CHAPTERS.filter((c) => c.id !== 'T10').map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.shortTitle}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyPastExams}
              onChange={(e) => setOnlyPastExams(e.target.checked)}
              className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{t('past_exam_terms_only')}</span>
          </label>
        </div>
      </div>

      {/* Three Progressive Levels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            level: 1 as const,
            title: t('lvl1_title'),
            subtitle: t('lvl1_sub'),
            icon: CheckSquare,
            badge: t('lvl1_badge'),
            accent: 'text-sky-400 bg-sky-500/15',
          },
          {
            level: 2 as const,
            title: t('lvl2_title'),
            subtitle: t('lvl2_sub'),
            icon: Type,
            badge: t('lvl2_badge'),
            accent: 'text-amber-400 bg-amber-500/15',
          },
          {
            level: 3 as const,
            title: t('lvl3_title'),
            subtitle: t('lvl3_sub'),
            icon: PenTool,
            badge: t('lvl3_badge'),
            accent: 'text-indigo-400 bg-indigo-500/15',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.level}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>

              <button
                onClick={() => launchLevel(item.level)}
                disabled={pool.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t('start_terms', { n: pool.length })}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Offline Rubric Note */}
      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
        <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{t('offline_grading_note')}</p>
      </div>
    </div>
  );
};
