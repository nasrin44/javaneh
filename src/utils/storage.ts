import { VOCAB_BANK } from '../data/vocabBank';
import type {
  AppData,
  DailyTask,
  FlashcardWord,
  GratitudeNote,
  JournalFolder,
  WordProgress,
} from '../types';
import { getDateKey, getTodayKey } from './dateUtils';

const STORAGE_KEY = 'daftar-man-app-v1';

export const DEFAULT_PRAYER_TEXT = `خدایا شکرت برای امروز، برای نفسی که می‌کشم، برای سلامتی تنم و برای همه لحظه‌های کوچک و بزرگی که آرامش را به زندگی‌ام می‌آورند.

سپاسگزارم برای فرصتِ تازه یاد گرفتن، رشد کردن و مهربان بودن با خودم و دیگران. امروز با ذهنی روشن، دلی آرام و گام‌هایی پیوسته پیش می‌روم.

آرزو می‌کنم خیر، آرامش و برکت در زندگی همه مردم جریان داشته باشد.`;

export function getAllWords(data: AppData): FlashcardWord[] {
  return [...data.customWords, ...VOCAB_BANK];
}

/** Picks 5 words for the daily batch: words marked "یاد نگرفتم / دوباره بیاد" ALWAYS reappear first, then fresh unseen words */
export function pickDailyWordIds(
  allWords: FlashcardWord[],
  wordProgress: Record<string, WordProgress>,
  excludeIds: string[] = [],
  count = 5
): string[] {
  const excludeSet = new Set(excludeIds);

  // 1. Always bring back words explicitly marked to repeat (status === 'review')
  const repeatWords = allWords
    .filter((w) => wordProgress[w.id]?.status === 'review')
    .map((w) => w.id);

  // 2. Next pick completely unseen words (not learned, not excluded)
  const freshUnseen = allWords
    .filter(
      (w) =>
        !excludeSet.has(w.id) &&
        wordProgress[w.id]?.status !== 'learned' &&
        wordProgress[w.id]?.status !== 'review'
    )
    .map((w) => w.id);

  const picked: string[] = [];
  const pickedSet = new Set<string>();

  for (const id of [...repeatWords, ...freshUnseen]) {
    if (picked.length >= count) break;
    if (!pickedSet.has(id)) {
      picked.push(id);
      pickedSet.add(id);
    }
  }

  // 3. If fewer than count remain, fill from other non-learned words even if recently seen
  if (picked.length < count) {
    for (const w of allWords) {
      if (picked.length >= count) break;
      if (!pickedSet.has(w.id) && wordProgress[w.id]?.status !== 'learned') {
        picked.push(w.id);
        pickedSet.add(w.id);
      }
    }
  }

  // 4. Final fallback if almost all words are learned
  if (picked.length < Math.min(count, allWords.length)) {
    for (const w of allWords) {
      if (picked.length >= count) break;
      if (!pickedSet.has(w.id)) {
        picked.push(w.id);
        pickedSet.add(w.id);
      }
    }
  }
  return picked;
}

