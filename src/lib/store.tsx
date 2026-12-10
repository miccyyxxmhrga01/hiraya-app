import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { QUOTES_BY_ID } from '../data/quotes';
import {
  AuthUser,
  DailyUnlock,
  FutureLetter,
  LanguagePref,
  Quote,
  QuoteCategory,
  QuoteTier,
  SadnessLevel,
  UserProfile,
  WeatherPreviewMode,
  WeatherState,
} from '../types';
import { AiStatus, checkAiStatus, requestDailyAiQuote } from './aiQuotes';
import {
  addDays,
  hourToTimeString,
  isPastUnlockTime,
  normalizeTimeString,
  parseUnlockTime,
  pickQuoteForDate,
  shouldUseAiForDate,
  toDateKey,
} from './dateUtils';
import { playSunriseChime } from './sound';
import {
  sendServerTestPush,
  subscribeToWebPush,
  WebPushSubscribeStatus,
} from './push';
import {
  closeExternalBrowser,
  isNativeApp,
  openExternalOAuthUrl,
  scheduleNativeMorningReminder,
  sendNativeTestNotification,
} from './nativeBridge';
import { isSupabaseConfigured, supabase, supabaseConfigIssue } from './supabase';
import { fetchLiveWeather } from './weather';

const STORAGE_KEY = 'hiraya_v1_state';

interface PersistedState {
  guestSeed: string;
  user: AuthUser | null;
  profile: UserProfile;
  unlocks: Record<string, DailyUnlock>; // keyed by YYYY-MM-DD
  aiQuotes: Record<string, Quote>; // keyed by YYYY-MM-DD
  letters: FutureLetter[];
  pushSubscription: PushSubscriptionJSON | null;
  simulatedDayOffset: number;
  forceTierOverride: { dateKey: string; tier: QuoteTier } | null;
}

function createGuestSeed(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `guest-${Math.random().toString(36).slice(2, 10)}`;
}

function getDefaultState(): PersistedState {
  const today = toDateKey(new Date());
  return {
    guestSeed: createGuestSeed(),
    user: null,
    profile: {
      languagePref: 'both',
      unlockTime: '06:00',
      pendingUnlockTime: null,
      pendingUnlockEffectiveDate: null,
      soundEnabled: true,
      aiQuotesEnabled: true,
      notificationsEnabled: false,
      firstSeenDate: today,
      quoteCategories: [],
      quoteVibeNote: '',
    },
    unlocks: {},
    aiQuotes: {},
    letters: [],
    pushSubscription: null,
    simulatedDayOffset: 0,
    forceTierOverride: null,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState> & {
      forceGoldenDateKey?: string | null;
    };
    const def = getDefaultState();
    const rawProfile = (parsed.profile || {}) as Partial<UserProfile> & {
      unlockHour?: number;
      pendingUnlockHour?: number | null;
    };
    const migratedUnlockTime = rawProfile.unlockTime
      ? normalizeTimeString(rawProfile.unlockTime)
      : typeof rawProfile.unlockHour === 'number'
      ? hourToTimeString(rawProfile.unlockHour)
      : def.profile.unlockTime;
    const migratedPendingTime = rawProfile.pendingUnlockTime
      ? normalizeTimeString(rawProfile.pendingUnlockTime)
      : typeof rawProfile.pendingUnlockHour === 'number'
      ? hourToTimeString(rawProfile.pendingUnlockHour)
      : null;

    const savedUser =
      parsed.user &&
      parsed.user.id !== 'local-google-demo' &&
      parsed.user.email !== 'friend@gmail.com'
        ? parsed.user
        : null;

    const migratedOverride =
      parsed.forceTierOverride ??
      (parsed.forceGoldenDateKey
        ? { dateKey: parsed.forceGoldenDateKey, tier: 'golden' as QuoteTier }
        : null);

    return {
      ...def,
      ...parsed,
      user: savedUser,
      profile: {
        ...def.profile,
        ...rawProfile,
        unlockTime: migratedUnlockTime,
        pendingUnlockTime: migratedPendingTime,
        quoteCategories: Array.isArray(rawProfile.quoteCategories)
          ? rawProfile.quoteCategories
          : [],
        quoteVibeNote:
          typeof rawProfile.quoteVibeNote === 'string' ? rawProfile.quoteVibeNote : '',
      },
      unlocks: parsed.unlocks || {},
      aiQuotes: parsed.aiQuotes || {},
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
      pushSubscription: parsed.pushSubscription ?? null,
      forceTierOverride: migratedOverride,
    };
  } catch {
    return getDefaultState();
  }
}

