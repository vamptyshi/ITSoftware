import React, { useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { AppStoreProvider, useAppStore } from './store/useAppStore';
import { Sidebar } from './components/Sidebar';
import { PracticeConfig, PracticeSession } from './components/PracticeSession';
import { Dashboard } from './pages/Dashboard';
import { StudyHub } from './pages/StudyHub';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { DefinitionsPage } from './pages/DefinitionsPage';
import { Top25Page } from './pages/Top25Page';
import { Top15ShortAnswersPage } from './pages/Top15ShortAnswersPage';
import { MistakesPage } from './pages/MistakesPage';
import { WeakTopicsPage } from './pages/WeakTopicsPage';
import { ExamSimulatorPage } from './pages/ExamSimulatorPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NavSection } from './types';
import { ALL_QUESTIONS } from './data/questions';
import { isDueForReview } from './utils/srs';

const AppShell: React.FC = () => {
  const { store } = useAppStore();
  const [section, setSection] = useState<NavSection>('dashboard');
  const [activePractice, setActivePractice] = useState<PracticeConfig | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { mistakeCount, dueCount } = useMemo(() => {
    let m = 0;
    let d = 0;
    ALL_QUESTIONS.forEach((q) => {
      const p = store.progress[q.id];
      if (p) {
        if (p.incorrectCount > 0 && p.mastery !== 'mastered') m += 1;
        if (isDueForReview(p)) d += 1;
      }
    });
    return { mistakeCount: m, dueCount: d };
  }, [store.progress]);

  const hideSidebar = Boolean(activePractice && store.settings.focusMode);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#09090f] text-slate-900 dark:text-slate-100">
      {!hideSidebar && (
        <Sidebar
          active={section}
          onSelect={(s) => {
            setActivePractice(null);
            setSection(s);
          }}
          mistakeCount={mistakeCount}
          dueCount={dueCount}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        {!hideSidebar && (
          <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] bg-white/90 dark:bg-[#0d0e16]/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              IT PM Exam Trainer
            </span>
            <span className="w-9" />
          </header>
        )}

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {activePractice ? (
            <PracticeSession
              config={activePractice}
              onExit={() => setActivePractice(null)}
            />
          ) : (
            <>
              {section === 'dashboard' && (
                <Dashboard
                  onNavigate={setSection}
                  onStartPractice={(cfg) => setActivePractice(cfg)}
                />
              )}
              {section === 'study' && (
                <StudyHub onStartPractice={(cfg) => setActivePractice(cfg)} />
              )}
              {section === 'flashcards' && <FlashcardsPage />}
              {section === 'definitions' && (
                <DefinitionsPage onStartPractice={(cfg) => setActivePractice(cfg)} />
              )}
              {section === 'top25' && <Top25Page />}
              {section === 'top15-sa' && <Top15ShortAnswersPage />}
              {section === 'mistakes' && (
                <MistakesPage onStartPractice={(cfg) => setActivePractice(cfg)} />
              )}
              {section === 'weak-topics' && (
                <WeakTopicsPage onStartPractice={(cfg) => setActivePractice(cfg)} />
              )}
              {section === 'exam' && <ExamSimulatorPage />}
              {section === 'glossary' && <GlossaryPage />}
              {section === 'statistics' && <StatisticsPage />}
              {section === 'settings' && <SettingsPage />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppStoreProvider>
      <AppShell />
    </AppStoreProvider>
  );
}

export default App;
