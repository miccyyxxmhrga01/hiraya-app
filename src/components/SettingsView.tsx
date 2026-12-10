import { useEffect, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Download,
  FlaskConical,
  LayoutGrid,
  LogOut,
  Smartphone,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatLongDate, formatTimeLabel } from '../lib/dateUtils';
import { QUOTE_CATEGORIES } from '../lib/moods';
import { isNativeApp, requestPinAndroidWidget } from '../lib/nativeBridge';
import { useHiraya } from '../lib/store';
import { supabaseConfigIssue } from '../lib/supabase';
import { LanguagePref, QuoteCategory, WeatherPreviewMode } from '../types';
import { DiamondIcon } from './DiamondIcon';

interface SettingsViewProps {
  onOpenAuth: () => void;
  onGoToToday: () => void;
  onGoToLetters: () => void;
}

export function SettingsView({
  onOpenAuth,
  onGoToToday,
  onGoToLetters,
}: SettingsViewProps) {
  const {
    user,
    profile,
    isSupabaseLive,
    syncStatus,
    setLanguagePref,
    setUnlockTime,
    setSoundEnabled,
    setQuoteCategories,
    setQuoteVibeNote,
    weatherOverride,
    setWeatherOverride,
    hasPushSubscription,
    requestNotifications,
    sendTestPushNotification,
    signOut,
    simulateNextMorning,
    triggerGoldenToday,
    triggerDiamondToday,
    deliverNextLetterNow,
    resetDemo,
    sealedLetters,
  } = useHiraya();

  const [showIosGuide, setShowIosGuide] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);
  const [showWidgetGuide, setShowWidgetGuide] = useState(true);
  const [widgetNotice, setWidgetNotice] = useState<string | null>(null);
  const [showLab, setShowLab] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [timeDraft, setTimeDraft] = useState(profile.pendingUnlockTime ?? profile.unlockTime);
  const [vibeDraft, setVibeDraft] = useState(profile.quoteVibeNote || '');

  useEffect(() => {
    setTimeDraft(profile.pendingUnlockTime ?? profile.unlockTime);
  }, [profile.pendingUnlockTime, profile.unlockTime]);

  useEffect(() => {
    setVibeDraft(profile.quoteVibeNote || '');
  }, [profile.quoteVibeNote]);

  const toggleCategory = (catId: QuoteCategory) => {
    const exists = profile.quoteCategories.includes(catId);
    const next = exists
      ? profile.quoteCategories.filter((c) => c !== catId)
      : [...profile.quoteCategories, catId];
    setQuoteCategories(next);
  };

  const flash = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 2600);
  };

  const handleEnablePush = async () => {
    const res = await requestNotifications();
    if (res === 'subscribed') {
      flash('Push notifications connected to this device.');
    } else if (res === 'permission_only') {
      flash('Permission granted (deploy on HTTPS + add VAPID keys for background push).');
    } else if (res === 'ios_needs_install') {
      setShowIosGuide(true);
      flash('On iPhone, tap Share → Add to Home Screen first, then open Hiraya from there.');
    } else if (res === 'denied') {
      flash('Notifications are blocked in your browser settings.');
    } else {
      flash('Notifications are not supported in this browser.');
    }
  };

  const handleTestPush = async () => {
    const ok = await sendTestPushNotification();
    flash(ok ? 'Test notification sent!' : 'Could not send test notification yet.');
  };

  const flashWidget = (msg: string) => {
    setWidgetNotice(msg);
    window.setTimeout(() => setWidgetNotice(null), 4200);
  };

  const handleAddAndroidWidget = async () => {
    if (!isNativeApp()) {
      setShowWidgetGuide(true);
      flashWidget('Open the Hiraya Android app on your phone to pin the widget, or follow the steps below.');
      return;
    }
    const res = await requestPinAndroidWidget();
    if (res === 'requested') {
      flashWidget('Widget prompt opened — tap Add to place Hiraya on your Home Screen.');
    } else {
      setShowWidgetGuide(true);
      flashWidget('One-tap pin is not enabled on this launcher. Follow the 4 quick steps below.');
    }
  };

  return (
    <div className="min-h-full px-5 pb-10 pt-safe">
      <header className="pt-2">
        <p className="text-xs font-semibold tracking-wider text-[#1758b0] uppercase">
          Preferences
        </p>
        <h1 className="font-serif-quote text-2xl font-semibold text-[#0f2744]">
          Settings
        </h1>
      </header>

      {statusMessage && (
        <div className="glass-panel-gold soft-enter mt-4 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#7a4b06]">
          {statusMessage}
        </div>
      )}

      <div className="mt-5 space-y-4">
        {/* Account */}
        <section className="glass-panel rounded-3xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="neu-well flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1758b0]">
                <User className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0f2744]">
                  {user ? user.displayName : 'Guest on this device'}
                </p>
                <p className="truncate text-xs text-[#476582]">
                  {user
                    ? `${user.email} · ${user.provider === 'google' ? 'Google' : 'Email'}`
                    : 'Sign up to save your Keepsake & letters'}
                </p>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                onClick={signOut}
                className="neu-btn inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#133457]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="neu-btn-primary shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                Sign up
              </button>
            )}
          </div>
          {!isSupabaseLive ? (
            <p className="mt-2.5 text-xs text-[#5a7a99]">
              {supabaseConfigIssue ||
                'Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy for live Google Sign-In.'}
            </p>
          ) : user ? (
            <div className="mt-2.5 flex items-center gap-2">
              <span className="rounded-full bg-[#10b981]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#065f46]">
                {syncStatus === 'syncing' ? 'Syncing with Supabase…' : 'Cloud Synced'}
              </span>
              <span className="text-xs text-[#5a7a99]">Keepsake &amp; Letters backed up</span>
            </div>
          ) : (
            <p className="mt-2.5 text-xs font-medium text-[#1758b0]">
              Supabase Ready · Sign in to sync across devices
            </p>
          )}
        </section>

        {/* Language Preference */}
        <section className="glass-panel rounded-3xl p-4">
          <p className="text-sm font-semibold text-[#0f2744]">Quote Language</p>
          <p className="mt-0.5 text-xs text-[#476582]">
            Choose English, Tagalog, or Both (tap to flip on the card).
          </p>
          <div className="neu-well mt-3 grid grid-cols-3 gap-1.5 rounded-2xl p-1.5 text-xs font-semibold">
            {(
              [
                ['en', 'English'],
                ['tl', 'Tagalog'],
                ['both', 'Both'],
              ] as [LanguagePref, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setLanguagePref(val)}
                className={`rounded-xl py-2 ${
                  profile.languagePref === val
                    ? 'neu-btn-active text-[#14509e]'
                    : 'neu-btn text-[#476582]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Quote Preferences (Category Chips + Optional Personal Context) */}
        <section className="glass-panel rounded-3xl p-4">
          <p className="text-sm font-semibold text-[#0f2744]">Quote Preferences</p>
          <p className="mt-0.5 text-xs text-[#476582]">
            Choose the themes you want in your morning notes. Pick one, several, or Mix All.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setQuoteCategories([])}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                profile.quoteCategories.length === 0
                  ? 'neu-btn-active text-[#14509e]'
                  : 'neu-btn text-[#476582]'
              }`}
            >
              Mix All
            </button>

            {QUOTE_CATEGORIES.map((cat) => {
              const active = profile.quoteCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  title={cat.shortDesc}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'neu-btn-active text-[#14509e]'
                      : 'neu-btn text-[#476582]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className="ml-1 opacity-70 font-medium">· {cat.labelTl}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 border-t border-white/70 pt-3">
            <label
              htmlFor="quote-vibe-note"
              className="block text-xs font-semibold text-[#294c70]"
            >
              What are you going through? (Optional)
            </label>
            <p className="mt-0.5 text-[11px] text-[#5a7a99]">
              Guides both AI-crafted and curated morning notes.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="quote-vibe-note"
                type="text"
                maxLength={140}
                value={vibeDraft}
                onChange={(e) => setVibeDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setQuoteVibeNote(vibeDraft);
                    flash(
                      vibeDraft.trim()
                        ? 'Quote preference saved for upcoming notes.'
                        : 'Personal vibe note cleared.'
                    );
                  }
                }}
                placeholder="e.g. tired at work, healing from heartbreak…"
                className="glass-input min-w-0 flex-1 rounded-xl px-3.5 py-2 text-sm text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#2b7de0]/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setQuoteVibeNote(vibeDraft);
                  flash(
                    vibeDraft.trim()
                      ? 'Quote preference saved for upcoming notes.'
                      : 'Personal vibe note cleared.'
                  );
                }}
                className="neu-btn shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#14509e]"
              >
                Save
              </button>
            </div>
          </div>
        </section>

        {/* Morning Unlock Time (user can type or pick any time) */}
        <section className="glass-panel rounded-3xl p-4">
          <div>
            <p className="text-sm font-semibold text-[#0f2744]">Daily Unlock Time</p>
            <p className="mt-0.5 text-xs text-[#476582]">
              Type or pick any time you want ({formatTimeLabel(profile.unlockTime)} active). Changes apply tomorrow.
            </p>
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <input
              type="time"
              aria-label="Daily unlock time"
              value={timeDraft}
              onChange={(e) => setTimeDraft(e.target.value)}
              className="glass-input min-w-0 flex-1 rounded-xl px-3.5 py-2.5 font-semibold text-[#0f2744] focus:border-[#2b7de0]/50 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setUnlockTime(timeDraft);
                flash(`Unlock time set to ${formatTimeLabel(timeDraft)}.`);
              }}
              className="neu-btn shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#14509e]"
            >
              Save
            </button>
          </div>

          {profile.pendingUnlockTime !== null && profile.pendingUnlockEffectiveDate && (
            <p className="mt-2.5 rounded-xl bg-[#fef3c7]/75 px-3 py-2 text-xs font-medium text-[#8a5508]">
              Scheduled: {formatTimeLabel(profile.pendingUnlockTime)} starting{' '}
              {formatLongDate(profile.pendingUnlockEffectiveDate)}.
            </p>
          )}
        </section>

        {/* Sound & Notifications */}
        <section className="glass-panel space-y-3 rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {profile.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#1758b0]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#6584a3]" />
              )}
              <div>
                <p className="text-sm font-semibold text-[#0f2744]">Sunrise Chime</p>
                <p className="text-xs text-[#476582]">Soft tone when the seal breaks</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.soundEnabled}
              onClick={() => setSoundEnabled(!profile.soundEnabled)}
              className="neu-well pressable h-8 w-14 rounded-full p-1 transition-colors"
            >
              <span
                className={`block h-6 w-6 rounded-full transition-transform ${
                  profile.soundEnabled
                    ? 'neu-btn-primary translate-x-6'
                    : 'neu-btn translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="h-px bg-white/70" />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="h-4 w-4 text-[#1758b0]" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#0f2744]">Morning Reminder</p>
                  {hasPushSubscription && (
                    <span className="rounded-full bg-[#10b981]/15 px-2 py-0.5 text-[10px] font-semibold text-[#065f46]">
                      Push Connected
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#476582]">
                  {hasPushSubscription
                    ? `Scheduled around ${formatTimeLabel(profile.unlockTime)}`
                    : profile.notificationsEnabled
                    ? 'Notifications allowed on this device'
                    : 'Get a lock-screen ping when your envelope unlocks'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={hasPushSubscription ? handleTestPush : handleEnablePush}
              className="neu-btn shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#14509e]"
            >
              {hasPushSubscription ? 'Send Test' : 'Enable'}
            </button>
          </div>
        </section>

        {/* Android Home Screen Widget + Step-by-step Tutorial */}
        <section className="glass-panel rounded-3xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="neu-well flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1758b0]">
                <LayoutGrid className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0f2744]">
                  Home Screen Widget (Android)
                </p>
                <p className="text-xs text-[#476582]">
                  See your daily note right on your phone&apos;s home screen
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddAndroidWidget}
              className="neu-btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Add Widget</span>
            </button>
          </div>

          {widgetNotice && (
            <div className="soft-enter mt-2.5 rounded-xl border border-[#f59e0b]/45 bg-[#fef3c7]/80 px-3 py-2 text-xs font-medium text-[#7a4b06]">
              {widgetNotice}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowWidgetGuide((v) => !v)}
            className="mt-3 flex w-full items-center justify-between border-t border-white/70 pt-2.5 text-left text-xs font-medium text-[#1758b0]"
          >
            <span>Step-by-step tutorial (4 steps)</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                showWidgetGuide ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showWidgetGuide && (
            <div className="soft-enter mt-2.5 space-y-2 rounded-2xl border border-white/60 bg-white/40 p-3 text-xs leading-relaxed text-[#294c70]">
              <ol className="space-y-1.5">
                <li>
                  <span className="font-semibold text-[#14509e]">1.</span>{' '}
                  {isNativeApp() ? (
                    <>
                      Tap <strong>Add Widget</strong> above and confirm{' '}
                      <strong>Add</strong> if your phone asks — or follow steps 2–4 below.
                    </>
                  ) : (
                    <>
                      Install and open the <strong>Hiraya Android app</strong> below, then tap{' '}
                      <strong>Add Widget</strong> in Settings (or follow steps 2–4 manually).
                    </>
                  )}
                </li>
                <li>
                  <span className="font-semibold text-[#14509e]">2.</span> Go to your phone&apos;s{' '}
                  <strong>Home Screen</strong> and <strong>press &amp; hold</strong> an empty space.
                </li>
                <li>
                  <span className="font-semibold text-[#14509e]">3.</span> Tap{' '}
                  <strong>Widgets</strong>, then scroll down or search for{' '}
                  <strong>Hiraya</strong>.
                </li>
                <li>
                  <span className="font-semibold text-[#14509e]">4.</span> Press &amp; hold the{' '}
                  <strong>Hiraya Daily Note</strong> widget and drag it onto your Home Screen.
                </li>
              </ol>
              <p className="border-t border-white/60 pt-1.5 text-[11px] text-[#5a7a99]">
                Tip: On Xiaomi, Oppo, Vivo, or Samsung launchers where one-tap pin is turned off, adding from the Widgets menu (steps 2–4) always works.
              </p>
            </div>
          )}
        </section>

        {/* Download Android App (.apk) — shown on web browsers */}
        {!isNativeApp() && (
          <section className="glass-panel rounded-3xl p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="neu-well flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1758b0]">
                  <Download className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0f2744]">
                    Download Android App (.apk)
                  </p>
                  <p className="text-xs text-[#476582]">
                    Exact 1:1 native Android app · Direct install
                  </p>
                </div>
              </div>
              <a
                href="/downloads/hiraya-android.apk"
                download="Hiraya.apk"
                className="neu-btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download APK</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowAndroidGuide((v) => !v)}
              className="mt-3 flex w-full items-center justify-between border-t border-white/70 pt-2.5 text-left text-xs font-medium text-[#1758b0]"
            >
              <span>How to install on Android (2 steps)</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  showAndroidGuide ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showAndroidGuide && (
              <ol className="soft-enter mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#294c70]">
                <li>
                  <span className="font-semibold text-[#14509e]">1.</span> Tap{' '}
                  <strong>Download APK</strong> above to save <code>Hiraya.apk</code> to your phone.
                </li>
                <li>
                  <span className="font-semibold text-[#14509e]">2.</span> Open the downloaded file
                  and tap <strong>Install</strong> (allow your browser to install apps if prompted).
                </li>
              </ol>
            )}
          </section>
        )}

        {/* iPhone Add to Home Screen Guide (hidden inside Android native app) */}
        {!isNativeApp() && (
          <section className="glass-panel rounded-3xl p-4">
            <button
              type="button"
              onClick={() => setShowIosGuide((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-[#1758b0]" />
                <div>
                  <p className="text-sm font-semibold text-[#0f2744]">
                    Install on iPhone (2 steps)
                  </p>
                  <p className="text-xs text-[#476582]">
                    No App Store needed — full screen &amp; push ready
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-[#476582] transition-transform ${
                  showIosGuide ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showIosGuide && (
              <ol className="soft-enter mt-3 space-y-2 border-t border-white/70 pt-3 text-xs leading-relaxed text-[#294c70]">
                <li>
                  <span className="font-semibold text-[#14509e]">1.</span> Open Hiraya in{' '}
                  <strong>Safari</strong> on your iPhone and tap the{' '}
                  <strong>Share</strong> button at the bottom.
                </li>
                <li>
                  <span className="font-semibold text-[#14509e]">2.</span> Scroll down and tap{' '}
                  <strong>Add to Home Screen</strong>, then open Hiraya from your Home Screen and tap{' '}
                  <strong>Enable</strong> on Morning Reminder above.
                </li>
              </ol>
            )}
          </section>
        )}

        {/* Preview Lab for testing */}
        <section className="glass-panel rounded-3xl p-4">
          <button
            type="button"
            onClick={() => setShowLab((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <FlaskConical className="h-4 w-4 text-[#1758b0]" />
              <div>
                <p className="text-sm font-semibold text-[#0f2744]">Preview Lab</p>
                <p className="text-xs text-[#476582]">
                  Test tomorrow&apos;s unlock, Golden Notes &amp; arriving letters
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-[#476582] transition-transform ${
                showLab ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showLab && (
            <div className="soft-enter mt-3 grid grid-cols-1 gap-2.5 border-t border-white/70 pt-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  simulateNextMorning();
                  onGoToToday();
                }}
                className="neu-btn rounded-xl px-4 py-2.5 text-left font-semibold text-[#0f2744]"
              >
                Simulate next morning → (skip to tomorrow&apos;s sealed note)
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerGoldenToday();
                  onGoToToday();
                }}
                className="neu-btn flex items-center gap-2 rounded-xl border-[#f59e0b]/40 px-4 py-2.5 text-left font-semibold text-[#8a5508]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#d97706]" />
                <span>Preview today as a Golden Note (Weekly)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerDiamondToday();
                  onGoToToday();
                }}
                className="neu-btn flex items-center gap-2 rounded-xl border-[#7dd3fc]/70 px-4 py-2.5 text-left font-semibold text-[#0c4a6e]"
              >
                <DiamondIcon className="h-4 w-4 shrink-0" />
                <span>Preview today as a Diamond Note (Monthly)</span>
              </button>

              <button
                type="button"
                disabled={sealedLetters.length === 0}
                onClick={() => {
                  if (deliverNextLetterNow()) {
                    onGoToLetters();
                  }
                }}
                className="neu-btn rounded-xl px-4 py-2.5 text-left font-semibold text-[#0f2744] disabled:opacity-45"
              >
                Deliver earliest sealed Future Letter now ({sealedLetters.length} waiting)
              </button>

              <div className="pt-1">
                <p className="mb-1.5 text-[11px] font-semibold text-[#476582]">
                  Preview Today&apos;s Weather Backdrop
                </p>
                <div className="neu-well grid grid-cols-3 gap-1.5 rounded-xl p-1.5 text-[11px] font-semibold">
                  {(
                    [
                      ['auto', 'Live'],
                      ['clear', 'Clear'],
                      ['cloudy', 'Cloud'],
                      ['rain', 'Rain'],
                      ['storm', 'Storm'],
                      ['night', 'Night'],
                    ] as [WeatherPreviewMode, string][]
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setWeatherOverride(mode);
                        onGoToToday();
                      }}
                      className={`rounded-lg py-1.5 ${
                        weatherOverride === mode
                          ? 'neu-btn-active text-[#14509e]'
                          : 'neu-btn text-[#476582]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetDemo();
                  flash('Local preview data reset.');
                }}
                className="neu-btn rounded-xl border-[#e0526f]/35 px-4 py-2.5 text-left font-semibold text-[#9c344f]"
              >
                Reset local data
              </button>
            </div>
          )}
        </section>

        <p className="pt-1 text-center text-[11px] font-medium text-[#5a7a99]">
          Hiraya v1.3.0 · Explanations + Letters Delete + Android Widget
        </p>
      </div>
    </div>
  );
}
