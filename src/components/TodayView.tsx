import { CSSProperties, useEffect, useState } from 'react';
import { Heart, Share2, Sparkles, MailOpen, ArrowRight, Check, Wand2, CloudSun, CloudRain, CloudLightning, Snowflake, Sun, Moon } from 'lucide-react';
import {
  formatReadableDate,
  formatTimeLabel,
  getCountdownParts,
} from '../lib/dateUtils';
import { useHiraya } from '../lib/store';
import { SealCard } from './SealCard';
import { ShareCardModal } from './ShareCardModal';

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

  const effectiveMood =
    weatherOverride === 'auto'
      ? weather.mood
      : weatherOverride === 'night'
      ? 'clear'
      : weatherOverride;
  const effectiveIsDay =
    weatherOverride === 'auto'
      ? weather.isDay
      : weatherOverride === 'night'
      ? false
      : true;
  const isNight = !effectiveIsDay;
  const effectiveLabel =
    weatherOverride === 'auto'
      ? weather.label
      : weatherOverride === 'night'
      ? 'Night sky preview'
      : weatherOverride === 'clear'
      ? 'Clear sky preview'
      : weatherOverride === 'cloudy'
      ? 'Cloudy sky preview'
      : weatherOverride === 'rain'
      ? 'Rainy sky preview'
      : weatherOverride === 'storm'
      ? 'Stormy sky preview'
      : 'Snowy sky preview';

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
    <div className="relative isolate flex min-h-full flex-col justify-between overflow-x-clip px-5 pb-6 pt-safe">
      {/* Deep indigo night sky gradient base when local weather reports nighttime */}
      {isNight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-1000"
          style={{
            background:
              effectiveMood === 'storm' || effectiveMood === 'rain'
                ? 'linear-gradient(180deg, #091224 0%, #13223d 52%, #1d3254 100%)'
                : effectiveMood === 'cloudy'
                ? 'linear-gradient(180deg, #0e1a33 0%, #1a2d52 52%, #263f6d 100%)'
                : 'linear-gradient(180deg, #0b1630 0%, #15284e 48%, #223b6b 84%, #2d4c7f 100%)',
          }}
        />
      )}

      {/* Real-time weather sky loop (Today page only, softly blurred & veiled so it never overpowers) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          filter: isNight ? 'blur(2.5px)' : 'blur(3.5px)',
          opacity: isNight ? 0.92 : 0.82,
          transform: 'translateZ(0)',
        }}
      >
        {/* Atmospheric tint by live weather condition */}
        <div
          className="absolute inset-0 transition-colors duration-1000"
          style={{
            background: isNight
              ? 'transparent'
              : effectiveMood === 'storm'
              ? 'linear-gradient(180deg, rgba(84, 120, 166, 0.34) 0%, rgba(140, 178, 218, 0.22) 60%, rgba(210, 232, 250, 0.14) 100%)'
              : effectiveMood === 'rain'
              ? 'linear-gradient(180deg, rgba(114, 158, 206, 0.28) 0%, rgba(168, 205, 240, 0.18) 65%, transparent 100%)'
              : effectiveMood === 'cloudy'
              ? 'linear-gradient(180deg, rgba(165, 202, 235, 0.26) 0%, rgba(220, 238, 254, 0.18) 65%, transparent 100%)'
              : 'transparent',
          }}
        />

        {/* Twinkling stars & crescent moon at night */}
        {isNight && (
          <>
            {[
              { top: '6%', left: '12%', size: 2.5, dur: '3.8s', delay: '-0.5s' },
              { top: '9%', left: '34%', size: 3, dur: '4.6s', delay: '-2.1s' },
              { top: '5%', left: '58%', size: 2, dur: '5.2s', delay: '-1.3s' },
              { top: '13%', left: '72%', size: 3.5, dur: '4.1s', delay: '-3.0s' },
              { top: '16%', left: '20%', size: 2.5, dur: '4.9s', delay: '-0.8s' },
              { top: '19%', left: '47%', size: 2, dur: '3.6s', delay: '-2.4s' },
              { top: '22%', left: '84%', size: 3, dur: '5.4s', delay: '-1.7s' },
              { top: '26%', left: '9%', size: 3, dur: '4.3s', delay: '-3.2s' },
              { top: '28%', left: '63%', size: 2.5, dur: '3.9s', delay: '-1.0s' },
              { top: '31%', left: '31%', size: 2, dur: '5.1s', delay: '-2.8s' },
              { top: '35%', left: '78%', size: 3.5, dur: '4.4s', delay: '-0.4s' },
              { top: '38%', left: '16%', size: 2.5, dur: '5.5s', delay: '-2.0s' },
              { top: '41%', left: '51%', size: 3, dur: '4.0s', delay: '-3.5s' },
              { top: '44%', left: '91%', size: 2, dur: '4.8s', delay: '-1.5s' },
              { top: '48%', left: '27%', size: 3, dur: '3.7s', delay: '-2.6s' },
              { top: '51%', left: '68%', size: 2.5, dur: '5.0s', delay: '-0.9s' },
              { top: '54%', left: '42%', size: 2, dur: '4.2s', delay: '-1.9s' },
              { top: '56%', left: '8%', size: 3, dur: '4.7s', delay: '-3.1s' },
            ].map((star, idx) => (
              <span
                key={`star-${idx}`}
                className="sky-animated sky-star absolute rounded-full bg-[#f0f7ff]"
                style={
                  {
                    top: star.top,
                    left: star.left,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    opacity: effectiveMood === 'clear' ? 0.9 : 0.45,
                    boxShadow: '0 0 8px rgba(224, 242, 254, 0.8)',
                    '--star-dur': star.dur,
                    '--star-delay': star.delay,
                  } as CSSProperties
                }
              />
            ))}

            {(effectiveMood === 'clear' || effectiveMood === 'cloudy') && (
              <>
                <div
                  className="sky-animated sky-sun-halo absolute -right-10 -top-10 h-56 w-56 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(226, 239, 255, 0.55) 0%, rgba(147, 197, 253, 0.2) 45%, transparent 72%)',
                    opacity: effectiveMood === 'clear' ? 1 : 0.65,
                  }}
                />
                <svg
                  className="absolute right-6 top-6 h-16 w-16"
                  style={{ opacity: effectiveMood === 'clear' ? 0.9 : 0.55 }}
                  viewBox="0 0 64 64"
                  fill="none"
                >
                  <path
                    d="M42.5 11.5A21.5 21.5 0 1 0 53.8 45.2A17.2 17.2 0 0 1 42.5 11.5Z"
                    fill="#f4f8ff"
                  />
                </svg>
              </>
            )}
          </>
        )}

        {/* Clear daytime sky: diffused sun halo + rotating sunbeams */}
        {!isNight && effectiveMood === 'clear' && (
          <>
            <div
              className="sky-animated sky-sun-halo absolute -right-14 -top-14 h-64 w-64 rounded-full"
              style={{
                background: isOpened
                  ? isGolden
                    ? 'radial-gradient(circle, rgba(254, 240, 138, 0.78) 0%, rgba(252, 211, 77, 0.3) 45%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(255, 247, 224, 0.78) 0%, rgba(253, 224, 155, 0.26) 45%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(255, 252, 240, 0.68) 0%, rgba(186, 230, 253, 0.24) 48%, transparent 72%)',
              }}
            />
            <svg
              className="sky-animated sky-sun-rays absolute -right-24 -top-24 h-80 w-80 opacity-45"
              viewBox="0 0 240 240"
              fill="none"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <polygon
                  key={i}
                  points="120,120 112,8 128,8"
                  fill={isOpened ? 'rgba(255, 242, 188, 0.55)' : 'rgba(255, 255, 255, 0.52)'}
                  transform={`rotate(${i * 30} 120 120)`}
                />
              ))}
            </svg>
          </>
        )}

        {/* Drifting clouds (more layered on cloudy/rain/storm) */}
        {[
          { top: '3.2rem', w: '12rem', dur: '30s', delay: '-9s', op: effectiveMood === 'clear' ? 0.55 : 0.78 },
          { top: '8.5rem', w: '10rem', dur: '40s', delay: '-22s', op: effectiveMood === 'clear' ? 0.42 : 0.7 },
          ...(effectiveMood !== 'clear'
            ? [
                { top: '14rem', w: '13.5rem', dur: '34s', delay: '-4s', op: 0.65 },
                { top: '52%', w: '12.5rem', dur: '48s', delay: '-16s', op: 0.52 },
              ]
            : []),
        ].map((c, idx) => (
          <svg
            key={idx}
            className="sky-animated sky-cloud absolute left-0"
            style={
              {
                top: c.top,
                width: c.w,
                opacity: c.op,
                '--cloud-dur': c.dur,
                '--cloud-delay': c.delay,
              } as CSSProperties
            }
            viewBox="0 0 180 64"
            fill="none"
          >
            <path
              d="M28 52 H152 C164 52 172 44 172 34 C172 25 164 18 154 18 C151 8 140 2 128 2 C118 2 109 7 104 15 C99 10 92 7 84 7 C70 7 58 17 56 30 C44 29 34 36 32 46 C26 46 24 52 28 52 Z"
              fill={
                isNight
                  ? effectiveMood === 'storm' || effectiveMood === 'rain'
                    ? 'rgba(108, 136, 178, 0.28)'
                    : 'rgba(148, 179, 222, 0.22)'
                  : effectiveMood === 'storm'
                  ? 'rgba(222, 234, 248, 0.72)'
                  : 'rgba(255, 255, 255, 0.78)'
              }
            />
          </svg>
        ))}

        {/* Rain / Storm soft raindrops */}
        {(effectiveMood === 'rain' || effectiveMood === 'storm') &&
          Array.from({ length: effectiveMood === 'storm' ? 20 : 14 }).map((_, idx) => (
            <span
              key={`rain-${idx}`}
              className="sky-animated sky-rain absolute top-0 rounded-full"
              style={
                {
                  left: `${(idx * 7.3 + 4) % 98}%`,
                  width: '2px',
                  height: `${18 + (idx % 3) * 8}px`,
                  background:
                    'linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.72) 100%)',
                  '--rain-dur': `${1.15 + (idx % 5) * 0.16}s`,
                  '--rain-delay': `${-((idx * 0.27) % 1.4)}s`,
                } as CSSProperties
              }
            />
          ))}

        {/* Gentle diffused lightning shimmer on storm */}
        {effectiveMood === 'storm' && (
          <div
            className="sky-animated sky-storm absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 68% 18%, rgba(255, 255, 255, 0.85) 0%, rgba(191, 219, 254, 0.3) 45%, transparent 72%)',
            }}
          />
        )}

        {/* Soft snowfall */}
        {effectiveMood === 'snow' &&
          Array.from({ length: 14 }).map((_, idx) => (
            <span
              key={`snow-${idx}`}
              className="sky-animated sky-snow absolute top-0 rounded-full bg-white/85"
              style={
                {
                  left: `${(idx * 7.9 + 5) % 96}%`,
                  width: `${4 + (idx % 3) * 2}px`,
                  height: `${4 + (idx % 3) * 2}px`,
                  '--snow-dur': `${9 + (idx % 4) * 2}s`,
                  '--snow-delay': `${-((idx * 1.3) % 10)}s`,
                } as CSSProperties
              }
            />
          ))}

        {/* Clear / Cloudy distant birds & floating sunlight motes */}
        {(effectiveMood === 'clear' || effectiveMood === 'cloudy') && (
          <>
            {effectiveIsDay && (
              <>
                <svg
                  className="sky-animated sky-bird absolute left-0 top-24 h-4 w-7"
                  style={{ '--bird-dur': '22s', '--bird-delay': '-6s' } as CSSProperties}
                  viewBox="0 0 28 14"
                  fill="none"
                >
                  <path
                    d="M2 10 Q8 2 14 8 Q20 2 26 10"
                    stroke="#3b74ad"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                <svg
                  className="sky-animated sky-bird absolute left-0 top-32 h-3.5 w-6"
                  style={{ '--bird-dur': '29s', '--bird-delay': '-18s' } as CSSProperties}
                  viewBox="0 0 28 14"
                  fill="none"
                >
                  <path
                    d="M2 10 Q8 2 14 8 Q20 2 26 10"
                    stroke="#3b74ad"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </>
            )}

            {[
              { left: '14%', bottom: '12%', size: 6, dur: '9s', delay: '-1s' },
              { left: '34%', bottom: '16%', size: 5, dur: '12s', delay: '-5s' },
              { left: '54%', bottom: '14%', size: 6, dur: '10.5s', delay: '-3s' },
              { left: '72%', bottom: '19%', size: 5, dur: '11.5s', delay: '-6.5s' },
              { left: '86%', bottom: '13%', size: 6, dur: '10s', delay: '-4s' },
            ].map((m, idx) => (
              <span
                key={idx}
                className="sky-animated sky-mote absolute rounded-full"
                style={
                  {
                    left: m.left,
                    bottom: m.bottom,
                    width: `${m.size}px`,
                    height: `${m.size}px`,
                    background: isNight
                      ? 'rgba(224, 242, 254, 0.72)'
                      : isOpened
                      ? 'rgba(255, 224, 130, 0.95)'
                      : 'rgba(255, 255, 255, 0.92)',
                    '--mote-dur': m.dur,
                    '--mote-delay': m.delay,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}
      </div>

      {/* Soft frosted sky veil over weather so background is dreamy and never too sharp */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 transition-colors duration-1000 ${
          isNight
            ? 'bg-gradient-to-b from-[#0b1733]/28 via-[#15284e]/20 to-[#1f3764]/28'
            : 'bg-gradient-to-b from-[#bfe2fc]/26 via-[#e2f1fe]/22 to-[#f4faff]/32'
        }`}
      />

      {/* Subtle sunlit horizon warmth (or moonlit mist at night) behind frosted sky glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-1000"
        style={{
          background: isNight
            ? isOpened && isGolden
              ? 'radial-gradient(110% 70% at 50% 88%, rgba(252, 211, 77, 0.24) 0%, rgba(147, 197, 253, 0.12) 55%, transparent 100%)'
              : 'radial-gradient(110% 70% at 50% 88%, rgba(147, 197, 253, 0.16) 0%, transparent 65%)'
            : isOpened
            ? isGolden
              ? 'radial-gradient(110% 70% at 50% 88%, rgba(252, 211, 77, 0.4) 0%, rgba(186, 224, 255, 0.14) 55%, transparent 100%)'
              : 'radial-gradient(110% 70% at 50% 88%, rgba(254, 215, 170, 0.38) 0%, rgba(147, 197, 253, 0.12) 55%, transparent 100%)'
            : 'radial-gradient(100% 60% at 50% 92%, rgba(255, 255, 255, 0.34) 0%, transparent 65%)',
        }}
      />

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
