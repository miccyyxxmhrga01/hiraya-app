import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Heart,
  HeartCrack,
  MailOpen,
  Moon,
  Share2,
  Snowflake,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import {
  formatReadableDate,
  formatTimeLabel,
  getCountdownParts,
} from '../lib/dateUtils';
import { getQuoteExplanation } from '../data/quoteExplanations';
import { SADNESS_SCALE, SadnessIconName } from '../lib/moods';
import { useHiraya } from '../lib/store';
import { DiamondIcon } from './DiamondIcon';
import { SealCard } from './SealCard';
import { ShareCardModal } from './ShareCardModal';
import { resolveEffectiveWeather } from './WeatherSkyBackdrop';

function renderSadnessGlyph(iconName: SadnessIconName, className: string, color?: string) {
  const style = color ? { color } : undefined;
  switch (iconName) {
    case 'sun':
      return <Sun className={className} style={style} />;
    case 'cloud-sun':
      return <CloudSun className={className} style={style} />;
    case 'cloud':
      return <Cloud className={className} style={style} />;
    case 'cloud-rain':
      return <CloudRain className={className} style={style} />;
    case 'heart-crack':
      return <HeartCrack className={className} style={style} />;
  }
}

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
    todayIsDiamond,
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
    saveSadnessLevel,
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
  const isDiamond = todayUnlock ? Boolean(todayUnlock.isDiamond) : todayIsDiamond;
  const isGolden = !isDiamond && (todayUnlock ? todayUnlock.isGolden : todayIsGolden);
  const noteLineCount = reflectionDraft
    ? reflectionDraft.split(/\r?\n/).length
    : 0;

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
              variant={isDiamond ? 'diamond' : isGolden ? 'golden' : 'daily'}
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
                isDiamond
                  ? 'glass-panel-diamond'
                  : isGolden
                  ? 'glass-panel-gold'
                  : 'glass-panel'
              }`}
            >
              {isDiamond && (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute top-4 left-4 h-4 w-4 text-white/90"
                    fill="currentColor"
                  >
                    <path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2Z" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute right-4 bottom-4 h-3.5 w-3.5 text-[#7dd3fc]/90"
                    fill="currentColor"
                  >
                    <path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2Z" />
                  </svg>
                  <div className="diamond-badge-pill soft-enter mb-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold text-[#0c4a6e]">
                    <DiamondIcon className="h-4 w-4" />
                    <span>Monthly Diamond Note · Rare Prism Light</span>
                  </div>
                </>
              )}
              {isGolden && (
                <div className="soft-enter mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#eab308]/45 bg-[#fef3c7]/80 px-3 py-1 text-xs font-semibold text-[#92580a]">
                  <Sparkles className="h-3.5 w-3.5 text-[#d97706]" />
                  <span>Weekly Golden Note · Sunday Light</span>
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

              {/* Simple everyday explanation (shown in-app only, omitted when sharing) */}
              <div
                className="soft-enter mx-auto mt-3.5 max-w-[20rem] rounded-2xl border border-white/60 bg-white/38 px-3.5 py-2.5 text-center backdrop-blur-sm"
                style={{ animationDelay: '260ms' }}
              >
                <p className="text-[10px] font-semibold tracking-wider text-[#29598a] uppercase">
                  {activeCardLang === 'tl' ? 'Sa simpleng salita' : 'In simple words'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#1d3f63]">
                  {getQuoteExplanation(todayQuote, activeCardLang)}
                </p>
              </div>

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

            {/* Daily Sadness / Heaviness Rating -> Synced to Calendar */}
            <div className="glass-panel soft-enter rounded-2xl p-3.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#294c70]">
                  {activeCardLang === 'tl'
                    ? 'Gaano kalungkot o kabigat ang araw mo?'
                    : 'How heavy or sad does today feel?'}
                </p>
                <span className="text-[11px] font-medium text-[#5a7a99]">
                  {todayUnlock?.sadnessLevel ? 'Saved on Calendar' : 'Shows on Calendar'}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                {SADNESS_SCALE.map((item) => {
                  const selected = todayUnlock?.sadnessLevel === item.level;
                  return (
                    <button
                      key={item.level}
                      type="button"
                      onClick={() => saveSadnessLevel(todayKey, item.level)}
                      style={
                        selected
                          ? {
                              backgroundColor: item.softBg,
                              borderColor: `${item.color}66`,
                            }
                          : undefined
                      }
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition-all ${
                        selected
                          ? 'neu-btn-active border'
                          : 'neu-btn text-[#476582]'
                      }`}
                    >
                      {renderSadnessGlyph(item.iconName, 'h-4 w-4', item.color)}
                      <span
                        className="text-[10px] leading-tight font-semibold"
                        style={{ color: selected ? item.color : '#476582' }}
                      >
                        {activeCardLang === 'tl' ? item.labelTl : item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-line daily note */}
            <div className="glass-panel soft-enter rounded-2xl p-3.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="daily-reflection"
                  className="block text-xs font-semibold text-[#294c70]"
                >
                  {activeCardLang === 'tl'
                    ? 'Ang iyong tala para ngayong araw'
                    : 'Your note for today'}
                </label>
                {noteLineCount > 1 && (
                  <span className="text-[11px] font-medium tabular-nums text-[#5a7a99]">
                    {noteLineCount} lines
                  </span>
                )}
              </div>

              <textarea
                id="daily-reflection"
                rows={3}
                maxLength={4000}
                value={reflectionDraft}
                onChange={(e) => {
                  setReflectionDraft(e.target.value);
                  e.currentTarget.style.height = 'auto';
                  e.currentTarget.style.height = `${Math.min(220, Math.max(82, e.currentTarget.scrollHeight))}px`;
                }}
                placeholder={
                  activeCardLang === 'tl'
                    ? 'Isulat ang lahat ng gusto mong dalhin ngayong araw…'
                    : 'Write as many lines as you want to carry today…'
                }
                className="glass-input mt-2 min-h-[82px] w-full resize-none rounded-xl px-3.5 py-2.5 text-sm leading-relaxed text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#2b7de0]/50 focus:outline-none"
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#5a7a99]">
                  Press Enter to add another line
                </span>
                <button
                  type="button"
                  onClick={handleSaveReflection}
                  className="neu-btn inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#14509e]"
                >
                  {reflectionSaved ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#059669]" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save Note</span>
                  )}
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
        isDiamond={isDiamond}
        lang={profile.languagePref === 'both' ? 'both' : activeCardLang}
      />
    </div>
  );
}
