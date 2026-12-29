import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TASK_CATEGORY_META, type DailyTask, type TaskCategory } from '../types';
import {
  computeStreak,
  formatJalaliFull,
  getPastDays,
  getTodayKey,
  toPersianDigits,
} from '../utils/dateUtils';
import { ProgressRing } from './ProgressRing';

interface DailyTasksViewProps {
  tasks: DailyTask[];
  onToggleTask: (taskId: string, dateKey: string) => void;
  onAddTask: (payload: {
    title: string;
    category: TaskCategory;
    time?: string;
    note?: string;
  }) => void;
  onUpdateTask: (
    taskId: string,
    payload: { title: string; category: TaskCategory; time?: string; note?: string }
  ) => void;
  onDeleteTask: (taskId: string) => void;
}

const CATEGORIES: TaskCategory[] = ['morning', 'health', 'learning', 'personal'];

export function DailyTasksView({
  tasks,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: DailyTasksViewProps) {
  const todayKey = getTodayKey();
  const pastDays = useMemo(() => getPastDays(7), []);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>('all');

  // Add form state
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('morning');
  const [newTime, setNewTime] = useState('');
  const [newNote, setNewNote] = useState('');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('morning');
  const [editTime, setEditTime] = useState('');
  const [editNote, setEditNote] = useState('');

  // Delete confirmation state
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const completedCount = useMemo(
    () => tasks.filter((t) => Boolean(t.completedDates[selectedDate])).length,
    [tasks, selectedDate]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const done = Boolean(task.completedDates[selectedDate]);
      if (statusFilter === 'pending' && done) return false;
      if (statusFilter === 'done' && !done) return false;
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      return true;
    });
  }, [tasks, selectedDate, statusFilter, categoryFilter]);

  const percent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      category: newCategory,
      time: newTime.trim() || undefined,
      note: newNote.trim() || undefined,
    });
    setNewTitle('');
    setNewTime('');
    setNewNote('');
    setIsAdding(false);
  };

  const startEditing = (task: DailyTask) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditTime(task.time ?? '');
    setEditNote(task.note ?? '');
    setPendingDeleteId(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editTitle.trim()) return;
    onUpdateTask(editingId, {
      title: editTitle.trim(),
      category: editCategory,
      time: editTime.trim() || undefined,
      note: editNote.trim() || undefined,
    });
    setEditingId(null);
  };

  const getTaskStreak = (task: DailyTask): number => {
    const keys = new Set(
      Object.entries(task.completedDates)
        .filter(([, done]) => done)
        .map(([k]) => k)
    );
    return computeStreak(keys);
  };

  return (
    <div className="space-y-6 animate-fade-rise">
      {/* Header & Progress Summary */}
      <section className="surface-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {selectedDate === todayKey ? 'برنامه امروز' : 'مرور روزهای گذشته'} ·{' '}
              {formatJalaliFull(selectedDate)}
            </p>
            <h1
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: 'var(--text-primary)' }}
            >
              تسک‌ها و عادت‌های روزانه
            </h1>
            <p className="max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              کارهای کوچک روزمره‌ات را اینجا ثبت کن و هر روز تیک بزن. مثلاً تا یک ساعت بعد از
              بیداری بدون گوشی، ورزش صبحگاهی یا نوشیدن آب.
            </p>
          </div>

          <div className="flex items-center gap-5 self-start md:self-center">
            <ProgressRing
              completed={completedCount}
              total={tasks.length}
              size={88}
              label={`${toPersianDigits(percent)}٪`}
            />
            <button
              type="button"
              onClick={() => setIsAdding((prev) => !prev)}
              className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-5 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
            >
              {isAdding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{isAdding ? 'بستن فرم' : 'تسک جدید'}</span>
            </button>
          </div>
        </div>

        {/* 7-Day Jalali Scroller */}
        <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {pastDays.map((day) => {
              const isSelected = selectedDate === day.key;
              const doneForDay = tasks.filter((t) => t.completedDates[day.key]).length;
              const allDone = tasks.length > 0 && doneForDay === tasks.length;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDate(day.key)}
                  className="flex min-h-[64px] min-w-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-center transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--accent-primary)'
                      : 'var(--bg-surface-soft)',
                    color: isSelected ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                  }}
                >
                  <span
                    className="text-[11px] font-medium opacity-85"
                  >
                    {day.isToday ? 'امروز' : day.weekdayShort}
                  </span>
                  <span className="text-base font-bold tabular-nums">{day.dayNumber}</span>
                  <span
                    className="text-[10px] font-medium tabular-nums"
                    style={{
                      opacity: isSelected ? 0.9 : 0.72,
                    }}
                  >
                    {allDone ? 'کامل' : `${toPersianDigits(doneForDay)}/${toPersianDigits(tasks.length)}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collapsible Add Task Form */}
      {isAdding && (
        <form
          onSubmit={handleSubmitNew}
          className="surface-card rounded-3xl p-5 sm:p-6 animate-fade-rise space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              افزودن عادت یا تسک جدید
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-title"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                عنوان تسک روزانه
              </label>
              <input
                id="new-task-title"
                type="text"
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="مثلاً: تا یک ساعت اول صبح بدون گوشی"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="new-task-time"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                ساعت پیشنهادی (اختیاری)
              </label>
              <input
                id="new-task-time"
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="مثلاً ۰۷:۳۰"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none transition-colors tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-note"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                توضیح کوتاه (اختیاری)
              </label>
              <input
                id="new-task-note"
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="مثلاً: ۱۵ دقیقه کشش سبک یا پیاده‌روی در هوای آزاد"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <span
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                دسته‌بندی
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORIES.map((cat) => {
                  const selected = newCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategory(cat)}
                      className="min-h-[38px] rounded-xl text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'var(--accent-primary-soft)'
                          : 'var(--bg-surface-soft)',
                        color: selected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {TASK_CATEGORY_META[cat].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="min-h-[44px] rounded-xl px-4 text-sm font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                color: 'var(--text-secondary)',
              }}
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="min-h-[44px] rounded-xl px-5 text-sm font-semibold transition-opacity disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
            >
              ثبت تسک روزانه
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex items-center gap-1 rounded-2xl p-1"
          style={{ backgroundColor: 'var(--bg-surface-soft)' }}
        >
          {(
            [
              { id: 'all', label: 'همه' },
              { id: 'pending', label: 'مانده' },
              { id: 'done', label: 'انجام‌شده' },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className="min-h-[38px] whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-colors"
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

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className="min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                categoryFilter === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-soft)',
              color:
                categoryFilter === 'all' ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
            }}
          >
            همه دسته‌ها
          </button>
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className="min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--accent-primary)'
                    : 'var(--bg-surface-soft)',
                  color: active ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
                }}
              >
                {TASK_CATEGORY_META[cat].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Task List */}
      <section className="surface-card overflow-hidden rounded-3xl">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              {tasks.length === 0
                ? 'هنوز هیچ تسک روزانه‌ای اضافه نکرده‌ای'
                : 'در این فیلتر تسکی پیدا نشد'}
            </p>
            <p className="mt-1.5 max-w-sm text-sm" style={{ color: 'var(--text-muted)' }}>
              {tasks.length === 0
                ? 'با زدن دکمه «تسک جدید» اولین عادت صبحگاهی یا روزانه‌ات را ثبت کن.'
                : 'می‌توانی فیلترها را تغییر دهی یا یک تسک جدید بسازی.'}
            </p>
            {tasks.length === 0 && (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="mt-5 flex min-h-[44px] items-center gap-2 rounded-2xl px-5 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                <Plus className="h-4 w-4" />
                <span>افزودن اولین تسک</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {filteredTasks.map((task) => {
              const isDone = Boolean(task.completedDates[selectedDate]);
              const isEditing = editingId === task.id;
              const isConfirmDelete = pendingDeleteId === task.id;
              const streak = getTaskStreak(task);
              const meta = TASK_CATEGORY_META[task.category];

              if (isEditing) {
                return (
                  <li key={task.id} className="p-4 sm:p-5">
                    <form onSubmit={handleSaveEdit} className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="min-h-[44px] sm:col-span-2 rounded-xl border px-3.5 text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <input
                          type="text"
                          value={editTime}
                          onChange={(e) => setEditTime(e.target.value)}
                          placeholder="ساعت (اختیاری)"
                          className="min-h-[44px] rounded-xl border px-3.5 text-sm outline-none tabular-nums"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="توضیح کوتاه (اختیاری)"
                          className="min-h-[44px] rounded-xl border px-3.5 text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          {CATEGORIES.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setEditCategory(cat)}
                              className="min-h-[38px] rounded-xl px-3 text-xs font-medium"
                              style={{
                                backgroundColor:
                                  editCategory === cat
                                    ? 'var(--accent-primary-soft)'
                                    : 'var(--bg-surface-soft)',
                                color:
                                  editCategory === cat
                                    ? 'var(--accent-primary)'
                                    : 'var(--text-secondary)',
                              }}
                            >
                              {TASK_CATEGORY_META[cat].label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[40px] rounded-xl px-4 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--bg-surface-soft)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          انصراف
                        </button>
                        <button
                          type="submit"
                          className="min-h-[40px] rounded-xl px-4 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-ink)',
                          }}
                        >
                          ذخیره تغییر
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              return (
                <li
                  key={task.id}
                  className="flex items-start gap-3 px-4 py-4 transition-colors sm:items-center sm:px-6"
                  style={{
                    backgroundColor: isDone
                      ? 'color-mix(in srgb, var(--accent-primary-soft) 35%, transparent)'
                      : 'transparent',
                  }}
                >
                  {/* Large touch-friendly check button */}
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id, selectedDate)}
                    aria-label={isDone ? `لغو انجام ${task.title}` : `انجام شد: ${task.title}`}
                    aria-pressed={isDone}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform active:scale-95"
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-xl border-2 transition-colors"
                      style={{
                        borderColor: isDone ? 'var(--accent-primary)' : 'var(--border-strong)',
                        backgroundColor: isDone ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: 'var(--accent-primary-ink)',
                      }}
                    >
                      {isDone && <Check className="h-4 w-4" strokeWidth={3} />}
                    </span>
                  </button>

                  {/* Task content */}
                  <div
                    className="min-w-0 flex-1 cursor-pointer select-none py-1"
                    onClick={() => onToggleTask(task.id, selectedDate)}
                  >
                    <p
                      className={`text-sm font-semibold leading-snug sm:text-[15px] ${
                        isDone ? 'line-through opacity-65' : ''
                      }`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {task.title}
                    </p>
                    {task.note && (
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {task.note}
                      </p>
                    )}
                    <div
                      className="mt-1.5 flex flex-wrap items-center gap-2 text-xs tabular-nums"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span style={{ color: meta.inkVar, fontWeight: 500 }}>{meta.label}</span>
                      {task.time && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>ساعت {toPersianDigits(task.time)}</span>
                        </>
                      )}
                      {streak > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: 'var(--accent-warm-ink)', fontWeight: 500 }}>
                            {toPersianDigits(streak)} روز پیاپی
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action triggers */}
                  <div className="flex shrink-0 items-center gap-1">
                    {isConfirmDelete ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTask(task.id);
                            setPendingDeleteId(null);
                          }}
                          className="min-h-[38px] rounded-xl px-3 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-rose)',
                            color: '#ffffff',
                          }}
                        >
                          حذف شود
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="min-h-[38px] rounded-xl px-2.5 text-xs font-medium"
                          style={{
                            backgroundColor: 'var(--bg-surface-soft)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          نه
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(task)}
                          aria-label={`ویرایش ${task.title}`}
                          className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:opacity-80"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(task.id)}
                          aria-label={`حذف ${task.title}`}
                          className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:opacity-80"
                          style={{ color: 'var(--accent-rose)' }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
