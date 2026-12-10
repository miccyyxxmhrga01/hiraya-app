import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudRain,
  CloudSun,
  Heart,
  HeartCrack,
  Mail,
  Share2,
  Sparkles,
  Sun,
  Wand2,
  X,
} from 'lucide-react';
import { getQuoteExplanation } from '../data/quoteExplanations';
import { formatLongDate, getMonthGrid } from '../lib/dateUtils';
import { getSadnessMeta, SADNESS_SCALE, SadnessIconName } from '../lib/moods';
import { useHiraya } from '../lib/store';
import { DailyUnlock } from '../types';
import { DiamondIcon } from './DiamondIcon';
import { ShareCardModal } from './ShareCardModal';
import { CardListSkeleton } from './SkeletonView';

function SadnessGlyph({
  iconName,
  className,
  color,
}: {
  iconName: SadnessIconName;
  className: string;
  color?: string;
}) {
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

export function KeepsakeView() {
  const { unlocks, profile, syncStatus, todayKey, toggleFavorite, getQuoteById } = useHiraya();

  const [subTab, setSubTab] = useState<'jar' | 'calendar'>('jar');
  const [filterFavs, setFilterFavs] = useState(false);

  const [cursorDate, setCursorDate] = useState(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return new Date(y, m - 1, 1);
  });

  const [selectedDay, setSelectedDay] = useState<
    | { type: 'opened'; unlock: DailyUnlock }
    | { type: 'missed'; dateKey: string }
    | null
  >(null);

  const [shareTarget, setShareTarget] = useState<DailyUnlock | null>(null);

  const openedList = useMemo(() => {
    return Object.values(unlocks)
      .sort((a, b) => b.unlockDate.localeCompare(a.unlockDate))
      .filter((u) => !filterFavs || u.isFavorited);
  }, [unlocks, filterFavs]);

  const monthCells = useMemo(
    () => getMonthGrid(cursorDate.getFullYear(), cursorDate.getMonth()),
    [cursorDate]
  );

  const monthLabel = cursorDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    setCursorDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1)
    );
  };

  const displayQuoteText = (quoteId: string) => {
    const q = getQuoteById(quoteId);
    if (!q) return '';
    return profile.languagePref === 'tl' ? q.textTl : q.textEn;
  };

  const totalOpened = Object.keys(unlocks).length;
  const totalGolden = Object.values(unlocks).filter((u) => u.isGolden && !u.isDiamond).length;
  const totalDiamond = Object.values(unlocks).filter((u) => Boolean(u.isDiamond)).length;

  return (
    <div className="min-h-full px-5 pb-8 pt-safe">
      <header className="pt-2">
        <p className="text-xs font-semibold tracking-wider text-[#1758b0] uppercase">
          {totalOpened} {totalOpened === 1 ? 'Note' : 'Notes'} Collected
          {totalGolden > 0 ? ` · ${totalGolden} Golden` : ''}
          {totalDiamond > 0 ? ` · ${totalDiamond} Diamond` : ''}
        </p>
        <h1 className="font-serif-quote text-2xl font-semibold text-[#0f2744]">
          Keepsake
        </h1>
      </header>

      {/* Neumorphic Sub-tabs */}
      <div className="neu-well mt-4 grid grid-cols-2 gap-1.5 rounded-2xl p-1.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setSubTab('jar')}
          className={`rounded-xl py-2.5 ${
            subTab === 'jar'
              ? 'neu-btn-active text-[#14509e]'
              : 'neu-btn text-[#476582]'
          }`}
        >
          Keepsake Jar
        </button>
        <button
          type="button"
          onClick={() => setSubTab('calendar')}
          className={`rounded-xl py-2.5 ${
            subTab === 'calendar'
              ? 'neu-btn-active text-[#14509e]'
              : 'neu-btn text-[#476582]'
          }`}
        >
          Calendar
        </button>
      </div>

      {subTab === 'jar' ? (
        <div className="mt-4">
          <div className="mb-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFilterFavs(false)}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                !filterFavs
                  ? 'neu-btn-active text-[#14509e]'
                  : 'neu-btn text-[#476582]'
              }`}
            >
              All ({totalOpened})
            </button>
            <button
              type="button"
              onClick={() => setFilterFavs(true)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
                filterFavs
                  ? 'neu-btn-active text-[#cf4a67]'
                  : 'neu-btn text-[#476582]'
              }`}
            >
              <Heart className="h-3 w-3" />
              <span>Favorites</span>
            </button>
          </div>

          {syncStatus === 'syncing' && openedList.length === 0 ? (
            <CardListSkeleton count={3} />
          ) : openedList.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[#1a68c4]/70" />
              <p className="mt-2 text-sm font-semibold text-[#0f2744]">
                {filterFavs
                  ? 'No favorite quotes yet'
                  : 'Your Keepsake jar is waiting'}
              </p>
              <p className="mt-1 text-xs text-[#476582]">
                {filterFavs
                  ? 'Tap Favorite on any opened quote to keep it close.'
                  : "Break today's wax seal on the Today tab to collect your first note."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {openedList.map((unlock) => {
                const quote = getQuoteById(unlock.quoteId);
                if (!quote) return null;
                const isDiamond = Boolean(unlock.isDiamond);
                const isGolden = !isDiamond && unlock.isGolden;
                const moodMeta = getSadnessMeta(unlock.sadnessLevel);
                return (
                  <article
                    key={unlock.unlockDate}
                    className={`rounded-2xl p-4 ${
                      isDiamond
                        ? 'glass-panel-diamond'
                        : isGolden
                        ? 'glass-panel-gold'
                        : 'glass-panel'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[#476582]">
                      <span className="flex flex-wrap items-center gap-1.5 font-medium">
                        {isDiamond && <DiamondIcon className="h-4 w-4" />}
                        {isGolden && <Sparkles className="h-3.5 w-3.5 text-[#d97706]" />}
                        {quote.sourceType === 'ai' && (
                          <Wand2 className="h-3.5 w-3.5 text-[#1a68c4]" aria-label="AI crafted" />
                        )}
                        <span>{formatLongDate(unlock.unlockDate)}</span>
                        {moodMeta && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{ backgroundColor: moodMeta.softBg, color: moodMeta.color }}
                          >
                            <SadnessGlyph iconName={moodMeta.iconName} className="h-3 w-3" color={moodMeta.color} />
                            <span>{profile.languagePref === 'tl' ? moodMeta.labelTl : moodMeta.label}</span>
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(unlock.unlockDate)}
                          aria-label="Toggle favorite"
                          className="neu-icon-btn rounded-full p-2"
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              unlock.isFavorited ? 'fill-[#e0526f] text-[#e0526f]' : 'text-[#476582]'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShareTarget(unlock)}
                          aria-label="Share quote card"
                          className="neu-icon-btn rounded-full p-2"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="selectable-text font-serif-quote text-base leading-relaxed text-[#0f2744]">
                      “{displayQuoteText(unlock.quoteId)}”
                    </p>
                    {profile.languagePref === 'both' && (
                      <p className="selectable-text mt-1.5 text-xs leading-relaxed text-[#476582] italic">
                        “{quote.textTl}”
                      </p>
                    )}

                    <p className="mt-2 rounded-xl border border-white/55 bg-white/40 px-3 py-2 text-xs leading-relaxed text-[#294c70]">
                      <span className="font-semibold text-[#1758b0]">
                        {profile.languagePref === 'tl' ? 'Sa simpleng salita: ' : 'In simple words: '}
                      </span>
                      {getQuoteExplanation(quote, profile.languagePref === 'tl' ? 'tl' : 'en')}
                    </p>

                    {unlock.reflection && (
                      <div className="glass-input mt-2.5 rounded-xl px-3 py-2 text-xs leading-relaxed text-[#1d3f63]">
                        <span className="font-semibold text-[#1758b0]">Note:</span>
                        <p className="mt-0.5 whitespace-pre-wrap break-words">{unlock.reflection}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="glass-panel mt-4 rounded-3xl p-4">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="neu-icon-btn rounded-full p-2.5"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="font-serif-quote text-base font-semibold text-[#0f2744]">
              {monthLabel}
            </h2>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="neu-icon-btn rounded-full p-2.5"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-[#5a7a99]">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
              <div key={idx}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cellKey, idx) => {
              if (!cellKey) return <div key={`empty-${idx}`} className="h-11" />;
              const dayNum = Number(cellKey.split('-')[2]);
              const unlock = unlocks[cellKey];
              const isDiamond = Boolean(unlock?.isDiamond);
              const isGolden = !isDiamond && Boolean(unlock?.isGolden);
              const moodMeta = getSadnessMeta(unlock?.sadnessLevel);
              const isToday = cellKey === todayKey;
              const isMissed =
                !unlock &&
                cellKey >= profile.firstSeenDate &&
                cellKey < todayKey;
              const isFuture = cellKey > todayKey;

              return (
                <button
                  key={cellKey}
                  type="button"
                  disabled={!unlock && !isMissed}
                  aria-label={
                    moodMeta
                      ? `${cellKey} · ${moodMeta.label}`
                      : cellKey
                  }
                  onClick={() => {
                    if (unlock) setSelectedDay({ type: 'opened', unlock });
                    else if (isMissed) setSelectedDay({ type: 'missed', dateKey: cellKey });
                  }}
                  style={
                    isDiamond
                      ? {
                          background: 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 100%)',
                          borderColor: 'rgba(56, 189, 248, 0.78)',
                        }
                      : undefined
                  }
                  className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-xs ${
                    isDiamond
                      ? 'neu-btn border text-[#0c4a6e]'
                      : isGolden
                      ? 'neu-btn border-[#f59e0b]/60 bg-[#fef3c7] text-[#92580a]'
                      : unlock
                      ? 'neu-btn border-[#60a5fa]/45 text-[#0f2744]'
                      : isMissed
                      ? 'neu-well text-[#6584a3]'
                      : isToday
                      ? 'border border-[#1a68c4]/45 bg-white/70 text-[#14509e]'
                      : 'border border-transparent text-[#6f8ead]/65'
                  }`}
                >
                  {(isDiamond || isGolden) && moodMeta && (
                    <span
                      className={`absolute top-1 right-1 h-1.5 w-1.5 rounded-full ${
                        isDiamond ? 'bg-[#0284c7]' : 'bg-[#d97706]'
                      }`}
                    />
                  )}
                  <span className="font-semibold tabular-nums leading-none">{dayNum}</span>
                  {moodMeta ? (
                    <SadnessGlyph
                      iconName={moodMeta.iconName}
                      className="mt-1 h-3.5 w-3.5"
                      color={moodMeta.color}
                    />
                  ) : isDiamond ? (
                    <DiamondIcon className="mt-1 h-3.5 w-3.5" />
                  ) : isGolden ? (
                    <Sparkles className="mt-1 h-3 w-3 text-[#d97706]" />
                  ) : unlock ? (
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#1a68c4]" />
                  ) : isMissed ? (
                    <Mail className="mt-1 h-2.5 w-2.5 opacity-60" />
                  ) : isFuture ? null : (
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-[#1a68c4]/45" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-2 border-t border-white/60 pt-3 text-[11px] font-medium text-[#476582]">
            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5">
              {SADNESS_SCALE.map((item) => (
                <span key={item.level} className="inline-flex items-center gap-1">
                  <SadnessGlyph
                    iconName={item.iconName}
                    className="h-3.5 w-3.5"
                    color={item.color}
                  />
                  <span>{profile.languagePref === 'tl' ? item.labelTl : item.label}</span>
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[#5a7a99]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#1a68c4]" /> Opened
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-[#d97706]" /> Golden (Sun)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DiamondIcon className="h-3.5 w-3.5" /> Diamond (1st)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3 w-3 opacity-70" /> Quietly closed
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Day Detail Modal */}
      {selectedDay && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f2744]/30 backdrop-blur-md sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-modal modal-enter pb-sheet-safe w-full max-w-md rounded-t-3xl p-6 text-[#0f2744] sm:rounded-3xl">
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#1758b0] uppercase">
                {selectedDay.type === 'opened'
                  ? formatLongDate(selectedDay.unlock.unlockDate)
                  : formatLongDate(selectedDay.dateKey)}
              </p>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                aria-label="Close"
                className="neu-icon-btn rounded-full p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedDay.type === 'missed' ? (
              <div className="py-5 text-center">
                <div className="neu-well mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full text-[#476582]">
                  <Mail className="h-5 w-5" />
                </div>
                <p className="font-serif-quote text-lg text-[#0f2744]">
                  This day passed quietly.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#476582]">
                  Hiraya notes stay only for their day — tomorrow always brings a fresh sunrise.
                </p>
              </div>
            ) : (
              <div className="mt-3">
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  {selectedDay.unlock.isDiamond && (
                    <span className="diamond-badge-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#0c4a6e]">
                      <DiamondIcon className="h-3.5 w-3.5" /> Diamond Note
                    </span>
                  )}
                  {!selectedDay.unlock.isDiamond && selectedDay.unlock.isGolden && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#eab308]/45 bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92580a]">
                      <Sparkles className="h-3 w-3 text-[#d97706]" /> Golden Note
                    </span>
                  )}
                  {(() => {
                    const m = getSadnessMeta(selectedDay.unlock.sadnessLevel);
                    if (!m) return null;
                    return (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: m.softBg, color: m.color }}
                      >
                        <SadnessGlyph iconName={m.iconName} className="h-3 w-3" color={m.color} />
                        <span>{profile.languagePref === 'tl' ? m.labelTl : m.label}</span>
                      </span>
                    );
                  })()}
                </div>
                <p className="selectable-text font-serif-quote text-xl leading-relaxed text-[#0f2744]">
                  “{displayQuoteText(selectedDay.unlock.quoteId)}”
                </p>
                {profile.languagePref === 'both' &&
                  getQuoteById(selectedDay.unlock.quoteId) && (
                    <p className="selectable-text mt-2 text-sm text-[#476582] italic">
                      “{getQuoteById(selectedDay.unlock.quoteId)!.textTl}”
                    </p>
                  )}
                {getQuoteById(selectedDay.unlock.quoteId) && (
                  <p className="mt-2.5 rounded-xl border border-white/55 bg-white/45 px-3 py-2 text-xs leading-relaxed text-[#294c70]">
                    <span className="font-semibold text-[#1758b0]">
                      {profile.languagePref === 'tl' ? 'Sa simpleng salita: ' : 'In simple words: '}
                    </span>
                    {getQuoteExplanation(
                      getQuoteById(selectedDay.unlock.quoteId)!,
                      profile.languagePref === 'tl' ? 'tl' : 'en'
                    )}
                  </p>
                )}
                {selectedDay.unlock.reflection && (
                  <div className="glass-input mt-3 rounded-xl px-3 py-2 text-xs leading-relaxed text-[#1d3f63]">
                    <span className="font-semibold text-[#1758b0]">Note:</span>
                    <p className="mt-0.5 whitespace-pre-wrap break-words">
                      {selectedDay.unlock.reflection}
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedDay.unlock;
                    setSelectedDay(null);
                    setShareTarget(target);
                  }}
                  className="neu-btn mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold text-[#14509e]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share Story Card</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {shareTarget && getQuoteById(shareTarget.quoteId) && (
        <ShareCardModal
          open={Boolean(shareTarget)}
          onClose={() => setShareTarget(null)}
          quote={getQuoteById(shareTarget.quoteId)!}
          dateKey={shareTarget.unlockDate}
          isGolden={Boolean(shareTarget.isGolden && !shareTarget.isDiamond)}
          isDiamond={Boolean(shareTarget.isDiamond)}
          lang={profile.languagePref}
        />
      )}
    </div>
  );
}
