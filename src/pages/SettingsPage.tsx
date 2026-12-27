import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  FastForward,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useT } from '../utils/i18n';

export const SettingsPage: React.FC = () => {
  const {
    store,
    updateSettings,
    advanceDueReviews,
    exportJSON,
    importJSON,
    resetAllProgress,
  } = useAppStore();
  const { t, lang } = useT();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [intervalsText, setIntervalsText] = useState(
    store.settings.srsIntervalsMinutes.join(', ')
  );
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveIntervals = () => {
    const parsed = intervalsText
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0);
    if (parsed.length === 0) {
      setStatusMsg({
        type: 'err',
        text:
          lang === 'es'
            ? 'Ingresa minutos positivos separados por comas (ej. 10, 60, 240, 720, 1440).'
            : 'Enter positive minute values separated by commas (e.g. 10, 60, 240, 720, 1440).',
      });
      return;
    }
    updateSettings({ srsIntervalsMinutes: parsed });
    setStatusMsg({
      type: 'ok',
      text:
        lang === 'es'
          ? `Intervalos SRS guardados: ${parsed.join(', ')} minutos.`
          : `SRS intervals saved: ${parsed.join(', ')} minutes.`,
    });
  };

  const handleExport = () => {
    const blob = new Blob([exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `it-pm-trainer-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({
      type: 'ok',
      text: lang === 'es' ? 'Progreso exportado a JSON correctamente.' : 'Progress exported to JSON successfully.',
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJSON(String(reader.result ?? ''));
      if (res.ok) {
        setStatusMsg({
          type: 'ok',
          text: lang === 'es' ? '¡Progreso importado correctamente!' : 'Progress imported successfully!',
        });
      } else {
        setStatusMsg({ type: 'err', text: res.error ?? 'Import failed.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('settings_title')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings_sub')}</p>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-500'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Language Selector */}
      <div className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-[#12131f] p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Languages className="h-4 w-4 text-indigo-400" />
          <span>{t('language_label')} / Idioma</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => updateSettings({ language: 'es' })}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
              lang === 'es'
                ? 'border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🇪🇸 Español (Interfaz en español)
          </button>
          <button
            onClick={() => updateSettings({ language: 'en' })}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
              lang === 'en'
                ? 'border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🇬🇧 English (English interface)
          </button>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {t('language_exam_note')}
        </p>
      </div>

      {/* General Preferences */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {t('preferences_title')}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('daily_goal_label')}
            </label>
            <input
              type="number"
              min={5}
              max={300}
              value={store.settings.dailyGoal}
              onChange={(e) =>
                updateSettings({ dailyGoal: Math.max(5, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('exam_date_label')}
            </label>
            <input
              type="text"
              value={store.settings.examDateISO}
              onChange={(e) => updateSettings({ examDateISO: e.target.value })}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={() =>
              updateSettings({ theme: store.settings.theme === 'dark' ? 'light' : 'dark' })
            }
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {store.settings.theme === 'dark' ? (
              <Moon className="h-4 w-4 text-indigo-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
            <span>
              {t('theme_label')}: {store.settings.theme === 'dark' ? t('dark_mode') : t('light_mode')}
            </span>
          </button>

          <button
            onClick={() => updateSettings({ soundEnabled: !store.settings.soundEnabled })}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {store.settings.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span>
              {t('sounds_label')}: {store.settings.soundEnabled ? t('on') : t('off')}
            </span>
          </button>

          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={store.settings.partialCreditInPractice}
              onChange={(e) =>
                updateSettings({ partialCreditInPractice: e.target.checked })
              }
              className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{t('partial_credit_toggle')}</span>
          </label>
        </div>
      </div>

      {/* SRS */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('srs_title')}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t('srs_desc')}</p>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={intervalsText}
            onChange={(e) => setIntervalsText(e.target.value)}
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d0e16] px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
          />
          <button
            onClick={handleSaveIntervals}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            {t('save_intervals')}
          </button>
        </div>

        <button
          onClick={() => {
            advanceDueReviews();
            setStatusMsg({
              type: 'ok',
              text:
                lang === 'es'
                  ? 'Todas las preguntas estudiadas no dominadas están ahora listas para repasar.'
                  : 'All non-mastered studied questions are now marked Due for Review immediately.',
            });
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300 transition-colors"
        >
          <FastForward className="h-3.5 w-3.5" />
          <span>{t('advance_reviews')}</span>
        </button>
      </div>

      {/* Backup & Reset */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('data_title')}</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <Download className="h-4 w-4 text-indigo-400" />
            <span>{t('export_json')}</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <Upload className="h-4 w-4 text-emerald-400" />
            <span>{t('import_json')}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-500"
          >
            <Trash2 className="h-4 w-4" />
            <span>{t('reset_progress')}</span>
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12131f] p-6 space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {t('reset_modal_title')}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('reset_modal_desc')}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t('cancel')}
              </button>
              <button
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                  setStatusMsg({
                    type: 'ok',
                    text:
                      lang === 'es'
                        ? 'Todo el progreso fue reiniciado a 0%.'
                        : 'All progress has been reset to 0%.',
                  });
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                {t('confirm_reset')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
