import {
  Check,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Layers,
  List,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { DailyWordState, FlashcardWord, WordProgress } from '../types';
import { formatJalaliShort, toPersianDigits } from '../utils/dateUtils';
import { speakEnglishWord } from '../utils/storage';

const FLASHCARD_ART = '/src/assets/images/flashcard_study_art_1798536097877.jpg';

interface FlashcardsViewProps {
  allWords: FlashcardWord[];
  dailyWords: DailyWordState;
  wordProgress: Record<string, WordProgress>;
  onMarkWord: (wordId: string, outcome: 'learned' | 'review') => void;
  onRefreshDailyFive: () => void;
  onAddCustomWord: (word: Omit<FlashcardWord, 'id' | 'isCustom' | 'category'>) => void;
  onDeleteCustomWord: (wordId: string) => void;
}

type DeckMode = 'today' | 'review' | 'learned';

export function FlashcardsView({
  allWords,
  dailyWords,
  wordProgress,
  onMarkWord,
  onRefreshDailyFive,
  onAddCustomWord,
  onDeleteCustomWord,
}: FlashcardsViewProps) {
  const [deckMode, setDeckMode] = useState<DeckMode>('today');
  const [folderViewStyle, setFolderViewStyle] = useState<'folder' | 'cards'>('folder');
  const [folderSearch, setFolderSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Add custom word fields
  const [wordEn, setWordEn] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun · اسم');
  const [meaningFa, setMeaningFa] = useState('');
  const [tipFa, setTipFa] = useState('');
  const [exampleEn, setExampleEn] = useState('');
  const [exampleFa, setExampleFa] = useState('');

  const wordMap = useMemo(() => {
    const map = new Map<string, FlashcardWord>();
    allWords.forEach((w) => map.set(w.id, w));
    return map;
  }, [allWords]);

  const todayDeck = useMemo(
    () => dailyWords.wordIds.map((id) => wordMap.get(id)).filter(Boolean) as FlashcardWord[],
    [dailyWords.wordIds, wordMap]
  );

  const reviewDeck = useMemo(
    () => allWords.filter((w) => wordProgress[w.id]?.status === 'review'),
    [allWords, wordProgress]
  );

  const learnedDeck = useMemo(
    () => allWords.filter((w) => wordProgress[w.id]?.status === 'learned'),
    [allWords, wordProgress]
  );

  const filteredFolderDeck = useMemo(() => {
    const q = folderSearch.trim().toLowerCase();
    const base = deckMode === 'learned' ? learnedDeck : reviewDeck;
    if (!q) return base;
    return base.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.meaningFa.toLowerCase().includes(q)
    );
  }, [deckMode, learnedDeck, reviewDeck, folderSearch]);

  const activeDeck =
    deckMode === 'today'
      ? todayDeck
      : deckMode === 'review'
        ? reviewDeck
        : learnedDeck;

  useEffect(() => {
    setActiveIndex(0);
    setIsFlipped(false);
    setFolderSearch('');
  }, [deckMode, dailyWords.dateKey]);

  const safeIndex = activeDeck.length > 0 ? Math.min(activeIndex, activeDeck.length - 1) : 0;
  const currentCard = activeDeck[safeIndex];
  const currentProgress = currentCard ? wordProgress[currentCard.id] : undefined;

  const completedTodayCount = useMemo(
    () =>
      dailyWords.wordIds.filter((id) => dailyWords.completedTodayIds.includes(id)).length,
    [dailyWords]
  );

  const allDailyDone = todayDeck.length > 0 && completedTodayCount >= todayDeck.length;

  // Keyboard shortcuts for fast tactile study
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (activeDeck.length === 0) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowLeft') {
        setIsFlipped(false);
        setActiveIndex((prev) => (prev + 1) % activeDeck.length);
      } else if (e.code === 'ArrowRight') {
        setIsFlipped(false);
        setActiveIndex((prev) => (prev - 1 + activeDeck.length) % activeDeck.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDeck.length]);

  const goNext = () => {
    if (activeDeck.length <= 1) return;
    setIsFlipped(false);
    setActiveIndex((prev) => (prev + 1) % activeDeck.length);
  };

  const goPrev = () => {
    if (activeDeck.length <= 1) return;
    setIsFlipped(false);
    setActiveIndex((prev) => (prev - 1 + activeDeck.length) % activeDeck.length);
  };

  const handleMark = (outcome: 'learned' | 'review') => {
    if (!currentCard) return;
    onMarkWord(currentCard.id, outcome);
    setIsFlipped(false);
    if (deckMode === 'today') {
      // Advance smoothly to next unfinished card if available
      const nextIdx = todayDeck.findIndex(
        (w, idx) => idx > safeIndex && !dailyWords.completedTodayIds.includes(w.id)
      );
      if (nextIdx !== -1) {
        setActiveIndex(nextIdx);
      } else if (safeIndex < activeDeck.length - 1) {
        setActiveIndex(safeIndex + 1);
      }
    } else if (activeDeck.length > 1) {
      setActiveIndex((prev) => Math.min(prev, activeDeck.length - 2));
    }
  };

  const handleAddWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wordEn.trim() || !meaningFa.trim()) return;
    onAddCustomWord({
      word: wordEn.trim(),
      phonetic: phonetic.trim() || '',
      partOfSpeech: partOfSpeech.trim() || 'word',
      meaningFa: meaningFa.trim(),
      tipFa: tipFa.trim() || 'کلمه شخصی افزوده‌شده به جعبه مرور تو.',
      exampleEn: exampleEn.trim() || `I learned the word "${wordEn.trim()}" today.`,
      exampleFa: exampleFa.trim() || `امروز کلمه «${wordEn.trim()}» را یاد گرفتم.`,
    });
    setWordEn('');
    setPhonetic('');
    setMeaningFa('');
    setTipFa('');
    setExampleEn('');
    setExampleFa('');
    setShowAddForm(false);
    setDeckMode('today');
  };

  return (
    <div className="space-y-6 animate-fade-rise">
      {/* Header Banner */}
      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="grid items-stretch gap-0 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:col-span-8">
            <div className="space-y-2">
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                روش تیک‌ایت و کارت پشت و رو · {toPersianDigits(completedTodayCount)} از{' '}
                {toPersianDigits(todayDeck.length)} کلمه امروز تکمیل شده
              </p>
              <h1
                className="text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: 'var(--text-primary)' }}
              >
                پنج کلمه انگلیسی روزانه
              </h1>
              <p className="max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                روی کارت بزن تا بچرخد و معنی و مثال را ببینی. اگر بلدش شدی دکمه «تیک زدم، یاد
                گرفتم» را بزن؛ اگر نیاز به تکرار داشت برود در جعبه مرور.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex items-center gap-1 rounded-2xl p-1"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              >
                {(
                  [
                    { id: 'today', label: `۵ کلمه امروز (${toPersianDigits(todayDeck.length)})` },
                    { id: 'review', label: `صف تکرار (${toPersianDigits(reviewDeck.length)})` },
                    { id: 'learned', label: `پوشه یادگرفته‌ها (${toPersianDigits(learnedDeck.length)})` },
                  ] as const
                ).map((tab) => {
                  const active = deckMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDeckMode(tab.id)}
                      className="min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                        boxShadow: active ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--accent-warm-soft)',
                  color: 'var(--accent-warm-ink)',
                }}
              >
                {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{showAddForm ? 'بستن' : 'کلمه دلخواه'}</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 relative overflow-hidden">
            {!imgError ? (
              <img
                src={FLASHCARD_ART}
                alt="فلش‌کارت‌های رنگارنگ یادگیری زبان روی میز صبحگاهی"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center p-6 text-center"
                style={{ backgroundColor: 'var(--accent-warm-soft)', color: 'var(--accent-warm-ink)' }}
              >
                <span className="font-en-display text-3xl font-semibold">Five a day</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Add Custom Word Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleAddWordSubmit}
          className="surface-card rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-rise"
        >
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            افزودن کلمه جدید به فلش‌کارت‌های من
          </h2>
          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                کلمه انگلیسی *
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={wordEn}
                onChange={(e) => setWordEn(e.target.value)}
                placeholder="e.g. Serendipity"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm font-en-sans outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                تلفظ (اختیاری)
              </label>
              <input
                type="text"
                dir="ltr"
                value={phonetic}
                onChange={(e) => setPhonetic(e.target.value)}
                placeholder="/ˌser.ənˈdɪp.ɪ.ti/"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm font-en-sans outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                نقش کلمه
              </label>
              <input
                type="text"
                value={partOfSpeech}
                onChange={(e) => setPartOfSpeech(e.target.value)}
                placeholder="noun · اسم"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                معنی فارسی *
              </label>
              <input
                type="text"
                required
                value={meaningFa}
                onChange={(e) => setMeaningFa(e.target.value)}
                placeholder="مثلاً: اتفاق خوشایند و غیرمنتظره"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                نکته یادسپاری (اختیاری)
              </label>
              <input
                type="text"
                value={tipFa}
                onChange={(e) => setTipFa(e.target.value)}
                placeholder="یک نشانه کوتاه برای ماندگاری در ذهن"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                جمله مثال انگلیسی (اختیاری)
              </label>
              <input
                type="text"
                dir="ltr"
                value={exampleEn}
                onChange={(e) => setExampleEn(e.target.value)}
                placeholder="Meeting her felt like pure serendipity."
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm font-en-sans outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                ترجمه مثال (اختیاری)
              </label>
              <input
                type="text"
                value={exampleFa}
                onChange={(e) => setExampleFa(e.target.value)}
                placeholder="آشنایی با او مثل یک اتفاق خوشایند تصادفی بود."
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[42px] rounded-xl px-4 text-xs font-semibold"
              style={{ backgroundColor: 'var(--bg-surface-soft)', color: 'var(--text-secondary)' }}
            >
              انصراف
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl px-5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-ink)' }}
            >
              افزودن به کارت‌های امروز
            </button>
          </div>
        </form>
      )}

      {/* Main Flashcard Stage or Learned/Repeat Folder View */}
      {activeDeck.length === 0 ? (
        <section className="surface-card rounded-3xl px-6 py-16 text-center">
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--bg-surface-soft)', color: 'var(--accent-primary)' }}
          >
            <FolderOpen className="h-6 w-6" />
          </div>
          <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            {deckMode === 'review'
              ? 'هیچ کلمه‌ای در صف تکرار نیست'
              : 'پوشه یادگرفته‌ها فعلاً خالی است'}
          </p>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            {deckMode === 'review'
              ? 'هر کلمه‌ای را که «یاد نگرفتم، دوباره بیاد» بزنی اینجا می‌آید و در دور جدید هم تکرار می‌شود.'
              : 'هر کلمه‌ای را که «یاد گرفتم» بزنی به‌طور خودکار در این پوشه ذخیره می‌شود تا بعداً مرور کنی.'}
          </p>
          <button
            type="button"
            onClick={() => setDeckMode('today')}
            className="mt-5 min-h-[44px] rounded-2xl px-5 text-sm font-semibold"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-ink)' }}
          >
            رفتن به ۵ کلمه امروز
          </button>
        </section>
      ) : deckMode !== 'today' && folderViewStyle === 'folder' ? (
        <section className="space-y-4">
          {/* Folder Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="search"
                value={folderSearch}
                onChange={(e) => setFolderSearch(e.target.value)}
                placeholder="جستجو در کلمات این پوشه..."
                className="min-h-[42px] w-full rounded-xl border pr-10 pl-3 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center gap-1 rounded-xl p-1"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              >
                <button
                  type="button"
                  onClick={() => setFolderViewStyle('folder')}
                  className="flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>نمای پوشه</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFolderViewStyle('cards')}
                  className="flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>مرور با کارت</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredFolderDeck.map((word) => {
              const prog = wordProgress[word.id];
              return (
                <article
                  key={word.id}
                  className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2" dir="ltr">
                        <h3
                          className="font-en-display text-xl font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {word.word}
                        </h3>
                        {word.phonetic && (
                          <span
                            className="font-en-sans text-xs"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            {word.phonetic}
                          </span>
                        )}
                      </div>
                      <p
                        className="mt-1 text-sm font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {word.meaningFa}
                      </p>
                      <p
                        className="mt-1 font-en-sans text-xs opacity-80"
                        style={{ color: 'var(--text-secondary)' }}
                        dir="ltr"
                      >
                        {word.exampleEn}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => speakEnglishWord(word.word)}
                      aria-label={`شنیدن تلفظ ${word.word}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: 'var(--accent-warm-soft)',
                        color: 'var(--accent-warm-ink)',
                      }}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                  >
                    <span className="tabular-nums">
                      {deckMode === 'learned' && prog?.learnedDate
                        ? `ذخیره شده در ${formatJalaliShort(prog.learnedDate)} · جعبه ${toPersianDigits(prog.box)}`
                        : `آماده تکرار در کلمات جدید · ${toPersianDigits(prog?.reviewCount ?? 1)} بار مرور`}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {deckMode === 'learned' ? (
                        <button
                          type="button"
                          onClick={() => onMarkWord(word.id, 'review')}
                          className="flex min-h-[34px] items-center gap-1 rounded-xl px-3 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-warm-soft)',
                            color: 'var(--accent-warm-ink)',
                          }}
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>برگرد به تکرار</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onMarkWord(word.id, 'learned')}
                          className="flex min-h-[34px] items-center gap-1 rounded-xl px-3 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-ink)',
                          }}
                        >
                          <Check className="h-3 w-3" />
                          <span>یاد گرفتم</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredFolderDeck.length === 0 && (
            <p className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              کلمه‌ای با این جستجو در این پوشه پیدا نشد.
            </p>
          )}
        </section>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          {deckMode !== 'today' && (
            <div className="flex items-center justify-end">
              <div
                className="inline-flex items-center gap-1 rounded-xl p-1"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              >
                <button
                  type="button"
                  onClick={() => setFolderViewStyle('folder')}
                  className="flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>نمای پوشه</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFolderViewStyle('cards')}
                  className="flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>مرور با کارت</span>
                </button>
              </div>
            </div>
          )}
          {/* Today's 5 completion celebratory strip */}
          {deckMode === 'today' && allDailyDone && (
            <div
              className="flex flex-col items-start justify-between gap-3 rounded-2xl px-5 py-4 sm:flex-row sm:items-center"
              style={{
                backgroundColor: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <div>
                <p className="text-sm font-bold">هر ۵ کلمه امروز را کامل کردی</p>
                <p className="text-xs opacity-85">
                  اگر هنوز حوصله داری، می‌توانی ۵ کلمه تازه بگیری یا کارت‌های قبلی را مرور کنی.
                </p>
              </div>
              <button
                type="button"
                onClick={onRefreshDailyFive}
                className="flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>۵ کلمه جدید</span>
              </button>
            </div>
          )}

          {/* 3D Flip Card */}
          <div className="flip-scene h-[340px] w-full sm:h-[360px]">
            <div
              className={`flip-card cursor-pointer select-none ${isFlipped ? 'is-flipped' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={
                isFlipped
                  ? `پشت کارت ${currentCard.word}: ${currentCard.meaningFa}. برای بازگشت به روی کارت کلیک کن.`
                  : `روی کارت ${currentCard.word}. برای دیدن معنی کلیک کن.`
              }
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
            >
              {/* FRONT FACE (English) */}
              <div
                className="flip-face surface-card flex flex-col justify-between rounded-3xl p-6 sm:p-8"
                style={{
                  borderColor:
                    currentProgress?.status === 'learned'
                      ? 'var(--accent-primary)'
                      : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    روی کارت · {toPersianDigits(safeIndex + 1)} از {toPersianDigits(activeDeck.length)}
                    {currentProgress?.status === 'learned' && ' · یادگرفته شده'}
                    {currentProgress?.status === 'review' && ' · در صف مرور'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {currentCard.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomWord(currentCard.id);
                        }}
                        aria-label="حذف کلمه دلخواه"
                        className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
                        style={{ color: 'var(--accent-rose)', backgroundColor: 'var(--accent-rose-soft)' }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglishWord(currentCard.word);
                      }}
                      aria-label={`شنیدن تلفظ ${currentCard.word}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl transition-transform active:scale-95"
                      style={{
                        backgroundColor: 'var(--accent-warm-soft)',
                        color: 'var(--accent-warm-ink)',
                      }}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center" dir="ltr">
                  <span
                    className="font-en-display text-4xl font-semibold tracking-tight sm:text-5xl"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {currentCard.word}
                  </span>
                  {currentCard.phonetic && (
                    <span
                      className="mt-3 font-en-sans text-sm"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {currentCard.phonetic}
                    </span>
                  )}
                  <span className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }} dir="rtl">
                    {currentCard.partOfSpeech}
                  </span>
                </div>

                <div className="flex items-center justify-center">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    برای دیدن معنی و مثال روی کارت بزن
                  </span>
                </div>
              </div>

              {/* BACK FACE (Persian Meaning + Example) */}
              <div
                className="flip-face flip-face-back surface-card flex flex-col justify-between rounded-3xl p-6 sm:p-8"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--accent-primary)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                    پشت کارت · جعبه {toPersianDigits(currentProgress?.box ?? 1)} از ۵
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglishWord(currentCard.exampleEn);
                    }}
                    aria-label="شنیدن تلفظ جمله مثال"
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-transform active:scale-95"
                    style={{
                      backgroundColor: 'var(--accent-primary-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>تلفظ مثال</span>
                  </button>
                </div>

                <div className="space-y-4 text-center">
                  <div>
                    <p
                      className="font-en-display text-xl font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                      dir="ltr"
                    >
                      {currentCard.word}
                    </p>
                    <h2
                      className="mt-2 text-2xl font-bold leading-snug sm:text-3xl"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {currentCard.meaningFa}
                    </h2>
                  </div>

                  {currentCard.tipFa && (
                    <p
                      className="mx-auto max-w-md rounded-2xl px-4 py-2.5 text-xs leading-relaxed"
                      style={{
                        backgroundColor: 'var(--accent-warm-soft)',
                        color: 'var(--accent-warm-ink)',
                      }}
                    >
                      {currentCard.tipFa}
                    </p>
                  )}

                  <div
                    className="mx-auto max-w-md space-y-1 border-t pt-3"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <p
                      className="font-en-sans text-sm font-medium leading-relaxed"
                      style={{ color: 'var(--text-primary)' }}
                      dir="ltr"
                    >
                      “{currentCard.exampleEn}”
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {currentCard.exampleFa}
                    </p>
                  </div>
                </div>

                <div className="text-center">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    برای برگشتن به روی کارت دوباره لمس کن
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Take-It Decision Controls + Navigation */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <button
                type="button"
                onClick={goPrev}
                disabled={activeDeck.length <= 1}
                aria-label="کارت قبلی"
                className="flex h-12 w-12 items-center justify-center rounded-2xl transition-colors disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={activeDeck.length <= 1}
                aria-label="کارت بعدی"
                className="flex h-12 w-12 items-center justify-center rounded-2xl transition-colors disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:max-w-md">
              <button
                type="button"
                onClick={() => handleMark('review')}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-semibold sm:text-sm transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-warm-soft)',
                  color: 'var(--accent-warm-ink)',
                }}
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">نبلدم، دوباره بیاد</span>
              </button>
              <button
                type="button"
                onClick={() => handleMark('learned')}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-semibold sm:text-sm transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                <span className="whitespace-nowrap">یاد گرفتم (پوشه)</span>
              </button>
            </div>
          </div>

          {/* 5-Word Slot Selector Strip */}
          <div className="surface-card rounded-2xl p-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {activeDeck.slice(0, deckMode === 'today' ? 5 : 10).map((word, idx) => {
                const isActive = idx === safeIndex;
                const progress = wordProgress[word.id];
                const doneToday = dailyWords.completedTodayIds.includes(word.id);
                return (
                  <button
                    key={word.id}
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setActiveIndex(idx);
                    }}
                    className="flex min-h-[52px] flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition-colors"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--accent-primary-soft)'
                        : 'var(--bg-surface-soft)',
                      color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: isActive
                        ? '1px solid var(--accent-primary)'
                        : '1px solid transparent',
                    }}
                  >
                    <span className="max-w-full truncate font-en-sans text-xs font-semibold" dir="ltr">
                      {word.word}
                    </span>
                    <span className="mt-1 text-[10px] opacity-80">
                      {progress?.status === 'learned' || (deckMode === 'today' && doneToday)
                        ? 'تیک خورد'
                        : progress?.status === 'review'
                          ? 'مرور'
                          : `کارت ${toPersianDigits(idx + 1)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {deckMode === 'today' && reviewDeck.length > 0 && (
            <p className="text-center text-xs" style={{ color: 'var(--accent-warm-ink)' }}>
              {toPersianDigits(reviewDeck.length)} کلمه در صف تکرار است و در دور جدید دوباره نشان
              داده می‌شود.
            </p>
          )}

          {deckMode === 'today' && !allDailyDone && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={onRefreshDailyFive}
                className="flex min-h-[40px] items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>دریافت ۵ کلمه جدید (با تکرار نبلدها)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
