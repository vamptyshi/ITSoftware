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

export const Top25Page: React.FC = () => {
  const { lang } = useT();
  const isEs = lang === 'es';

  const [memorizedIds, setMemorizedIds] = useState<string[]>(() => loadMemorizedIds());
  const [mode, setMode] = useState<StudyMode>('list');
  const [priorityFilter, setPriorityFilter] = useState<Top25Priority | 'ALL'>('ALL');
  const [onlyPending, setOnlyPending] = useState(false);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memorizedIds));
    } catch {
      // ignore storage errors
    }
  }, [memorizedIds]);

  const memorizedSet = useMemo(() => new Set(memorizedIds), [memorizedIds]);

  const filteredItems = useMemo(() => {
    return TOP25_DEFINITIONS.filter((item) => {
      if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) return false;
      if (onlyPending && memorizedSet.has(item.id)) return false;
      return true;
    });
  }, [priorityFilter, onlyPending, memorizedSet]);

  // Rebuild interactive deck when filters or mode change
  useEffect(() => {
    setDeck(filteredItems);
    setDeckIndex(0);
    setCardFlipped(false);
    setBlankSubmitted(false);
    setWrittenText('');
    setWriteChecked(false);
  }, [priorityFilter, onlyPending, mode]);

  const currentItem = deck[deckIndex];

  // Reset blank inputs whenever current item changes
  useEffect(() => {
    if (currentItem) {
      setBlankInputs(currentItem.fillBlanks.map(() => ''));
      setBlankSubmitted(false);
      setWrittenText('');
      setWriteChecked(false);
      setCardFlipped(false);
      if (mode === 'blanks') {
        setTimeout(() => {
          blankInputRefs.current[0]?.focus();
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
    return evaluateKeywords(writtenText, currentItem.keywords);
  }, [currentItem, writeChecked, writtenText]);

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
                  onClick={() => setPriorityFilter(active ? 'ALL' : p.id)}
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
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as Top25Priority | 'ALL')}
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
              onChange={(e) => setOnlyPending(e.target.checked)}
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

                          <button
                            onClick={() => toggleMemorized(item.id)}
                            className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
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
            <div className="flex items-center gap-3">
              <button
                onClick={handleBlankSubmit}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white transition-colors"
              >
                {isEs ? 'Comprobar Respuesta' : 'Check Answer'}
              </button>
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
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 4: WRITE FROM MEMORY ==================== */}
      {mode === 'write' && currentItem && (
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
              {isEs ? 'Escribe la definición de memoria (en inglés)' : 'Write the definition from memory'}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {currentItem.term}
            </h2>
          </div>

          <textarea
            value={writtenText}
            onChange={(e) => setWrittenText(e.target.value)}
            disabled={writeChecked}
            rows={4}
            placeholder={
              isEs
                ? `Escribe en inglés la definición de "${currentItem.term}"...`
                : `Write the English definition of "${currentItem.term}"...`
            }
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          {!writeChecked ? (
            <button
              onClick={() => setWriteChecked(true)}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white transition-colors"
            >
              {isEs ? 'Comparar con la Definición Exacta' : 'Compare with Exact Definition'}
            </button>
          ) : (
            writeEval && (
              <div className="space-y-4 animate-fade-in">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d0e16] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isEs ? 'Cobertura de palabras clave' : 'Keyword Coverage'}
                    </span>
                    <span
                      className={`text-sm font-extrabold ${
                        writeEval.pct >= 75
                          ? 'text-emerald-500'
                          : writeEval.pct >= 45
                          ? 'text-amber-500'
                          : 'text-rose-500'
                      }`}
                    >
                      {writeEval.pct}% ({writeEval.hit.length}/{currentItem.keywords.length})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {writeEval.hit.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300"
                      >
                        ✓ {kw}
                      </span>
                    ))}
                    {writeEval.missed.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-300"
                      >
                        ✗ {kw}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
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

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      markMemorized(currentItem.id, false);
                      setWrittenText('');
                      setWriteChecked(false);
                    }}
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 py-3 text-xs sm:text-sm font-bold text-rose-500 dark:text-rose-300"
                  >
                    🔁 {isEs ? 'Intentar de nuevo' : 'Try again'}
                  </button>
                  <button
                    onClick={() => {
                      markMemorized(currentItem.id, true);
                      if (deckIndex + 1 < deck.length) setDeckIndex(deckIndex + 1);
                      else setDeckIndex(0);
                    }}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-xs sm:text-sm font-bold text-white"
                  >
                    ✓ {isEs ? '¡Dominada! Siguiente →' : 'Mastered! Next →'}
                  </button>
                </div>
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
