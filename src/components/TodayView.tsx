import { ArrowLeft, Check, RotateCw, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AppTab,
  DailyTask,
  DailyWordState,
  FlashcardWord,
  GratitudeNote,
  WordProgress,
} from '../types';
import {
  computeStreak,
  formatJalaliFull,
  getPersianGreeting,
  getTodayKey,
  toPersianDigits,
} from '../utils/dateUtils';
import { speakEnglishWord } from '../utils/storage';
import { ProgressRing } from './ProgressRing';

const HERO_IMG = '/src/assets/images/morning_garden_hero_1798536097396.jpg';

interface TodayViewProps {
  tasks: DailyTask[];
  allWords: FlashcardWord[];
  dailyWords: DailyWordState;
  wordProgress: Record<string, WordProgress>;
  notes: GratitudeNote[];
  onToggleTask: (taskId: string, dateKey: string) => void;
  onAddQuickNote: (text: string) => void;
  onNavigate: (tab: AppTab) => void;
  onMarkWord: (wordId: string, outcome: 'learned' | 'review') => void;
}

export function TodayView({
  tasks,
  allWords,
  dailyWords,
  wordProgress,
  notes,
  onToggleTask,
  onAddQuickNote,
  onNavigate,
  onMarkWord,
}: TodayViewProps) {
  const todayKey = getTodayKey();
  const [heroError, setHeroError] = useState(false);
  const [quickNote, setQuickNote] = useState('');
  const [miniFlipped, setMiniFlipped] = useState(false);

  const completedTodayTasks = useMemo(
    () => tasks.filter((t) => Boolean(t.completedDates[todayKey])).length,
    [tasks, todayKey]
  );

  const activeStreak = useMemo(() => {
    const activeDates = new Set<string>();
    tasks.forEach((t) => {
      Object.entries(t.completedDates).forEach(([k, done]) => {
        if (done) activeDates.add(k);
      });
    });
    notes.forEach((n) => activeDates.add(n.dateKey));
    return computeStreak(activeDates);
  }, [tasks, notes]);

  const learnedWordsCount = useMemo(
    () => Object.values(wordProgress).filter((p) => p.status === 'learned').length,
    [wordProgress]
  );

  const wordMap = useMemo(() => {
    const map = new Map<string, FlashcardWord>();
    allWords.forEach((w) => map.set(w.id, w));
    return map;
  }, [allWords]);

  const todayWords = useMemo(
    () => dailyWords.wordIds.map((id) => wordMap.get(id)).filter(Boolean) as FlashcardWord[],
    [dailyWords.wordIds, wordMap]
  );

  const completedWordsToday = dailyWords.wordIds.filter((id) =>
    dailyWords.completedTodayIds.includes(id)
  ).length;

  const featuredWord =
    todayWords.find((w) => !dailyWords.completedTodayIds.includes(w.id)) ?? todayWords[0];

  const todayNotesCount = useMemo(
    () => notes.filter((n) => n.dateKey === todayKey).length,
    [notes, todayKey]
  );

  const handleQuickGratitude = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickNote.trim();
    if (!trimmed) return;
    onAddQuickNote(trimmed);
    setQuickNote('');
  };

  return (
    <div className="space-y-6 animate-fade-rise">
      {/* Hero Banner */}
      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-6">
            <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
              {formatJalaliFull(todayKey)}
            </p>
            <h1
              className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
            >
              {getPersianGreeting()}! یک روز آرام و پربار بسازیم
            </h1>
            <p className="max-w-lg text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              تسک‌های روزانه‌ات را تیک بزن، پنج کلمه انگلیسی تازه با کارت پشت و رو یاد بگیر و چند
              سطر شکرگزاری بنویس تا ذهنت سبک و منظم بماند.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-5 text-sm font-semibold transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                <span>ادامه برنامه امروز</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--accent-warm-soft)',
                  color: 'var(--accent-warm-ink)',
                }}
              >
                <span>مرور ۵ کلمه انگلیسی</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[210px] lg:col-span-6 lg:min-h-[290px]">
            {!heroError ? (
              <img
                src={HERO_IMG}
                alt="میز صبحگاهی آفتابی با چای ایرانی، دفترچه و برگ‌های زیتون"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center p-8"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-primary-soft), var(--accent-warm-soft))',
                }}
              />
            )}
          </div>
        </div>
      </section>

      {/* Quiet Unboxed Progress Strip */}
      <section className="surface-card grid grid-cols-2 divide-y rounded-3xl sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="p-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            تسک‌های امروز
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {toPersianDigits(completedTodayTasks)} از {toPersianDigits(tasks.length)}
          </p>
        </div>
        <div className="p-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            زنجیره تداوم
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums" style={{ color: 'var(--accent-warm-ink)' }}>
            {toPersianDigits(activeStreak)} روز
          </p>
        </div>
        <div className="p-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            کلمات یادگرفته‌شده
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
            {toPersianDigits(learnedWordsCount)} کلمه
          </p>
        </div>
        <div className="p-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            شکرگزاری‌های ثبت‌شده
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums" style={{ color: 'var(--accent-rose)' }}>
            {toPersianDigits(notes.length)} یادداشت
          </p>
        </div>
      </section>

      {/* Main 3-Pillar Interactive Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pillar 1: Quick Daily Tasks */}
        <section className="surface-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  عادت‌ها و تسک‌های امروز
                </h2>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  برای تیک زدن روی هر مورد بزن
                </p>
              </div>
              <ProgressRing
                completed={completedTodayTasks}
                total={tasks.length}
                size={60}
                strokeWidth={5}
              />
            </div>

            <ul className="mt-5 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {tasks.slice(0, 5).map((task) => {
                const done = Boolean(task.completedDates[todayKey]);
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id, todayKey)}
                      className="flex min-h-[50px] w-full items-center gap-3 py-2.5 text-right transition-opacity hover:opacity-85"
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors"
                        style={{
                          borderColor: done ? 'var(--accent-primary)' : 'var(--border-strong)',
                          backgroundColor: done ? 'var(--accent-primary)' : 'transparent',
                          color: 'var(--accent-primary-ink)',
                        }}
                      >
                        {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span
                        className={`min-w-0 flex-1 truncate text-sm font-medium ${
                          done ? 'line-through opacity-60' : ''
                        }`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {task.title}
                      </span>
                    </button>
                  </li>
                );
              })}
              {tasks.length === 0 && (
                <li className="py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  هنوز تسک روزانه‌ای نساخته‌ای.
                </li>
              )}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface-soft)',
              color: 'var(--text-primary)',
            }}
          >
            <span>مدیریت همه تسک‌ها</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </section>

        {/* Pillar 2: Mini Interactive Flip Card */}
        <section className="surface-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  کلمه امروز
                </h2>
                <p className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {toPersianDigits(completedWordsToday)} از {toPersianDigits(todayWords.length)} کارت تکمیل شده
                </p>
              </div>
              {featuredWord && (
                <button
                  type="button"
                  onClick={() => speakEnglishWord(featuredWord.word)}
                  aria-label="شنیدن تلفظ"
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'var(--accent-warm-soft)',
                    color: 'var(--accent-warm-ink)',
                  }}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              )}
            </div>

            {featuredWord && (
              <div className="flip-scene h-[185px] w-full">
                <div
                  className={`flip-card cursor-pointer ${miniFlipped ? 'is-flipped' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setMiniFlipped((p) => !p)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setMiniFlipped((p) => !p);
                    }
                  }}
                >
                  <div
                    className="flip-face flex flex-col items-center justify-center rounded-2xl p-5 text-center"
                    style={{
                      backgroundColor: 'var(--accent-warm-soft)',
                      color: 'var(--accent-warm-ink)',
                    }}
                  >
                    <span className="font-en-display text-3xl font-semibold" dir="ltr">
                      {featuredWord.word}
                    </span>
                    <span className="mt-1.5 font-en-sans text-xs opacity-80" dir="ltr">
                      {featuredWord.phonetic}
                    </span>
                    <span className="mt-4 flex items-center gap-1 text-[11px] font-medium opacity-75">
                      <RotateCw className="h-3 w-3" />
                      برای دیدن معنی بزن
                    </span>
                  </div>

                  <div
                    className="flip-face flip-face-back flex flex-col items-center justify-center rounded-2xl p-5 text-center"
                    style={{
                      backgroundColor: 'var(--accent-primary-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    <span className="text-lg font-bold leading-snug">
                      {featuredWord.meaningFa}
                    </span>
                    <span className="mt-2 font-en-sans text-xs opacity-85" dir="ltr">
                      {featuredWord.exampleEn}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {featuredWord && (
              <button
                type="button"
                onClick={() => {
                  onMarkWord(featuredWord.id, 'learned');
                  setMiniFlipped(false);
                }}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                <Check className="h-3.5 w-3.5" />
                <span>یاد گرفتم</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                color: 'var(--text-primary)',
              }}
            >
              <span>همه ۵ کارت</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Pillar 3: Quick Gratitude Note */}
        <section className="surface-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-3">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                شکرگزاری سریع
              </h2>
              <p className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                امروز {toPersianDigits(todayNotesCount)} یادداشت ثبت شده
              </p>
            </div>

            <form onSubmit={handleQuickGratitude} className="space-y-2.5">
              <textarea
                rows={4}
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder="امروز بابت چه چیزی سپاسگزاری؟"
                className="w-full resize-none rounded-2xl border p-3.5 text-xs leading-relaxed outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                disabled={!quickNote.trim()}
                className="min-h-[42px] w-full rounded-xl text-xs font-semibold transition-opacity disabled:opacity-45"
                style={{
                  backgroundColor: 'var(--accent-rose)',
                  color: '#ffffff',
                }}
              >
                ثبت در دفتر شکرگزاری
              </button>
            </form>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('gratitude')}
            className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface-soft)',
              color: 'var(--text-primary)',
            }}
          >
            <span>دیدن یادداشت‌ها و دعای صبح</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>
    </div>
  );
}
