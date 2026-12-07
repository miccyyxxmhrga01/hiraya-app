import React, { useEffect, useRef, useState } from 'react';
import { Mail, Sparkles, Sun } from 'lucide-react';
import { playHoldTick } from '../lib/sound';
import { DiamondIcon } from './DiamondIcon';

interface SealCardProps {
  variant?: 'daily' | 'golden' | 'diamond' | 'letter';
  soundEnabled: boolean;
  isNight?: boolean;
  onUnlock: () => void;
  label?: string;
  hint?: string;
}

const HOLD_DURATION_MS = 1100;
const RING_CIRCUMFERENCE = 2 * Math.PI * 38; // r=38 -> ~238.76

export function SealCard({
  variant = 'daily',
  soundEnabled,
  isNight = false,
  onUnlock,
  label = "Press and hold to break today's seal",
  hint = 'Press & hold to open',
}: SealCardProps) {
  const [holding, setHolding] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const timerRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const startHold = (e?: React.PointerEvent | React.KeyboardEvent) => {
    if (unlockedRef.current || holding) return;
    if (e && 'button' in e && e.button !== 0) return;

    setHolding(true);
    playHoldTick(soundEnabled);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }

    timerRef.current = window.setTimeout(() => {
      unlockedRef.current = true;
      setHolding(false);
      setUnlocked(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([18, 35, 28]);
      }
      window.setTimeout(onUnlock, 240);
    }, HOLD_DURATION_MS);
  };

  const cancelHold = () => {
    if (unlockedRef.current) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  const isGolden = variant === 'golden';
  const isDiamond = variant === 'diamond';
  const isLetter = variant === 'letter';

  // Stationery palette per variant (matched harmoniously with Morning Sky Blue)
  const theme = isDiamond
    ? {
        back: '#dceeff',
        leftFlap: '#f8fcff',
        rightFlap: '#e0f2fe',
        bottomFlapTop: '#ffffff',
        bottomFlapBot: '#ede9fe',
        topFlapTop: '#ffffff',
        topFlapBot: '#e0f2fe',
        edgeStroke: 'rgba(14, 165, 233, 0.34)',
        stampBg: 'linear-gradient(135deg, rgba(224,242,254,0.9), rgba(237,233,254,0.85))',
        stampInk: '#0369a1',
        sealOuter: '#0284c7',
        sealInner: '#7dd3fc',
        sealRim: '#4338ca',
        aura: '0 28px 64px -14px rgba(14, 165, 233, 0.36), 0 0 28px -8px rgba(139, 92, 246, 0.25)',
      }
    : isGolden
    ? {
        back: '#f8e6b8',
        leftFlap: '#fff7de',
        rightFlap: '#faecc3',
        bottomFlapTop: '#fffbee',
        bottomFlapBot: '#f7e5b4',
        topFlapTop: '#fffdf4',
        topFlapBot: '#f8e6b2',
        edgeStroke: 'rgba(212, 160, 48, 0.32)',
        stampBg: 'rgba(245, 179, 43, 0.16)',
        stampInk: '#9d660a',
        sealOuter: '#e09316',
        sealInner: '#f7c14d',
        sealRim: '#b87108',
        aura: '0 26px 55px -16px rgba(196, 134, 18, 0.36)',
      }
    : isLetter
    ? {
        back: '#f6d6de',
        leftFlap: '#fff2f5',
        rightFlap: '#fbe1e8',
        bottomFlapTop: '#fff8fa',
        bottomFlapBot: '#f8d7df',
        topFlapTop: '#ffffff',
        topFlapBot: '#fbdce4',
        edgeStroke: 'rgba(205, 92, 120, 0.24)',
        stampBg: 'rgba(224, 82, 111, 0.12)',
        stampInk: '#a83451',
        sealOuter: '#d94e6c',
        sealInner: '#f07d96',
        sealRim: '#a82d49',
        aura: '0 26px 55px -16px rgba(180, 56, 86, 0.28)',
      }
    : {
        back: '#dce9f7',
        leftFlap: '#f7fbff',
        rightFlap: '#e8f2fc',
        bottomFlapTop: '#ffffff',
        bottomFlapBot: '#e3effb',
        topFlapTop: '#ffffff',
        topFlapBot: '#e8f3fd',
        edgeStroke: 'rgba(66, 124, 184, 0.22)',
        stampBg: 'rgba(34, 108, 194, 0.1)',
        stampInk: '#1d5da8',
        sealOuter: '#d97736',
        sealInner: '#f4a35a',
        sealRim: '#a84f18',
        aura: '0 26px 56px -16px rgba(24, 86, 152, 0.28)',
      };

  const sealShadow = holding
    ? 'inset 3px 4px 8px rgba(60, 20, 10, 0.42), inset -2px -2px 6px rgba(255, 255, 255, 0.35)'
    : '5px 8px 14px rgba(18, 52, 92, 0.28), -3px -3px 8px rgba(255, 255, 255, 0.65)';

  return (
    <div className="flex flex-col items-center justify-center gap-5 select-none">
      {isDiamond && (
        <div className="diamond-badge-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#0c4a6e]">
          <DiamondIcon className="h-4 w-4" />
          <span>Monthly Diamond Note</span>
        </div>
      )}
      {isGolden && (
        <div className="glass-panel-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#8a5508]">
          <Sparkles className="h-3.5 w-3.5 text-[#c77d0a]" />
          <span>Weekly Golden Note</span>
        </div>
      )}

      <div style={{ perspective: '1000px' }}>
        <button
          type="button"
          aria-label={label}
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              startHold(e);
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              cancelHold();
            }
          }}
          style={{
            touchAction: 'none',
            WebkitTouchCallout: 'none',
            WebkitUserSelect: 'none',
            boxShadow: `${theme.aura}, 0 0 0 1px rgba(255,255,255,0.9)`,
            transform: unlocked
              ? 'translateY(-18px) scale(0.94)'
              : holding
              ? 'scale(0.975) rotate(-0.8deg)'
              : 'scale(1)',
            opacity: unlocked ? 0 : 1,
            transition: 'transform 260ms var(--ease-out), opacity 240ms var(--ease-out)',
          }}
          className="relative h-[196px] w-[296px] cursor-pointer rounded-[22px] bg-white/80 outline-none focus-visible:ring-2 focus-visible:ring-[#1a68c4]"
        >
          {/* Peeking inner note card */}
          <div
            className="pointer-events-none absolute inset-x-3.5 top-2 h-10 rounded-t-xl border border-white/90 bg-white/90 shadow-sm transition-transform duration-300"
            style={{
              transform: unlocked
                ? 'translateY(-18px)'
                : holding
                ? 'translateY(-4px)'
                : 'translateY(0)',
            }}
          />

          {/* Layered Envelope Body SVG */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden rounded-[22px]"
            viewBox="0 0 296 196"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`bg-${variant}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={theme.leftFlap} />
                <stop offset="100%" stopColor={theme.back} />
              </linearGradient>
              <linearGradient id={`bot-${variant}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.bottomFlapTop} />
                <stop offset="100%" stopColor={theme.bottomFlapBot} />
              </linearGradient>
            </defs>

            {/* Interior pocket base */}
            <rect width="296" height="196" rx="22" fill={`url(#bg-${variant})`} />

            {/* Left & Right folded wings */}
            <polygon
              points="0,0 148,104 0,196"
              fill={theme.leftFlap}
              stroke={theme.edgeStroke}
              strokeWidth="1"
            />
            <polygon
              points="296,0 148,104 296,196"
              fill={theme.rightFlap}
              stroke={theme.edgeStroke}
              strokeWidth="1"
            />

            {/* Bottom folded pocket flap */}
            <path
              d="M 0 196 L 136 92 Q 148 84 160 92 L 296 196 Z"
              fill={`url(#bot-${variant})`}
              stroke={theme.edgeStroke}
              strokeWidth="1.2"
            />
            {/* Crisp white catchlight along bottom pocket fold */}
            <path
              d="M 2 194 L 136 93 Q 148 85 160 93 L 294 194"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="1.2"
              fill="none"
            />
            {isDiamond && (
              <>
                <line x1="28" y1="18" x2="108" y2="90" stroke="rgba(186,230,253,0.55)" strokeWidth="1" />
                <line x1="268" y1="18" x2="188" y2="90" stroke="rgba(196,181,253,0.55)" strokeWidth="1" />
                <path
                  d="M28 18L30 23L35 25L30 27L28 32L26 27L21 25L26 23Z"
                  fill="#ffffff"
                  fillOpacity="0.92"
                />
                <path
                  d="M268 158L269.5 162L273.5 163.5L269.5 165L268 169L266.5 165L262.5 163.5L266.5 162Z"
                  fill="#ffffff"
                  fillOpacity="0.9"
                />
              </>
            )}
          </svg>

          {/* Micro-stationery watermark */}
          <span
            className="pointer-events-none absolute bottom-3.5 left-4 text-[9px] font-semibold tracking-[0.22em] uppercase"
            style={{ color: theme.stampInk, opacity: 0.65 }}
          >
            Hiraya · Morning Post
          </span>

          {/* Subtle corner postmark */}
          <div
            className="pointer-events-none absolute bottom-3 right-3.5 flex h-6 w-6 items-center justify-center rounded-md border border-white/80 text-[10px] font-semibold"
            style={{ background: theme.stampBg, color: theme.stampInk }}
          >
            ✦
          </div>

          {/* Overlapping 3D Top Flap */}
          <div
            className="envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[120px] origin-top"
            style={{
              WebkitBackfaceVisibility: 'hidden',
              backfaceVisibility: 'hidden',
              transform: unlocked
                ? 'rotateX(-150deg)'
                : holding
                ? 'rotateX(-12deg)'
                : 'rotateX(0deg)',
              transition: 'transform 340ms var(--ease-out)',
            }}
          >
            <svg
              className="h-full w-full overflow-visible"
              viewBox="0 0 296 120"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`top-${variant}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.topFlapTop} />
                  <stop offset="100%" stopColor={theme.topFlapBot} />
                </linearGradient>
                <filter id={`flap-shadow-${variant}`} x="-10%" y="-10%" width="120%" height="140%">
                  <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#15477d" floodOpacity="0.14" />
                </filter>
              </defs>
              <path
                d="M 2 0 L 294 0 Q 296 0 295 4 L 160 108 Q 148 117 136 108 L 1 4 Q 0 0 2 0 Z"
                fill={`url(#top-${variant})`}
                stroke={theme.edgeStroke}
                strokeWidth="1.2"
                filter={`url(#flap-shadow-${variant})`}
              />
              {/* Soft inner highlight on top flap edge */}
              <path
                d="M 6 3 L 136 105 Q 148 113 160 105 L 290 3"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="1.2"
                fill="none"
              />
            </svg>
          </div>

          {/* Artisanal Scalloped Wax Seal Medallion */}
          <div
            style={{
              boxShadow: sealShadow,
              transform: holding
                ? 'translate(-50%, -50%) scale(0.93)'
                : 'translate(-50%, -50%) scale(1)',
              transition: 'box-shadow 140ms var(--ease-out), transform 140ms var(--ease-out)',
            }}
            className="absolute left-1/2 top-[53%] flex h-[62px] w-[62px] items-center justify-center rounded-full"
          >
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 64 64"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={`wax-${variant}`} cx="35%" cy="30%" r="72%">
                  <stop offset="0%" stopColor={theme.sealInner} />
                  <stop offset="65%" stopColor={theme.sealOuter} />
                  <stop offset="100%" stopColor={theme.sealRim} />
                </radialGradient>
              </defs>
              {/* Organic wax-puddle silhouette */}
              <path
                d="M32 2 C39 2, 43 5, 49 7 C55 9, 59 15, 60 22 C62 28, 62 36, 59 43 C57 50, 52 56, 45 59 C38 62, 28 62, 21 59 C14 57, 8 51, 5 44 C2 37, 2 28, 5 21 C7 14, 12 8, 19 5 C24 3, 27 2, 32 2 Z"
                fill={`url(#wax-${variant})`}
              />
              <circle
                cx="32"
                cy="32"
                r="22"
                fill="none"
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="1.5"
              />
            </svg>

            <span className="relative z-10 text-white drop-shadow-sm">
              {isDiamond ? (
                <DiamondIcon variant="light" className="h-6 w-6 drop-shadow-[0_1px_4px_rgba(255,255,255,0.65)]" />
              ) : isGolden ? (
                <Sparkles className="h-5 w-5" />
              ) : isLetter ? (
                <Mail className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </span>
          </div>

          {/* Circular Progress Ring around the wax seal */}
          <svg
            className="pointer-events-none absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 -rotate-90"
            width="86"
            height="86"
            aria-hidden="true"
          >
            <circle
              cx="43"
              cy="43"
              r="38"
              fill="none"
              stroke="rgba(26, 95, 180, 0.16)"
              strokeWidth="3"
            />
            <circle
              cx="43"
              cy="43"
              r="38"
              fill="none"
              stroke={isDiamond ? '#0284c7' : isGolden ? '#d97706' : isLetter ? '#e0526f' : '#1a68c4'}
              strokeWidth="3.5"
              strokeLinecap="round"
              className="seal-ring-progress"
              style={{
                strokeDasharray: RING_CIRCUMFERENCE,
                strokeDashoffset: holding || unlocked ? 0 : RING_CIRCUMFERENCE,
                transition: holding
                  ? `stroke-dashoffset ${HOLD_DURATION_MS}ms linear`
                  : 'stroke-dashoffset 200ms var(--ease-out)',
              }}
            />
          </svg>
        </button>
      </div>

      <p
        className={`text-xs font-semibold tracking-wide ${
          isNight
            ? 'text-[#dcebff] drop-shadow-[0_1px_6px_rgba(6,14,32,0.55)]'
            : 'text-[#35577a]'
        }`}
      >
        {holding ? 'Keep holding…' : hint}
      </p>
    </div>
  );
}
