import { useEffect, useState } from 'react';
import { Heart, Share2, Sparkles, MailOpen, ArrowRight, Check, Wand2, CloudSun, CloudRain, CloudLightning, Snowflake, Sun, Moon } from 'lucide-react';
import {
  formatReadableDate,
  formatTimeLabel,
  getCountdownParts,
} from '../lib/dateUtils';
import { useHiraya } from '../lib/store';
import { SealCard } from './SealCard';
import { ShareCardModal } from './ShareCardModal';
import { resolveEffectiveWeather } from './WeatherSkyBackdrop';

interface TodayViewProps {
  onOpenAuth: () => void;
  onGoToLetters: () => void;
}

export function TodayView({ onOpenAuth, onGoToLetters }: TodayViewProps) {
  const {
    user,
    profile,
    todayKey,
    simulatedDayOffset,
    isMorningUnlocked,
    todayQuote,
    todayIsGolden,
    todayUnlock,
    readyLetters,
    activeCardLang,
    isGeneratingAi,
    weather,
    weatherOverride,
    refreshWeather,
    toggleCardLang,
    openTodayNote,
    toggleFavorite,
    saveReflection,
  } = useHiraya();

  const [now, setNow] = useState<Date>(() => new Date());
  const [shareOpen, setShareOpen] = useState(false);
  const [reflectionDraft, setReflectionDraft] = useState(todayUnlock?.reflection || '');
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const [refreshingWeather, setRefreshingWeather] = useState(false);

  useEffect(() => {
    setReflectionDraft(todayUnlock?.reflection || '');
  }, [todayUnlock?.unlockDate, todayUnlock?.reflection]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isOpened = Boolean(todayUnlock);
  const isGolden = todayUnlock ? todayUnlock.isGolden : todayIsGolden;

  const countdown = getCountdownParts(
    now,
    profile.unlockTime,
    isMorningUnlocked
  );

  const { effectiveMood, isNight, effectiveLabel } = resolveEffectiveWeather(
    weather,
    weatherOverride
  );

  const handleWeatherTap = async () => {
    setRefreshingWeather(true);
    try {
      await refreshWeather(true);
    } finally {
      setRefreshingWeather(false);
    }
  };

  const displayedText = activeCardLang === 'tl' ? todayQuote.textTl : todayQuote.textEn;
  const words = displayedText.split(' ');

  const handleSaveReflection = () => {
    saveReflection(todayKey, reflectionDraft);
    setReflectionSaved(true);
    window.setTimeout(() => setReflectionSaved(false), 1800);
  };

  return (
    <div className="relative flex flex-1 flex-col justify-between px-5 pb-6 pt-safe">
      {/* Top header */}
      <header className="relative z-10 flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/icon.svg"
            alt="Hiraya icon"
            className="h-9 w-9 shrink-0 rounded-xl border border-white/85 shadow-sm"
          />
          <div>
            <p
              className={`text-xs font-semibold tracking-wider uppercase ${
                isNight ? 'text-[#a5c8ef]' : 'text-[#3b6188]'
              }`}
            >
              {formatReadableDate(todayKey)}
              {simulatedDayOffset > 0 ? ` · Preview +${simulatedDayOffset}d` : ''}
            </p>
            <div className="flex items-center gap-2">
              <h1
                className={`font-serif-quote text-xl font-semibold tracking-tight ${
                  isNight ? 'text-[#f0f7ff]' : 'text-[#0f2744]'
                }`}
              >
                Hiraya
              </h1>
              <button
                type="button"
                onClick={handleWeatherTap}
                title="Tap to refresh weather with exact location"
                className={`pressable inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md ${
                  isNight
                    ? 'border border-white/25 bg-[#12254a]/60 text-[#e0efff]'
                    : 'border border-white/75 bg-white/45 text-[#294c70]'
                }`}
              >
                {effectiveMood === 'storm' ? (
                  <CloudLightning className={`h-3 w-3 ${isNight ? 'text-[#93c5fd]' : 'text-[#1758b0]'}`} />
                ) : effectiveMood === 'rain' ? (
                  <CloudRain className={`h-3 w-3 ${isNight ? 'text-[#93c5fd]' : 'text-[#1758b0]'}`} />
                ) : effectiveMood === 'snow' ? (
                  <Snowflake className={`h-3 w-3 ${isNight ? 'text-[#93c5fd]' : 'text-[#1758b0]'}`} />
                ) : effectiveMood === 'cloudy' ? (
                  <CloudSun className={`h-3 w-3 ${isNight ? 'text-[#93c5fd]' : 'text-[#1758b0]'}`} />
                ) : isNight ? (
                  <Moon className="h-3 w-3 text-[#fde68a]" />
                ) : (
                  <Sun className="h-3 w-3 text-[#d97706]" />
                )}
                <span>
                  {refreshingWeather
                    ? 'Updating…'
                    : weather.tempC !== null && weatherOverride === 'auto'
                    ? `${weather.tempC}° · ${effectiveLabel}`
                    : effectiveLabel}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {profile.languagePref === 'both' && isOpened && (
            <button
              type="button"
              onClick={toggleCardLang}
              className="neu-btn rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide text-[#14509e]"
            >
              {activeCardLang === 'en' ? 'EN → TL' : 'TL → EN'}
            </button>
          )}
          {!user && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="neu-btn rounded-full px-3.5 py-2 text-xs font-semibold text-[#14509e]"
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      {/* Arriving Future Me letter banner */}
      {readyLetters.length > 0 && (
        <button
          type="button"
          onClick={onGoToLetters}
          className="glass-panel-rose pressable soft-enter relative z-10 mt-4 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="neu-icon-btn flex h-9 w-9 items-center justify-center rounded-full text-[#cf4a67]">
              <MailOpen className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#6f1d32]">
                A letter from your past self arrived
              </p>
              <p className="text-xs text-[#9c344f]">
                {readyLetters.length === 1
                  ? '1 sealed letter ready to open'
                  : `${readyLetters.length} sealed letters ready to open`}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#9c344f]" />
        </button>
      )}

      {/* Center ritual area */}
      <main className="relative z-10 my-auto flex flex-col items-center justify-center py-6">
        {!isMorningUnlocked ? (
          <div className="glass-panel soft-enter w-full max-w-xs rounded-3xl p-6 text-center">
            <div className="neu-well mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full">
              <span className="text-3xl" aria-hidden="true">
                ☁️
              </span>
            </div>
            <h2 className="font-serif-quote text-2xl font-medium text-[#0f2744]">
              Still resting until sunrise
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#476582]">
              Your next Hiraya note opens at{' '}
              <span className="font-semibold text-[#14509e]">
                {formatTimeLabel(profile.unlockTime)}
              </span>
              . No peeking early.
            </p>
            <div className="neu-well mt-5 rounded-2xl px-5 py-3">
              <p className="text-xs font-medium text-[#476582]">Unlocks in</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-[#14509e]">
                {countdown.hours}:{countdown.minutes}:{countdown.seconds}
              </p>
            </div>
          </div>
        ) : !isOpened ? (
          <div className="flex flex-col items-center gap-3">
            <SealCard
              key={todayKey}
              variant={isGolden ? 'golden' : 'daily'}
              soundEnabled={profile.soundEnabled}
              isNight={isNight}
              onUnlock={openTodayNote}
              hint={
                profile.languagePref === 'tl'
                  ? 'Pindutin nang matagal para buksan'
                  : 'Press & hold to break the seal'
              }
            />
            {isGeneratingAi && (
              <span className="glass-panel soft-enter inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#1e4d82]">
                <Wand2 className="h-3.5 w-3.5 text-[#1a68c4]" />
                <span>Crafting today&apos;s AI note…</span>
              </span>
            )}
          </div>
        ) : (
          <div key={`${todayKey}-${activeCardLang}`} className="w-full max-w-sm space-y-4 text-center">
            {/* Frosted Sky Glass Quote Card */}
            <div
              className={`rounded-3xl p-6 ${
                isGolden ? 'glass-panel-gold' : 'glass-panel'
              }`}
            >
              {isGolden && (
                <div className="soft-enter mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#eab308]/45 bg-[#fef3c7]/80 px-3 py-1 text-xs font-semibold text-[#92580a]">
                  <Sparkles className="h-3.5 w-3.5 text-[#d97706]" />
                  <span>Golden Note · Rare Morning Light</span>
                </div>
              )}

              <blockquote className="selectable-text font-serif-quote text-[1.55rem] leading-[1.38] font-medium text-[#0f2744] sm:text-[1.72rem]">
                “
                {words.map((word, idx) => (
                  <span
                    key={`${idx}-${word}`}
                    className="word-reveal mr-[0.26em]"
                    style={{ animationDelay: `${0.08 + idx * 0.045}s` }}
                  >
                    {word}
                  </span>
                ))}
                ”
              </blockquote>

              {/* Neumorphic Quick Actions */}
              <div
                className="soft-enter mt-6 flex items-center justify-center gap-3"
                style={{ animationDelay: '350ms' }}
              >
                <button
                  type="button"
                  onClick={() => toggleFavorite(todayKey)}
                  aria-label={todayUnlock?.isFavorited ? 'Remove favorite' : 'Favorite quote'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold ${
                    todayUnlock?.isFavorited
                      ? 'neu-btn-active text-[#cf4a67]'
                      : 'neu-btn text-[#133457]'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      todayUnlock?.isFavorited ? 'fill-[#e0526f] text-[#e0526f]' : ''
                    }`}
                  />
                  <span>{todayUnlock?.isFavorited ? 'Saved' : 'Favorite'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="neu-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#133457]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share Card</span>
                </button>
              </div>
            </div>

            {/* Optional 1-line reflection */}
            <div className="glass-panel soft-enter rounded-2xl p-3.5 text-left">
              <label
                htmlFor="daily-reflection"
                className="block text-xs font-semibold text-[#294c70]"
              >
                {activeCardLang === 'tl'
                  ? 'Isang maikling pagninilay para ngayong araw'
                  : 'One line to carry with you today'}
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="daily-reflection"
                  type="text"
                  maxLength={140}
                  value={reflectionDraft}
                  onChange={(e) => setReflectionDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveReflection();
                  }}
                  placeholder={
                    activeCardLang === 'tl'
                      ? 'Ano ang dadalhin mo mula rito?'
                      : 'How will you carry this today?'
                  }
                  className="glass-input min-w-0 flex-1 rounded-xl px-3.5 py-2.5 text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#2b7de0]/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveReflection}
                  className="neu-btn shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#14509e]"
                >
                  {reflectionSaved ? <Check className="h-4 w-4" /> : 'Save'}
                </button>
              </div>
            </div>

            {/* Post-Day-1 Sign-up prompt for guests */}
            {!user && (
              <div className="glass-panel-gold soft-enter rounded-2xl p-4 text-left">
                <p className="text-xs font-semibold text-[#854f08]">
                  Keep this note safe forever
                </p>
                <p className="mt-0.5 text-xs text-[#6e4c1a]">
                  Create a free Hiraya account so your Keepsake jar and future letters stay backed up across devices.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="neu-btn-primary mt-3 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  Sign up with Email or Google
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom countdown */}
      <footer className="relative z-10 pb-1 text-center">
        {isMorningUnlocked && (
          <div className="glass-panel inline-flex flex-col items-center rounded-2xl px-5 py-2">
            <span className="text-xs font-medium text-[#476582]">
              {isOpened
                ? `Tomorrow's note unlocks at ${formatTimeLabel(profile.unlockTime)}`
                : `Today's note stays until tomorrow · Next unlocks in`}
            </span>
            <span className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0f2744]">
              {countdown.hours}:{countdown.minutes}:{countdown.seconds}
            </span>
          </div>
        )}
      </footer>

      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        quote={todayQuote}
        dateKey={todayKey}
        isGolden={isGolden}
        lang={profile.languagePref === 'both' ? 'both' : activeCardLang}
      />
    </div>
  );
}
