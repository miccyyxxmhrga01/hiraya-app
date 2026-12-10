export type LanguagePref = 'en' | 'tl' | 'both';

export type QuoteSourceType = 'proverb' | 'classic' | 'original' | 'ai';

export type QuoteTier = 'daily' | 'golden' | 'diamond';

export type QuoteCategory =
  | 'motivation'
  | 'love'
  | 'healing'
  | 'work'
  | 'heartbreak'
  | 'peace'
  | 'poignant';

export type SadnessLevel = 1 | 2 | 3 | 4 | 5;

export type WeatherMood = 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow';

export type WeatherPreviewMode = WeatherMood | 'auto' | 'night';

export interface WeatherState {
  mood: WeatherMood;
  label: string;
  tempC: number | null;
  isDay: boolean;
  city?: string;
  isLive: boolean;
}

export interface Quote {
  id: string;
  textEn: string;
  textTl: string;
  explanationEn?: string;
  explanationTl?: string;
  author: string;
  sourceType: QuoteSourceType;
  isGoldenEligible: boolean;
  category?: QuoteCategory;
}

export interface DailyUnlock {
  id: string;
  unlockDate: string; // YYYY-MM-DD
  quoteId: string;
  isGolden: boolean;
  isDiamond?: boolean;
  openedAt: string; // ISO timestamp
  isFavorited: boolean;
  reflection?: string;
  sadnessLevel?: SadnessLevel;
}

export interface FutureLetter {
  id: string;
  title: string;
  body: string;
  category?: string;
  unlockDate: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  openedAt: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  provider: 'email' | 'google';
}

export interface UserProfile {
  languagePref: LanguagePref;
  unlockTime: string; // HH:MM (24-hour, default "06:00")
  pendingUnlockTime: string | null;
  pendingUnlockEffectiveDate: string | null; // YYYY-MM-DD
  soundEnabled: boolean;
  aiQuotesEnabled: boolean;
  notificationsEnabled: boolean;
  firstSeenDate: string; // YYYY-MM-DD
  quoteCategories: QuoteCategory[];
  quoteVibeNote: string;
}

export type AppTab = 'today' | 'letters' | 'keepsake' | 'settings';
