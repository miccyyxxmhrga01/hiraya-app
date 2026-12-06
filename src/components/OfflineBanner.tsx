import { useEffect, useState } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    const handleOffline = () => {
      setOnline(false);
      setJustReconnected(false);
    };
    const handleOnline = () => {
      setOnline(true);
      setJustReconnected(true);
      window.setTimeout(() => setJustReconnected(false), 2600);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (online && !justReconnected) return null;

  if (online && justReconnected) {
    return (
      <div className="soft-enter px-4 pt-2" role="status" aria-live="polite">
        <div className="glass-panel flex items-center justify-center gap-2 rounded-2xl border-emerald-400/45 px-3.5 py-2 text-xs font-semibold text-emerald-800">
          <Wifi className="h-3.5 w-3.5" />
          <span>Back online — cloud sync ready</span>
        </div>
      </div>
    );
  }

  return (
    <div className="soft-enter px-4 pt-2" role="alert" aria-live="assertive">
      <div className="glass-panel-gold flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="neu-well flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#92580a]">
            <WifiOff className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#7a4b06]">No internet connection</p>
            <p className="text-[11px] leading-snug text-[#6e4c1a]">
              Saved Keepsake notes still open offline; AI quotes, weather &amp; sync will resume once connected.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (navigator.onLine) {
              setOnline(true);
              setJustReconnected(true);
              window.setTimeout(() => setJustReconnected(false), 2600);
            }
          }}
          className="neu-btn inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#7a4b06]"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Retry</span>
        </button>
      </div>
    </div>
  );
}
