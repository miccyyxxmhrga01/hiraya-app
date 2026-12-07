import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BookMarked, Download, Mail, Settings, Sun, X } from 'lucide-react';
import { NotFoundView } from './components/NotFoundView';
import { OfflineBanner } from './components/OfflineBanner';
import { TabSkeleton } from './components/SkeletonView';
import { SplashScreen } from './components/SplashScreen';
import { TodayView } from './components/TodayView';
import { WeatherSkyBackdrop, resolveEffectiveWeather } from './components/WeatherSkyBackdrop';
import { formatReadableDate, formatTimeLabel } from './lib/dateUtils';
import { isAndroidWebBrowser, syncAndroidWidget, syncStatusBarForSky } from './lib/nativeBridge';
import { HirayaProvider, useHiraya } from './lib/store';
import { AppTab } from './types';

const LettersView = lazy(() =>
  import('./components/LettersView').then((m) => ({ default: m.LettersView }))
);
const KeepsakeView = lazy(() =>
  import('./components/KeepsakeView').then((m) => ({ default: m.KeepsakeView }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);

function resolveRoute(pathname: string): { tab: AppTab | null; isNotFound: boolean } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html' || clean === '/today') {
    return { tab: 'today', isNotFound: false };
  }
  if (clean === '/letters') return { tab: 'letters', isNotFound: false };
  if (clean === '/keepsake') return { tab: 'keepsake', isNotFound: false };
  if (clean === '/settings') return { tab: 'settings', isNotFound: false };
  return { tab: null, isNotFound: true };
}