interface HirayaContextValue {
  user: AuthUser | null;
  profile: UserProfile;
  todayKey: string;
  realTodayKey: string;
  simulatedDayOffset: number;
  isMorningUnlocked: boolean;
  todayQuote: Quote;
  todayTier: QuoteTier;
  todayIsGolden: boolean;
  todayIsDiamond: boolean;
  todayUnlock: DailyUnlock | null;
  unlocks: Record<string, DailyUnlock>;
  letters: FutureLetter[];
  readyLetters: FutureLetter[];
  sealedLetters: FutureLetter[];
  openedLetters: FutureLetter[];
  activeCardLang: 'en' | 'tl';
  toggleCardLang: () => void;
  setLanguagePref: (pref: LanguagePref) => void;
  setUnlockTime: (timeStr: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setAiQuotesEnabled: (enabled: boolean) => void;
  setQuoteCategories: (categories: QuoteCategory[]) => void;
  setQuoteVibeNote: (note: string) => void;
  aiStatus: AiStatus;
  isGeneratingAi: boolean;
  getQuoteById: (quoteId: string) => Quote | undefined;
  weather: WeatherState;
  weatherOverride: WeatherPreviewMode;
  setWeatherOverride: (mode: WeatherPreviewMode) => void;
  refreshWeather: (useGps?: boolean) => Promise<void>;
  hasPushSubscription: boolean;
  requestNotifications: () => Promise<WebPushSubscribeStatus>;
  sendTestPushNotification: () => Promise<boolean>;
  openTodayNote: () => void;
  toggleFavorite: (dateKey: string) => void;
  saveReflection: (dateKey: string, text: string) => void;
  saveSadnessLevel: (dateKey: string, level: SadnessLevel) => void;
  createFutureLetter: (title: string, body: string, unlockDate: string, category?: string) => void;
  openFutureLetter: (letterId: string) => void;
  deleteLetter: (letterId: string) => void;
  deleteOpenedLetter: (letterId: string) => void;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  // Preview Lab actions
  simulateNextMorning: () => void;
  triggerGoldenToday: () => void;
  triggerDiamondToday: () => void;
  deliverNextLetterNow: () => boolean;
  resetDemo: () => void;
  isSupabaseLive: boolean;
  syncStatus: 'local' | 'syncing' | 'synced';
  authError: string | null;
  clearAuthError: () => void;
}

interface RemoteProfileRow {
  language_pref?: LanguagePref;
  unlock_hour?: number;
  pending_unlock_hour?: number | null;
  unlock_time?: string | null;
  pending_unlock_time?: string | null;
  pending_unlock_effective_date?: string | null;
  sound_enabled?: boolean;
  ai_quotes_enabled?: boolean;
  first_seen_date?: string;
  quote_categories?: QuoteCategory[] | null;
  quote_vibe_note?: string | null;
}

interface RemoteQuoteRow {
  id: string;
  text_en: string;
  text_tl: string;
  author: string;
  source_type: Quote['sourceType'];
  is_golden_eligible: boolean;
}

interface RemoteUnlockRow {
  id: string;
  unlock_date: string;
  quote_id: string;
  is_golden: boolean;
  is_diamond?: boolean | null;
  opened_at: string;
  is_favorited: boolean;
  reflection: string | null;
  sadness_level?: number | null;
  quotes: RemoteQuoteRow | RemoteQuoteRow[] | null;
}

interface RemoteLetterRow {
  id: string;
  title: string | null;
  body: string;
  category?: string | null;
  unlock_date: string;
  opened_at: string | null;
  created_at: string;
}

const HirayaContext = createContext<HirayaContextValue | null>(null);

export function HirayaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const stateRef = useRef<PersistedState>(state);
  stateRef.current = state;

  const serverOffsetRef = useRef<number>(0);
  const [now, setNow] = useState<Date>(() => new Date());
  const [cardLangFlip, setCardLangFlip] = useState<'en' | 'tl'>('en');
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');
  const [aiStatus, setAiStatus] = useState<AiStatus>({
    configured: false,
    provider: 'gemini',
    model: 'gemini-3.5-flash-lite',
    checked: false,
  });
  const [weather, setWeather] = useState<WeatherState>({
    mood: 'clear',
    label: 'Morning sky',
    tempC: null,
    isDay: true,
    isLive: false,
  });
  const [weatherOverride, setWeatherOverride] = useState<WeatherPreviewMode>('auto');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const clearAuthError = useCallback(() => setAuthError(null), []);
  const attemptedAiDatesRef = useRef<Set<string>>(new Set());
  const hydratedUserRef = useRef<string | null>(null);

  const refreshWeather = useCallback(async (useGps = false) => {
    const next = await fetchLiveWeather(useGps);
    setWeather(next);
  }, []);

