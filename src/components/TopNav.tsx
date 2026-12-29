import { BookOpen, CheckSquare, Feather, SlidersHorizontal, Sun } from 'lucide-react';
import type { AppTab } from '../types';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'امروز', icon: Sun },
  { id: 'tasks', label: 'تسک‌ها', icon: CheckSquare },
  { id: 'flashcards', label: 'فلش‌کارت', icon: BookOpen },
  { id: 'gratitude', label: 'شکرگزاری', icon: Feather },
];

export function TopNav({ activeTab, onSelectTab, onOpenSettings }: TopNavProps) {
  return (
    <>
      <header
        className="sticky top-0 z-30 h-15 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            دفتر من
          </button>

          {/* Zone 2: Clean single-line navigation links (desktop) */}
          <nav
            aria-label="منوی اصلی"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="relative whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors"
                  style={{
                    color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single utility/primary action */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface-soft)',
              color: 'var(--text-primary)',
            }}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>تم و پشتیبان</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation, compact height) */}
      <nav
        aria-label="ناوبری موبایل"
        className="fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden pb-safe"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="grid grid-cols-4 items-center px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 transition-colors active:scale-[0.97]"
                style={{
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                  backgroundColor: isActive ? 'var(--accent-primary-soft)' : 'transparent',
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.3 : 1.8} aria-hidden="true" />
                <span className="whitespace-nowrap text-[11px] font-medium leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
