import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  FileText,
  Layers,
  ListChecks,
  PenTool,
  RotateCcw,
  Shuffle,
  Type,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Lock,
  Target,
  SkipForward,
} from 'lucide-react';
import {
  AnswerSection,
  RequiredConcept,
  STUDY_BLOCKS,
  StudyBlockId,
  TOP15_PRIORITIES,
  TOP15_SHORT_ANSWERS,
  Top15Priority,
  Top15ShortAnswer,
} from '../data/top15ShortAnswers';
import { useT } from '../utils/i18n';
import { shuffleArray } from '../utils/srs';

const STORAGE_KEY = 'it_pm_top15_sa_memorized_v1';

type StudyMode = 'list' | 'flashcards' | 'blanks' | 'write';

function loadMemorizedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function evaluateShortAnswer(answer: string, concepts: RequiredConcept[]) {
  const norm = answer
    .toLowerCase()
    .replace(/[-–—]/g, ' ')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const hit: string[] = [];
  const missed: string[] = [];

  for (const c of concepts) {
    const matched = c.aliases.some((alias) => {
      const aNorm = alias
        .toLowerCase()
        .replace(/[-–—]/g, ' ')
        .replace(/[^a-z0-9.\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!aNorm) return false;
      if (norm.includes(aNorm)) return true;
      const words = aNorm.split(' ').filter((w) => w.length > 2 || w === '3.4');
      return words.length > 0 && words.every((w) => norm.includes(w));
    });
    if (matched) hit.push(c.label);
    else missed.push(c.label);
  }

  const total = Math.max(1, concepts.length);
  const pct = Math.round((hit.length / total) * 100);
  const score10 = Math.round((hit.length / total) * 100) / 10; // e.g., 8.3 / 10, 10 / 10
  return {
    hit,
    missed,
    pct,
    score10,
    isPerfect: hit.length === concepts.length,
  };
}

const AnswerContentView: React.FC<{ item: Top15ShortAnswer; compact?: boolean }> = ({
  item,
  compact = false,
}) => {
  return (
    <div className="space-y-3">
      {item.intro && (
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {item.intro}
        </p>
      )}

      {item.sections.map((sec: AnswerSection, sIdx: number) => {
        if (sec.type === 'table') {
          return (
            <div key={sIdx} className="space-y-1.5">
              {sec.title && (
                <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300">
                  {sec.title}
                </div>
              )}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-[#17192a] text-slate-700 dark:text-slate-300">
                      {sec.headers.map((h, hIdx) => (
                        <th key={hIdx} className="px-3 py-2 font-bold border-b border-slate-200 dark:border-slate-800">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b last:border-b-0 border-slate-200/70 dark:border-slate-800/70 odd:bg-white dark:odd:bg-[#0d0e16] even:bg-slate-50/70 dark:even:bg-[#111320]"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3 py-2 align-top ${
                              cIdx === 0
                                ? 'font-semibold text-slate-900 dark:text-white whitespace-nowrap'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        if (sec.type === 'list') {
          return (
            <div key={sIdx} className="space-y-1.5">
              {sec.title && (
                <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300">
                  {sec.title}
                </div>
              )}
              {sec.ordered ? (
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 bg-white dark:bg-[#0d0e16] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  {sec.items.map((li, i) => (
                    <li key={i} className="leading-relaxed">
                      {li}
                    </li>
                  ))}
                </ol>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 bg-white dark:bg-[#0d0e16] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  {sec.items.map((li, i) => (
                    <li key={i} className="leading-relaxed">
                      {li}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        }

        return (
          <div
            key={sIdx}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d0e16] p-3 space-y-1"
          >
            {sec.title && (
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300">
                {sec.title}
              </div>
            )}
            <p className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed">
              {sec.body}
            </p>
          </div>
        );
      })}

      {!compact && item.extraTrick && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 space-y-2">
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
            ✨ {item.extraTrick.title}
          </div>
          <div className="overflow-x-auto rounded-lg border border-amber-500/20">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-amber-500/10 text-amber-800 dark:text-amber-200">
                  {item.extraTrick.headers.map((h, i) => (
                    <th key={i} className="px-2.5 py-1.5 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {item.extraTrick.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-t border-amber-500/15 text-slate-700 dark:text-slate-200"
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-2.5 py-1 font-medium">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {item.extraTrick.note && (
            <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
              {item.extraTrick.note}
            </p>
          )}
        </div>
      )}

      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
        💡 {item.memoryTrick}
      </div>
    </div>
  );
};

export const Top15ShortAnswersPage: React.FC = () => {
  const { lang } = useT();
  const isEs = lang === 'es';

  const [memorizedIds, setMemorizedIds] = useState<string[]>(() => loadMemorizedIds());
  const [mode, setMode] = useState<StudyMode>('list');
  const [priorityFilter, setPriorityFilter] = useState<Top15Priority | 'ALL'>('ALL');
  const [blockFilter, setBlockFilter] = useState<StudyBlockId | 'ALL'>('ALL');
  const [onlyPending, setOnlyPending] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  // Study List controls
  const [hideAllAnswers, setHideAllAnswers] = useState(false);
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  // Interactive deck state
  const [deck, setDeck] = useState<Top15ShortAnswer[]>(TOP15_SHORT_ANSWERS);
  const [deckIndex, setDeckIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Fill in the blanks state (flat index across all fillRows of currentItem)
  const [blankInputs, setBlankInputs] = useState<string[]>([]);
  const [blankSubmitted, setBlankSubmitted] = useState(false);
  const blankInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Write mode state
  const [writtenText, setWrittenText] = useState('');
  const [writeChecked, setWriteChecked] = useState(false);
  const [writeAttempts, setWriteAttempts] = useState(1);
  const writeTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memorizedIds));
    } catch {
      // ignore storage errors
    }
  }, [memorizedIds]);

  const memorizedSet = useMemo(() => new Set(memorizedIds), [memorizedIds]);

  const focusedItem = useMemo(
    () => (focusedId ? TOP15_SHORT_ANSWERS.find((sa) => sa.id === focusedId) ?? null : null),
    [focusedId]
  );

  const filteredItems = useMemo(() => {
    if (focusedItem) return [focusedItem];
    return TOP15_SHORT_ANSWERS.filter((item) => {
      if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) return false;
      if (blockFilter !== 'ALL' && item.studyBlock !== blockFilter) return false;
      if (onlyPending && memorizedSet.has(item.id)) return false;
      return true;
    });
  }, [focusedItem, priorityFilter, blockFilter, onlyPending, memorizedSet]);

  useEffect(() => {
    setDeck(filteredItems);
    setDeckIndex(0);
    setCardFlipped(false);
    setBlankSubmitted(false);
    setWrittenText('');
    setWriteChecked(false);
  }, [focusedId, priorityFilter, blockFilter, onlyPending, mode]);

  const currentItem = deck[deckIndex];

  // Flatten all blanks for currentItem
  const flatBlanks = useMemo(() => {
    if (!currentItem) return [] as string[];
    return currentItem.fillRows.flatMap((r) => r.blanks);
  }, [currentItem]);

  useEffect(() => {
    if (currentItem) {
      setBlankInputs(currentItem.fillRows.flatMap((r) => r.blanks).map(() => ''));
      setBlankSubmitted(false);
      setWrittenText('');
      setWriteChecked(false);
      setWriteAttempts(1);
      setCardFlipped(false);
      if (mode === 'blanks') {
        setTimeout(() => blankInputRefs.current[0]?.focus(), 40);
      } else if (mode === 'write') {
        setTimeout(() => writeTextareaRef.current?.focus(), 40);
      }
    }
  }, [currentItem?.id, deckIndex, mode]);

  // Keyboard shortcuts for Flashcards
  useEffect(() => {
    if (mode !== 'flashcards' || !currentItem) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setCardFlipped((v) => !v);
      } else if (cardFlipped && e.key === '1') {
        e.preventDefault();
        handleFlashcardRepeat();
      } else if (cardFlipped && e.key === '2') {
        e.preventDefault();
        handleFlashcardKnow();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setDeckIndex((i) => Math.min(deck.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setDeckIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, currentItem, cardFlipped, deck.length]);

  const toggleMemorized = (id: string) => {
    setMemorizedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const markMemorized = (id: string, value: boolean) => {
    setMemorizedIds((prev) => {
      const exists = prev.includes(id);
      if (value && !exists) return [...prev, id];
      if (!value && exists) return prev.filter((x) => x !== id);
      return prev;
    });
  };

  const handlePracticeSingle = (id: string, targetMode: StudyMode = 'write') => {
    setFocusedId(id);
    setMode(targetMode);
    setDeckIndex(0);
    setWriteChecked(false);
    setWrittenText('');
    setBlankSubmitted(false);
    setCardFlipped(false);
  };

  const handleSkipNext = () => {
    if (deck.length <= 1) return;
    setDeckIndex((i) => (i + 1 < deck.length ? i + 1 : 0));
  };

  const handleShuffleDeck = () => {
    setDeck((prev) => shuffleArray(prev));
    setDeckIndex(0);
    setCardFlipped(false);
  };

  const handleFlashcardKnow = () => {
    if (!currentItem) return;
    markMemorized(currentItem.id, true);
    setCardFlipped(false);
    if (deckIndex + 1 < deck.length) setDeckIndex(deckIndex + 1);
    else setDeckIndex(0);
  };

  const handleFlashcardRepeat = () => {
    if (!currentItem) return;
    markMemorized(currentItem.id, false);
    setCardFlipped(false);
    setDeck((prev) => {
      const next = [...prev];
      const insertAt = Math.min(next.length, deckIndex + 4);
      next.splice(insertAt, 0, currentItem);
      return next;
    });
    setDeckIndex((i) => i + 1);
  };

  const blankAllCorrect = useMemo(() => {
    if (!currentItem || !blankSubmitted) return false;
    return flatBlanks.every(
      (target, idx) =>
        (blankInputs[idx] ?? '').trim().toLowerCase() === target.trim().toLowerCase()
    );
  }, [currentItem, blankSubmitted, flatBlanks, blankInputs]);

  const writeEval = useMemo(() => {
    if (!currentItem || !writeChecked) return null;
    return evaluateShortAnswer(writtenText, currentItem.requiredConcepts);
  }, [currentItem, writeChecked, writtenText]);

  useEffect(() => {
    if (mode === 'write' && currentItem && writeEval?.isPerfect) {
      markMemorized(currentItem.id, true);
    }
  }, [mode, currentItem?.id, writeEval?.isPerfect]);

  const handleWriteRetry = () => {
    if (!currentItem) return;
    markMemorized(currentItem.id, false);
    setWrittenText('');
    setWriteChecked(false);
    setWriteAttempts((a) => a + 1);
    setTimeout(() => writeTextareaRef.current?.focus(), 40);
  };

  const totalMemorized = memorizedIds.length;
  const totalPct = Math.round((totalMemorized / TOP15_SHORT_ANSWERS.length) * 100);
  const getPriorityMeta = (p: Top15Priority) => TOP15_PRIORITIES.find((x) => x.id === p)!;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Progress Banner */}
      <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-white via-white to-violet-50/70 dark:from-[#12131f] dark:via-[#12131f] dark:to-violet-950/35 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 border border-violet-500/25 px-3 py-0.5 text-[11px] font-semibold text-violet-600 dark:text-violet-300">
              <FileText className="h-3.5 w-3.5" />
              <span>
                {isEs ? 'EXAMEN FINAL · 15 SHORT ANSWERS (20–25 PTS)' : 'FINAL EXAM · TOP 15 SHORT ANSWERS'}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {isEs ? 'Top 15 Short Answers del Examen Final' : 'Final Exam — Top 15 Short Answers'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {isEs
                ? 'Memoriza los nombres exactos de procesos, etapas y estrategias con tablas, bloques de estudio, espacios y escritura estricta (10/10).'
                : 'Master exact process names, stages, and strategies with study tables, study blocks, fill-blanks, and strict 10/10 written recall.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-2xl font-extrabold text-violet-600 dark:text-violet-400">
                {totalMemorized}
                <span className="text-sm font-semibold text-slate-400"> / 15</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEs ? `${totalPct}% memorizadas` : `${totalPct}% memorized`}
              </div>
            </div>
            {totalMemorized > 0 && (
              <button
                onClick={() => setConfirmReset(true)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                title={isEs ? 'Reiniciar progreso Top 15' : 'Reset Top 15 progress'}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-3">
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-violet-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${totalPct}%` }}
            />
          </div>

          {/* Priority + 3 Study Blocks Trackers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {TOP15_PRIORITIES.map((p) => {
              const items = TOP15_SHORT_ANSWERS.filter((d) => d.priority === p.id);
              const done = items.filter((d) => memorizedSet.has(d.id)).length;
              const pct = Math.round((done / items.length) * 100);
              const active = !focusedId && priorityFilter === p.id && blockFilter === 'ALL';
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setFocusedId(null);
                    setBlockFilter('ALL');
                    setPriorityFilter(active ? 'ALL' : p.id);
                  }}
                  className={`rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0d0e16]/80 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-800 dark:text-slate-200">
                      {p.emoji} {p.range}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {done}/{items.length}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${p.barClass} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}

            {STUDY_BLOCKS.map((b) => {
              const items = TOP15_SHORT_ANSWERS.filter((d) => d.studyBlock === b.id);
              const done = items.filter((d) => memorizedSet.has(d.id)).length;
              const pct = Math.round((done / items.length) * 100);
              const active = !focusedId && blockFilter === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    setFocusedId(null);
                    setPriorityFilter('ALL');
                    setBlockFilter(active ? 'ALL' : b.id);
                  }}
                  className={`rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0d0e16]/80 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-800 dark:text-slate-200 truncate pr-1">
                      {isEs ? b.labelEs : b.labelEn}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">
                      {done}/{items.length}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mode Switcher + Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-1.5">
          {[
            { id: 'list' as const, icon: ListChecks, label: isEs ? 'Lista Rápida' : 'Study List' },
            { id: 'flashcards' as const, icon: Layers, label: 'Flashcards' },
            { id: 'blanks' as const, icon: Type, label: isEs ? 'Espacios' : 'Fill Blanks' },
            { id: 'write' as const, icon: PenTool, label: isEs ? 'Escribir' : 'Write Test' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = mode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Specific SA Picker */}
          <select
            value={focusedId ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) setFocusedId(null);
              else handlePracticeSingle(val, mode === 'list' ? 'write' : mode);
            }}
            className="rounded-xl border border-indigo-500/35 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[240px]"
          >
            <option value="">
              {isEs ? '🎯 Estudiar una específica...' : '🎯 Focus one Short Answer...'}
            </option>
            {TOP15_SHORT_ANSWERS.map((sa) => (
              <option key={sa.id} value={sa.id}>
                {sa.id} · {sa.shortTopic} ({sa.pattern})
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyPending}
              onChange={(e) => {
                setFocusedId(null);
                setOnlyPending(e.target.checked);
              }}
              className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{isEs ? 'Solo pendientes' : 'Pending only'}</span>
          </label>

          {mode !== 'list' && deck.length > 1 && (
            <button
              onClick={handleShuffleDeck}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{isEs ? 'Mezclar' : 'Shuffle'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Single Focus Banner */}
      {focusedItem && (
        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-200">
            <Target className="h-4 w-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span>
              {isEs ? 'Estudiando solo:' : 'Focused on:'}{' '}
              <strong className="text-slate-900 dark:text-white">
                {focusedItem.id} · {focusedItem.shortTopic}
              </strong>{' '}
              <span className="opacity-75">({focusedItem.pattern})</span>
            </span>
          </div>
          <button
            onClick={() => {
              setFocusedId(null);
              setMode('list');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/35 bg-white/80 dark:bg-[#12131f] px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            <span>{isEs ? 'Ver las 15' : 'Show all 15'}</span>
          </button>
        </div>
      )}

      {/* Empty filter state */}
      {filteredItems.length === 0 && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {isEs
              ? '¡Todas las Short Answers de este filtro están memorizadas!'
              : 'All Short Answers in this filter are memorized!'}
          </h3>
          <button
            onClick={() => {
              setOnlyPending(false);
              setPriorityFilter('ALL');
              setBlockFilter('ALL');
              setFocusedId(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
          >
            {isEs ? 'Ver las 15 Short Answers' : 'Show all 15 Short Answers'}
          </button>
        </div>
      )}

      {/* ==================== MODE 1: STUDY LIST ==================== */}
      {mode === 'list' && filteredItems.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => {
                setHideAllAnswers((v) => !v);
                setRevealedCardIds({});
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                hideAllAnswers
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] text-slate-700 dark:text-slate-200'
              }`}
            >
              {hideAllAnswers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>
                {hideAllAnswers
                  ? isEs
                    ? 'Mostrar todas las respuestas'
                    : 'Show all answers'
                  : isEs
                  ? 'Modo Oculto (toca para revelar)'
                  : 'Hide Mode (tap to reveal)'}
              </span>
            </button>

            {(priorityFilter !== 'ALL' || blockFilter !== 'ALL') && (
              <button
                onClick={() => {
                  setPriorityFilter('ALL');
                  setBlockFilter('ALL');
                }}
                className="text-xs font-semibold text-indigo-500 hover:text-indigo-400"
              >
                {isEs ? 'Limpiar filtro' : 'Clear filter'}
              </button>
            )}
          </div>

          {TOP15_PRIORITIES.filter(
            (p) => priorityFilter === 'ALL' || priorityFilter === p.id
          ).map((pMeta) => {
            const group = filteredItems.filter((item) => item.priority === pMeta.id);
            if (group.length === 0) return null;
            return (
              <section key={pMeta.id} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{pMeta.emoji}</span>
                    <span>{isEs ? pMeta.labelEs : pMeta.labelEn}</span>
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {group.filter((g) => memorizedSet.has(g.id)).length}/{group.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {group.map((item) => {
                    const isMem = memorizedSet.has(item.id);
                    const isHidden = hideAllAnswers && !revealedCardIds[item.id];
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                          isMem
                            ? 'border-emerald-500/35 bg-emerald-500/5 dark:bg-emerald-950/15'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-bold ${pMeta.badgeClass}`}
                              >
                                {item.id}
                              </span>
                              <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                {item.shortTopic} · {item.pattern}
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug pt-0.5">
                              {item.question}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handlePracticeSingle(item.id, 'write')}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 transition-colors"
                            >
                              <Target className="h-3.5 w-3.5" />
                              <span>{isEs ? 'Estudiar esta' : 'Study this'}</span>
                            </button>

                            <button
                              onClick={() => toggleMemorized(item.id)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                                isMem
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/50 hover:text-emerald-500'
                              }`}
                            >
                              {isMem ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>{isEs ? 'Memorizada' : 'Memorized'}</span>
                                </>
                              ) : (
                                <>
                                  <Circle className="h-3.5 w-3.5" />
                                  <span>{isEs ? 'Marcar' : 'Mark'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <div
                          onClick={() => {
                            if (hideAllAnswers) {
                              setRevealedCardIds((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }));
                            }
                          }}
                          className={`mt-3.5 rounded-xl transition-all ${
                            hideAllAnswers ? 'cursor-pointer select-none' : ''
                          } ${
                            isHidden
                              ? 'bg-slate-100 dark:bg-[#181a2a] border border-dashed border-slate-300 dark:border-slate-700 text-center py-6 px-4'
                              : ''
                          }`}
                        >
                          {isHidden ? (
                            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <Eye className="h-4 w-4 text-indigo-400" />
                              <span>
                                {isEs
                                  ? `Desarrolla "${item.pattern}" mentalmente y toca aquí para revelar`
                                  : `Recall "${item.pattern}" aloud, then tap to reveal`}
                              </span>
                            </div>
                          ) : (
                            <AnswerContentView item={item} />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ==================== MODE 2: FLASHCARDS ==================== */}
      {mode === 'flashcards' && currentItem && (
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>
              {isEs
                ? `Tarjeta ${deckIndex + 1} de ${deck.length}`
                : `Card ${deckIndex + 1} of ${deck.length}`}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                getPriorityMeta(currentItem.priority).badgeClass
              }`}
            >
              {getPriorityMeta(currentItem.priority).emoji} {currentItem.id} · {currentItem.pattern}
            </span>
          </div>

          <div
            onClick={() => setCardFlipped((v) => !v)}
            className="min-h-[320px] rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 sm:p-7 flex flex-col justify-between cursor-pointer select-none shadow-lg shadow-black/5 hover:border-indigo-500/40 transition-all"
          >
            {!cardFlipped ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-6">
                <span className="rounded-full bg-indigo-500/10 border border-indigo-500/25 px-3 py-1 text-[11px] font-bold text-indigo-500 dark:text-indigo-300">
                  {currentItem.id} · {currentItem.shortTopic} ({currentItem.pattern})
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug max-w-xl">
                  {currentItem.question}
                </h2>
                <p className="text-xs text-slate-400 pt-2">
                  {isEs
                    ? 'Toca la tarjeta (o pulsa Espacio) para revelar la respuesta completa'
                    : 'Tap card (or press Space) to reveal full model answer'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400">
                    {currentItem.id} · {currentItem.shortTopic}
                  </span>
                  {memorizedSet.has(currentItem.id) && (
                    <span className="text-[11px] font-semibold text-emerald-500">
                      ✓ {isEs ? 'Memorizada' : 'Memorized'}
                    </span>
                  )}
                </div>
                <AnswerContentView item={currentItem} />
              </div>
            )}
          </div>

          {!cardFlipped ? (
            <div className="flex items-center justify-between gap-2.5">
              <button
                onClick={() => setDeckIndex((i) => Math.max(0, i - 1))}
                disabled={deckIndex === 0}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCardFlipped(true)}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white transition-colors"
              >
                {isEs ? 'Mostrar Respuesta' : 'Reveal Answer'}
              </button>
              {deck.length > 1 && (
                <button
                  onClick={handleSkipNext}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{isEs ? 'Saltar' : 'Skip'}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleFlashcardRepeat}
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 py-3.5 px-4 text-sm font-bold text-rose-500 dark:text-rose-300 transition-colors"
              >
                🔁 {isEs ? 'Repetir pronto (1)' : 'Repeat soon (1)'}
              </button>
              <button
                onClick={handleFlashcardKnow}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3.5 px-4 text-sm font-bold text-white transition-colors"
              >
                ✓ {isEs ? '¡Me la sé! (2)' : 'Got it! (2)'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 3: FILL IN THE BLANKS ==================== */}
      {mode === 'blanks' && currentItem && (
        <div className="max-w-3xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                getPriorityMeta(currentItem.priority).badgeClass
              }`}
            >
              {getPriorityMeta(currentItem.priority).emoji} {currentItem.id} · {currentItem.pattern}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {deckIndex + 1} / {deck.length}
            </span>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-indigo-500 dark:text-indigo-400">
              {isEs ? 'Completa los procesos, etapas y palabras clave' : 'Fill in processes, stages & keywords'}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
              {currentItem.question}
            </h2>
          </div>

          <div className="space-y-3">
            {(() => {
              let runningIdx = 0;
              return currentItem.fillRows.map((row, rIdx) => {
                const segments = row.template.split('___');
                return (
                  <div
                    key={rIdx}
                    className="rounded-2xl bg-slate-50 dark:bg-[#0d0e16] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 text-sm sm:text-[15px] leading-loose text-slate-800 dark:text-slate-100"
                  >
                    <span className="inline-block mr-2 rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-300 align-middle">
                      {row.prompt}
                    </span>
                    {segments.map((seg, sIdx) => {
                      const hasBlank = sIdx < segments.length - 1;
                      const globalIdx = hasBlank ? runningIdx++ : -1;
                      const target = hasBlank ? flatBlanks[globalIdx] : '';
                      const val = hasBlank ? blankInputs[globalIdx] ?? '' : '';
                      const isRight =
                        blankSubmitted &&
                        hasBlank &&
                        val.trim().toLowerCase() === target.trim().toLowerCase();

                      return (
                        <React.Fragment key={sIdx}>
                          <span>{seg}</span>
                          {hasBlank && (
                            <input
                              ref={(el) => {
                                blankInputRefs.current[globalIdx] = el;
                              }}
                              type="text"
                              value={val}
                              disabled={blankSubmitted}
                              autoComplete="off"
                              autoCapitalize="none"
                              spellCheck={false}
                              placeholder={`#${globalIdx + 1}`}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw.includes(' ')) {
                                  const cleaned = raw.replace(/\s+/g, '');
                                  setBlankInputs((prev) => {
                                    const next = [...prev];
                                    next[globalIdx] = cleaned;
                                    return next;
                                  });
                                  if (globalIdx + 1 < flatBlanks.length) {
                                    blankInputRefs.current[globalIdx + 1]?.focus();
                                  }
                                  return;
                                }
                                setBlankInputs((prev) => {
                                  const next = [...prev];
                                  next[globalIdx] = raw;
                                  return next;
                                });
                              }}
                              onKeyDown={(e) => {
                                if (e.key === ' ' || e.code === 'Space') {
                                  e.preventDefault();
                                  if (globalIdx + 1 < flatBlanks.length) {
                                    blankInputRefs.current[globalIdx + 1]?.focus();
                                  }
                                } else if (e.key === 'Backspace' && val === '' && globalIdx > 0) {
                                  e.preventDefault();
                                  blankInputRefs.current[globalIdx - 1]?.focus();
                                } else if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (globalIdx + 1 < flatBlanks.length) {
                                    blankInputRefs.current[globalIdx + 1]?.focus();
                                  } else {
                                    setBlankSubmitted(true);
                                  }
                                }
                              }}
                              className={`inline-block mx-1 my-0.5 w-28 sm:w-36 rounded-lg border px-2.5 py-1 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                blankSubmitted
                                  ? isRight
                                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                    : 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                  : 'border-indigo-400/50 bg-white dark:bg-[#171928] text-slate-900 dark:text-white'
                              }`}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                );
              });
            })()}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            💡{' '}
            {isEs
              ? 'Pulsa Espacio para saltar directo al siguiente hueco, y Enter para comprobar.'
              : 'Press Space to jump to the next blank, and Enter to check.'}
          </p>

          {!blankSubmitted ? (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setBlankSubmitted(true)}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white transition-colors"
              >
                {isEs ? 'Comprobar Respuesta' : 'Check Answer'}
              </button>
              {deck.length > 1 && (
                <button
                  onClick={handleSkipNext}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <span>{isEs ? 'Saltar' : 'Skip'}</span>
                  <SkipForward className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  blankAllCorrect
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  {blankAllCorrect ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-300">
                        {isEs ? '¡Perfecto! Todos los espacios correctos.' : 'Perfect! All blanks match.'}
                      </span>
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-600 dark:text-rose-300">
                        {isEs ? 'Respuestas esperadas:' : 'Expected:'} {flatBlanks.join(' · ')}
                      </span>
                    </>
                  )}
                </div>
                <AnswerContentView item={currentItem} compact />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => markMemorized(currentItem.id, true)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                    memorizedSet.has(currentItem.id)
                      ? 'bg-emerald-600 text-white'
                      : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                  }`}
                >
                  ✓ {isEs ? 'Marcar memorizada' : 'Mark memorized'}
                </button>

                {focusedItem ? (
                  <div className="flex-1 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setBlankInputs(flatBlanks.map(() => ''));
                        setBlankSubmitted(false);
                        setTimeout(() => blankInputRefs.current[0]?.focus(), 40);
                      }}
                      className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 px-4 text-xs sm:text-sm font-semibold text-white"
                    >
                      🔁 {isEs ? 'Repetir esta' : 'Repeat this'}
                    </button>
                    <button
                      onClick={() => {
                        setFocusedId(null);
                        setMode('list');
                      }}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300"
                    >
                      {isEs ? '← Volver a la lista' : '← Back to list'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      if (deckIndex + 1 < deck.length) setDeckIndex(deckIndex + 1);
                      else setDeckIndex(0);
                    }}
                    className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 px-4 text-sm font-semibold text-white"
                  >
                    {deckIndex + 1 < deck.length
                      ? isEs
                        ? 'Siguiente Short Answer →'
                        : 'Next Short Answer →'
                      : isEs
                      ? 'Volver al inicio ↺'
                      : 'Restart Deck ↺'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 4: WRITE FROM MEMORY (STRICT 100% / 10 PTS) ==================== */}
      {mode === 'write' && currentItem && (
        <div className="max-w-3xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                getPriorityMeta(currentItem.priority).badgeClass
              }`}
            >
              {getPriorityMeta(currentItem.priority).emoji} {currentItem.id} · {currentItem.shortTopic} ({currentItem.pattern})
            </span>
            <div className="flex items-center gap-2">
              {writeAttempts > 1 && (
                <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                  {isEs ? `Intento #${writeAttempts}` : `Attempt #${writeAttempts}`}
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {deckIndex + 1} / {deck.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-[#0d0e16] border border-slate-200 dark:border-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <Lock className="h-3.5 w-3.5 text-rose-400 shrink-0" />
            <span>
              {isEs
                ? `Avance bloqueado hasta cubrir el 100% (${currentItem.requiredConcepts.length} conceptos clave = 10/10 pts).`
                : `Locked until 100% coverage (${currentItem.requiredConcepts.length} required concepts = 10/10 pts).`}
            </span>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-indigo-500 dark:text-indigo-400">
              {isEs ? 'Escribe la Short Answer de memoria (en inglés)' : 'Write the Short Answer from memory'}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1 leading-snug">
              {currentItem.question}
            </h2>
          </div>

          <textarea
            ref={writeTextareaRef}
            value={writtenText}
            onChange={(e) => setWrittenText(e.target.value)}
            disabled={writeChecked}
            rows={7}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !writeChecked && writtenText.trim()) {
                e.preventDefault();
                setWriteChecked(true);
              }
            }}
            placeholder={
              isEs
                ? `Escribe aquí tu respuesta en inglés (puedes usar viñetas o lista numerada para ${currentItem.pattern})...`
                : `Write your English short answer here (${currentItem.pattern})...`
            }
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-75"
          />

          {!writeChecked ? (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setWriteChecked(true)}
                disabled={!writtenText.trim()}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 py-3 text-sm font-semibold text-white transition-colors"
              >
                {isEs ? 'Comprobar Respuesta (/10)' : 'Check Answer (/10)'}
              </button>
              {deck.length > 1 && (
                <button
                  onClick={handleSkipNext}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <span>{isEs ? 'Saltar' : 'Skip'}</span>
                  <SkipForward className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            writeEval && (
              <div className="space-y-4 animate-fade-in">
                <div
                  className={`rounded-2xl border p-4 space-y-3.5 ${
                    writeEval.isPerfect
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {writeEval.isPerfect ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                          <span className="text-emerald-600 dark:text-emerald-300">
                            {isEs
                              ? '¡10/10 (100%)! Ya podés pasar a la siguiente.'
                              : '10/10 (100%)! Unlocked next Short Answer.'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 text-rose-400 shrink-0" />
                          <span className="text-rose-600 dark:text-rose-300">
                            {isEs
                              ? 'Aún no es 100% — Revisá la respuesta modelo y volvé a escribirla.'
                              : 'Not 100% yet — Study the model answer and rewrite it.'}
                          </span>
                        </>
                      )}
                    </div>
                    <span
                      className={`text-sm font-extrabold shrink-0 ${
                        writeEval.isPerfect ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {writeEval.score10.toFixed(writeEval.score10 % 1 === 0 ? 0 : 1)}/10 ({writeEval.pct}%)
                    </span>
                  </div>

                  {/* Concept chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {writeEval.hit.map((c) => (
                      <span
                        key={c}
                        className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300"
                      >
                        ✓ {c}
                      </span>
                    ))}
                    {writeEval.missed.map((c) => (
                      <span
                        key={c}
                        className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-300"
                      >
                        ✗ {c}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                      {isEs ? 'Respuesta modelo completa:' : 'Complete model answer:'}
                    </div>
                    <AnswerContentView item={currentItem} />
                  </div>
                </div>

                {!writeEval.isPerfect ? (
                  <div className="space-y-2.5">
                    <button
                      onClick={handleWriteRetry}
                      className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-3.5 px-4 text-sm font-bold text-white transition-colors shadow-lg shadow-rose-500/20"
                    >
                      🔁{' '}
                      {isEs
                        ? 'Ocultar respuesta y escribir de nuevo'
                        : 'Hide answer & rewrite from memory'}
                    </button>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <Lock className="h-3 w-3" />
                        <span>
                          {isEs
                            ? 'Avance normal bloqueado hasta lograr 10/10 (100%).'
                            : 'Normal advance locked until 10/10 (100%).'}
                        </span>
                      </span>
                      {deck.length > 1 && (
                        <button
                          onClick={handleSkipNext}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                        >
                          <span>{isEs ? 'Saltear a la siguiente' : 'Skip to next'}</span>
                          <SkipForward className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : focusedItem ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      onClick={() => {
                        setWrittenText('');
                        setWriteChecked(false);
                        setWriteAttempts(1);
                        setTimeout(() => writeTextareaRef.current?.focus(), 40);
                      }}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 px-4 text-sm font-bold text-white transition-colors"
                    >
                      🔁 {isEs ? '¡10/10! Practicar esta de nuevo' : '10/10! Practice again'}
                    </button>
                    <button
                      onClick={() => {
                        setFocusedId(null);
                        setMode('list');
                      }}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {isEs ? '← Elegir otra Short Answer' : '← Pick another Short Answer'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      if (deckIndex + 1 < deck.length) setDeckIndex(deckIndex + 1);
                      else setDeckIndex(0);
                    }}
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3.5 px-4 text-sm font-bold text-white transition-colors shadow-lg shadow-emerald-500/20"
                  >
                    {deckIndex + 1 < deck.length
                      ? isEs
                        ? '✓ ¡10/10 (100%)! Siguiente Short Answer →'
                        : '✓ 10/10 (100%)! Next Short Answer →'
                      : isEs
                      ? '✓ ¡Completaste las 15 al 100%! Volver al inicio ↺'
                      : '✓ All 15 completed at 100%! Restart ↺'}
                  </button>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isEs ? '¿Reiniciar progreso de las 15 Short Answers?' : 'Reset Top 15 Short Answers progress?'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEs
                ? 'Esto solo desmarca las 15 Short Answers de este apartado (el resto de tu progreso queda intacto).'
                : 'This only clears checkmarks in this Top 15 Short Answers section (your other progress is untouched).'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {isEs ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  setMemorizedIds([]);
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-semibold text-white"
              >
                {isEs ? 'Sí, reiniciar' : 'Yes, reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
