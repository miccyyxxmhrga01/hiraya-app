export type LanguagePref = 'en' | 'tl' | 'both';

export type QuoteSourceType = 'proverb' | 'classic' | 'original' | 'ai';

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
  author: string;
  sourceType: QuoteSourceType;
  isGoldenEligible: boolean;
}

export interface DailyUnlock {
  id: string;
  unlockDate: string; // YYYY-MM-DD
  quoteId: string;
  isGolden: boolean;
  openedAt: string; // ISO timestamp
  isFavorited: boolean;
  reflection?: string;
}

export interface FutureLetter {
  id: string;
  title: string;
  body: string;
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
}

export type AppTab = 'today' | 'letters' | 'keepsake' | 'settings';
