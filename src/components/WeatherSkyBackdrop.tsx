import { CSSProperties } from 'react';
import { WeatherMood, WeatherPreviewMode, WeatherState } from '../types';
import { useHiraya } from '../lib/store';

export interface EffectiveWeatherDisplay {
  effectiveMood: WeatherMood;
  effectiveIsDay: boolean;
  isNight: boolean;
  effectiveLabel: string;
}

export function resolveEffectiveWeather(
  weather: WeatherState,
  weatherOverride: WeatherPreviewMode
): EffectiveWeatherDisplay {
  const effectiveMood: WeatherMood =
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

  return {
    effectiveMood,
    effectiveIsDay,
    isNight,
    effectiveLabel,
  };
}

const NIGHT_STARS = [
  { top: '5%', left: '11%', size: 2.5, dur: '3.8s', delay: '-0.5s' },
  { top: '8%', left: '34%', size: 3, dur: '4.6s', delay: '-2.1s' },
  { top: '4%', left: '57%', size: 2, dur: '5.2s', delay: '-1.3s' },
  { top: '11%', left: '72%', size: 3.5, dur: '4.1s', delay: '-3.0s' },
  { top: '15%', left: '19%', size: 2.5, dur: '4.9s', delay: '-0.8s' },
  { top: '18%', left: '47%', size: 2, dur: '3.6s', delay: '-2.4s' },
  { top: '21%', left: '85%', size: 3, dur: '5.4s', delay: '-1.7s' },
  { top: '25%', left: '8%', size: 3, dur: '4.3s', delay: '-3.2s' },
  { top: '27%', left: '63%', size: 2.5, dur: '3.9s', delay: '-1.0s' },
  { top: '31%', left: '31%', size: 2, dur: '5.1s', delay: '-2.8s' },
  { top: '34%', left: '78%', size: 3.5, dur: '4.4s', delay: '-0.4s' },
  { top: '38%', left: '15%', size: 2.5, dur: '5.5s', delay: '-2.0s' },
  { top: '41%', left: '51%', size: 3, dur: '4.0s', delay: '-3.5s' },
  { top: '44%', left: '91%', size: 2, dur: '4.8s', delay: '-1.5s' },
  { top: '48%', left: '26%', size: 3, dur: '3.7s', delay: '-2.6s' },
  { top: '52%', left: '68%', size: 2.5, dur: '5.0s', delay: '-0.9s' },
  { top: '56%', left: '42%', size: 2, dur: '4.2s', delay: '-1.9s' },
  { top: '59%', left: '8%', size: 3, dur: '4.7s', delay: '-3.1s' },
  { top: '63%', left: '82%', size: 2.5, dur: '4.5s', delay: '-1.2s' },
  { top: '66%', left: '22%', size: 3, dur: '5.3s', delay: '-2.7s' },
  { top: '70%', left: '56%', size: 2.5, dur: '3.9s', delay: '-0.6s' },
  { top: '73%', left: '90%', size: 2, dur: '4.9s', delay: '-2.3s' },
  { top: '76%', left: '36%', size: 3, dur: '4.4s', delay: '-1.8s' },
  { top: '79%', left: '72%', size: 2.5, dur: '5.1s', delay: '-3.4s' },
  { top: '82%', left: '13%', size: 2.5, dur: '4.0s', delay: '-0.9s' },
  { top: '84%', left: '49%', size: 3, dur: '4.8s', delay: '-2.2s' },
];

