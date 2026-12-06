import { Cloud, Home } from 'lucide-react';

interface NotFoundViewProps {
  pathname: string;
  onGoHome: () => void;
}

export function NotFoundView({ pathname, onGoHome }: NotFoundViewProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 py-10 text-center">
      <div className="glass-panel soft-enter w-full max-w-sm rounded-3xl p-7">
        <div className="neu-well mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full text-[#1758b0]">
          <Cloud className="h-9 w-9" />
        </div>

        <p className="text-xs font-semibold tracking-[0.2em] text-[#1758b0] uppercase">
          404 · Page Not Found
        </p>
        <h1 className="font-serif-quote mt-2 text-2xl font-semibold text-[#0f2744]">
          This morning page drifted away
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#476582]">
          We couldn&apos;t find <code className="rounded bg-white/60 px-1.5 py-0.5 text-xs text-[#14509e]">{pathname}</code>.
          Your daily sealed note is waiting back on the Today screen.
        </p>

        <button
          type="button"
          onClick={onGoHome}
          className="neu-btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          <Home className="h-4 w-4" />
          <span>Return to Today</span>
        </button>
      </div>
    </div>
  );
}