function createInitialSeedData(): AppData {
  const now = Date.now();
  const today = new Date();
  const todayKey = getDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = getDateKey(yesterday);
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(today.getDate() - 2);
  const twoDaysAgoKey = getDateKey(twoDaysAgo);

  const folders: JournalFolder[] = [
    { id: 'daily', name: 'شکرگزاری روزانه', isDefault: true },
    { id: 'morning', name: 'لحظه‌های صبحگاهی', isDefault: true },
    { id: 'joy', name: 'خاطرات شاد', isDefault: true },
  ];

  const tasks: DailyTask[] = [
    {
      id: 't-no-phone',
      title: 'تا یک ساعت بعد از بیداری بدون گوشی',
      category: 'morning',
      note: 'شروع روز با آرامش و بدون اخبار و شبکه‌های اجتماعی',
      time: '۰۷:۰۰',
      createdAt: now - 3 * 86400000,
      completedDates: { [twoDaysAgoKey]: true, [yesterdayKey]: true },
    },
    {
      id: 't-workout',
      title: 'ورزش یا پیاده‌روی روزانه',
      category: 'health',
      note: 'حداقل ۲۰ تا ۳۰ دقیقه تحرک باحال',
      time: '۰۷:۴۵',
      createdAt: now - 3 * 86400000,
      completedDates: { [yesterdayKey]: true },
    },
    {
      id: 't-water',
      title: 'نوشیدن یک لیوان آب پس از بیداری',
      category: 'health',
      note: 'تازه‌نفس کردن بدن در همان دقایق اول صبح',
      time: '۰۷:۰۵',
      createdAt: now - 2 * 86400000,
      completedDates: { [twoDaysAgoKey]: true, [yesterdayKey]: true, [todayKey]: true },
    },
    {
      id: 't-english',
      title: 'یادگیری ۵ کلمه انگلیسی امروز',
      category: 'learning',
      note: 'مرور فلش‌کارت‌های پشت و رو با روش تیک‌ایت',
      time: '۲۰:۳۰',
      createdAt: now - 2 * 86400000,
      completedDates: { [yesterdayKey]: true },
    },
    {
      id: 't-gratitude',
      title: 'نوشتن ۳ مورد شکرگزاری امروز',
      category: 'personal',
      note: 'حتی اتفاق‌های خیلی کوچک و دلگرم‌کننده',
      time: '۲۱:۳۰',
      createdAt: now - 2 * 86400000,
      completedDates: { [twoDaysAgoKey]: true, [yesterdayKey]: true },
    },
  ];

  const notes: GratitudeNote[] = [
    {
      id: 'n-welcome-1',
      text: 'امروز برای نور ملایم صبح، یک فنجان چای گرم و تصمیمم برای ساختن عادت‌های آرام و سالم شکرگزارم.',
      folderId: 'morning',
      createdAt: now - 3600000,
      updatedAt: now - 3600000,
      dateKey: todayKey,
    },
    {
      id: 'n-welcome-2',
      text: 'از سلامتی خودم، گفت‌وگوی خوب با خانواده و چند دقیقه آرامش شبانه سپاسگزارم.',
      folderId: 'daily',
      createdAt: now - 86400000,
      updatedAt: now - 86400000,
      dateKey: yesterdayKey,
    },
  ];

  const initialWordIds = pickDailyWordIds(VOCAB_BANK, {}, [], 5);

  return {
    tasks,
    customWords: [],
    wordProgress: {},
    dailyWords: {
      dateKey: todayKey,
      wordIds: initialWordIds,
      completedTodayIds: [],
    },
    folders,
    notes,
    settings: {
      theme: 'garden',
      reminderEnabled: false,
      reminderTime: '21:00',
      prayerText: DEFAULT_PRAYER_TEXT,
      prayerFontSize: 18,
      sleepEnabled: true,
      sleepTimeoutSec: 20,
      seasonPreference: 'auto',
    },
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialSeedData();
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const seed = createInitialSeedData();
    const merged: AppData = {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
      wordProgress: parsed.wordProgress && typeof parsed.wordProgress === 'object' ? parsed.wordProgress : {},
      dailyWords:
        parsed.dailyWords && Array.isArray(parsed.dailyWords.wordIds)
          ? parsed.dailyWords
          : seed.dailyWords,
      folders: Array.isArray(parsed.folders) && parsed.folders.length > 0 ? parsed.folders : seed.folders,
      notes: Array.isArray(parsed.notes) ? parsed.notes : seed.notes,
      settings: {
        theme: parsed.settings?.theme ?? seed.settings.theme,
        reminderEnabled: parsed.settings?.reminderEnabled ?? false,
        reminderTime: parsed.settings?.reminderTime ?? '21:00',
        prayerText: parsed.settings?.prayerText || DEFAULT_PRAYER_TEXT,
        prayerFontSize: parsed.settings?.prayerFontSize ?? 18,
        sleepEnabled: parsed.settings?.sleepEnabled ?? true,
        sleepTimeoutSec: parsed.settings?.sleepTimeoutSec ?? 20,
        seasonPreference: parsed.settings?.seasonPreference ?? 'auto',
      },
    };

    // Roll over daily 5 English words automatically when a new day starts
    const todayKey = getTodayKey();
    if (merged.dailyWords.dateKey !== todayKey || merged.dailyWords.wordIds.length === 0) {
      const allWords = getAllWords(merged);
      merged.dailyWords = {
        dateKey: todayKey,
        wordIds: pickDailyWordIds(allWords, merged.wordProgress, merged.dailyWords.wordIds, 5),
        completedTodayIds: [],
      };
    }

    return merged;
  } catch {
    return createInitialSeedData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function exportAppBackup(data: AppData): void {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daftar-man-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedBackup(rawJson: string): AppData | null {
  try {
    const parsed = JSON.parse(rawJson);
    const candidate = parsed?.data ?? parsed;
    if (!candidate || typeof candidate !== 'object') return null;
    if (!Array.isArray(candidate.tasks) && !Array.isArray(candidate.notes)) return null;

    const seed = createInitialSeedData();
    const todayKey = getTodayKey();
    const customWords: FlashcardWord[] = Array.isArray(candidate.customWords)
      ? candidate.customWords
      : [];
    const wordProgress: Record<string, WordProgress> =
      candidate.wordProgress && typeof candidate.wordProgress === 'object'
        ? candidate.wordProgress
        : {};

    return {
      tasks: Array.isArray(candidate.tasks) ? candidate.tasks : seed.tasks,
      customWords,
      wordProgress,
      dailyWords:
        candidate.dailyWords && Array.isArray(candidate.dailyWords.wordIds)
          ? candidate.dailyWords
          : {
              dateKey: todayKey,
              wordIds: pickDailyWordIds([...customWords, ...VOCAB_BANK], wordProgress, [], 5),
              completedTodayIds: [],
            },
      folders:
        Array.isArray(candidate.folders) && candidate.folders.length > 0
          ? candidate.folders
          : seed.folders,
      notes: Array.isArray(candidate.notes) ? candidate.notes : [],
      settings: {
        theme: candidate.settings?.theme ?? seed.settings.theme,
        reminderEnabled: Boolean(candidate.settings?.reminderEnabled),
        reminderTime: candidate.settings?.reminderTime ?? '21:00',
        prayerText: candidate.settings?.prayerText || DEFAULT_PRAYER_TEXT,
        prayerFontSize: Number(candidate.settings?.prayerFontSize) || 18,
        sleepEnabled: candidate.settings?.sleepEnabled ?? true,
        sleepTimeoutSec: Number(candidate.settings?.sleepTimeoutSec) || 20,
        seasonPreference: candidate.settings?.seasonPreference ?? 'auto',
      },
    };
  } catch {
    return null;
  }
}

export function speakEnglishWord(word: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully skip if speech synthesis unavailable
  }
}
