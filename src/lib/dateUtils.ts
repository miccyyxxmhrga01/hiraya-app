import { QUOTES } from '../data/quotes';
import { Quote } from '../types';

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function diffDays(fromKey: string, toKey: string): number {
  const a = parseDateKey(fromKey);
  const b = parseDateKey(toKey);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatReadableDate(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongDate(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function normalizeTimeString(raw?: string | null): string {
  if (!raw) return '06:00';
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '06:00';
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return '06:00';
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseUnlockTime(timeStr: string): { hour: number; minute: number } {
  const clean = normalizeTimeString(timeStr);
  const [h, m] = clean.split(':').map(Number);
  return { hour: h, minute: m };
}

export function hourToTimeString(hour: number): string {
  const clamped = Math.max(0, Math.min(23, Math.floor(hour)));
  return `${String(clamped).padStart(2, '0')}:00`;
}

export function formatTimeLabel(timeStr: string): string {
  const { hour, minute } = parseUnlockTime(timeStr);
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function isPastUnlockTime(now: Date, timeStr: string): boolean {
  const { hour, minute } = parseUnlockTime(timeStr);
  return now.getHours() * 60 + now.getMinutes() >= hour * 60 + minute;
}

export function getCountdownParts(
  now: Date,
  unlockTime: string,
  isAlreadyPastUnlockToday: boolean
): {
  hours: string;
  minutes: string;
  seconds: string;
  totalSeconds: number;
} {
  const { hour, minute } = parseUnlockTime(unlockTime);
  const target = new Date(now);
  target.setHours(hour, minute, 0, 0);
  if (isAlreadyPastUnlockToday || target <= now) {
    target.setDate(target.getDate() + 1);
  }
  const totalSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    hours: pad(h),
    minutes: pad(m),
    seconds: pad(s),
    totalSeconds,
  };
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickQuoteForDate(seed: string, dateKey: string, forceGolden = false): {
  quote: Quote;
  isGolden: boolean;
} {
  // Cycle deterministically through shuffled indices per user seed so repeats stay minimal
  const dayNumber = Math.floor(parseDateKey(dateKey).getTime() / (1000 * 60 * 60 * 24));
  const offset = hashString(seed) % QUOTES.length;
  const step = 17; // coprime with 65 (gcd(17, 65) = 1) -> visits all 65 quotes before repeating
  const index = ((dayNumber * step + offset) % QUOTES.length + QUOTES.length) % QUOTES.length;
  const baseQuote = QUOTES[index];

  const goldenRoll = hashString(`${seed}:${dateKey}:golden`) % 20 === 0;
  const isGolden = forceGolden || (goldenRoll && baseQuote.isGoldenEligible);

  if (forceGolden && !baseQuote.isGoldenEligible) {
    const eligible = QUOTES.filter((q) => q.isGoldenEligible);
    const picked = eligible[hashString(`${seed}:${dateKey}`) % eligible.length];
    return { quote: picked, isGolden: true };
  }

  return { quote: baseQuote, isGolden };
}

export function getMonthGrid(year: number, monthIndex: number): (string | null)[] {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startWeekday = firstDay.getDay(); // 0=Sun..6=Sat

  const cells: (string | null)[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toDateKey(new Date(year, monthIndex, d)));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}
