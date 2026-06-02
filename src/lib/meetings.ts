import type { CollectionEntry } from 'astro:content';

export type Committee = CollectionEntry<'committees'>;

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export interface Occurrence {
  date: Date; // local midnight of the meeting day
  startTime?: string; // "16:00"
  committee: Committee;
}

// How far the navigable calendar window extends around the current month.
export const CAL_PAST_MONTHS = 1;
export const CAL_FUTURE_MONTHS = 12;

export function weekdayIndex(w: Weekday): number {
  return WEEKDAYS.indexOf(w);
}

export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function parseMonthKey(key: string): Date {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1);
}

export function firstOfMonth(d = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

// The list of months (as first-of-month Dates) the calendar can navigate to.
export function calendarWindow(home: Date): Date[] {
  const out: Date[] = [];
  for (let i = -CAL_PAST_MONTHS; i <= CAL_FUTURE_MONTHS; i++) {
    out.push(addMonths(home, i));
  }
  return out;
}

// nth (1..5) occurrence of `weekday` in a month; null if it doesn't exist.
export function nthWeekdayOfMonth(
  year: number,
  monthIndex: number,
  weekday: number,
  n: number
): Date | null {
  const firstDow = new Date(year, monthIndex, 1).getDay();
  const day = 1 + ((weekday - firstDow + 7) % 7) + (n - 1) * 7;
  const d = new Date(year, monthIndex, day);
  return d.getMonth() === monthIndex ? d : null;
}

export function occurrencesInMonth(
  committees: Committee[],
  year: number,
  monthIndex: number
): Occurrence[] {
  const out: Occurrence[] = [];
  for (const c of committees) {
    const s = c.data.schedule;
    if (!s || !c.data.active) continue;
    const wd = weekdayIndex(s.weekday);
    for (const n of s.weeks) {
      const date = nthWeekdayOfMonth(year, monthIndex, wd, n);
      if (date) out.push({ date, startTime: s.startTime, committee: c });
    }
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function nextOccurrences(
  committees: Committee[],
  from: Date,
  count: number,
  horizonMonths = 6
): Occurrence[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const out: Occurrence[] = [];
  for (let i = 0; i <= horizonMonths; i++) {
    const d = addMonths(start, i);
    for (const o of occurrencesInMonth(committees, d.getFullYear(), d.getMonth())) {
      if (o.date >= start) out.push(o);
    }
  }
  return out.slice(0, count);
}

// Active bodies whose exact dates we can't yet compute (no structured schedule).
export function untrackedBodies(committees: Committee[]): Committee[] {
  return committees.filter((c) => c.data.active && !c.data.schedule);
}

const TIME_FMT = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

export function formatTime(hhmm?: string): string | undefined {
  if (!hhmm) return undefined;
  const [h, m] = hhmm.split(':').map(Number);
  return TIME_FMT.format(new Date(2000, 0, 1, h, m));
}
