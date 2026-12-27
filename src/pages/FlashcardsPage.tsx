import React, { useEffect, useMemo, useState } from 'react';
import { RotateCw, Shuffle, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { DEFINITION_QUESTIONS } from '../data/questions';
import { CHAPTERS } from '../data/chapters';
import { useAppStore } from '../store/useAppStore';
import { ChapterId } from '../types';
import { shuffleArray } from '../utils/srs';
import { playSound } from '../utils/sound';
import { useT } from '../utils/i18n';

export const FlashcardsPage: React.FC = () => {
  const { store, rateFlashcard } = useAppStore();
  const { t } = useT();
  const [chapterFilter, setChapterFilter] = useState<ChapterId | 'ALL'>('ALL');
  const [orderSeed, setOrderSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = useMemo(() => {
    const filtered =
      chapterFilter === 'ALL'
        ? DEFINITION_QUESTIONS
        : DEFINITION_QUESTIONS.filter((q) => q.chapter === chapterFilter);
    return orderSeed === 0 ? filtered : shuffleArray(filtered);
  }, [chapterFilter, orderSeed]);

  const card = cards[index];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [chapterFilter, orderSeed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setIndex((i) => (i + 1) % Math.max(1, cards.length));
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setIndex((i) => (i - 1 + Math.max(1, cards.length)) % Math.max(1, cards.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cards.length]);

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!card) return;
    rateFlashcard(card.id, rating);
    playSound(rating === 'again' ? 'incorrect' : 'correct', store.settings.soundEnabled);
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('flashcards_title')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('flashcards_sub', { n: DEFINITION_QUESTIONS.length })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value as ChapterId | 'ALL')}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">{t('all_chapters')} ({DEFINITION_QUESTIONS.length})</option>
            {CHAPTERS.filter((c) => c.id !== 'T10').map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.shortTitle}
              </option>
            ))}
          </select>
          <button
            onClick={() => setOrderSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>{t('shuffle')}</span>
          </button>
        </div>
      </div>

      {card && (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {t('card_of', { cur: index + 1, total: cards.length })} · {card.chapter} ({card.subtopic})
            </span>
            {card.examYear && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
                {t('past_exam')} ({card.examYear})
              </span>
            )}
          </div>

          {/* Card Surface */}
          <div
            onClick={() => setFlipped((f) => !f)}
            className="cursor-pointer rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-8 sm:p-10 min-h-[340px] flex flex-col justify-between shadow-sm hover:border-indigo-500/40 transition-all"
          >
            {!flipped ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-500 dark:text-indigo-400">
                  {t('technical_term_en')}
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {card.term}
                </h2>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-4">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>{t('click_to_reveal')}</span>
                </p>
              </div>
            ) : (
              <div className="space-y-5 animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-lg font-bold text-indigo-500 dark:text-indigo-400">
                    {card.term}
                  </h3>
                  <span className="text-[11px] text-slate-400">{card.sourceReference}</span>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    {t('short_def_en')}
                  </div>
                  <p className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                    {String(card.correctAnswer)}
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    {t('simple_exp_es')}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.explanationEs}
                  </p>
                </div>

                {card.example && (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#171926] p-3.5 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-emerald-500">{t('example')} </span>
                    {card.example}
                  </div>
                )}

                {card.confusedWith && (
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-700 dark:text-rose-200">
                    <span className="font-semibold">{t('confused_with')} </span>
                    {card.confusedWith}
                  </div>
                )}

                {card.memoryTrick && (
                  <div className="rounded-xl bg-violet-500/10 border border-violet-500/20 p-3 text-xs text-violet-700 dark:text-violet-200 flex items-start gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-violet-400 mt-0.5" />
                    <span>{card.memoryTrick}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {card.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-300"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          {flipped ? (
            <div className="grid grid-cols-4 gap-3">
              {[
                { id: 'again' as const, label: t('rate_again'), sub: '10m', cls: 'border-rose-500/40 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' },
                { id: 'hard' as const, label: t('rate_hard'), sub: '1h', cls: 'border-orange-500/40 bg-orange-500/10 text-orange-500 hover:bg-orange-500/20' },
                { id: 'good' as const, label: t('rate_good'), sub: '4h', cls: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-500/20' },
                { id: 'easy' as const, label: t('rate_easy'), sub: '24h', cls: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => handleRate(btn.id)}
                  className={`rounded-xl border py-3 text-center transition-colors ${btn.cls}`}
                >
                  <div className="text-sm font-bold">{btn.label}</div>
                  <div className="text-[11px] opacity-75">{btn.sub}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setFlipped(false);
                  setIndex((i) => (i - 1 + cards.length) % cards.length);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t('previous')}</span>
              </button>
              <button
                onClick={() => setFlipped(true)}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                {t('reveal_card')}
              </button>
              <button
                onClick={() => {
                  setFlipped(false);
                  setIndex((i) => (i + 1) % cards.length);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>{t('next')}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
