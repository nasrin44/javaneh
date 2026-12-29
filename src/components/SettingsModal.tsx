import { Bell, Check, CloudSnow, Download, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  THEME_OPTIONS,
  type AppSettings,
  type SeasonPreference,
  type ThemeId,
} from '../types';
import { toPersianDigits } from '../utils/dateUtils';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  onClose: () => void;
  onChangeTheme: (theme: ThemeId) => void;
  onUpdateReminder: (enabled: boolean, time: string) => void;
  onUpdateSleep: (payload: {
    sleepEnabled?: boolean;
    sleepTimeoutSec?: number;
    seasonPreference?: SeasonPreference;
  }) => void;
  onPreviewSleep: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => boolean;
}

export function SettingsModal({
  isOpen,
  settings,
  onClose,
  onChangeTheme,
  onUpdateReminder,
  onUpdateSleep,
  onPreviewSleep,
  onExportBackup,
  onImportBackup,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result ?? ''));
      if (ok) {
        setStatusMessage({ type: 'ok', text: 'فایل پشتیبان با موفقیت بازیابی شد.' });
      } else {
        setStatusMessage({ type: 'err', text: 'فرمت فایل پشتیبان معتبر نبود.' });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleToggleReminder = async () => {
    const next = !settings.reminderEnabled;
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Continue storing preference even if browser blocks notifications
      }
    }
    onUpdateReminder(next, settings.reminderTime);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-lg overflow-hidden rounded-3xl animate-fade-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            رنگ‌بندی، یادآور و پشتیبان‌گیری
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[80vh] space-y-6 overflow-y-auto p-6">
          {/* Theme Switcher */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              انتخاب رنگ‌بندی محیط
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {THEME_OPTIONS.map((theme) => {
                const active = settings.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeTheme(theme.id)}
                    className="flex flex-col items-start gap-2.5 rounded-2xl border p-3.5 text-right transition-all"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-primary-soft)'
                        : 'var(--bg-surface-soft)',
                      borderColor: active ? 'var(--accent-primary)' : 'transparent',
                    }}
                  >
                    <div className="flex w-full items-center justify-between">
                      <div className="flex items-center gap-1">
                        {theme.swatches.map((color) => (
                          <span
                            key={color}
                            className="h-4 w-4 rounded-full border border-black/10"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      {active && (
                        <Check className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {theme.name}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                        {theme.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reminder */}
          <section
            className="space-y-3 border-t pt-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4" style={{ color: 'var(--accent-warm-ink)' }} />
                <div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    یادآور روزانه
                  </h3>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    زمانی که تب برنامه باز است یادآوری نمایش می‌دهد
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleReminder}
                className="min-h-[36px] rounded-xl px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: settings.reminderEnabled
                    ? 'var(--accent-primary)'
                    : 'var(--bg-surface-soft)',
                  color: settings.reminderEnabled
                    ? 'var(--accent-primary-ink)'
                    : 'var(--text-secondary)',
                }}
              >
                {settings.reminderEnabled ? 'فعال است' : 'خاموش'}
              </button>
            </div>

            {settings.reminderEnabled && (
              <div className="flex items-center justify-between rounded-xl px-4 py-2.5" style={{ backgroundColor: 'var(--bg-surface-soft)' }}>
                <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  ساعت یادآور:
                </span>
                <input
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) => onUpdateReminder(true, e.target.value)}
                  className="rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            )}
          </section>

          {/* Seasonal Sleep / Idle Screensaver */}
          <section
            className="space-y-3 border-t pt-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CloudSnow className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                <div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    حالت اسلیپ فصلی
                  </h3>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    وقتی مدتی چیزی تایپ نکنی، صحنه آرام همان فصل با آدمک‌ها می‌آید
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSleep({ sleepEnabled: !settings.sleepEnabled })}
                className="min-h-[36px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: settings.sleepEnabled
                    ? 'var(--accent-primary)'
                    : 'var(--bg-surface-soft)',
                  color: settings.sleepEnabled
                    ? 'var(--accent-primary-ink)'
                    : 'var(--text-secondary)',
                }}
              >
                {settings.sleepEnabled ? 'فعال است' : 'خاموش'}
              </button>
            </div>

            <div className="space-y-2.5 rounded-2xl p-3.5" style={{ backgroundColor: 'var(--bg-surface-soft)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  فصل صفحه اسلیپ:
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'auto', label: 'فصل الان' },
                      { id: 'spring', label: 'بهار' },
                      { id: 'summer', label: 'تابستان' },
                      { id: 'autumn', label: 'پاییز' },
                      { id: 'winter', label: 'زمستان' },
                    ] as const
                  ).map((item) => {
                    const active = settings.seasonPreference === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateSleep({ seasonPreference: item.id })}
                        className="min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {settings.sleepEnabled && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    زمان رفتن به اسلیپ:
                  </span>
                  <div className="flex items-center gap-1">
                    {[10, 20, 45, 90].map((sec) => {
                      const active = settings.sleepTimeoutSec === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => onUpdateSleep({ sleepTimeoutSec: sec })}
                          className="min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold tabular-nums"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            color: active ? 'var(--accent-primary-ink)' : 'var(--text-secondary)',
                          }}
                        >
                          {toPersianDigits(sec)} ثانیه
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewSleep();
              }}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl text-xs font-semibold transition-colors"
              style={{
                backgroundColor: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <span>باز کردن صفحه بازی و هدیه‌ها</span>
            </button>
          </section>

          {/* JSON Export / Import */}
          <section
            className="space-y-3 border-t pt-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                پشتیبان‌گیری و بازیابی داده‌ها
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                همه تسک‌ها، کلمات یادگرفته‌شده و یادداشت‌های شکرگزاری روی همین دستگاه ذخیره می‌شوند.
                می‌توانی هر از گاهی فایل پشتیبان بگیری.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onExportBackup();
                  setStatusMessage({ type: 'ok', text: 'فایل پشتیبان دانلود شد.' });
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                <Download className="h-4 w-4" />
                <span>خروجی پشتیبان</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface-soft)',
                  color: 'var(--text-primary)',
                }}
              >
                <Upload className="h-4 w-4" />
                <span>بازیابی از فایل</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {statusMessage && (
              <p
                className="rounded-xl px-3.5 py-2 text-xs font-medium"
                style={{
                  backgroundColor:
                    statusMessage.type === 'ok'
                      ? 'var(--accent-primary-soft)'
                      : 'var(--accent-rose-soft)',
                  color:
                    statusMessage.type === 'ok'
                      ? 'var(--accent-primary)'
                      : 'var(--accent-rose-ink)',
                }}
              >
                {statusMessage.text}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
