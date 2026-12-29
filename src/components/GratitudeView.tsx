import {
  CheckSquare,
  FolderPlus,
  Gift,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GratitudeNote, JournalFolder } from '../types';
import {
  formatJalaliShort,
  formatJalaliTime,
  getDateGroupLabel,
  toPersianDigits,
} from '../utils/dateUtils';

const GRATITUDE_ART = '/src/assets/images/gratitude_bloom_art_1798536098428.jpg';

interface GratitudeViewProps {
  notes: GratitudeNote[];
  folders: JournalFolder[];
  prayerText: string;
  prayerFontSize: number;
  onAddNote: (text: string, folderId: string) => GratitudeNote;
  onUpdateNote: (id: string, text: string, folderId: string) => void;
  onDeleteNotes: (ids: string[]) => void;
  onMoveNotes: (ids: string[], targetFolderId: string) => void;
  onAddFolder: (name: string) => void;
  onDeleteFolder: (id: string) => void;
  onUpdatePrayer: (text: string, fontSize: number) => void;
  onTriggerSleep: () => void;
}

export function GratitudeView({
  notes,
  folders,
  prayerText,
  prayerFontSize,
  onAddNote,
  onUpdateNote,
  onDeleteNotes,
  onMoveNotes,
  onAddFolder,
  onDeleteFolder,
  onUpdatePrayer,
  onTriggerSleep,
}: GratitudeViewProps) {
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Composer / Editor state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [draftFolderId, setDraftFolderId] = useState<string>(folders[0]?.id ?? 'daily');
  const [emptyEditWarning, setEmptyEditWarning] = useState(false);

  // Multi-select mode
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [moveTargetFolder, setMoveTargetFolder] = useState<string>(folders[0]?.id ?? 'daily');

  // New folder inline form
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Morning Prayer modal
  const [prayerOpen, setPrayerOpen] = useState(false);
  const [editingPrayer, setEditingPrayer] = useState(false);
  const [prayerDraft, setPrayerDraft] = useState(prayerText);
  const [artError, setArtError] = useState(false);

  const folderMap = useMemo(() => {
    const map = new Map<string, string>();
    folders.forEach((f) => map.set(f.id, f.name));
    return map;
  }, [folders]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (selectedFolder !== 'all' && n.folderId !== selectedFolder) return false;
        if (q && !n.text.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [notes, selectedFolder, searchQuery]);

  const groupedNotes = useMemo(() => {
    const groups: { label: string; items: GratitudeNote[] }[] = [];
    const indexMap = new Map<string, number>();
    filteredNotes.forEach((note) => {
      const label = getDateGroupLabel(note.dateKey);
      const existingIdx = indexMap.get(label);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(note);
      } else {
        indexMap.set(label, groups.length);
        groups.push({ label, items: [note] });
      }
    });
    return groups;
  }, [filteredNotes]);

  const openNewNote = () => {
    setEditingNoteId(null);
    setDraftText('');
    setDraftFolderId(selectedFolder !== 'all' ? selectedFolder : folders[0]?.id ?? 'daily');
    setEmptyEditWarning(false);
    setIsEditorOpen(true);
  };

  const openExistingNote = (note: GratitudeNote) => {
    if (multiSelect) {
      toggleSelectId(note.id);
      return;
    }
    setEditingNoteId(note.id);
    setDraftText(note.text);
    setDraftFolderId(note.folderId);
    setEmptyEditWarning(false);
    setIsEditorOpen(true);
  };

  const saveDraft = (keepOpenForNext: boolean) => {
    const trimmed = draftText.trim();
    if (!trimmed) {
      if (editingNoteId) {
        setEmptyEditWarning(true);
        return;
      }
      if (!keepOpenForNext) setIsEditorOpen(false);
      return;
    }

    if (editingNoteId) {
      onUpdateNote(editingNoteId, trimmed, draftFolderId);
    } else {
      onAddNote(trimmed, draftFolderId);
    }

    setEmptyEditWarning(false);
    if (keepOpenForNext) {
      setEditingNoteId(null);
      setDraftText('');
    } else {
      setIsEditorOpen(false);
      setEditingNoteId(null);
      setDraftText('');
    }
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    onDeleteNotes(Array.from(selectedIds));
    setSelectedIds(new Set());
    setMultiSelect(false);
  };

  const handleBulkMove = () => {
    if (selectedIds.size === 0) return;
    onMoveNotes(Array.from(selectedIds), moveTargetFolder);
    setSelectedIds(new Set());
    setMultiSelect(false);
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    onAddFolder(trimmed);
    setNewFolderName('');
    setAddingFolder(false);
  };

  return (
    <div className="space-y-6 animate-fade-rise">
      {/* Header Card */}
      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:col-span-8">
            <div className="space-y-2">
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                دفتر شکرگزاری من · {toPersianDigits(notes.length)} یادداشت ثبت‌شده
              </p>
              <h1
                className="text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: 'var(--text-primary)' }}
              >
                ثبت لحظه‌های شکرگزاری
              </h1>
              <p className="max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                هر روز چند سطر از چیزهایی که حالت را خوب کردند بنویس؛ حتی یک فنجان چای گرم یا یک
                پیام محبت‌آمیز.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openNewNote}
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-5 text-sm font-semibold transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-rose)',
                  color: '#ffffff',
                }}
              >
                <Plus className="h-4 w-4" />
                <span>یادداشت جدید</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrayerDraft(prayerText);
                  setEditingPrayer(false);
                  setPrayerOpen(true);
                }}
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--accent-rose-soft)',
                  color: 'var(--accent-rose-ink)',
                }}
              >
                <Sparkles className="h-4 w-4" />
                <span>دعای صبحگاهی</span>
              </button>

              <button
                type="button"
                onClick={onTriggerSleep}
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--accent-warm-soft)',
                  color: 'var(--accent-warm-ink)',
                }}
              >
                <Gift className="h-4 w-4" />
                <span>بازی</span>
              </button>

              {notes.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMultiSelect((prev) => !prev);
                    setSelectedIds(new Set());
                  }}
                  className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: multiSelect
                      ? 'var(--accent-primary-soft)'
                      : 'var(--bg-surface-soft)',
                    color: multiSelect ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <CheckSquare className="h-4 w-4" />
                  <span>{multiSelect ? 'پایان انتخاب' : 'انتخاب چندتایی'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 relative overflow-hidden">
            {!artError ? (
              <img
                src={GRATITUDE_ART}
                alt="شکوفه‌های ملایم هلو و برگ‌های سبز در نور صبح"
                referrerPolicy="no-referrer"
                onError={() => setArtError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-rose-soft), var(--accent-primary-soft))',
                }}
              />
            )}
          </div>
        </div>
      </section>

      {/* Inline Editor Card */}
      {isEditorOpen && (
        <section className="surface-card rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-rise">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              {editingNoteId ? 'ویرایش یادداشت شکرگزاری' : 'امروز برای چه چیزی شکرگزاری؟'}
            </h2>
            <select
              value={draftFolderId}
              onChange={(e) => setDraftFolderId(e.target.value)}
              aria-label="انتخاب پوشه"
              className="min-h-[38px] rounded-xl border px-3 text-xs font-medium outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={4}
            autoFocus
            value={draftText}
            onChange={(e) => {
              setDraftText(e.target.value);
              if (emptyEditWarning) setEmptyEditWarning(false);
            }}
            placeholder="مثلاً: خدایا شکرت برای هوای خوب صبح، لبخند خانواده‌ام و سلامتی..."
            className="w-full resize-none rounded-2xl border p-4 text-sm leading-relaxed outline-none"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />

          {emptyEditWarning && (
            <div
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-xs"
              style={{ backgroundColor: 'var(--accent-rose-soft)', color: 'var(--accent-rose-ink)' }}
            >
              <span>متن یادداشت خالی است. می‌خواهی این یادداشت را حذف کنی؟</span>
              <button
                type="button"
                onClick={() => {
                  if (editingNoteId) onDeleteNotes([editingNoteId]);
                  setIsEditorOpen(false);
                  setEditingNoteId(null);
                  setEmptyEditWarning(false);
                }}
                className="min-h-[34px] rounded-lg px-3 font-semibold"
                style={{ backgroundColor: 'var(--accent-rose)', color: '#ffffff' }}
              >
                حذف یادداشت
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="min-h-[42px] rounded-xl px-4 text-xs font-semibold"
              style={{ backgroundColor: 'var(--bg-surface-soft)', color: 'var(--text-secondary)' }}
            >
              انصراف
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => saveDraft(true)}
                className="flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-warm-soft)',
                  color: 'var(--accent-warm-ink)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>ثبت بعدی</span>
              </button>
              <button
                type="button"
                onClick={() => saveDraft(false)}
                className="min-h-[42px] rounded-xl px-5 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                ثبت و بازگشت
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Search + Folders Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          <button
            type="button"
            onClick={() => setSelectedFolder('all')}
            className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                selectedFolder === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-soft)',
              color:
                selectedFolder === 'all' ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
            }}
          >
            همه ({toPersianDigits(notes.length)})
          </button>
          {folders.map((folder) => {
            const active = selectedFolder === folder.id;
            const count = notes.filter((n) => n.folderId === folder.id).length;
            return (
              <div key={folder.id} className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => setSelectedFolder(folder.id)}
                  className="min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-soft)',
                    color: active ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
                  }}
                >
                  {folder.name} ({toPersianDigits(count)})
                </button>
                {!folder.isDefault && active && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteFolder(folder.id);
                      setSelectedFolder('all');
                    }}
                    aria-label={`حذف پوشه ${folder.name}`}
                    className="mr-1 flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ color: 'var(--accent-rose)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => setAddingFolder((prev) => !prev)}
            aria-label="ساخت پوشه جدید"
            className="flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px dashed var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>پوشه جدید</span>
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در یادداشت‌ها..."
            className="min-h-[42px] w-full rounded-xl border pr-10 pl-3 text-xs outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {/* Inline New Folder Form */}
      {addingFolder && (
        <form onSubmit={handleCreateFolder} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="نام پوشه جدید (مثلاً: موفقیت‌های کوچک)"
            className="min-h-[42px] flex-1 min-w-[200px] rounded-xl border px-3.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            className="min-h-[42px] rounded-xl px-4 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-ink)' }}
          >
            ساخت پوشه
          </button>
          <button
            type="button"
            onClick={() => setAddingFolder(false)}
            className="min-h-[42px] rounded-xl px-3 text-xs"
            style={{ backgroundColor: 'var(--bg-surface-soft)', color: 'var(--text-secondary)' }}
          >
            انصراف
          </button>
        </form>
      )}

      {/* Multi-select action toolbar */}
      {multiSelect && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
          style={{
            backgroundColor: 'var(--accent-primary-soft)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="text-xs font-semibold">
            {toPersianDigits(selectedIds.size)} یادداشت انتخاب شده
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={moveTargetFolder}
              onChange={(e) => setMoveTargetFolder(e.target.value)}
              className="min-h-[36px] rounded-lg border px-2.5 text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  انتقال به: {f.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkMove}
              disabled={selectedIds.size === 0}
              className="min-h-[36px] rounded-lg px-3 text-xs font-semibold disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-ink)' }}
            >
              انتقال
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={selectedIds.size === 0}
              className="min-h-[36px] rounded-lg px-3 text-xs font-semibold disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent-rose)', color: '#ffffff' }}
            >
              حذف انتخاب‌شده‌ها
            </button>
          </div>
        </div>
      )}

      {/* Jalali Date-Grouped Notes List */}
      {groupedNotes.length === 0 ? (
        <section className="surface-card rounded-3xl px-6 py-14 text-center">
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            {searchQuery ? 'یادداشتی با این عبارت پیدا نشد' : 'هنوز یادداشتی در این پوشه ننوشته‌ای'}
          </p>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
            با یک جمله کوتاه و ساده شروع کن؛ نوشتن حالِ دل را روشن‌تر می‌کند.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {groupedNotes.map((group) => (
            <section key={group.label} className="space-y-2.5">
              <h2
                className="px-1 text-xs font-bold"
                style={{ color: 'var(--text-muted)' }}
              >
                {group.label}
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {group.items.map((note) => {
                  const isSelected = selectedIds.has(note.id);
                  return (
                    <article
                      key={note.id}
                      onClick={() => openExistingNote(note)}
                      className="surface-card flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                      style={{
                        borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        backgroundColor: isSelected
                          ? 'color-mix(in srgb, var(--accent-primary-soft) 40%, var(--bg-surface))'
                          : 'var(--bg-surface)',
                      }}
                    >
                      <p
                        className="whitespace-pre-line text-sm leading-relaxed"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {note.text}
                      </p>
                      <div
                        className="flex items-center justify-between gap-2 text-xs tabular-nums"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span>
                          {folderMap.get(note.folderId) ?? 'عمومی'} · {formatJalaliShort(note.dateKey)} ·{' '}
                          {formatJalaliTime(note.createdAt)}
                        </span>
                        {multiSelect ? (
                          <span
                            className="font-semibold"
                            style={{ color: isSelected ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                          >
                            {isSelected ? 'انتخاب‌شده' : 'انتخاب'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteNotes([note.id]);
                            }}
                            aria-label="حذف یادداشت"
                            className="flex h-8 w-8 items-center justify-center rounded-lg opacity-65 transition-opacity hover:opacity-100"
                            style={{ color: 'var(--accent-rose)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Morning Prayer Modal */}
      {prayerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={() => setPrayerOpen(false)}
        >
          <div
            className="surface-card w-full max-w-lg overflow-hidden rounded-3xl animate-fade-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between border-b px-6 py-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                دعای صبحگاهی و نیت امروز
              </h3>
              <div className="flex items-center gap-1.5">
                {!editingPrayer && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePrayer(prayerText, Math.max(14, prayerFontSize - 2))
                      }
                      className="min-h-[36px] min-w-[36px] rounded-xl text-xs font-bold"
                      style={{ backgroundColor: 'var(--bg-surface-soft)', color: 'var(--text-primary)' }}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePrayer(prayerText, Math.min(28, prayerFontSize + 2))
                      }
                      className="min-h-[36px] min-w-[36px] rounded-xl text-xs font-bold"
                      style={{ backgroundColor: 'var(--bg-surface-soft)', color: 'var(--text-primary)' }}
                    >
                      A+
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setPrayerOpen(false)}
                  aria-label="بستن"
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {editingPrayer ? (
                <textarea
                  rows={7}
                  value={prayerDraft}
                  onChange={(e) => setPrayerDraft(e.target.value)}
                  className="w-full rounded-2xl border p-4 text-sm leading-relaxed outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              ) : (
                <p
                  className="whitespace-pre-line leading-loose"
                  style={{
                    fontSize: `${prayerFontSize}px`,
                    color: 'var(--text-primary)',
                  }}
                >
                  {prayerText}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                {editingPrayer ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditingPrayer(false)}
                      className="min-h-[40px] rounded-xl px-4 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-surface-soft)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      انصراف
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (prayerDraft.trim()) {
                          onUpdatePrayer(prayerDraft.trim(), prayerFontSize);
                        }
                        setEditingPrayer(false);
                      }}
                      className="min-h-[40px] rounded-xl px-4 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-ink)',
                      }}
                    >
                      ذخیره متن
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingPrayer(true)}
                    className="min-h-[40px] rounded-xl px-4 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-surface-soft)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    ویرایش متن دعا
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
