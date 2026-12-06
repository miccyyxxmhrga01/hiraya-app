import { useEffect, useState } from 'react';

const SPLASH_SEEN_KEY = 'hiraya_splash_seen';

export function SplashScreen() {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem(SPLASH_SEEN_KEY);
    } catch {
      return true;
    }
  });
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReduced ? 300 : 1050;
    const fadeMs = prefersReduced ? 180 : 380;

    const t1 = window.setTimeout(() => {
      setFading(true);
    }, holdMs);

    const t2 = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }, holdMs + fadeMs);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#a8d8fb] via-[#cde8fe] to-[#eff7ff] transition-opacity duration-350 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Rising morning sun halo */}
      <div
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 244, 198, 0.85) 0%, rgba(255, 255, 255, 0) 70%)',
        }}
      />

      <div className="splash-enter relative flex flex-col items-center text-center">
        <div className="neu-btn flex h-24 w-24 items-center justify-center rounded-[28px] p-2">
          <img
            src="/icon.svg"
            alt="Hiraya"
            className="h-full w-full rounded-[20px]"
          />
        </div>

        <h1 className="font-serif-quote mt-5 text-3xl font-semibold tracking-tight text-[#0f2744]">
          Hiraya
        </h1>
        <p className="mt-1.5 text-xs font-semibold tracking-[0.18em] text-[#3b6188] uppercase">
          A little light, every morning
        </p>
      </div>
    </div>
  );
}
