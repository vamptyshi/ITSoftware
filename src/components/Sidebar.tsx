import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  PenTool,
  AlertCircle,
  TrendingDown,
  FileCheck2,
  BookMarked,
  BarChart3,
  Settings,
  Sun,
  Moon,
  X,
  GraduationCap,
  Languages,
  Flame,
  FileText,
} from 'lucide-react';
import { NavSection } from '../types';
import { useAppStore } from '../store/useAppStore';
import { TranslationKey, useT } from '../utils/i18n';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  mistakeCount: number;
  dueCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', labelKey: 'nav_dashboard', icon: LayoutDashboard },
  { id: 'study', labelKey: 'nav_study', icon: BookOpen },
  { id: 'flashcards', labelKey: 'nav_flashcards', icon: Layers },
  { id: 'definitions', labelKey: 'nav_definitions', icon: PenTool },
  { id: 'top25', labelKey: 'nav_top25', icon: Flame },
  { id: 'top15-sa', labelKey: 'nav_top15_sa', icon: FileText },
  { id: 'mistakes', labelKey: 'nav_mistakes', icon: AlertCircle },
  { id: 'weak-topics', labelKey: 'nav_weak_topics', icon: TrendingDown },
  { id: 'exam', labelKey: 'nav_exam', icon: FileCheck2 },
  { id: 'glossary', labelKey: 'nav_glossary', icon: BookMarked },
  { id: 'statistics', labelKey: 'nav_statistics', icon: BarChart3 },
  { id: 'settings', labelKey: 'nav_settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  active,
  onSelect,
  mistakeCount,
  dueCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const { store, updateSettings } = useAppStore();
  const { t, lang } = useT();
  const isDark = store.settings.theme === 'dark';

  const content = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0d0e16] border-r border-slate-200 dark:border-slate-800/80">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/20">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              IT PM Trainer
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              SCUT · Shin · 2026
            </div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-500 dark:text-indigo-400' : ''}`} />
                <span>{t(item.labelKey)}</span>
              </span>
              {item.id === 'top25' && (
                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-500 dark:text-rose-400">
                  25
                </span>
              )}
              {item.id === 'top15-sa' && (
                <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold text-violet-500 dark:text-violet-400">
                  15
                </span>
              )}
              {item.id === 'mistakes' && mistakeCount > 0 && (
                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-500 dark:text-rose-400">
                  {mistakeCount}
                </span>
              )}
              {item.id === 'dashboard' && dueCount > 0 && (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  {dueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 space-y-1">
        {/* Instant ES / EN Language Switcher */}
        <button
          onClick={() => updateSettings({ language: lang === 'es' ? 'en' : 'es' })}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <Languages className="h-4 w-4 text-indigo-400" />
            <span>{lang === 'es' ? 'Idioma: Español' : 'Language: English'}</span>
          </span>
          <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-500 dark:text-indigo-300">
            {lang === 'es' ? 'ES → EN' : 'EN → ES'}
          </span>
        </button>

        {/* Dark / Light Theme Switcher */}
        <button
          onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? <Moon className="h-4 w-4 text-indigo-400" /> : <Sun className="h-4 w-4 text-amber-500" />}
            <span>{isDark ? t('dark_mode') : t('light_mode')}</span>
          </span>
          <span className="text-[10px] uppercase tracking-wider opacity-60">{t('switch')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{content}</div>
        </div>
      )}
    </>
  );
};
