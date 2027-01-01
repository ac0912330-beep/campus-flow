import type { Subject } from '../types';

export const SUBJECT_COLOR_MAP: Record<
  Subject['color'],
  { dot: string; text: string; softBg: string; ring: string; bar: string }
> = {
  indigo: {
    dot: 'bg-indigo-500',
    text: 'text-indigo-700 dark:text-indigo-300',
    softBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    ring: 'stroke-indigo-600 dark:stroke-indigo-400',
    bar: 'bg-indigo-600 dark:bg-indigo-400',
  },
  emerald: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300',
    softBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    ring: 'stroke-emerald-600 dark:stroke-emerald-400',
    bar: 'bg-emerald-600 dark:bg-emerald-400',
  },
  amber: {
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
    softBg: 'bg-amber-50 dark:bg-amber-950/40',
    ring: 'stroke-amber-600 dark:stroke-amber-400',
    bar: 'bg-amber-500 dark:bg-amber-400',
  },
  sky: {
    dot: 'bg-sky-500',
    text: 'text-sky-700 dark:text-sky-300',
    softBg: 'bg-sky-50 dark:bg-sky-950/40',
    ring: 'stroke-sky-600 dark:stroke-sky-400',
    bar: 'bg-sky-600 dark:bg-sky-400',
  },
  rose: {
    dot: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    softBg: 'bg-rose-50 dark:bg-rose-950/40',
    ring: 'stroke-rose-600 dark:stroke-rose-400',
    bar: 'bg-rose-600 dark:bg-rose-400',
  },
  violet: {
    dot: 'bg-violet-500',
    text: 'text-violet-700 dark:text-violet-300',
    softBg: 'bg-violet-50 dark:bg-violet-950/40',
    ring: 'stroke-violet-600 dark:stroke-violet-400',
    bar: 'bg-violet-600 dark:bg-violet-400',
  },
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

export function getTodayShortDay(): 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' {
  const idx = new Date().getDay(); // 0=Sun..6=Sat
  const map: Record<number, 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'> = {
    0: 'Mon', // show Monday schedule on Sunday preview
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
  };
  return map[idx] || 'Mon';
}

export function getTodayFullDay(): 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun' {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
  return days[new Date().getDay()] || 'Mon';
}
