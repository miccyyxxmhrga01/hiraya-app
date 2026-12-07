import { QUOTES } from '../data/quotes';
import { Quote, QuoteCategory, QuoteTier } from '../types';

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

export function getScheduledTierForDate(dateKey: string): QuoteTier {
  const d = parseDateKey(dateKey);
  if (d.getDate() === 1) return 'diamond';
  if (d.getDay() === 0) return 'golden';
  return 'daily';
}

export function shouldUseAiForDate(
  seed: string,
  dateKey: string,
  options?: { tier?: QuoteTier; vibeNote?: string }
): boolean {
  if (options?.tier === 'diamond') return true;
  if (options?.vibeNote && options.vibeNote.trim().length > 0) return true;
  return hashString(`${seed}:${dateKey}:ai-mix`) % 5 < 3; // 60% AI / 40% Curated
}

const VIBE_KEYWORDS: Record<QuoteCategory, string[]> = {
  motivation: [
    'dream',
    'goal',
    'exam',
    'study',
    'school',
    'board',
    'grow',
    'growth',
    'brave',
    'courage',
    'step',
    'future',
    'start',
    'pangarap',
    'laban',
    'aral',
    'tapang',
    'simula',
    'subok',
  ],
  love: [
    'love',
    'crush',
    'partner',
    'relationship',
    'boyfriend',
    'girlfriend',
    'husband',
    'wife',
    'miss',
    'devotion',
    'heart',
    'mahal',
    'pag-ibig',
    'ibig',
    'kilig',
    'jowa',
    'asawa',
    'puso',
  ],
  healing: [
    'heal',
    'healing',
    'rest',
    'recover',
    'scar',
    'wound',
    'gentle',
    'comfort',
    'hurt',
    'pain',
    'paghilom',
    'hilom',
    'pahinga',
    'sugat',
    'sakit',
    'alaga',
  ],
  work: [
    'work',
    'job',
    'shift',
    'office',
    'career',
    'boss',
    'burnout',
    'overtime',
    'tired',
    'exhausted',
    'commute',
    'hustle',
    'bills',
    'family',
    'trabaho',
    'pagod',
    'byahe',
    'kita',
    'kayod',
  ],
  heartbreak: [
    'heartbreak',
    'breakup',
    'broken',
    'ex',
    'let go',
    'letting go',
    'leave',
    'goodbye',
    'moved on',
    'move on',
    'rejected',
    'hiwalay',
    'pagbitaw',
    'bitaw',
    'iniwan',
    'sawi',
    'paalam',
  ],
  peace: [
    'peace',
    'calm',
    'quiet',
    'anxious',
    'anxiety',
    'stress',
    'worried',
    'grateful',
    'gratitude',
    'thankful',
    'breathe',
    'overwhelmed',
    'kapayapaan',
    'payapa',
    'kalma',
    'tahimik',
    'hinga',
    'salamat',
  ],
  poignant: [
    'sad',
    'cry',
    'crying',
    'tears',
    'grief',
    'lonely',
    'alone',
    'heavy',
    'hopeless',
    'dark',
    'depressed',
    'down',
    'malungkot',
    'lungkot',
    'iyak',
    'luha',
    'mabigat',
    'mag-isa',
    'dilim',
  ],
};

function scoreQuoteForVibe(quote: Quote, vibeNote: string): number {
  const clean = vibeNote.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ');
  const tokens = clean
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);
  if (tokens.length === 0) return 0;

  let score = 0;

  // Match inferred categories from keywords in English or Tagalog
  if (quote.category) {
    const catWords = VIBE_KEYWORDS[quote.category];
    for (const kw of catWords) {
      if (clean.includes(kw)) {
        score += 3;
      }
    }
  }

  // Match direct word overlap inside the quote text
  const quoteText = `${quote.textEn} ${quote.textTl}`.toLowerCase();
  for (const tok of tokens) {
    if (quoteText.includes(tok)) {
      score += 2;
    }
  }

  return score;
}

export function pickQuoteForDate(
  seed: string,
  dateKey: string,
  options?: {
    forceTier?: QuoteTier | null;
    categories?: QuoteCategory[];
    vibeNote?: string;
  }
): {
  quote: Quote;
  tier: QuoteTier;
  isGolden: boolean;
  isDiamond: boolean;
} {
  const tier: QuoteTier = options?.forceTier ?? getScheduledTierForDate(dateKey);
  const isDiamond = tier === 'diamond';
  const isGolden = tier === 'golden';

  const selectedCategories = options?.categories?.filter(Boolean) || [];
  const categoryFiltered =
    selectedCategories.length > 0
      ? QUOTES.filter((q) => q.category && selectedCategories.includes(q.category))
      : QUOTES;
  const basePool = categoryFiltered.length > 0 ? categoryFiltered : QUOTES;

  const eligiblePool =
    tier !== 'daily' ? basePool.filter((q) => q.isGoldenEligible) : basePool;
  let pool = eligiblePool.length > 0 ? eligiblePool : basePool;

  const cleanVibe = options?.vibeNote?.trim() || '';
  if (cleanVibe) {
    const scored = pool.map((q) => ({ q, score: scoreQuoteForVibe(q, cleanVibe) }));
    const maxScore = Math.max(...scored.map((s) => s.score));
    if (maxScore > 0) {
      const topMatches = scored
        .filter((s) => s.score >= Math.max(1, maxScore - 1))
        .map((s) => s.q);
      if (topMatches.length > 0) {
        pool = topMatches;
      }
    }
  }

  const dayNumber = Math.floor(parseDateKey(dateKey).getTime() / (1000 * 60 * 60 * 24));
  const offset = hashString(seed) % pool.length;
  const step = pool.length > 17 ? 17 : 7;
  const idxRaw =
    pool === QUOTES && !cleanVibe
      ? dayNumber * step + offset
      : hashString(`${seed}:${dateKey}:${cleanVibe}`) + dayNumber;
  const index = ((idxRaw % pool.length) + pool.length) % pool.length;

  return {
    quote: pool[index],
    tier,
    isGolden,
    isDiamond,
  };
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