export function WeatherSkyBackdrop() {
  const { weather, weatherOverride, todayUnlock, todayIsGolden } = useHiraya();
  const isOpened = Boolean(todayUnlock);
  const isGolden = todayUnlock ? todayUnlock.isGolden : todayIsGolden;

  const { effectiveMood, isNight } = resolveEffectiveWeather(weather, weatherOverride);

  const baseGradient = isNight
    ? effectiveMood === 'storm' || effectiveMood === 'rain'
      ? 'linear-gradient(180deg, #060d1c 0%, #101e38 52%, #1a2f52 100%)'
      : effectiveMood === 'cloudy'
      ? 'linear-gradient(180deg, #0b152b 0%, #17294a 52%, #243b66 100%)'
      : 'linear-gradient(180deg, #081228 0%, #13264c 46%, #1f3a6b 82%, #294a7d 100%)'
    : effectiveMood === 'storm'
    ? 'linear-gradient(180deg, #4c6c96 0%, #7a9bc2 55%, #b6cde6 100%)'
    : effectiveMood === 'rain'
    ? 'linear-gradient(180deg, #6b96c4 0%, #9bbcdf 55%, #cfe2f5 100%)'
    : effectiveMood === 'cloudy'
    ? 'linear-gradient(180deg, #9bbfe0 0%, #c7dff5 55%, #e5f1fc 100%)'
    : 'linear-gradient(180deg, #8fc9fa 0%, #c8e6fe 45%, #edf7ff 82%, #fff6e8 100%)';

  const clouds = [
    { top: '5%', w: '12.5rem', dur: '30s', delay: '-9s', op: effectiveMood === 'clear' ? 0.52 : 0.78 },
    { top: '16%', w: '10.5rem', dur: '40s', delay: '-22s', op: effectiveMood === 'clear' ? 0.42 : 0.7 },
    { top: '42%', w: '13rem', dur: '36s', delay: '-14s', op: effectiveMood === 'clear' ? 0.32 : 0.62 },
    { top: '64%', w: '11.5rem', dur: '46s', delay: '-28s', op: effectiveMood === 'clear' ? 0.28 : 0.55 },
    { top: '78%', w: '13.5rem', dur: '38s', delay: '-5s', op: effectiveMood === 'clear' ? 0.25 : 0.5 },
    ...(effectiveMood !== 'clear'
      ? [{ top: '28%', w: '13.5rem', dur: '33s', delay: '-4s', op: 0.66 }]
      : []),
  ];

  const motes = [
    { left: '14%', bottom: '12%', size: 6, dur: '9s', delay: '-1s' },
    { left: '34%', bottom: '28%', size: 5, dur: '12s', delay: '-5s' },
    { left: '54%', bottom: '18%', size: 6, dur: '10.5s', delay: '-3s' },
    { left: '72%', bottom: '44%', size: 5, dur: '11.5s', delay: '-6.5s' },
    { left: '86%', bottom: '22%', size: 6, dur: '10s', delay: '-4s' },
    { left: '22%', bottom: '62%', size: 5, dur: '13s', delay: '-2.2s' },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Full-bleed sky base gradient covering 100% height behind status bar, scroll area & nav */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: baseGradient }}
      />

      {/* Softly blurred real-time animated sky loop */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          filter: isNight ? 'blur(2.5px)' : 'blur(3px)',
          opacity: isNight ? 0.94 : 0.85,
          transform: 'translateZ(0)',
        }}
      >
        {/* Night sky twinkling stars + crescent moon */}
        {isNight && (
          <>
            {NIGHT_STARS.map((star, idx) => (
              <span
                key={`star-${idx}`}
                className="sky-animated sky-star absolute rounded-full bg-[#f0f7ff]"
                style={
                  {
                    top: star.top,
                    left: star.left,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    opacity: effectiveMood === 'clear' ? 0.92 : 0.42,
                    boxShadow: '0 0 8px rgba(224, 242, 254, 0.82)',
                    '--star-dur': star.dur,
                    '--star-delay': star.delay,
                  } as CSSProperties
                }
              />
            ))}

            {(effectiveMood === 'clear' || effectiveMood === 'cloudy') && (
              <>
                <div
                  className="sky-animated sky-sun-halo absolute -right-10 -top-10 h-60 w-60 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(226, 239, 255, 0.56) 0%, rgba(147, 197, 253, 0.2) 45%, transparent 72%)',
                    opacity: effectiveMood === 'clear' ? 1 : 0.65,
                  }}
                />
                <svg
                  className="absolute right-6 top-6 h-16 w-16"
                  style={{ opacity: effectiveMood === 'clear' ? 0.92 : 0.55 }}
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

        {/* Daytime clear sky sun halo + rotating sunbeams */}
        {!isNight && effectiveMood === 'clear' && (
          <>
            <div
              className="sky-animated sky-sun-halo absolute -right-14 -top-14 h-64 w-64 rounded-full"
              style={{
                background: isOpened
                  ? isGolden
                    ? 'radial-gradient(circle, rgba(254, 240, 138, 0.8) 0%, rgba(252, 211, 77, 0.3) 45%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(255, 247, 224, 0.8) 0%, rgba(253, 224, 155, 0.28) 45%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(255, 252, 240, 0.72) 0%, rgba(186, 230, 253, 0.24) 48%, transparent 72%)',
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

        {/* Full-height drifting clouds */}
        {clouds.map((c, idx) => (
          <svg
            key={`cloud-${idx}`}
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
                    ? 'rgba(108, 136, 178, 0.26)'
                    : 'rgba(148, 179, 222, 0.2)'
                  : effectiveMood === 'storm'
                  ? 'rgba(222, 234, 248, 0.72)'
                  : 'rgba(255, 255, 255, 0.76)'
              }
            />
          </svg>
        ))}

        {/* Full-height falling raindrops for Rain / Storm (day & night) */}
        {(effectiveMood === 'rain' || effectiveMood === 'storm') &&
          Array.from({ length: effectiveMood === 'storm' ? 28 : 22 }).map((_, idx) => (
            <span
              key={`rain-${idx}`}
              className="sky-animated sky-rain absolute top-0 rounded-full"
              style={
                {
                  left: `${(idx * 4.5 + 3) % 98}%`,
                  width: '2px',
                  height: `${20 + (idx % 3) * 8}px`,
                  background: isNight
                    ? 'linear-gradient(180deg, rgba(191, 219, 254, 0) 0%, rgba(191, 219, 254, 0.72) 100%)'
                    : 'linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.74) 100%)',
                  '--rain-dur': `${1.25 + (idx % 5) * 0.16}s`,
                  '--rain-delay': `${-((idx * 0.27) % 1.6)}s`,
                } as CSSProperties
              }
            />
          ))}

        {/* Gentle diffused lightning shimmer on storm */}
        {effectiveMood === 'storm' && (
          <div
            className="sky-animated sky-storm absolute inset-0"
            style={{
              background: isNight
                ? 'radial-gradient(circle at 68% 18%, rgba(224, 242, 254, 0.75) 0%, rgba(147, 197, 253, 0.28) 45%, transparent 72%)'
                : 'radial-gradient(circle at 68% 18%, rgba(255, 255, 255, 0.85) 0%, rgba(191, 219, 254, 0.3) 45%, transparent 72%)',
            }}
          />
        )}

        {/* Full-height soft snowfall */}
        {effectiveMood === 'snow' &&
          Array.from({ length: 18 }).map((_, idx) => (
            <span
              key={`snow-${idx}`}
              className="sky-animated sky-snow absolute top-0 rounded-full bg-white/85"
              style={
                {
                  left: `${(idx * 5.6 + 4) % 96}%`,
                  width: `${4 + (idx % 3) * 2}px`,
                  height: `${4 + (idx % 3) * 2}px`,
                  '--snow-dur': `${10 + (idx % 4) * 2}s`,
                  '--snow-delay': `${-((idx * 1.4) % 12)}s`,
                } as CSSProperties
              }
            />
          ))}

        {/* Clear / Cloudy daytime birds + floating light/starlight motes */}
        {(effectiveMood === 'clear' || effectiveMood === 'cloudy') && (
          <>
            {!isNight && (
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

            {motes.map((m, idx) => (
              <span
                key={`mote-${idx}`}
                className="sky-animated sky-mote absolute rounded-full"
                style={
                  {
                    left: m.left,
                    bottom: m.bottom,
                    width: `${m.size}px`,
                    height: `${m.size}px`,
                    background: isNight
                      ? 'rgba(224, 242, 254, 0.7)'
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

      {/* Dreamy atmospheric frosted veil so background never overpowers */}
      <div
        className={`absolute inset-0 transition-colors duration-1000 ${
          isNight
            ? 'bg-gradient-to-b from-[#081228]/24 via-[#112244]/16 to-[#19305c]/26'
            : 'bg-gradient-to-b from-[#bfe2fc]/22 via-[#e2f1fe]/18 to-[#f4faff]/28'
        }`}
      />

      {/* Subtle horizon warmth or moonlit mist */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background: isNight
            ? isOpened && isGolden
              ? 'radial-gradient(110% 70% at 50% 88%, rgba(252, 211, 77, 0.22) 0%, rgba(147, 197, 253, 0.1) 55%, transparent 100%)'
              : 'radial-gradient(110% 70% at 50% 88%, rgba(147, 197, 253, 0.14) 0%, transparent 65%)'
            : isOpened
            ? isGolden
              ? 'radial-gradient(110% 70% at 50% 88%, rgba(252, 211, 77, 0.36) 0%, rgba(186, 224, 255, 0.12) 55%, transparent 100%)'
              : 'radial-gradient(110% 70% at 50% 88%, rgba(254, 215, 170, 0.34) 0%, rgba(147, 197, 253, 0.1) 55%, transparent 100%)'
            : 'radial-gradient(100% 60% at 50% 92%, rgba(255, 255, 255, 0.3) 0%, transparent 65%)',
        }}
      />
    </div>
  );
}
