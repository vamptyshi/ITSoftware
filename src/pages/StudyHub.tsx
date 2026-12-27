import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Shuffle,
  Search,
  Zap,
  History,
  Star,
  Flag,
  Clock,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { ChapterId, Difficulty, ExamPriority, QuestionType } from '../types';
import { shuffleArray } from '../utils/srs';
import { PracticeConfig } from '../components/PracticeSession';
import { useT } from '../utils/i18n';

interface StudyHubProps {
  onStartPractice: (config: PracticeConfig) => void;
}

export const StudyHub: React.FC<StudyHubProps> = ({ onStartPractice }) => {
  const { store } = useAppStore();
  const { t } = useT();
  const [tab, setTab] = useState<'topics' | 'random' | 'search'>('topics');
  const [expandedChapter, setExpandedChapter] = useState<ChapterId | null>('T1');

  // Random Practice Config
  const [count, setCount] = useState<number>(20);
  const [selectedChapters, setSelectedChapters] = useState<ChapterId[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([]);
  const [selectedDiffs, setSelectedDiffs] = useState<Difficulty[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<ExamPriority[]>([]);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyIncorrect, setOnlyIncorrect] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyHard, setOnlyHard] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  const chapterStats = useMemo(() => {
    return CHAPTERS.map((ch) => {
      const qs = ALL_QUESTIONS.filter((q) => q.chapter === ch.id);
      let completed = 0;
      let mastered = 0;
      let attempts = 0;
      let correct = 0;

      qs.forEach((q) => {
        const p = store.progress[q.id];
        if (p && p.attempts > 0) {
          completed += 1;
          attempts += p.attempts;
          correct += p.correctCount;
          if (p.mastery === 'mastered') mastered += 1;
        }
      });

      return {
        meta: ch,
        total: qs.length,
        completed,
        mastered,
        remaining: qs.length - completed,
        accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
        questions: qs,
      };
    });
  }, [store.progress]);

  const filteredRandomPool = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (selectedChapters.length > 0 && !selectedChapters.includes(q.chapter)) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(q.type)) return false;
      if (selectedDiffs.length > 0 && !selectedDiffs.includes(q.difficulty)) return false;
      if (selectedPriorities.length > 0 && !selectedPriorities.includes(q.priority)) return false;

      const p = store.progress[q.id];
      if (onlyNew && p && p.attempts > 0) return false;
      if (onlyIncorrect && (!p || p.incorrectCount === 0)) return false;
      if (onlyFavorites && !p?.isFavorite) return false;
      if (onlyHard && !p?.isHard) return false;
      return true;
    });
  }, [
    selectedChapters,
    selectedTypes,
    selectedDiffs,
    selectedPriorities,
    onlyNew,
    onlyIncorrect,
    onlyFavorites,
    onlyHard,
    store.progress,
  ]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_QUESTIONS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.subtopic.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        (item.term && item.term.toLowerCase().includes(q)) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const toggleItem = <T,>(arr: T[], item: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item]);
  };

  const launchRandom = () => {
    if (filteredRandomPool.length === 0) return;
    const shuffled = shuffleArray(filteredRandomPool.map((q) => q.id));
    const slice = count === 0 ? shuffled : shuffled.slice(0, count);
    onStartPractice({
      mode: 'random_practice',
      title: `Random Practice (${slice.length} questions)`,
      questionIds: slice,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('study_hub_title')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('study_hub_sub')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              const ids = ALL_QUESTIONS.filter((q) => q.priority === 'Very High Priority').map((q) => q.id);
              onStartPractice({
                mode: 'high_priority',
                title: t('high_priority_mode'),
                questionIds: shuffleArray(ids),
              });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/25 text-xs font-semibold hover:bg-amber-500/25 transition-colors"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>{t('high_priority_mode')}</span>
          </button>
          <button
            onClick={() => {
              const ids = ALL_QUESTIONS.filter(
                (q) => q.sourceOrigin === 'Past Exam Recall' || q.sourceOrigin === 'Adapted Exam Question'
              ).map((q) => q.id);
              onStartPractice({
                mode: 'past_exam',
                title: t('past_exam_mode'),
                questionIds: shuffleArray(ids),
              });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/25 text-xs font-semibold hover:bg-violet-500/25 transition-colors"
          >
            <History className="h-3.5 w-3.5" />
            <span>{t('past_exam_mode')}</span>
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-1 gap-1">
        {[
          { id: 'topics' as const, label: t('tab_topics'), icon: BookOpen },
          { id: 'random' as const, label: t('tab_random'), icon: Shuffle },
          { id: 'search' as const, label: t('tab_search'), icon: Search },
        ].map((tb) => {
          const Icon = tb.icon;
          return (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === tb.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDY BY TOPIC */}
      {tab === 'topics' && (
        <div className="grid grid-cols-1 gap-3">
          {chapterStats.map((ch) => {
            const isOpen = expandedChapter === ch.meta.id;
            const pct = Math.round((ch.completed / Math.max(1, ch.total)) * 100);
            return (
              <div
                key={ch.meta.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] overflow-hidden"
              >
                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <button
                    onClick={() => setExpandedChapter(isOpen ? null : ch.meta.id)}
                    className="flex-1 text-left space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {ch.meta.code}
                      </span>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {ch.meta.title}
                      </h3>
                      <span className="text-[11px] text-slate-400">{ch.meta.lectures}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{t('total')}: <strong className="text-slate-800 dark:text-slate-200">{ch.total}</strong></span>
                      <span>{t('completed')}: <strong className="text-slate-800 dark:text-slate-200">{ch.completed}</strong></span>
                      <span>{t('mastered')}: <strong className="text-emerald-500">{ch.mastered}</strong></span>
                      <span>{t('remaining')}: <strong className="text-slate-800 dark:text-slate-200">{ch.remaining}</strong></span>
                      <span>{t('accuracy')}: <strong className="text-sky-500">{ch.accuracy}%</strong></span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> ~{ch.meta.estimatedMinutes}m
                      </span>
                    </div>

                    <div className="h-1.5 max-w-md rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden pt-0">
                      <div className="h-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        onStartPractice({
                          mode: `topic_${ch.meta.id}`,
                          title: `${ch.meta.code} · ${ch.meta.shortTitle}`,
                          questionIds: shuffleArray(ch.questions.map((q) => q.id)),
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                    >
                      {t('practice_chapter')}
                    </button>
                    <button
                      onClick={() => setExpandedChapter(isOpen ? null : ch.meta.id)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Toggle subtopics"
                    >
                      <ChevronRight
                        className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-90' : ''}`}
                      />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0d0e16]/60 px-5 py-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
                      {t('subtopics')}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {ch.meta.subtopics.map((sub) => {
                        const subQs = ch.questions.filter((q) => q.subtopic === sub);
                        const subDone = subQs.filter(
                          (q) => (store.progress[q.id]?.attempts ?? 0) > 0
                        ).length;
                        return (
                          <button
                            key={sub}
                            disabled={subQs.length === 0}
                            onClick={() =>
                              onStartPractice({
                                mode: `subtopic_${ch.meta.id}`,
                                title: `${ch.meta.code} · ${sub}`,
                                questionIds: shuffleArray(subQs.map((q) => q.id)),
                              })
                            }
                            className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3.5 py-2.5 text-left hover:border-indigo-500/40 transition-colors disabled:opacity-40"
                          >
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 pr-2">
                              {sub}
                            </span>
                            <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                              {subDone}/{subQs.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: RANDOM PRACTICE */}
      {tab === 'random' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
            <span>{t('configure_random')}</span>
          </div>

          {/* Count */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('num_questions')}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { val: 10, label: '10' },
                { val: 20, label: '20' },
                { val: 30, label: '30' },
                { val: 50, label: '50' },
                { val: 0, label: t('all_matching') },
              ].map((opt) => (
                <button
                  key={opt.val}
                  onClick={() => setCount(opt.val)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    count === opt.val
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chapters */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('chapters_label')}
            </label>
            <div className="flex flex-wrap gap-2">
              {CHAPTERS.map((ch) => {
                const active = selectedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => toggleItem(selectedChapters, ch.id, setSelectedChapters)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {ch.code} · {ch.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Types */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('question_type')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['single_choice', 'Single Choice'],
                    ['multiple_choice', 'Multiple Choice'],
                    ['true_false', 'True / False'],
                    ['definition', 'Definitions'],
                  ] as [QuestionType, string][]
                ).map(([t, label]) => (
                  <button
                    key={t}
                    onClick={() => toggleItem(selectedTypes, t, setSelectedTypes)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedTypes.includes(t)
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('difficulty')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['Easy', 'Medium', 'Hard', 'Exam Level'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => toggleItem(selectedDiffs, d, setSelectedDiffs)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedDiffs.includes(d)
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('exam_priority')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'Very High Priority',
                    'High Priority',
                    'Medium Priority',
                    'Low Priority',
                  ] as ExamPriority[]
                ).map((p) => (
                  <button
                    key={p}
                    onClick={() => toggleItem(selectedPriorities, p, setSelectedPriorities)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedPriorities.includes(p)
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {p.replace(' Priority', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Smart Toggles */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            {[
              { label: t('only_new'), val: onlyNew, set: setOnlyNew },
              { label: t('only_incorrect'), val: onlyIncorrect, set: setOnlyIncorrect },
              { label: t('only_favorites'), val: onlyFavorites, set: setOnlyFavorites, icon: Star },
              { label: t('only_hard'), val: onlyHard, set: setOnlyHard, icon: Flag },
            ].map((item) => (
              <label
                key={item.label}
                className="inline-flex items-center gap-2 cursor-pointer rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <input
                  type="checkbox"
                  checked={item.val}
                  onChange={(e) => item.set(e.target.checked)}
                  className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t('matching_available')}{' '}
              <strong className="text-slate-900 dark:text-white">
                {filteredRandomPool.length}
              </strong>
            </div>
            <button
              onClick={launchRandom}
              disabled={filteredRandomPool.length === 0}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20"
            >
              {t('start_practice')}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: SEARCH CONCEPTS */}
      {tab === 'search' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('search_placeholder')}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {searchQuery.trim() && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t('found_matches', { n: searchResults.length })}
                </span>
                {searchResults.length > 0 && (
                  <button
                    onClick={() =>
                      onStartPractice({
                        mode: 'search_practice',
                        title: `"${searchQuery.trim()}"`,
                        questionIds: shuffleArray(searchResults.map((q) => q.id)),
                      })
                    }
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                  >
                    {t('practice_all_matches', { n: searchResults.length })}
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {searchResults.slice(0, 30).map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-semibold text-indigo-500">{q.chapter}</span>
                        <span className="text-slate-400">{q.subtopic}</span>
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-slate-500">
                          {q.type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200">{q.question}</p>
                    </div>
                    <button
                      onClick={() =>
                        onStartPractice({
                          mode: 'single_lookup',
                          title: `Practice: ${q.subtopic}`,
                          questionIds: [q.id],
                        })
                      }
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
                    >
                      {t('practice_btn')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
