export type AppTab = 'today' | 'tasks' | 'flashcards' | 'gratitude';

export type ThemeId = 'garden' | 'ocean' | 'night';

export type TaskCategory = 'morning' | 'health' | 'learning' | 'personal';

export interface DailyTask {
  id: string;
  title: string;
  category: TaskCategory;
  note?: string;
  time?: string;
  createdAt: number;
  /** Map of local date keys (YYYY-MM-DD) -> true when completed */
  completedDates: Record<string, boolean>;
}

export interface FlashcardWord {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningFa: string;
  tipFa: string;
  exampleEn: string;
  exampleFa: string;
  category: 'daily' | 'mindset' | 'work' | 'life' | 'custom';
  isCustom?: boolean;
}

export interface WordProgress {
  wordId: string;
  /** Leitner box: 1 (needs review) to 5 (mastered) */
  box: number;
  status: 'new' | 'review' | 'learned';
  reviewCount: number;
  lastReviewedDate?: string;
  learnedDate?: string;
}

export interface DailyWordState {
  dateKey: string;
  wordIds: string[];
  /** Word IDs marked as learned or reviewed in today's session */
  completedTodayIds: string[];
}

export interface JournalFolder {
  id: string;
  name: string;
  isDefault?: boolean;
}

export interface GratitudeNote {
  id: string;
  text: string;
  folderId: string;
  createdAt: number;
  updatedAt: number;
  dateKey: string;
}

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonPreference = 'auto' | SeasonId;

export interface AppSettings {
  theme: ThemeId;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM
  prayerText: string;
  prayerFontSize: number;
  sleepEnabled: boolean;
  sleepTimeoutSec: number;
  seasonPreference: SeasonPreference;
}

export interface AppData {
  tasks: DailyTask[];
  customWords: FlashcardWord[];
  wordProgress: Record<string, WordProgress>;
  dailyWords: DailyWordState;
  folders: JournalFolder[];
  notes: GratitudeNote[];
  settings: AppSettings;
}

export const TASK_CATEGORY_META: Record<
  TaskCategory,
  { label: string; colorVar: string; softBgVar: string; inkVar: string }
> = {
  morning: {
    label: 'صبحگاهی',
    colorVar: 'var(--accent-warm)',
    softBgVar: 'var(--accent-warm-soft)',
    inkVar: 'var(--accent-warm-ink)',
  },
  health: {
    label: 'تندرستی',
    colorVar: 'var(--accent-primary)',
    softBgVar: 'var(--accent-primary-soft)',
    inkVar: 'var(--accent-primary)',
  },
  learning: {
    label: 'یادگیری',
    colorVar: 'var(--accent-primary)',
    softBgVar: 'var(--accent-primary-soft)',
    inkVar: 'var(--accent-primary)',
  },
  personal: {
    label: 'شخصی',
    colorVar: 'var(--accent-rose)',
    softBgVar: 'var(--accent-rose-soft)',
    inkVar: 'var(--accent-rose-ink)',
  },
};

export const THEME_OPTIONS: {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
}[] = [
  {
    id: 'garden',
    name: 'باغ صبحگاهی',
    description: 'سبز مریم‌گلی، زرد عسلی و گل‌بهی ملایم',
    swatches: ['#f4f7f3', '#0f766e', '#c7770d'],
  },
  {
    id: 'ocean',
    name: 'نسیم دریایی',
    description: 'آبی اقیانوسی شفاف، فیروزه‌ای و کهربایی',
    swatches: ['#f2f6fa', '#0369a1', '#b4690e'],
  },
  {
    id: 'night',
    name: 'شب آرام',
    description: 'سبز یشمی تیره با درخشش نعنایی و طلایی',
    swatches: ['#0f1a18', '#2dd4bf', '#fbbf24'],
  },
];
