const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/** Local date key in YYYY-MM-DD format so day boundaries respect user's timezone */
export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return getDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatJalaliFull(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === 'string' ? parseDateKey(dateInput) : dateInput;
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatJalaliShort(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === 'string' ? parseDateKey(dateInput) : dateInput;
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function formatJalaliMonthYear(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === 'string' ? parseDateKey(dateInput) : dateInput;
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatJalaliTime(timestamp: number): string {
  return new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function getPastDays(count = 7): {
  key: string;
  weekdayShort: string;
  dayNumber: string;
  isToday: boolean;
}[] {
  const today = new Date();
  const result = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const weekday = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      weekday: 'long',
    }).format(d);
    const dayNum = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
    }).format(d);
    result.push({
      key: getDateKey(d),
      weekdayShort: weekday.replace('شنبه', 'ش').replace('جمعه', 'ج').trim(),
      dayNumber: dayNum,
      isToday: i === 0,
    });
  }
  return result;
}

export function getPersianGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'صبح بخیر';
  if (hour >= 11 && hour < 16) return 'روز بخیر';
  if (hour >= 16 && hour < 20) return 'عصر بخیر';
  return 'شب بخیر';
}

export function getDateGroupLabel(dateKey: string): string {
  const today = new Date();
  const todayKey = getDateKey(today);
  if (dateKey === todayKey) return 'امروز';

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (dateKey === getDateKey(yesterday)) return 'دیروز';

  const target = parseDateKey(dateKey);
  const diffDays = Math.floor(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() -
      new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime()) /
      (1000 * 60 * 60 * 24)
  );
  if (diffDays > 1 && diffDays <= 7) return '۷ روز گذشته';

  return formatJalaliMonthYear(target);
}

/** Calculate consecutive days ending today (or yesterday if today isn't completed yet) */
export function computeStreak(completedDateKeys: Set<string>): number {
  const today = new Date();
  const todayKey = getDateKey(today);
  let cursor = new Date(today);

  if (!completedDateKeys.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const key = getDateKey(cursor);
    if (completedDateKeys.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getCurrentPersianSeason(date: Date = new Date()): 'spring' | 'summer' | 'autumn' | 'winter' {
  const monthText = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    month: 'numeric',
  }).format(date);
  const month = parseInt(monthText, 10);
  if (month >= 1 && month <= 3) return 'spring';
  if (month >= 4 && month <= 6) return 'summer';
  if (month >= 7 && month <= 9) return 'autumn';
  return 'winter';
}

export const SEASON_LABELS: Record<'spring' | 'summer' | 'autumn' | 'winter', string> = {
  spring: 'بهار',
  summer: 'تابستان',
  autumn: 'پاییز',
  winter: 'زمستان',
};

