export function TabSkeleton() {
  return (
    <div className="min-h-full space-y-4 px-5 pb-8 pt-safe" aria-busy="true" aria-label="Loading view">
      <div className="pt-2 space-y-2">
        <div className="glass-skeleton h-3 w-28 rounded-full" />
        <div className="glass-skeleton h-7 w-48 rounded-xl" />
      </div>

      <div className="glass-panel rounded-3xl p-5 space-y-3">
        <div className="glass-skeleton h-4 w-3/4 rounded-full" />
        <div className="glass-skeleton h-4 w-full rounded-full" />
        <div className="glass-skeleton h-4 w-5/6 rounded-full" />
      </div>

      <div className="glass-panel rounded-3xl p-5 space-y-3">
        <div className="glass-skeleton h-4 w-1/2 rounded-full" />
        <div className="glass-skeleton h-10 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Syncing saved items">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-panel rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="glass-skeleton h-3 w-28 rounded-full" />
            <div className="glass-skeleton h-6 w-14 rounded-full" />
          </div>
          <div className="glass-skeleton h-4 w-full rounded-full" />
          <div className="glass-skeleton h-4 w-4/5 rounded-full" />
        </div>
      ))}
    </div>
  );
}