  // Load real-time local weather for Today page and refresh every 20 minutes
  useEffect(() => {
    refreshWeather(false);
    const id = window.setInterval(() => {
      refreshWeather(false);
    }, 20 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [refreshWeather]);

  // Check whether server-side Gemini AI is configured
  useEffect(() => {
    let active = true;
    checkAiStatus().then((status) => {
      if (active) setAiStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync server-verified time from Supabase so device clock edits cannot bypass morning unlocks
  useEffect(() => {
    if (!supabase) return;
    supabase.rpc('get_server_time').then(({ data, error }) => {
      if (!error && typeof data === 'string') {
        const serverMs = new Date(data).getTime();
        if (!Number.isNaN(serverMs)) {
          serverOffsetRef.current = serverMs - Date.now();
          setNow(new Date(Date.now() + serverOffsetRef.current));
        }
      }
    });
  }, []);

  // Keep clock fresh every 15s for unlock boundary & countdown accuracy
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date(Date.now() + serverOffsetRef.current));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Real today & effective today (with Preview Lab day offset)
  const realTodayKey = toDateKey(now);
  const todayKey = useMemo(
    () => addDays(realTodayKey, state.simulatedDayOffset),
    [realTodayKey, state.simulatedDayOffset]
  );

  // Apply pending unlock time automatically once effective date arrives
  useEffect(() => {
    const { pendingUnlockTime, pendingUnlockEffectiveDate } = state.profile;
    if (
      pendingUnlockTime !== null &&
      pendingUnlockEffectiveDate &&
      todayKey >= pendingUnlockEffectiveDate
    ) {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          unlockTime: pendingUnlockTime,
          pendingUnlockTime: null,
          pendingUnlockEffectiveDate: null,
        },
      }));
    }
  }, [todayKey, state.profile.pendingUnlockTime, state.profile.pendingUnlockEffectiveDate]);

  const hydrateFromSupabase = useCallback(async (userId: string) => {
    if (!supabase || hydratedUserRef.current === userId) return;
    hydratedUserRef.current = userId;
    setSyncStatus('syncing');

    const sb = supabase;
    try {
      const [profileRes, unlocksRes, lettersRes] = await Promise.all([
        sb
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle(),
        sb
          .from('daily_unlocks')
          .select(
            '*, quotes(id, text_en, text_tl, author, source_type, is_golden_eligible)'
          )
          .eq('user_id', userId),
        sb
          .from('future_letters')
          .select('*')
          .eq('user_id', userId),
      ]);

      const snapshot = stateRef.current;

      const remoteUnlocks: Record<string, DailyUnlock> = {};
      const remoteAiQuotes: Record<string, Quote> = {};
      for (const row of (unlocksRes.data || []) as RemoteUnlockRow[]) {
        const parsedSadness =
          typeof row.sadness_level === 'number' &&
          row.sadness_level >= 1 &&
          row.sadness_level <= 5
            ? (row.sadness_level as SadnessLevel)
            : undefined;
        remoteUnlocks[row.unlock_date] = {
          id: row.id,
          unlockDate: row.unlock_date,
          quoteId: row.quote_id,
          isGolden: row.is_golden,
          isDiamond: Boolean(row.is_diamond),
          openedAt: row.opened_at,
          isFavorited: row.is_favorited,
          reflection: row.reflection || undefined,
          sadnessLevel: parsedSadness,
        };
        const qRow = Array.isArray(row.quotes) ? row.quotes[0] : row.quotes;
        if (qRow && qRow.source_type === 'ai') {
          const existingLocal = snapshot.aiQuotes[row.unlock_date];
          remoteAiQuotes[row.unlock_date] = {
            id: qRow.id,
            textEn: qRow.text_en,
            textTl: qRow.text_tl,
            author: qRow.author || '',
            sourceType: 'ai',
            isGoldenEligible: qRow.is_golden_eligible,
            ...(existingLocal?.id === qRow.id
              ? {
                  explanationEn: existingLocal.explanationEn,
                  explanationTl: existingLocal.explanationTl,
                }
              : {}),
          };
        }
      }

      // Push any local-only guest unlocks up to Supabase so Day 1 is preserved
      const localOnlyUnlocks = Object.values(snapshot.unlocks).filter(
        (u) => !remoteUnlocks[u.unlockDate]
      );
      for (const u of localOnlyUnlocks) {
        const quote =
          QUOTES_BY_ID[u.quoteId] ||
          Object.values(snapshot.aiQuotes).find((q) => q.id === u.quoteId);
        if (quote) {
          await sb.from('quotes').upsert(
            {
              id: quote.id,
              text_en: quote.textEn,
              text_tl: quote.textTl,
              author: quote.author,
              source_type: quote.sourceType,
              is_golden_eligible: quote.isGoldenEligible,
            },
            { onConflict: 'id', ignoreDuplicates: true }
          );
          await sb.from('daily_unlocks').upsert(
            {
              user_id: userId,
              unlock_date: u.unlockDate,
              quote_id: u.quoteId,
              is_golden: u.isGolden,
              opened_at: u.openedAt,
              is_favorited: u.isFavorited,
              reflection: u.reflection || null,
            },
            { onConflict: 'user_id,unlock_date' }
          );
          if (u.isDiamond || u.sadnessLevel) {
            await sb
              .from('daily_unlocks')
              .update({
                ...(u.isDiamond ? { is_diamond: true } : {}),
                ...(u.sadnessLevel ? { sadness_level: u.sadnessLevel } : {}),
              })
              .eq('user_id', userId)
              .eq('unlock_date', u.unlockDate);
          }
        }
      }

      const remoteLetters: FutureLetter[] = ((lettersRes.data || []) as RemoteLetterRow[]).map(
        (r) => ({
          id: r.id,
          title: r.title || 'A quiet note for later',
          body: r.body,
          category: r.category || undefined,
          unlockDate: r.unlock_date,
          createdAt: r.created_at,
          openedAt: r.opened_at,
        })
      );
      const remoteLetterIds = new Set(remoteLetters.map((l) => l.id));
      const localOnlyLetters = snapshot.letters.filter((l) => !remoteLetterIds.has(l.id));
      if (localOnlyLetters.length > 0) {
        await sb.from('future_letters').upsert(
          localOnlyLetters.map((l) => ({
            id: l.id,
            user_id: userId,
            title: l.title,
            body: l.body,
            unlock_date: l.unlockDate,
            opened_at: l.openedAt,
            created_at: l.createdAt,
          })),
          { onConflict: 'id' }
        );
      }

      const pRow = profileRes.data as RemoteProfileRow | null;
      if (snapshot.pushSubscription) {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Manila';
        await sb
          .from('profiles')
          .update({
            push_subscription: snapshot.pushSubscription,
            timezone: tz,
          })
          .eq('id', userId);
      }
      setState((prev) => ({
        ...prev,
        profile: pRow
          ? {
              ...prev.profile,
              languagePref: pRow.language_pref || prev.profile.languagePref,
              unlockTime: pRow.unlock_time
                ? normalizeTimeString(pRow.unlock_time)
                : typeof pRow.unlock_hour === 'number'
                ? hourToTimeString(pRow.unlock_hour)
                : prev.profile.unlockTime,
              pendingUnlockTime: pRow.pending_unlock_time
                ? normalizeTimeString(pRow.pending_unlock_time)
                : typeof pRow.pending_unlock_hour === 'number'
                ? hourToTimeString(pRow.pending_unlock_hour)
                : null,
              pendingUnlockEffectiveDate: pRow.pending_unlock_effective_date ?? null,
              soundEnabled: pRow.sound_enabled ?? prev.profile.soundEnabled,
              aiQuotesEnabled: pRow.ai_quotes_enabled ?? prev.profile.aiQuotesEnabled,
              quoteCategories: Array.isArray(pRow.quote_categories)
                ? pRow.quote_categories
                : prev.profile.quoteCategories,
              quoteVibeNote:
                typeof pRow.quote_vibe_note === 'string'
                  ? pRow.quote_vibe_note
                  : prev.profile.quoteVibeNote,
              firstSeenDate:
                pRow.first_seen_date && pRow.first_seen_date < prev.profile.firstSeenDate
                  ? pRow.first_seen_date
                  : prev.profile.firstSeenDate,
            }
          : prev.profile,
        unlocks: { ...prev.unlocks, ...remoteUnlocks },
        aiQuotes: { ...prev.aiQuotes, ...remoteAiQuotes },
        letters: [...remoteLetters, ...localOnlyLetters].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        ),
      }));
      setSyncStatus('synced');
    } catch {
      hydratedUserRef.current = null;
      setSyncStatus('local');
    }
  }, []);