function HirayaShell() {
  const {
    readyLetters,
    authError,
    weather,
    weatherOverride,
    todayUnlock,
    isMorningUnlocked,
    todayQuote,
    todayIsGolden,
    todayIsDiamond,
    activeCardLang,
    profile,
    todayKey,
  } = useHiraya();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const initialRoute = resolveRoute(pathname);
  const [tab, setTab] = useState<AppTab>(initialRoute.tab ?? 'today');
  const [isNotFound, setIsNotFound] = useState<boolean>(initialRoute.isNotFound);
  const [authOpen, setAuthOpen] = useState(false);
  const [splashExiting, setSplashExiting] = useState(false);
  const [apkBannerDismissed, setApkBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('hiraya_apk_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const scrollPaneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (authError) {
      setAuthOpen(true);
    }
  }, [authError]);

  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      const resolved = resolveRoute(nextPath);
      if (resolved.isNotFound) {
        setIsNotFound(true);
      } else {
        setIsNotFound(false);
        if (resolved.tab) setTab(resolved.tab);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (scrollPaneRef.current) {
      scrollPaneRef.current.scrollTop = 0;
    }
  }, [tab, isNotFound]);

  const navigateTab = (nextTab: AppTab) => {
    setIsNotFound(false);
    setTab(nextTab);
    const targetPath = nextTab === 'today' ? '/' : `/${nextTab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
    }
  };

  const navItems: {
    id: AppTab;
    label: string;
    icon: typeof Sun;
    badge?: number;
  }[] = [
    { id: 'today', label: 'Today', icon: Sun },
    { id: 'letters', label: 'Letters', icon: Mail, badge: readyLetters.length },
    { id: 'keepsake', label: 'Keepsake', icon: BookMarked },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const isTodayActive = !isNotFound && tab === 'today';
  const effectiveWeather = resolveEffectiveWeather(weather, weatherOverride);
  const isTodayNight = isTodayActive && effectiveWeather.isNight;

  useEffect(() => {
    syncStatusBarForSky(isTodayNight);
  }, [isTodayNight]);

  useEffect(() => {
    const isOpened = Boolean(todayUnlock);
    const isDiamond = todayUnlock ? Boolean(todayUnlock.isDiamond) : todayIsDiamond;
    const isGolden = !isDiamond && (todayUnlock ? todayUnlock.isGolden : todayIsGolden);
    const theme: 'day' | 'night' | 'gold' | 'diamond' = effectiveWeather.isNight
      ? 'night'
      : isDiamond
      ? 'diamond'
      : isGolden
      ? 'gold'
      : 'day';

    if (!isMorningUnlocked) {
      syncAndroidWidget({
        state: 'waiting',
        quote: 'Still resting until sunrise.',
        subtitle: `Opens at ${formatTimeLabel(profile.unlockTime)}`,
        badge: 'Waiting',
        theme: effectiveWeather.isNight ? 'night' : 'day',
      });
      return;
    }

    if (!isOpened) {
      syncAndroidWidget({
        state: 'sealed',
        quote: "Today's morning note is sealed and waiting for you.",
        subtitle:
          profile.languagePref === 'tl'
            ? 'Pindutin para buksan ang liham'
            : 'Tap to break the wax seal',
        badge: isDiamond
          ? '◆ Diamond Note'
          : isGolden
          ? '✦ Golden Note'
          : 'Sealed Note',
        theme: effectiveWeather.isNight
          ? 'night'
          : isDiamond
          ? 'diamond'
          : isGolden
          ? 'gold'
          : 'day',
      });
      return;
    }

    const quoteText = activeCardLang === 'tl' ? todayQuote.textTl : todayQuote.textEn;
    syncAndroidWidget({
      state: 'opened',
      quote: `“${quoteText}”`,
      subtitle: formatReadableDate(todayKey),
      badge: isDiamond
        ? '◆ Diamond Note'
        : isGolden
        ? '✦ Golden Note'
        : effectiveWeather.effectiveLabel,
      theme,
    });
  }, [
    todayUnlock,
    isMorningUnlocked,
    todayQuote,
    todayIsGolden,
    todayIsDiamond,
    activeCardLang,
    profile.unlockTime,
    profile.languagePref,
    todayKey,
    effectiveWeather.isNight,
    effectiveWeather.effectiveLabel,
  ]);

  return (
    <div
      className={`min-h-app-screen relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-b sm:py-4 ${
        isTodayNight
          ? 'from-[#091224] via-[#122242] to-[#1b335c] text-[#f0f7ff]'
          : 'from-[#a9d8fb] via-[#cde8fe] to-[#eff7ff] text-[#0f2744]'
      }`}
    >
      <SplashScreen isNight={isTodayNight} onStartExit={() => setSplashExiting(true)} />

      {/* Desktop atmospheric sky clouds & sunlit glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -left-28 -top-24 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background: isTodayNight
              ? 'radial-gradient(circle, rgba(59, 130, 246, 0.22), transparent 70%)'
              : 'radial-gradient(circle, rgba(255, 255, 255, 0.72), transparent 70%)',
          }}
        />
        <div
          className="absolute -right-24 top-1/4 h-[380px] w-[380px] rounded-full blur-3xl"
          style={{
            background: isTodayNight
              ? 'radial-gradient(circle, rgba(147, 197, 253, 0.16), transparent 70%)'
              : 'radial-gradient(circle, rgba(96, 175, 247, 0.35), transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-24 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background: isTodayNight
              ? 'radial-gradient(circle, rgba(30, 64, 175, 0.25), transparent 70%)'
              : 'radial-gradient(circle, rgba(255, 232, 179, 0.45), transparent 70%)',
          }}
        />
      </div>

      {/* App Shell (edge-to-edge on mobile, floating frosted phone frame on desktop) */}
      <div
        className={`h-app-screen sm:h-app-frame app-shell-reveal relative z-10 flex w-full max-w-md flex-col overflow-hidden bg-gradient-to-b sm:max-h-[860px] sm:rounded-[36px] sm:border sm:shadow-[0_32px_80px_-24px_rgba(14,68,125,0.28)] ${
          splashExiting ? 'opacity-100 scale-100' : 'opacity-90 scale-[0.985]'
        } ${
          isTodayNight
            ? 'today-night from-[#081228] via-[#13264c] to-[#1f3a6b] sm:border-white/25'
            : 'from-[#bfe2fc] via-[#dcf0fe] to-[#f4faff] sm:border-white/85'
        }`}
      >
        {isTodayActive ? (
          <WeatherSkyBackdrop />
        ) : (
          /* Inner sky orbs refracted through glass cards on secondary tabs */
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute -left-20 -top-16 h-64 w-64 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(255, 255, 255, 0.78), transparent 70%)' }}
            />
            <div
              className="absolute -right-20 top-1/3 h-64 w-64 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(108, 184, 250, 0.42), transparent 70%)' }}
            />
            <div
              className="absolute -bottom-16 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(255, 224, 158, 0.48), transparent 70%)' }}
            />
          </div>
        )}

        <div className="relative z-20 shrink-0">
          <OfflineBanner />
          {isAndroidWebBrowser() && !apkBannerDismissed && (
            <div className="soft-enter px-4 pt-2">
              <div className="glass-panel flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2 text-left">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img src="/icon.svg" alt="" className="h-7 w-7 shrink-0 rounded-lg" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#0f2744]">
                      Get the Hiraya Android App
                    </p>
                    <p className="truncate text-[11px] text-[#476582]">
                      Full screen · Native morning reminders
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <a
                    href="/downloads/hiraya-android.apk"
                    download="Hiraya.apk"
                    className="neu-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                  >
                    <Download className="h-3 w-3" />
                    <span>Install APK</span>
                  </a>
                  <button
                    type="button"
                    aria-label="Dismiss Android app banner"
                    onClick={() => {
                      setApkBannerDismissed(true);
                      try {
                        sessionStorage.setItem('hiraya_apk_banner_dismissed', '1');
                      } catch {
                        // ignore storage errors
                      }
                    }}
                    className="neu-icon-btn rounded-full p-1 text-[#476582]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main scrollable content area with smooth tab enter transition */}
        <div ref={scrollPaneRef} className="scroll-pane relative z-10 flex-1">
          {isNotFound ? (
            <NotFoundView pathname={pathname} onGoHome={() => navigateTab('today')} />
          ) : (
            <div key={tab} className="tab-view-enter flex min-h-full flex-col">
              {tab === 'today' && (
                <TodayView
                  onOpenAuth={() => setAuthOpen(true)}
                  onGoToLetters={() => navigateTab('letters')}
                />
              )}
              <Suspense fallback={<TabSkeleton />}>
                {tab === 'letters' && <LettersView />}
                {tab === 'keepsake' && <KeepsakeView />}
                {tab === 'settings' && (
                  <SettingsView
                    onOpenAuth={() => setAuthOpen(true)}
                    onGoToToday={() => navigateTab('today')}
                    onGoToLetters={() => navigateTab('letters')}
                  />
                )}
              </Suspense>
            </div>
          )}
        </div>

        {/* Floating Glassmorphism dock with tactile Neumorphism selected pill */}
        <nav
          aria-label="Primary navigation"
          className="pb-safe relative z-10 shrink-0 px-3.5 pt-2"
        >
          <div className="glass-nav-dock grid grid-cols-4 gap-1.5 p-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = !isNotFound && tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-1 py-2 text-xs font-semibold transition-colors duration-150 ${
                    active
                      ? isTodayNight
                        ? 'nav-pill-neu text-[#eef6ff]'
                        : 'nav-pill-neu text-[#14509e]'
                      : isTodayNight
                      ? 'pressable rounded-[20px] text-[#9ab8db]'
                      : 'pressable rounded-[20px] text-[#4d6e8f]'
                  }`}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        aria-label={`${item.badge} ready`}
                        className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e0526f] px-1 text-[10px] font-bold text-white shadow-sm"
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <Suspense fallback={null}>
          {authOpen && <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />}
        </Suspense>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HirayaProvider>
      <HirayaShell />
    </HirayaProvider>
  );
}
