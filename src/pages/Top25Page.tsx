import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Flame,
  Layers,
  ListChecks,
  PenTool,
  RotateCcw,
  Shuffle,
  Sparkles,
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
  TOP25_DEFINITIONS,
  TOP25_PRIORITIES,
  Top25Definition,
  Top25Priority,
} from '../data/top25Definitions';
import { useT } from '../utils/i18n';
import { shuffleArray } from '../utils/srs';

const STORAGE_KEY = 'it_pm_top25_memorized_v1';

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

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedDefinition(text: string, keywords: string[], highlight: boolean) {
  if (!highlight || keywords.length === 0) return text;
  const sorted = [...keywords].sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const isKw = sorted.some((k) => k.toLowerCase() === part.toLowerCase());
    return isKw ? (
      <mark
        key={idx}
        className="rounded px-1 py-0.5 bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 font-semibold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

function evaluateKeywords(answer: string, keywords: string[]) {
  const norm = answer.toLowerCase().replace(/[^a-z0-9.\-\s]/g, ' ');
  const hit: string[] = [];
  const missed: string[] = [];
  for (const kw of keywords) {
    const kwNorm = kw.toLowerCase().replace(/[^a-z0-9.\-\s]/g, ' ').trim();
    // Match exact phrase OR all significant words (>2 chars) present
    const words = kwNorm.split(/\s+/).filter((w) => w.length > 2 || w === '3.4');
    const matched =
      norm.includes(kwNorm) ||
      (words.length > 0 && words.every((w) => norm.includes(w)));
    if (matched) hit.push(kw);
    else missed.push(kw);
  }
  const pct = keywords.length > 0 ? Math.round((hit.length / keywords.length) * 100) : 0;
  return { hit, missed, pct };
}

function normalizeWordsForExact(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[-–—]/g, ' ')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\.(?!\d)/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function evaluateExactDefinition(answer: string, targetDefinition: string) {
  const userWords = normalizeWordsForExact(answer);
  const targetWords = normalizeWordsForExact(targetDefinition);
  const exact =
    userWords.length === targetWords.length &&
    userWords.every((w, i) => w === targetWords[i]);

  // Word-level match check preserving order via LCS-style greedy lookahead
  let ui = 0;
  const wordResults = targetWords.map((tw) => {
    const foundIdx = userWords.indexOf(tw, ui);
    if (foundIdx !== -1 && foundIdx <= ui + 3) {
      ui = foundIdx + 1;
      return { word: tw, matched: true };
    }
    return { word: tw, matched: false };
  });

  const matchedCount = wordResults.filter((r) => r.matched).length;
  const pct = exact
    ? 100
    : Math.min(99, Math.round((matchedCount / Math.max(1, targetWords.length)) * 100));

  return {
    exact,
    pct,
    matchedCount,
    totalCount: targetWords.length,
    wordResults,
    extraWords: Math.max(0, userWords.length - targetWords.length),
  };
}

export const Top25Page: React.FC = () => {
  const { lang } = useT();
  const isEs = lang === 'es';

  const [memorizedIds, setMemorizedIds] = useState<string[]>(() => loadMemorizedIds());
  const [mode, setMode] = useState<StudyMode>('list');
  const [priorityFilter, setPriorityFilter] = useState<Top25Priority | 'ALL'>('ALL');
  const [onlyPending, setOnlyPending] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  // List mode controls
  const [hideAllDefs, setHideAllDefs] = useState(false);
  const [highlightKeywords, setHighlightKeywords] = useState(true);
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  // Interactive modes queue (Flashcards / Blanks / Write)
  const [deck, setDeck] = useState<Top25Definition[]>(TOP25_DEFINITIONS);
  const [deckIndex, setDeckIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Fill in the blanks state
  const [blankInputs, setBlankInputs] = useState<string[]>([]);
  const [blankSubmitted, setBlankSubmitted] = useState(false);
  const blankInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Write mode state
  const [writtenText, setWrittenText] = useState('');
  const [writeChecked, setWriteChecked] = useState(false);
  const [writeStrictMode, setWriteStrictMode] = useState<'keywords' | 'exact'>('keywords');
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
    () => (focusedId ? TOP25_DEFINITIONS.find((d) => d.id === focusedId) ?? null : null),
    [focusedId]
  );

  const filteredItems = useMemo(() => {
    if (focusedItem) return [focusedItem];
    return TOP25_DEFINITIONS.filter((item) => {
      if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) return false;
      if (onlyPending && memorizedSet.has(item.id)) return false;
      return true;
    });
  }, [focusedItem, priorityFilter, onlyPending, memorizedSet]);

  // Rebuild interactive deck when filters, focus, or mode change
  useEffect(() => {
    setDeck(filteredItems);
    setDeckIndex(0);
    setCardFlipped(false);
    setBlankSubmitted(false);
    setWrittenText('');
    setWriteChecked(false);
  }, [focusedId, priorityFilter, onlyPending, mode]);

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

  const currentItem = deck[deckIndex];

  // Reset blank inputs whenever current item changes
  useEffect(() => {
    if (currentItem) {
      setBlankInputs(currentItem.fillBlanks.map(() => ''));
      setBlankSubmitted(false);
      setWrittenText('');
      setWriteChecked(false);
      setWriteAttempts(1);
      setCardFlipped(false);
      if (mode === 'blanks') {
        setTimeout(() => {
          blankInputRefs.current[0]?.focus();
        }, 40);
      } else if (mode === 'write') {
        setTimeout(() => {
          writeTextareaRef.current?.focus();
        }, 40);
      }
    }
  }, [currentItem?.id, deckIndex, mode]);

  // Keyboard shortcuts for Flashcards mode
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

  const handleShuffleDeck = () => {
    setDeck((prev) => shuffleArray(prev));
    setDeckIndex(0);
    setCardFlipped(false);
  };

  const handleFlashcardKnow = () => {
    if (!currentItem) return;
    markMemorized(currentItem.id, true);
    setCardFlipped(false);
    if (deckIndex + 1 < deck.length) {
      setDeckIndex(deckIndex + 1);
    } else {
      setDeckIndex(0);
    }
  };

  const handleFlashcardRepeat = () => {
    if (!currentItem) return;
    markMemorized(currentItem.id, false);
    setCardFlipped(false);
    // Re-insert this card 3 positions ahead (or at end) so Shin drills it again soon
    setDeck((prev) => {
      const next = [...prev];
      const insertAt = Math.min(next.length, deckIndex + 4);
      next.splice(insertAt, 0, currentItem);
      return next;
    });
    setDeckIndex((i) => i + 1);
  };

  const handleBlankSubmit = () => {
    if (!currentItem) return;
    setBlankSubmitted(true);
  };

  const blankAllCorrect = useMemo(() => {
    if (!currentItem || !blankSubmitted) return false;
    return currentItem.fillBlanks.every(
      (target, idx) =>
        (blankInputs[idx] ?? '').trim().toLowerCase() === target.trim().toLowerCase()
    );
  }, [currentItem, blankSubmitted, blankInputs]);

  const writeEval = useMemo(() => {
    if (!currentItem || !writeChecked) return null;
    const kw = evaluateKeywords(writtenText, currentItem.keywords);
    const ex = evaluateExactDefinition(writtenText, currentItem.definition);
    const isPerfect = writeStrictMode === 'exact' ? ex.exact : kw.pct === 100;
    return { kw, ex, isPerfect };
  }, [currentItem, writeChecked, writtenText, writeStrictMode]);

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
    setTimeout(() => {
      writeTextareaRef.current?.focus();
    }, 40);
  };

  const totalMemorized = memorizedIds.length;
  const totalPct = Math.round((totalMemorized / TOP25_DEFINITIONS.length) * 100);

  const getPriorityMeta = (p: Top25Priority) =>
    TOP25_PRIORITIES.find((x) => x.id === p)!;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Progress Banner */}
      <div className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-white via-white to-indigo-50/70 dark:from-[#12131f] dark:via-[#12131f] dark:to-indigo-950/35 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/25 px-3 py-0.5 text-[11px] font-semibold text-rose-500 dark:text-rose-300">
              <Flame className="h-3.5 w-3.5" />
              <span>{isEs ? 'EXÁMEN FINAL · MEMORIZACIÓN INTENSIVA' : 'FINAL EXAM · CRAM PACK'}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {isEs ? 'Top 25 Definiciones del Examen Final' : 'Final Exam — Top 25 Definitions'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {isEs
                ? 'Tus 25 definiciones exactas divididas en 4 niveles de prioridad. Practica en lista, flashcards, completar espacios o escritura de memoria.'
                : 'Your exact 25 exam definitions organized into 4 priority tiers. Drill via study list, flashcards, fill-in-the-blanks, or written recall.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {totalMemorized}
                <span className="text-sm font-semibold text-slate-400"> / 25</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEs ? `${totalPct}% memorizadas` : `${totalPct}% memorized`}
              </div>
            </div>
            {totalMemorized > 0 && (
              <button
                onClick={() => setConfirmReset(true)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                title={isEs ? 'Reiniciar progreso Top 25' : 'Reset Top 25 progress'}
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
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${totalPct}%` }}
            />
          </div>

          {/* 4 Priority Mini Trackers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TOP25_PRIORITIES.map((p) => {
              const items = TOP25_DEFINITIONS.filter((d) => d.priority === p.id);
              const done = items.filter((d) => memorizedSet.has(d.id)).length;
              const pct = Math.round((done / items.length) * 100);
              const active = priorityFilter === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setFocusedId(null);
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
                      {p.emoji} {p.shortLabel} ({p.range})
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
          </div>
        </div>
      </div>

      {/* Mode Switcher + Filter Controls */}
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
          {/* Specific definition picker */}
          <select
            value={focusedId ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) {
                setFocusedId(null);
              } else {
                handlePracticeSingle(val, mode === 'list' ? 'write' : mode);
              }
            }}
            className="rounded-xl border border-indigo-500/35 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[230px]"
          >
            <option value="">
              {isEs ? '🎯 Estudiar una específica...' : '🎯 Focus one definition...'}
            </option>
            {TOP25_DEFINITIONS.map((d) => (
              <option key={d.id} value={d.id}>
                #{d.rank} · {d.term}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setFocusedId(null);
              setPriorityFilter(e.target.value as Top25Priority | 'ALL');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">{isEs ? 'Todas las prioridades (25)' : 'All Priorities (25)'}</option>
            {TOP25_PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.emoji} {isEs ? p.labelEs : p.labelEn}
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

      {/* Active Single-Definition Focus Banner */}
      {focusedItem && (
        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-200">
            <Target className="h-4 w-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span>
              {isEs ? 'Estudiando solo:' : 'Focused on:'}{' '}
              <strong className="text-slate-900 dark:text-white">
                #{focusedItem.rank} · {focusedItem.term}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setFocusedId(null);
                setMode('list');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/35 bg-white/80 dark:bg-[#12131f] px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span>{isEs ? 'Ver todas (25)' : 'Show all (25)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Empty filter state */}
      {filteredItems.length === 0 && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {isEs ? '¡Todas las definiciones de este filtro están memorizadas!' : 'All definitions in this filter are memorized!'}
          </h3>
          <button
            onClick={() => {
              setOnlyPending(false);
              setPriorityFilter('ALL');
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
          >
            {isEs ? 'Ver las 25 definiciones' : 'Show all 25 definitions'}
          </button>
        </div>
      )}

      {/* ==================== MODE 1: STUDY LIST ==================== */}
      {mode === 'list' && filteredItems.length > 0 && (
        <div className="space-y-6">
          {/* Quick visual study toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setHideAllDefs((v) => !v);
                setRevealedCardIds({});
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                hideAllDefs
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] text-slate-700 dark:text-slate-200'
              }`}
            >
              {hideAllDefs ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>
                {hideAllDefs
                  ? isEs
                    ? 'Mostrar todas las definiciones'
                    : 'Show all definitions'
                  : isEs
                  ? 'Modo Oculto (toca para revelar)'
                  : 'Hide Mode (tap to reveal)'}
              </span>
            </button>

            <button
              onClick={() => setHighlightKeywords((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                highlightKeywords
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isEs ? 'Resaltar palabras clave' : 'Highlight keywords'}</span>
            </button>
          </div>

          {TOP25_PRIORITIES.filter(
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

                <div className="grid grid-cols-1 gap-3">
                  {group.map((item) => {
                    const isMem = memorizedSet.has(item.id);
                    const isHidden = hideAllDefs && !revealedCardIds[item.id];
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                          isMem
                            ? 'border-emerald-500/35 bg-emerald-500/5 dark:bg-emerald-950/15'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span
                              className={`inline-flex items-center justify-center rounded-lg border px-2 py-0.5 text-xs font-bold ${pMeta.badgeClass}`}
                            >
                              #{item.rank}
                            </span>
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                              {item.term}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handlePracticeSingle(item.id, 'write')}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 transition-colors"
                              title={isEs ? 'Practicar solo esta definición' : 'Practice only this definition'}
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

                        {/* Definition body (tap to reveal in Hide Mode) */}
                        <div
                          onClick={() => {
                            if (hideAllDefs) {
                              setRevealedCardIds((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }));
                            }
                          }}
                          className={`mt-3 rounded-xl p-3.5 transition-all ${
                            hideAllDefs ? 'cursor-pointer select-none' : ''
                          } ${
                            isHidden
                              ? 'bg-slate-100 dark:bg-[#181a2a] border border-dashed border-slate-300 dark:border-slate-700 text-center py-5'
                              : 'bg-slate-50 dark:bg-[#0d0e16] border border-slate-200/70 dark:border-slate-800/80'
                          }`}
                        >
                          {isHidden ? (
                            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <Eye className="h-4 w-4 text-indigo-400" />
                              <span>
                                {isEs
                                  ? 'Intenta decirla en voz alta y toca aquí para revelar'
                                  : 'Recall aloud, then tap to reveal definition'}
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                                {renderHighlightedDefinition(
                                  item.definition,
                                  item.keywords,
                                  highlightKeywords
                                )}
                              </p>

                              {item.subPoints && item.subPoints.length > 0 && (
                                <ul className="space-y-1 pl-3 border-l-2 border-indigo-500/40 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                                  {item.subPoints.map((sp, i) => (
                                    <li key={i}>{sp}</li>
                                  ))}
                                </ul>
                              )}

                              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                <span className="text-slate-600 dark:text-slate-400">
                                  🇪🇸 {item.spanishSummary}
                                </span>
                                <span className="shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 font-semibold text-amber-700 dark:text-amber-300">
                                  💡 {item.memoryFormula}
                                </span>
                              </div>
                            </div>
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
        <div className="max-w-2xl mx-auto space-y-4">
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
              {getPriorityMeta(currentItem.priority).emoji} #{currentItem.rank} ·{' '}
              {currentItem.priority}
            </span>
          </div>

          <div
            onClick={() => setCardFlipped((v) => !v)}
            className="min-h-[300px] sm:min-h-[340px] rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 sm:p-8 flex flex-col justify-between cursor-pointer select-none shadow-lg shadow-black/5 hover:border-indigo-500/40 transition-all"
          >
            {!cardFlipped ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                <span className="text-[11px] uppercase tracking-widest font-semibold text-indigo-500 dark:text-indigo-400">
                  {isEs ? 'Define en inglés' : 'Define in English'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                  {currentItem.term}
                </h2>
                <p className="text-xs text-slate-400 pt-4">
                  {isEs
                    ? 'Toca la tarjeta (o pulsa Espacio) para revelar'
                    : 'Tap card (or press Space) to reveal'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400">
                    #{currentItem.rank} · {currentItem.term}
                  </span>
                  {memorizedSet.has(currentItem.id) && (
                    <span className="text-[11px] font-semibold text-emerald-500">
                      ✓ {isEs ? 'Memorizada' : 'Memorized'}
                    </span>
                  )}
                </div>

                <p className="text-base sm:text-lg font-semibold leading-relaxed text-slate-900 dark:text-white">
                  {renderHighlightedDefinition(currentItem.definition, currentItem.keywords, true)}
                </p>

                {currentItem.subPoints && (
                  <ul className="space-y-1 pl-3 border-l-2 border-indigo-500/50 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {currentItem.subPoints.map((sp, i) => (
                      <li key={i}>{sp}</li>
                    ))}
                  </ul>
                )}

                <div className="rounded-xl bg-slate-50 dark:bg-[#0d0e16] border border-slate-200/70 dark:border-slate-800 p-3 space-y-1.5 text-xs">
                  <p className="text-slate-600 dark:text-slate-300">
                    🇪🇸 {currentItem.spanishSummary}
                  </p>
                  <p className="font-semibold text-amber-600 dark:text-amber-300">
                    💡 {currentItem.memoryFormula}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {!cardFlipped ? (
            <div className="flex items-center justify-between gap-3">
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
                {isEs ? 'Mostrar Definición' : 'Reveal Definition'}
              </button>
              <button
                onClick={() => setDeckIndex((i) => Math.min(deck.length - 1, i + 1))}
                disabled={deckIndex >= deck.length - 1}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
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
        <div className="max-w-2xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                getPriorityMeta(currentItem.priority).badgeClass
              }`}
            >
              {getPriorityMeta(currentItem.priority).emoji} #{currentItem.rank} · {currentItem.priority}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {deckIndex + 1} / {deck.length}
            </span>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-indigo-500 dark:text-indigo-400">
              {isEs ? 'Completa las palabras clave' : 'Fill in the missing keywords'}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {currentItem.term}
            </h2>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-[#0d0e16] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 text-base leading-loose text-slate-800 dark:text-slate-100">
            {currentItem.fillTemplate.split('___').map((segment, idx, arr) => {
              const target = currentItem.fillBlanks[idx];
              const val = blankInputs[idx] ?? '';
              const isRight =
                blankSubmitted &&
                target &&
                val.trim().toLowerCase() === target.trim().toLowerCase();
              return (
                <React.Fragment key={idx}>
                  <span>{segment}</span>
                  {idx < arr.length - 1 && (
                    <input
                      ref={(el) => {
                        blankInputRefs.current[idx] = el;
                      }}
                      type="text"
                      value={val}
                      disabled={blankSubmitted}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder={`#${idx + 1}`}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw.includes(' ')) {
                          const cleaned = raw.replace(/\s+/g, '');
                          setBlankInputs((prev) => {
                            const next = [...prev];
                            next[idx] = cleaned;
                            return next;
                          });
                          if (idx + 1 < currentItem.fillBlanks.length) {
                            blankInputRefs.current[idx + 1]?.focus();
                          }
                          return;
                        }
                        setBlankInputs((prev) => {
                          const next = [...prev];
                          next[idx] = raw;
                          return next;
                        });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.code === 'Space') {
                          e.preventDefault();
                          if (idx + 1 < currentItem.fillBlanks.length) {
                            blankInputRefs.current[idx + 1]?.focus();
                          }
                        } else if (e.key === 'Backspace' && val === '' && idx > 0) {
                          e.preventDefault();
                          blankInputRefs.current[idx - 1]?.focus();
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          if (idx + 1 < currentItem.fillBlanks.length) {
                            blankInputRefs.current[idx + 1]?.focus();
                          } else {
                            handleBlankSubmit();
                          }
                        }
                      }}
                      className={`inline-block mx-1 my-0.5 w-32 sm:w-36 rounded-lg border px-2.5 py-1 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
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

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            💡{' '}
            {isEs
              ? 'Pulsa Espacio para saltar directo al siguiente hueco, y Enter para comprobar.'
              : 'Press Space to jump to the next blank, and Enter to check.'}
          </p>

          {!blankSubmitted ? (
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleBlankSubmit}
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
                className={`rounded-2xl border p-4 space-y-2 ${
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
                        {isEs ? '¡Perfecto! Todas las palabras clave correctas.' : 'Perfect! All keywords match.'}
                      </span>
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-600 dark:text-rose-300">
                        {isEs ? 'Palabras clave esperadas:' : 'Expected keywords:'}{' '}
                        {currentItem.fillBlanks.join(' · ')}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">
                  {currentItem.definition}
                </p>
                {currentItem.subPoints && (
                  <ul className="space-y-1 pl-3 border-l-2 border-indigo-500/40 text-xs text-slate-600 dark:text-slate-300">
                    {currentItem.subPoints.map((sp, i) => (
                      <li key={i}>{sp}</li>
                    ))}
                  </ul>
                )}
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
                        setBlankInputs(currentItem.fillBlanks.map(() => ''));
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
                        ? 'Siguiente Definición →'
                        : 'Next Definition →'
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

      {/* ==================== MODE 4: WRITE FROM MEMORY (STRICT 100%) ==================== */}
      {mode === 'write' && currentItem && (
        <div className="max-w-2xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                getPriorityMeta(currentItem.priority).badgeClass
              }`}
            >
              {getPriorityMeta(currentItem.priority).emoji} #{currentItem.rank} · {currentItem.priority}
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

          {/* Strictness selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#0d0e16] border border-slate-200 dark:border-slate-800 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              <Lock className="h-3.5 w-3.5 text-rose-400" />
              <span>
                {isEs ? 'Avance bloqueado hasta lograr 100%:' : 'Locked until 100% correct:'}
              </span>
            </span>
            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 text-[11px] font-semibold">
              <button
                onClick={() => {
                  setWriteStrictMode('keywords');
                  setWriteChecked(false);
                }}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  writeStrictMode === 'keywords'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isEs ? '100% Palabras Clave' : '100% Keywords'}
              </button>
              <button
                onClick={() => {
                  setWriteStrictMode('exact');
                  setWriteChecked(false);
                }}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  writeStrictMode === 'exact'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isEs ? '100% Frase Exacta' : '100% Exact Match'}
              </button>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-indigo-500 dark:text-indigo-400">
              {isEs ? 'Escribe la definición de memoria (en inglés)' : 'Write the definition from memory'}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {currentItem.term}
            </h2>
            {currentItem.subPoints && writeStrictMode === 'keywords' && (
              <p className="text-[11px] text-amber-600 dark:text-amber-300 mt-1">
                💡{' '}
                {isEs
                  ? 'Incluye también Contingency y Management Reserves (y si van en el baseline).'
                  : 'Also mention Contingency & Management Reserves (and baseline).'}
              </p>
            )}
          </div>

          <textarea
            ref={writeTextareaRef}
            value={writtenText}
            onChange={(e) => setWrittenText(e.target.value)}
            disabled={writeChecked}
            rows={4}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !writeChecked && writtenText.trim()) {
                e.preventDefault();
                setWriteChecked(true);
              }
            }}
            placeholder={
              isEs
                ? `Escribe en inglés la definición de "${currentItem.term}"...`
                : `Write the English definition of "${currentItem.term}"...`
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
            writeEval && (
              <div className="space-y-4 animate-fade-in">
                {/* Status Banner */}
                <div
                  className={`rounded-2xl border p-4 space-y-3 ${
                    writeEval.isPerfect
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {writeEval.isPerfect ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                          <span className="text-emerald-600 dark:text-emerald-300">
                            {isEs
                              ? '¡100% Correcto! Ya podés pasar a la siguiente.'
                              : '100% Correct! Unlocked next definition.'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 text-rose-400 shrink-0" />
                          <span className="text-rose-600 dark:text-rose-300">
                            {isEs
                              ? 'Aún no es 100% — Leé la definición y volvé a escribirla.'
                              : 'Not 100% yet — Study the definition and rewrite it.'}
                          </span>
                        </>
                      )}
                    </div>
                    <span
                      className={`text-sm font-extrabold shrink-0 ${
                        writeEval.isPerfect ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {writeStrictMode === 'exact'
                        ? `${writeEval.ex.pct}%`
                        : `${writeEval.kw.pct}% (${writeEval.kw.hit.length}/${currentItem.keywords.length})`}
                    </span>
                  </div>

                  {/* Detailed Breakdown: Keywords OR Exact Words */}
                  {writeStrictMode === 'keywords' ? (
                    <div className="flex flex-wrap gap-1.5">
                      {writeEval.kw.hit.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300"
                        >
                          ✓ {kw}
                        </span>
                      ))}
                      {writeEval.kw.missed.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-300"
                        >
                          ✗ {kw}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap gap-1 text-xs leading-relaxed">
                        {writeEval.ex.wordResults.map((wr, idx) => (
                          <span
                            key={idx}
                            className={`rounded px-1.5 py-0.5 font-semibold ${
                              wr.matched
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-500/20 text-rose-700 dark:text-rose-300 underline decoration-rose-400'
                            }`}
                          >
                            {wr.word}
                          </span>
                        ))}
                      </div>
                      {writeEval.ex.extraWords > 0 && !writeEval.isPerfect && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-300">
                          {isEs
                            ? `Tip: escribiste ${writeEval.ex.extraWords} palabra(s) extra respecto a la frase exacta.`
                            : `Tip: you wrote ${writeEval.ex.extraWords} extra word(s) compared to the exact sentence.`}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Reference Definition */}
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                      {isEs ? 'Definición exacta a memorizar:' : 'Exact target definition:'}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {renderHighlightedDefinition(currentItem.definition, currentItem.keywords, true)}
                    </p>
                    {currentItem.subPoints && (
                      <ul className="space-y-1 pl-3 border-l-2 border-indigo-500/40 text-xs text-slate-600 dark:text-slate-300">
                        {currentItem.subPoints.map((sp, i) => (
                          <li key={i}>{sp}</li>
                        ))}
                      </ul>
                    )}
                    <p className="text-xs text-amber-600 dark:text-amber-300 font-semibold pt-1">
                      💡 {currentItem.memoryFormula}
                    </p>
                  </div>
                </div>

                {/* Locked vs Unlocked Navigation */}
                {!writeEval.isPerfect ? (
                  <div className="space-y-2.5">
                    <button
                      onClick={handleWriteRetry}
                      className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-3.5 px-4 text-sm font-bold text-white transition-colors shadow-lg shadow-rose-500/20"
                    >
                      🔁 {isEs ? 'Ocultar definición y escribir de nuevo' : 'Hide definition & rewrite from memory'}
                    </button>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <Lock className="h-3 w-3" />
                        <span>
                          {isEs
                            ? 'Avance normal bloqueado hasta lograr 100%.'
                            : 'Normal advance locked until 100%.'}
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
                      🔁 {isEs ? '¡100%! Practicar esta de nuevo' : '100%! Practice again'}
                    </button>
                    <button
                      onClick={() => {
                        setFocusedId(null);
                        setMode('list');
                      }}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {isEs ? '← Elegir otra definición' : '← Pick another definition'}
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
                        ? '✓ ¡100% Correcto! Siguiente Definición →'
                        : '✓ 100% Correct! Next Definition →'
                      : isEs
                      ? '✓ ¡Completaste todas al 100%! Volver al inicio ↺'
                      : '✓ All completed at 100%! Restart ↺'}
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
              {isEs ? '¿Reiniciar progreso de las Top 25?' : 'Reset Top 25 progress?'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEs
                ? 'Esto solo desmarca las 25 definiciones de este apartado (tu progreso del resto de la app no se toca).'
                : 'This only clears your checkmarks in this Top 25 section (your main app progress is untouched).'}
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
