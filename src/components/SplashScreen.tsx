import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  isNight?: boolean;
  onStartExit?: () => void;
}

const SPLASH_STARS = [
  { top: '14%', left: '16%', size: 2.5 },
  { top: '19%', left: '78%', size: 3 },
  { top: '28%', left: '26%', size: 2 },
  { top: '34%', left: '84%', size: 2.5 },
  { top: '68%', left: '20%', size: 2.5 },
  { top: '74%', left: '74%', size: 3 },
];

export function SplashScreen({ isNight = false, onStartExit }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const onStartExitRef = useRef(onStartExit);

  useEffect(() => {
    onStartExitRef.current = onStartExit;
  }, [onStartExit]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReduced ? 250 : 1520;
    const exitMs = prefersReduced ? 200 : 480;

    const t1 = window.setTimeout(() => {
      setExiting(true);
      onStartExitRef.current?.();
    }, holdMs);

    const t2 = window.setTimeout(() => {
      setVisible(false);
    }, holdMs + exitMs);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`splash-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b ${
        isNight
          ? 'from-[#081228] via-[#13264c] to-[#1f3a6b]'
          : 'from-[#a8d8fb] via-[#cde8fe] to-[#eff7ff]'
      } ${exiting ? 'splash-overlay-exit' : 'opacity-100 scale-100'}`}
    >
      {/* Subtle night stars when launched after sunset */}
      {isNight &&
        SPLASH_STARS.map((star, idx) => (
          <span
            key={idx}
            className="pointer-events-none absolute rounded-full bg-[#f0f7ff]/80"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              boxShadow: '0 0 8px rgba(224, 242, 254, 0.75)',
            }}
          />
        ))}

      {/* Breathing morning sun / moonlight halo */}
      <div
        className="splash-halo-pulse pointer-events-none absolute h-80 w-80 rounded-full blur-3xl"
        style={{
          background: isNight
            ? 'radial-gradient(circle, rgba(191, 219, 254, 0.34) 0%, rgba(147, 197, 253, 0) 70%)'
            : 'radial-gradient(circle, rgba(255, 244, 198, 0.88) 0%, rgba(255, 255, 255, 0) 70%)',
        }}
      />

      <div className="relative flex flex-col items-center text-center">
        <div
          className={`splash-icon-enter flex h-24 w-24 items-center justify-center rounded-[28px] p-2 ${
            isNight
              ? 'border border-white/25 bg-[#12264d]/70 shadow-[0_18px_40px_-14px_rgba(4,10,26,0.6)]'
              : 'neu-btn'
          }`}
        >
          <img
            src="/icon.svg"
            alt="Hiraya"
            className="h-full w-full rounded-[20px]"
          />
        </div>

        <h1
          className={`splash-text-enter font-serif-quote mt-5 text-3xl font-semibold tracking-tight ${
            isNight ? 'text-[#f0f7ff]' : 'text-[#0f2744]'
          }`}
          style={{ animationDelay: '220ms' }}
        >
          Hiraya
        </h1>

        <p
          className={`splash-text-enter mt-1.5 text-xs font-semibold tracking-[0.18em] uppercase ${
            isNight ? 'text-[#a5c8ef]' : 'text-[#3b6188]'
          }`}
          style={{ animationDelay: '380ms' }}
        >
          A little light, every morning
        </p>

        {/* Smooth 1.5s hairline fill bridging into the live sky */}
        <div
          className={`mt-6 h-1 w-28 overflow-hidden rounded-full ${
            isNight ? 'bg-white/15' : 'bg-[#1758b0]/15'
          }`}
        >
          <div
            className={`splash-progress-bar h-full w-full rounded-full ${
              isNight ? 'bg-[#bae6fd]' : 'bg-[#1758b0]/65'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