  // Surface any Supabase / Google OAuth redirect error parameters cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const rawError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');
    if (rawError) {
      setAuthError(rawError);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Catch deep-link OAuth redirect (`hiraya://auth-callback`) inside the native Android app
  useEffect(() => {
    if (!isNativeApp() || !supabase) return;
    const sb = supabase;
    let handlePromise = CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
      if (!url || !url.startsWith('hiraya://')) return;
      try {
        const parsed = new URL(url);
        const searchParams = parsed.searchParams;
        const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const errMsg =
          searchParams.get('error_description') ||
          hashParams.get('error_description') ||
          searchParams.get('error') ||
          hashParams.get('error');

        if (errMsg) {
          setAuthError(errMsg);
        } else {
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          const code = searchParams.get('code');
          if (accessToken && refreshToken) {
            const { error } = await sb.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (error) setAuthError(error.message);
          } else if (code) {
            const { error } = await sb.auth.exchangeCodeForSession(code);
            if (error) setAuthError(error.message);
          }
        }
      } catch {
        setAuthError('Could not complete Google Sign-In callback.');
      } finally {
        await closeExternalBrowser();
      }
    });

    return () => {
      handlePromise.then((h) => h.remove()).catch(() => {});
    };
  }, []);

  // Optional Supabase session listener when env vars are present
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const sUser = data.session?.user;
      if (sUser) {
        setState((prev) => ({
          ...prev,
          user: {
            id: sUser.id,
            email: sUser.email || '',
            displayName:
              (sUser.user_metadata?.full_name as string) ||
              sUser.email?.split('@')[0] ||
              'Friend',
            provider: sUser.app_metadata?.provider === 'google' ? 'google' : 'email',
          },
        }));
        hydrateFromSupabase(sUser.id);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const sUser = session?.user;
      if (sUser) {
        setState((prev) => ({
          ...prev,
          user: {
            id: sUser.id,
            email: sUser.email || '',
            displayName:
              (sUser.user_metadata?.full_name as string) ||
              sUser.email?.split('@')[0] ||
              'Friend',
            provider: sUser.app_metadata?.provider === 'google' ? 'google' : 'email',
          },
        }));
        hydrateFromSupabase(sUser.id);
      } else if (event === 'SIGNED_OUT') {
        hydratedUserRef.current = null;
        setSyncStatus('local');
        setState((prev) => ({
          ...prev,
          user: null,
        }));
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [hydrateFromSupabase]);

  // Before unlockTime on the real current day, wait until morning (simulated future mornings are already awake)
  const isMorningUnlocked =
    state.simulatedDayOffset > 0 || isPastUnlockTime(now, state.profile.unlockTime);

  const userSeed = state.user?.id || state.guestSeed;
  const forceTier =
    state.forceTierOverride?.dateKey === todayKey ? state.forceTierOverride.tier : null;

  const {
    quote: curatedQuote,
    tier: todayTier,
    isGolden: todayIsGolden,
    isDiamond: todayIsDiamond,
  } = useMemo(
    () =>
      pickQuoteForDate(userSeed, todayKey, {
        forceTier,
        categories: state.profile.quoteCategories,
        vibeNote: state.profile.quoteVibeNote,
      }),
    [
      userSeed,
      todayKey,
      forceTier,
      state.profile.quoteCategories,
      state.profile.quoteVibeNote,
    ]
  );

  const todayUsesAi =
    state.profile.aiQuotesEnabled &&
    shouldUseAiForDate(userSeed, todayKey, {
      tier: todayTier,
      vibeNote: state.profile.quoteVibeNote,
    });

  const getQuoteById = useCallback(
    (quoteId: string): Quote | undefined => {
      if (QUOTES_BY_ID[quoteId]) return QUOTES_BY_ID[quoteId];
      return Object.values(state.aiQuotes).find((q) => q.id === quoteId);
    },
    [state.aiQuotes]
  );

  const todayUnlock = state.unlocks[todayKey] || null;
  const aiPrefsSignature = `${todayKey}:${todayTier}:${state.profile.quoteCategories.join(',')}:${state.profile.quoteVibeNote}`;

  // Craft at most one AI quote on AI-mix days when Gemini is configured & enabled
  useEffect(() => {
    if (
      !todayUsesAi ||
      !isMorningUnlocked ||
      !aiStatus.checked ||
      !aiStatus.configured ||
      state.aiQuotes[todayKey] ||
      state.unlocks[todayKey] ||
      attemptedAiDatesRef.current.has(aiPrefsSignature)
    ) {
      return;
    }

    attemptedAiDatesRef.current.add(aiPrefsSignature);
    let cancelled = false;
    setIsGeneratingAi(true);

    const recentQuotes = Object.values(state.unlocks)
      .sort((a, b) => b.unlockDate.localeCompare(a.unlockDate))
      .slice(0, 6)
      .map((u) => getQuoteById(u.quoteId)?.textEn)
      .filter((t): t is string => Boolean(t));

    requestDailyAiQuote({
      dateKey: todayKey,
      tier: todayTier,
      isGolden: todayIsGolden,
      isDiamond: todayIsDiamond,
      categories: state.profile.quoteCategories,
      vibeNote: state.profile.quoteVibeNote,
      recentQuotes,
    })
      .then((aiQuote) => {
        if (!cancelled && aiQuote) {
          setState((prev) => {
            if (prev.aiQuotes[todayKey] || prev.unlocks[todayKey]) return prev;
            return {
              ...prev,
              aiQuotes: {
                ...prev.aiQuotes,
                [todayKey]: aiQuote,
              },
            };
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsGeneratingAi(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    todayUsesAi,
    state.profile.quoteCategories,
    state.profile.quoteVibeNote,
    isMorningUnlocked,
    aiStatus.checked,
    aiStatus.configured,
    state.aiQuotes,
    state.unlocks,
    todayKey,
    todayTier,
    todayIsGolden,
    todayIsDiamond,
    aiPrefsSignature,
    getQuoteById,
  ]);

  const todayQuote: Quote = useMemo(() => {
    if (todayUnlock) {
      return getQuoteById(todayUnlock.quoteId) || curatedQuote;
    }
    if (todayUsesAi && state.aiQuotes[todayKey]) {
      return state.aiQuotes[todayKey];
    }
    return curatedQuote;
  }, [todayUnlock, getQuoteById, curatedQuote, todayUsesAi, state.aiQuotes, todayKey]);

  const activeCardLang: 'en' | 'tl' = useMemo(() => {
    if (state.profile.languagePref === 'en') return 'en';
    if (state.profile.languagePref === 'tl') return 'tl';
    return cardLangFlip;
  }, [state.profile.languagePref, cardLangFlip]);

  const toggleCardLang = useCallback(() => {
    setCardLangFlip((prev) => (prev === 'en' ? 'tl' : 'en'));
  }, []);

  const setLanguagePref = useCallback((pref: LanguagePref) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, languagePref: pref },
    }));
    if (pref === 'en' || pref === 'tl') {
      setCardLangFlip(pref);
    }
    if (supabase && state.user) {
      supabase
        .from('profiles')
        .update({ language_pref: pref })
        .eq('id', state.user.id)
        .then(() => {});
    }
  }, [state.user]);

  const setUnlockTime = useCallback(
    (rawTime: string) => {
      const normalized = normalizeTimeString(rawTime);
      const tomorrow = addDays(todayKey, 1);
      const snapshot = stateRef.current;
      const alreadyOpenedToday = Boolean(snapshot.unlocks[todayKey]);
      const applyNow =
        !alreadyOpenedToday &&
        snapshot.simulatedDayOffset === 0 &&
        !isPastUnlockTime(now, normalized);

      setState((prev) => {
        if (applyNow) {
          return {
            ...prev,
            profile: {
              ...prev.profile,
              unlockTime: normalized,
              pendingUnlockTime: null,
              pendingUnlockEffectiveDate: null,
            },
          };
        }
        return {
          ...prev,
          profile: {
            ...prev.profile,
            pendingUnlockTime: normalized === prev.profile.unlockTime ? null : normalized,
            pendingUnlockEffectiveDate: normalized === prev.profile.unlockTime ? null : tomorrow,
          },
        };
      });

      if (isNativeApp() && snapshot.profile.notificationsEnabled) {
        scheduleNativeMorningReminder(normalized).catch(() => {});
      }

      if (supabase && snapshot.user) {
        const sb = supabase;
        const uid = snapshot.user.id;
        const { hour } = parseUnlockTime(normalized);
        const clampedHour = Math.max(4, Math.min(11, hour));

        // Update legacy integer column safely + try exact HH:MM columns if present
        sb.from('profiles')
          .update(
            applyNow
              ? {
                  unlock_hour: clampedHour,
                  pending_unlock_hour: null,
                  pending_unlock_effective_date: null,
                }
              : {
                  pending_unlock_hour:
                    normalized === snapshot.profile.unlockTime ? null : clampedHour,
                  pending_unlock_effective_date:
                    normalized === snapshot.profile.unlockTime ? null : tomorrow,
                }
          )
          .eq('id', uid)
          .then(() => {});

        sb.from('profiles')
          .update(
            applyNow
              ? {
                  unlock_time: normalized,
                  pending_unlock_time: null,
                }
              : {
                  pending_unlock_time:
                    normalized === snapshot.profile.unlockTime ? null : normalized,
                }
          )
          .eq('id', uid)
          .then(() => {});
      }
    },
    [todayKey, now]
  );

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, soundEnabled: enabled },
    }));
    const uid = stateRef.current.user?.id;
    if (supabase && uid) {
      supabase
        .from('profiles')
        .update({ sound_enabled: enabled })
        .eq('id', uid)
        .then(() => {});
    }
  }, []);

  const setAiQuotesEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, aiQuotesEnabled: enabled },
    }));
    if (supabase && state.user) {
      supabase
        .from('profiles')
        .update({ ai_quotes_enabled: enabled })
        .eq('id', state.user.id)
        .then(() => {});
    }
  }, [state.user]);

  const setQuoteCategories = useCallback(
    (categories: QuoteCategory[]) => {
      setState((prev) => {
        const nextAi = { ...prev.aiQuotes };
        if (!prev.unlocks[todayKey]) {
          delete nextAi[todayKey];
        }
        return {
          ...prev,
          profile: { ...prev.profile, quoteCategories: categories },
          aiQuotes: nextAi,
        };
      });
      const uid = stateRef.current.user?.id;
      if (supabase && uid) {
        supabase
          .from('profiles')
          .update({ quote_categories: categories })
          .eq('id', uid)
          .then(() => {});
      }
    },
    [todayKey]
  );

  const setQuoteVibeNote = useCallback(
    (note: string) => {
      const clean = note.replace(/\r?\n/g, ' ').trim().slice(0, 140);
      setState((prev) => {
        const nextAi = { ...prev.aiQuotes };
        if (!prev.unlocks[todayKey]) {
          delete nextAi[todayKey];
        }
        return {
          ...prev,
          profile: { ...prev.profile, quoteVibeNote: clean },
          aiQuotes: nextAi,
        };
      });
      const uid = stateRef.current.user?.id;
      if (supabase && uid) {
        supabase
          .from('profiles')
          .update({ quote_vibe_note: clean })
          .eq('id', uid)
          .then(() => {});
      }
    },
    [todayKey]
  );

  const requestNotifications = useCallback(async (): Promise<WebPushSubscribeStatus> => {
    if (isNativeApp()) {
      const nativeRes = await scheduleNativeMorningReminder(stateRef.current.profile.unlockTime);
      const grantedNative = nativeRes === 'scheduled';
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          notificationsEnabled: grantedNative
            ? true
            : nativeRes === 'denied'
            ? false
            : prev.profile.notificationsEnabled,
        },
      }));
      if (grantedNative) {
        await sendNativeTestNotification();
        return 'subscribed';
      }
      return nativeRes === 'denied' ? 'denied' : 'unsupported';
    }

    const res = await subscribeToWebPush();
    const granted = res.status === 'subscribed' || res.status === 'permission_only';

    setState((prev) => ({
      ...prev,
      pushSubscription: res.subscription ?? prev.pushSubscription,
      profile: {
        ...prev.profile,
        notificationsEnabled: granted
          ? true
          : res.status === 'denied'
          ? false
          : prev.profile.notificationsEnabled,
      },
    }));

    const uid = stateRef.current.user?.id;
    if (supabase && uid && res.subscription) {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Manila';
      supabase
        .from('profiles')
        .update({
          push_subscription: res.subscription,
          timezone: tz,
        })
        .eq('id', uid)
        .then(() => {});
    }

    if (granted) {
      if (res.subscription) {
        await sendServerTestPush(res.subscription);
      } else {
        try {
          new Notification('Hiraya', {
            body: 'Morning reminders are on. See you at sunrise.',
            icon: '/icon-192.png',
          });
        } catch {
          navigator.serviceWorker?.ready
            .then((reg) =>
              reg.showNotification('Hiraya', {
                body: 'Morning reminders are on. See you at sunrise.',
                icon: '/icon-192.png',
              })
            )
            .catch(() => {});
        }
      }
    }

    return res.status;
  }, []);

  const sendTestPushNotification = useCallback(async (): Promise<boolean> => {
    if (isNativeApp()) {
      return await sendNativeTestNotification();
    }
    const sub = stateRef.current.pushSubscription;
    if (sub) {
      const sent = await sendServerTestPush(sub);
      if (sent) return true;
    }
    try {
      const reg = await navigator.serviceWorker?.ready;
      if (reg) {
        await reg.showNotification('Hiraya', {
          body: 'Your morning note reminder is ready!',
          icon: '/icon-192.png',
        });
        return true;
      }
    } catch {
      // ignore fallback errors
    }
    return false;
  }, []);

  const openTodayNote = useCallback(() => {
    setState((prev) => {
      if (prev.unlocks[todayKey]) return prev;
      const unlock: DailyUnlock = {
        id: `unlock-${todayKey}`,
        unlockDate: todayKey,
        quoteId: todayQuote.id,
        isGolden: todayIsGolden,
        isDiamond: todayIsDiamond,
        openedAt: new Date().toISOString(),
        isFavorited: false,
      };
      return {
        ...prev,
        unlocks: {
          ...prev.unlocks,
          [todayKey]: unlock,
        },
      };
    });

    playSunriseChime(state.profile.soundEnabled, todayIsGolden || todayIsDiamond);

    if (supabase && state.user) {
      const sb = supabase;
      const uid = state.user.id;
      const syncUnlock = async () => {
        await sb.from('quotes').upsert(
          {
            id: todayQuote.id,
            text_en: todayQuote.textEn,
            text_tl: todayQuote.textTl,
            author: todayQuote.author,
            source_type: todayQuote.sourceType,
            is_golden_eligible: todayQuote.isGoldenEligible,
          },
          { onConflict: 'id', ignoreDuplicates: true }
        );
        await sb.from('daily_unlocks').upsert(
          {
            user_id: uid,
            unlock_date: todayKey,
            quote_id: todayQuote.id,
            is_golden: todayIsGolden,
          },
          { onConflict: 'user_id,unlock_date' }
        );
        if (todayIsDiamond) {
          await sb
            .from('daily_unlocks')
            .update({ is_diamond: true })
            .eq('user_id', uid)
            .eq('unlock_date', todayKey);
        }
      };
      syncUnlock().catch(() => {});
    }
  }, [
    todayKey,
    todayQuote,
    todayIsGolden,
    todayIsDiamond,
    state.profile.soundEnabled,
    state.user,
  ]);

  const toggleFavorite = useCallback(
    (dateKey: string) => {
      setState((prev) => {
        const existing = prev.unlocks[dateKey];
        if (!existing) return prev;
        const nextFav = !existing.isFavorited;
        if (supabase && prev.user) {
          supabase
            .from('daily_unlocks')
            .update({ is_favorited: nextFav })
            .eq('user_id', prev.user.id)
            .eq('unlock_date', dateKey)
            .then(() => {});
        }
        return {
          ...prev,
          unlocks: {
            ...prev.unlocks,
            [dateKey]: { ...existing, isFavorited: nextFav },
          },
        };
      });
    },
    []
  );

  const saveReflection = useCallback((dateKey: string, text: string) => {
    const normalized = text.replace(/\r\n/g, '\n').trim();
    setState((prev) => {
      const existing = prev.unlocks[dateKey];
      if (!existing) return prev;
      if (supabase && prev.user) {
        supabase
          .from('daily_unlocks')
          .update({ reflection: normalized })
          .eq('user_id', prev.user.id)
          .eq('unlock_date', dateKey)
          .then(() => {});
      }
      return {
        ...prev,
        unlocks: {
          ...prev.unlocks,
          [dateKey]: { ...existing, reflection: normalized },
        },
      };
    });
  }, []);

  const saveSadnessLevel = useCallback((dateKey: string, level: SadnessLevel) => {
    setState((prev) => {
      const existing = prev.unlocks[dateKey];
      if (!existing) return prev;
      if (supabase && prev.user) {
        supabase
          .from('daily_unlocks')
          .update({ sadness_level: level })
          .eq('user_id', prev.user.id)
          .eq('unlock_date', dateKey)
          .then(() => {});
      }
      return {
        ...prev,
        unlocks: {
          ...prev.unlocks,
          [dateKey]: { ...existing, sadnessLevel: level },
        },
      };
    });
  }, []);

  const createFutureLetter = useCallback(
    (title: string, body: string, unlockDate: string, category?: string) => {
      const cleanCategory =
        (category || '').replace(/\s+/g, ' ').trim().slice(0, 28) || 'Personal';
      const letter: FutureLetter = {
        id: createGuestSeed(),
        title: title.trim() || 'A quiet note for later',
        body: body.trim(),
        category: cleanCategory,
        unlockDate,
        createdAt: new Date().toISOString(),
        openedAt: null,
      };
      setState((prev) => ({
        ...prev,
        letters: [letter, ...prev.letters],
      }));
      if (supabase && state.user) {
        const sb = supabase;
        const uid = state.user.id;
        sb.from('future_letters')
          .insert({
            id: letter.id,
            user_id: uid,
            title: letter.title,
            body: letter.body,
            unlock_date: letter.unlockDate,
          })
          .then(() => {
            sb.from('future_letters')
              .update({ category: cleanCategory })
              .eq('id', letter.id)
              .eq('user_id', uid)
              .then(() => {});
          });
      }
    },
    [state.user]
  );

  const openFutureLetter = useCallback(
    (letterId: string) => {
      const openedAt = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        letters: prev.letters.map((l) =>
          l.id === letterId && !l.openedAt ? { ...l, openedAt } : l
        ),
      }));
      playSunriseChime(state.profile.soundEnabled, false);
      if (supabase && state.user) {
        supabase
          .from('future_letters')
          .update({ opened_at: openedAt })
          .eq('id', letterId)
          .eq('user_id', state.user.id)
          .then(() => {});
      }
    },
    [state.profile.soundEnabled, state.user]
  );

  const deleteLetter = useCallback(
    (letterId: string) => {
      setState((prev) => ({
        ...prev,
        letters: prev.letters.filter((l) => l.id !== letterId),
      }));
      const uid = stateRef.current.user?.id;
      if (supabase && uid) {
        supabase
          .from('future_letters')
          .delete()
          .eq('id', letterId)
          .eq('user_id', uid)
          .then(() => {});
      }
    },
    []
  );

  const deleteOpenedLetter = useCallback(
    (letterId: string) => {
      deleteLetter(letterId);
    },
    [deleteLetter]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName: string): Promise<{ error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || password.length < 6) {
        return { error: 'Enter a valid email and a password of at least 6 characters.' };
      }
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: displayName.trim() || cleanEmail.split('@')[0] } },
        });
        if (error) return { error: error.message };
        if (data.user) {
          setState((prev) => ({
            ...prev,
            user: {
              id: data.user!.id,
              email: cleanEmail,
              displayName: displayName.trim() || cleanEmail.split('@')[0],
              provider: 'email',
            },
          }));
        }
        return {};
      }
      // Local preview session
      setState((prev) => ({
        ...prev,
        user: {
          id: `local-${cleanEmail}`,
          email: cleanEmail,
          displayName: displayName.trim() || cleanEmail.split('@')[0],
          provider: 'email',
        },
      }));
      return {};
    },
    []
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { error: 'Enter your email and password.' };
      }
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) return { error: error.message };
        if (data.user) {
          setState((prev) => ({
            ...prev,
            user: {
              id: data.user!.id,
              email: cleanEmail,
              displayName:
                (data.user!.user_metadata?.full_name as string) || cleanEmail.split('@')[0],
              provider: 'email',
            },
          }));
        }
        return {};
      }
      setState((prev) => ({
        ...prev,
        user: {
          id: `local-${cleanEmail}`,
          email: cleanEmail,
          displayName: cleanEmail.split('@')[0],
          provider: 'email',
        },
      }));
      return {};
    },
    []
  );

  const signInWithGoogle = useCallback(async (): Promise<{ error?: string }> => {
    setAuthError(null);
    if (supabase) {
      if (isNativeApp()) {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: 'hiraya://auth-callback',
            skipBrowserRedirect: true,
            queryParams: { prompt: 'select_account' },
          },
        });
        if (error) return { error: error.message };
        if (data?.url) {
          await openExternalOAuthUrl(data.url);
        }
        return {};
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (error) return { error: error.message };
      return {};
    }
    return {
      error:
        supabaseConfigIssue ||
        'Google Sign-In is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy.',
    };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({
      ...prev,
      user: null,
    }));
  }, []);

  // Preview Lab helpers
  const simulateNextMorning = useCallback(() => {
    setState((prev) => ({
      ...prev,
      simulatedDayOffset: prev.simulatedDayOffset + 1,
      forceTierOverride: null,
    }));
  }, []);

  const triggerGoldenToday = useCallback(() => {
    setState((prev) => {
      const nextUnlocks = { ...prev.unlocks };
      delete nextUnlocks[todayKey];
      const nextAi = { ...prev.aiQuotes };
      delete nextAi[todayKey];
      return {
        ...prev,
        unlocks: nextUnlocks,
        aiQuotes: nextAi,
        forceTierOverride: { dateKey: todayKey, tier: 'golden' },
      };
    });
  }, [todayKey]);

  const triggerDiamondToday = useCallback(() => {
    setState((prev) => {
      const nextUnlocks = { ...prev.unlocks };
      delete nextUnlocks[todayKey];
      const nextAi = { ...prev.aiQuotes };
      delete nextAi[todayKey];
      return {
        ...prev,
        unlocks: nextUnlocks,
        aiQuotes: nextAi,
        forceTierOverride: { dateKey: todayKey, tier: 'diamond' },
      };
    });
  }, [todayKey]);

  const deliverNextLetterNow = useCallback(() => {
    let found = false;
    setState((prev) => {
      const sealed = prev.letters
        .filter((l) => !l.openedAt && l.unlockDate > todayKey)
        .sort((a, b) => a.unlockDate.localeCompare(b.unlockDate));
      if (sealed.length === 0) return prev;
      found = true;
      const targetId = sealed[0].id;
      return {
        ...prev,
        letters: prev.letters.map((l) =>
          l.id === targetId ? { ...l, unlockDate: todayKey } : l
        ),
      };
    });
    return found;
  }, [todayKey]);

  const resetDemo = useCallback(() => {
    attemptedAiDatesRef.current.clear();
    const fresh = getDefaultState();
    setState(fresh);
  }, []);

  const readyLetters = useMemo(
    () =>
      state.letters
        .filter((l) => !l.openedAt && l.unlockDate <= todayKey)
        .sort((a, b) => a.unlockDate.localeCompare(b.unlockDate)),
    [state.letters, todayKey]
  );

  const sealedLetters = useMemo(
    () =>
      state.letters
        .filter((l) => !l.openedAt && l.unlockDate > todayKey)
        .sort((a, b) => a.unlockDate.localeCompare(b.unlockDate)),
    [state.letters, todayKey]
  );

  const openedLetters = useMemo(
    () =>
      state.letters
        .filter((l) => l.openedAt !== null)
        .sort((a, b) => (b.openedAt || '').localeCompare(a.openedAt || '')),
    [state.letters]
  );

  const value: HirayaContextValue = {
    user: state.user,
    profile: state.profile,
    todayKey,
    realTodayKey,
    simulatedDayOffset: state.simulatedDayOffset,
    isMorningUnlocked,
    todayQuote,
    todayTier,
    todayIsGolden,
    todayIsDiamond,
    todayUnlock,
    unlocks: state.unlocks,
    letters: state.letters,
    readyLetters,
    sealedLetters,
    openedLetters,
    activeCardLang,
    toggleCardLang,
    setLanguagePref,
    setUnlockTime,
    setSoundEnabled,
    setAiQuotesEnabled,
    setQuoteCategories,
    setQuoteVibeNote,
    aiStatus,
    isGeneratingAi,
    getQuoteById,
    weather,
    weatherOverride,
    setWeatherOverride,
    refreshWeather,
    hasPushSubscription: Boolean(state.pushSubscription),
    requestNotifications,
    sendTestPushNotification,
    openTodayNote,
    toggleFavorite,
    saveReflection,
    saveSadnessLevel,
    createFutureLetter,
    openFutureLetter,
    deleteLetter,
    deleteOpenedLetter,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    signOut,
    simulateNextMorning,
    triggerGoldenToday,
    triggerDiamondToday,
    deliverNextLetterNow,
    resetDemo,
    isSupabaseLive: isSupabaseConfigured,
    syncStatus,
    authError,
    clearAuthError,
  };

  return <HirayaContext.Provider value={value}>{children}</HirayaContext.Provider>;
}

export function useHiraya(): HirayaContextValue {
  const ctx = useContext(HirayaContext);
  if (!ctx) {
    throw new Error('useHiraya must be used inside HirayaProvider');
  }
  return ctx;
}
