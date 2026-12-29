import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DailyTasksView } from './components/DailyTasksView';
import { FlashcardsView } from './components/FlashcardsView';
import { GratitudeView } from './components/GratitudeView';
import {
  SeasonalSleepOverlay,
  type OverlayLaunchMode,
} from './components/SeasonalSleepOverlay';
import { SettingsModal } from './components/SettingsModal';
import { TodayView } from './components/TodayView';
import { TopNav } from './components/TopNav';
import type {
  AppData,
  AppTab,
  FlashcardWord,
  GratitudeNote,
  SeasonPreference,
  TaskCategory,
  ThemeId,
} from './types';
import { getTodayKey } from './utils/dateUtils';
import {
  exportAppBackup,
  getAllWords,
  loadAppData,
  parseImportedBackup,
  pickDailyWordIds,
  saveAppData,
} from './utils/storage';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [overlayMode, setOverlayMode] = useState<OverlayLaunchMode | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const lastReminderDateRef = useRef<string | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist every update to localStorage
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Apply selected theme palette & dark variant class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', data.settings.theme);
    if (data.settings.theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  // Optional open-tab reminder check
  useEffect(() => {
    if (!data.settings.reminderEnabled) return;
    const check = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayKey = getTodayKey();
      if (currentHHMM === data.settings.reminderTime && lastReminderDateRef.current !== todayKey) {
        lastReminderDateRef.current = todayKey;
        const msg = 'وقت مرور عادت‌ها، ۵ کلمه انگلیسی و شکرگزاری امروز است.';
        showToast(msg);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('دفتر من', { body: msg });
          } catch {
            // Ignore notification errors inside sandboxed frames
          }
        }
      }
    };
    const interval = window.setInterval(check, 20000);
    return () => window.clearInterval(interval);
  }, [data.settings.reminderEnabled, data.settings.reminderTime, showToast]);

  const openSeasonalOverlay = useCallback((mode: OverlayLaunchMode) => {
    setOverlayMode(mode);
  }, []);

  const closeSeasonalOverlay = useCallback(() => {
    setOverlayMode(null);
  }, []);

  // Automatic idle sleep timer (resets on typing, clicks, taps, scrolls, or pointer movement)
  useEffect(() => {
    if (!data.settings.sleepEnabled || overlayMode !== null || settingsOpen) {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }

    const delayMs = Math.max(5, data.settings.sleepTimeoutSec) * 1000;
    const resetTimer = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        openSeasonalOverlay('sleep');
      }, delayMs);
    };

    resetTimer();
    const events: (keyof WindowEventMap)[] = [
      'keydown',
      'input',
      'pointerdown',
      'touchstart',
      'wheel',
      'mousemove',
    ];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [data.settings.sleepEnabled, data.settings.sleepTimeoutSec, overlayMode, settingsOpen, openSeasonalOverlay]);

  // Any keypress wakes auto-sleep mode; Escape also exits play mode cleanly
  useEffect(() => {
    if (overlayMode === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSeasonalOverlay();
        return;
      }
      if (overlayMode === 'sleep') {
        if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
        closeSeasonalOverlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlayMode, closeSeasonalOverlay]);

  const allWords = useMemo(() => getAllWords(data), [data]);

  // --- Task Handlers ---
  const handleToggleTask = useCallback((taskId: string, dateKey: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextDates = { ...task.completedDates };
        if (nextDates[dateKey]) {
          delete nextDates[dateKey];
        } else {
          nextDates[dateKey] = true;
        }
        return { ...task, completedDates: nextDates };
      }),
    }));
  }, []);

  const handleAddTask = useCallback(
    (payload: { title: string; category: TaskCategory; time?: string; note?: string }) => {
      setData((prev) => ({
        ...prev,
        tasks: [
          {
            id: makeId('t'),
            title: payload.title,
            category: payload.category,
            time: payload.time,
            note: payload.note,
            createdAt: Date.now(),
            completedDates: {},
          },
          ...prev.tasks,
        ],
      }));
      showToast('تسک روزانه جدید اضافه شد.');
    },
    [showToast]
  );

  const handleUpdateTask = useCallback(
    (
      taskId: string,
      payload: { title: string; category: TaskCategory; time?: string; note?: string }
    ) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...payload } : t)),
      }));
      showToast('تغییرات تسک ذخیره شد.');
    },
    [showToast]
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      showToast('تسک حذف شد.');
    },
    [showToast]
  );

  // --- Flashcard Handlers ---
  const handleMarkWord = useCallback(
    (wordId: string, outcome: 'learned' | 'review') => {
      const todayKey = getTodayKey();
      setData((prev) => {
        const existing = prev.wordProgress[wordId];
        const nextBox =
          outcome === 'learned' ? Math.min(5, (existing?.box ?? 1) + 1) : 1;
        const nextProgress = {
          ...prev.wordProgress,
          [wordId]: {
            wordId,
            box: nextBox,
            status: outcome,
            reviewCount: (existing?.reviewCount ?? 0) + 1,
            lastReviewedDate: todayKey,
            learnedDate: outcome === 'learned' ? todayKey : existing?.learnedDate,
          },
        };

        const isTodayWord = prev.dailyWords.wordIds.includes(wordId);
        const nextCompleted =
          isTodayWord && !prev.dailyWords.completedTodayIds.includes(wordId)
            ? [...prev.dailyWords.completedTodayIds, wordId]
            : prev.dailyWords.completedTodayIds;

        return {
          ...prev,
          wordProgress: nextProgress,
          dailyWords: {
            ...prev.dailyWords,
            completedTodayIds: nextCompleted,
          },
        };
      });
      showToast(
        outcome === 'learned'
          ? 'به پوشه یادگرفته‌ها رفت تا بعداً مرور کنی.'
          : 'در صف تکرار قرار گرفت و در کلمات جدید دوباره می‌آید.'
      );
    },
    [showToast]
  );

  const handleRefreshDailyFive = useCallback(() => {
    setData((prev) => {
      const pool = getAllWords(prev);
      const nextIds = pickDailyWordIds(
        pool,
        prev.wordProgress,
        prev.dailyWords.wordIds,
        5
      );
      return {
        ...prev,
        dailyWords: {
          dateKey: getTodayKey(),
          wordIds: nextIds,
          completedTodayIds: [],
        },
      };
    });
    showToast('۵ کلمه جدید برای امروز آماده شد.');
  }, [showToast]);

  const handleAddCustomWord = useCallback(
    (payload: Omit<FlashcardWord, 'id' | 'isCustom' | 'category'>) => {
      const newWord: FlashcardWord = {
        ...payload,
        id: makeId('cw'),
        category: 'custom',
        isCustom: true,
      };
      setData((prev) => {
        const updatedWordIds = [newWord.id, ...prev.dailyWords.wordIds].slice(0, 5);
        return {
          ...prev,
          customWords: [newWord, ...prev.customWords],
          dailyWords: {
            ...prev.dailyWords,
            wordIds: updatedWordIds,
          },
        };
      });
      showToast('کلمه دلخواه به کارت‌های امروز اضافه شد.');
    },
    [showToast]
  );

  const handleDeleteCustomWord = useCallback(
    (wordId: string) => {
      setData((prev) => {
        const nextCustom = prev.customWords.filter((w) => w.id !== wordId);
        const nextProgress = { ...prev.wordProgress };
        delete nextProgress[wordId];
        const remainingIds = prev.dailyWords.wordIds.filter((id) => id !== wordId);
        const nextCompleted = prev.dailyWords.completedTodayIds.filter((id) => id !== wordId);
        const pool = [...nextCustom, ...getAllWords({ ...prev, customWords: [] })].filter(
          (w, i, arr) => arr.findIndex((x) => x.id === w.id) === i
        );
        const refilled =
          remainingIds.length < 5
            ? [
                ...remainingIds,
                ...pickDailyWordIds(pool, nextProgress, remainingIds, 5 - remainingIds.length),
              ]
            : remainingIds;
        return {
          ...prev,
          customWords: nextCustom,
          wordProgress: nextProgress,
          dailyWords: {
            ...prev.dailyWords,
            wordIds: refilled,
            completedTodayIds: nextCompleted,
          },
        };
      });
      showToast('کلمه دلخواه حذف شد.');
    },
    [showToast]
  );

  // --- Gratitude Handlers ---
  const handleAddNote = useCallback(
    (text: string, folderId: string): GratitudeNote => {
      const now = Date.now();
      const note: GratitudeNote = {
        id: makeId('n'),
        text,
        folderId,
        createdAt: now,
        updatedAt: now,
        dateKey: getTodayKey(),
      };
      setData((prev) => ({
        ...prev,
        notes: [note, ...prev.notes],
      }));
      showToast('یادداشت شکرگزاری ثبت شد.');
      return note;
    },
    [showToast]
  );

  const handleUpdateNote = useCallback(
    (id: string, text: string, folderId: string) => {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id ? { ...n, text, folderId, updatedAt: Date.now() } : n
        ),
      }));
      showToast('یادداشت ویرایش شد.');
    },
    [showToast]
  );

  const handleDeleteNotes = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      setData((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => !idSet.has(n.id)),
      }));
      showToast(ids.length > 1 ? 'یادداشت‌های انتخاب‌شده حذف شدند.' : 'یادداشت حذف شد.');
    },
    [showToast]
  );

  const handleMoveNotes = useCallback(
    (ids: string[], targetFolderId: string) => {
      const idSet = new Set(ids);
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          idSet.has(n.id) ? { ...n, folderId: targetFolderId } : n
        ),
      }));
      showToast('یادداشت‌ها به پوشه جدید منتقل شدند.');
    },
    [showToast]
  );

  const handleAddFolder = useCallback(
    (name: string) => {
      setData((prev) => ({
        ...prev,
        folders: [...prev.folders, { id: makeId('f'), name }],
      }));
      showToast('پوشه جدید ساخته شد.');
    },
    [showToast]
  );

  const handleDeleteFolder = useCallback(
    (id: string) => {
      setData((prev) => {
        const fallbackId = prev.folders.find((f) => f.id !== id)?.id ?? 'daily';
        return {
          ...prev,
          folders: prev.folders.filter((f) => f.id !== id),
          notes: prev.notes.map((n) =>
            n.folderId === id ? { ...n, folderId: fallbackId } : n
          ),
        };
      });
      showToast('پوشه حذف شد.');
    },
    [showToast]
  );

  const handleUpdatePrayer = useCallback((prayerText: string, prayerFontSize: number) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, prayerText, prayerFontSize },
    }));
  }, []);

  // --- Settings Handlers ---
  const handleChangeTheme = useCallback((theme: ThemeId) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  }, []);

  const handleUpdateReminder = useCallback((reminderEnabled: boolean, reminderTime: string) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, reminderEnabled, reminderTime },
    }));
  }, []);

  const handleUpdateSleep = useCallback(
    (payload: {
      sleepEnabled?: boolean;
      sleepTimeoutSec?: number;
      seasonPreference?: SeasonPreference;
    }) => {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...payload },
      }));
    },
    []
  );

  const handleImportBackup = useCallback(
    (rawJson: string): boolean => {
      const parsed = parseImportedBackup(rawJson);
      if (!parsed) return false;
      setData(parsed);
      showToast('پشتیبان با موفقیت بازیابی شد.');
      return true;
    },
    [showToast]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-12 lg:px-8">
        {activeTab === 'today' && (
          <TodayView
            tasks={data.tasks}
            allWords={allWords}
            dailyWords={data.dailyWords}
            wordProgress={data.wordProgress}
            notes={data.notes}
            onToggleTask={handleToggleTask}
            onAddQuickNote={(text) => handleAddNote(text, data.folders[0]?.id ?? 'daily')}
            onNavigate={setActiveTab}
            onMarkWord={handleMarkWord}
          />
        )}

        {activeTab === 'tasks' && (
          <DailyTasksView
            tasks={data.tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsView
            allWords={allWords}
            dailyWords={data.dailyWords}
            wordProgress={data.wordProgress}
            onMarkWord={handleMarkWord}
            onRefreshDailyFive={handleRefreshDailyFive}
            onAddCustomWord={handleAddCustomWord}
            onDeleteCustomWord={handleDeleteCustomWord}
          />
        )}

        {activeTab === 'gratitude' && (
          <GratitudeView
            notes={data.notes}
            folders={data.folders}
            prayerText={data.settings.prayerText}
            prayerFontSize={data.settings.prayerFontSize}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNotes={handleDeleteNotes}
            onMoveNotes={handleMoveNotes}
            onAddFolder={handleAddFolder}
            onDeleteFolder={handleDeleteFolder}
            onUpdatePrayer={handleUpdatePrayer}
            onTriggerSleep={() => openSeasonalOverlay('play')}
          />
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        settings={data.settings}
        onClose={() => setSettingsOpen(false)}
        onChangeTheme={handleChangeTheme}
        onUpdateReminder={handleUpdateReminder}
        onUpdateSleep={handleUpdateSleep}
        onPreviewSleep={() => openSeasonalOverlay('play')}
        onExportBackup={() => exportAppBackup(data)}
        onImportBackup={handleImportBackup}
      />

      {overlayMode !== null && (
        <SeasonalSleepOverlay
          mode={overlayMode}
          notes={data.notes}
          folders={data.folders}
          seasonPreference={data.settings.seasonPreference}
          onChangeSeasonPreference={(pref) => handleUpdateSleep({ seasonPreference: pref })}
          onExit={closeSeasonalOverlay}
        />
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-2xl px-5 py-2.5 text-xs font-semibold shadow-lg md:bottom-6 animate-fade-rise"
          style={{
            backgroundColor: 'var(--text-primary)',
            color: 'var(--bg-surface)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
