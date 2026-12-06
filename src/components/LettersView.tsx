import React, { useState } from 'react';
import { Lock, Mail, MailOpen, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { addDays, diffDays, formatLongDate } from '../lib/dateUtils';
import { useHiraya } from '../lib/store';
import { FutureLetter } from '../types';
import { SealCard } from './SealCard';
import { CardListSkeleton } from './SkeletonView';

export function LettersView() {
  const {
    todayKey,
    profile,
    syncStatus,
    readyLetters,
    sealedLetters,
    openedLetters,
    createFutureLetter,
    openFutureLetter,
    deleteOpenedLetter,
  } = useHiraya();

  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [preset, setPreset] = useState<'30d' | '6m' | '1y' | 'custom'>('30d');
  const [customDate, setCustomDate] = useState(() => addDays(todayKey, 30));
  const [justSealedToast, setJustSealedToast] = useState(false);

  const [activeOpeningLetter, setActiveOpeningLetter] = useState<FutureLetter | null>(null);
  const [readingLetter, setReadingLetter] = useState<FutureLetter | null>(null);

  const resolvedUnlockDate = (() => {
    if (preset === '30d') return addDays(todayKey, 30);
    if (preset === '6m') return addDays(todayKey, 180);
    if (preset === '1y') return addDays(todayKey, 365);
    return customDate > todayKey ? customDate : addDays(todayKey, 1);
  })();

  const handleSealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    createFutureLetter(title, body, resolvedUnlockDate);
    setTitle('');
    setBody('');
    setComposing(false);
    setJustSealedToast(true);
    window.setTimeout(() => setJustSealedToast(false), 2600);
  };

  const handleBreakLetterSeal = (letter: FutureLetter) => {
    openFutureLetter(letter.id);
    setActiveOpeningLetter(null);
    setReadingLetter({ ...letter, openedAt: new Date().toISOString() });
  };

  return (
    <div className="min-h-full px-5 pb-8 pt-safe">
      <header className="flex items-center justify-between pt-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#9c344f] uppercase">
            Time Capsule
          </p>
          <h1 className="font-serif-quote text-2xl font-semibold text-[#0f2744]">
            Letters to Future Me
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setComposing((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
            composing ? 'neu-btn text-[#133457]' : 'neu-btn-rose'
          }`}
        >
          {composing ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>{composing ? 'Cancel' : 'Write'}</span>
        </button>
      </header>

      {justSealedToast && (
        <div className="glass-panel-rose soft-enter mt-4 rounded-2xl px-4 py-3 text-xs font-medium text-[#6f1d32]">
          Your letter is sealed with wax. You won&apos;t be able to peek until its morning arrives.
        </div>
      )}

      {/* Compose Form */}
      {composing && (
        <form
          onSubmit={handleSealSubmit}
          className="glass-panel soft-enter mt-4 space-y-3 rounded-3xl p-4"
        >
          <p className="text-xs leading-relaxed text-[#476582]">
            Write something honest to the person you&apos;ll be later. Once sealed, it stays locked until the morning you choose.
          </p>

          <input
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give this letter a short title (optional)"
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#cf4a67]/50 focus:outline-none"
          />

          <textarea
            required
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Dear future me…"
            className="glass-input w-full resize-none rounded-xl px-3.5 py-3 leading-relaxed text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#cf4a67]/50 focus:outline-none"
          />

          <div>
            <p className="mb-2 text-xs font-semibold text-[#294c70]">Open on</p>
            <div className="neu-well grid grid-cols-4 gap-1.5 rounded-2xl p-1.5 text-xs font-semibold">
              {(
                [
                  ['30d', '30 days'],
                  ['6m', '6 months'],
                  ['1y', '1 year'],
                  ['custom', 'Pick date'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreset(id)}
                  className={`rounded-xl py-2 ${
                    preset === id
                      ? 'neu-btn-active text-[#9c344f]'
                      : 'neu-btn text-[#35577a]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {preset === 'custom' && (
              <input
                type="date"
                min={addDays(todayKey, 1)}
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="glass-input mt-2.5 w-full rounded-xl px-3.5 py-2.5 text-[#0f2744] focus:border-[#cf4a67]/50 focus:outline-none"
              />
            )}

            <p className="mt-2.5 text-xs text-[#9c344f]">
              Unlocks on <span className="font-semibold">{formatLongDate(resolvedUnlockDate)}</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={!body.trim()}
            className="neu-btn-rose w-full rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
          >
            Seal Letter
          </button>
        </form>
      )}

      {/* Ready to open letters */}
      {readyLetters.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#9c344f] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Arrived Today ({readyLetters.length})</span>
          </h2>
          <div className="space-y-2.5">
            {readyLetters.map((letter) => (
              <button
                key={letter.id}
                type="button"
                onClick={() => setActiveOpeningLetter(letter)}
                className="glass-panel-rose pressable flex w-full items-center justify-between rounded-2xl p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="neu-icon-btn flex h-10 w-10 items-center justify-center rounded-full text-[#cf4a67]">
                    <MailOpen className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-serif-quote text-base font-medium text-[#0f2744]">
                      {letter.title}
                    </p>
                    <p className="text-xs text-[#9c344f]">
                      Written {formatLongDate(letter.createdAt.slice(0, 10))} · Tap to break seal
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Sealed Vault */}
      <section className="mt-6">
        <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[#3b6188] uppercase">
          Sealed Vault ({sealedLetters.length})
        </h2>

        {syncStatus === 'syncing' && sealedLetters.length === 0 ? (
          <CardListSkeleton count={2} />
        ) : sealedLetters.length === 0 ? (
          <div className="glass-panel rounded-2xl p-5 text-center">
            <Mail className="mx-auto h-7 w-7 text-[#476582]" />
            <p className="mt-2 text-sm font-semibold text-[#0f2744]">
              No sealed letters waiting yet
            </p>
            <p className="mt-1 text-xs text-[#476582]">
              Write a note for 30 days, 6 months, or a year from now. It stays locked until that morning.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {sealedLetters.map((letter) => {
              const daysLeft = Math.max(1, diffDays(todayKey, letter.unlockDate));
              return (
                <div
                  key={letter.id}
                  className="glass-panel flex items-center justify-between rounded-2xl p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="neu-well flex h-10 w-10 items-center justify-center rounded-full text-[#1758b0]">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-serif-quote text-base font-medium text-[#0f2744]">
                        {letter.title}
                      </p>
                      <p className="text-xs text-[#476582]">
                        Unlocks in {daysLeft} {daysLeft === 1 ? 'day' : 'days'} ·{' '}
                        {formatLongDate(letter.unlockDate)}
                      </p>
                    </div>
                  </div>
                  <span className="neu-well rounded-full px-3 py-1 text-xs font-medium text-[#35577a]">
                    Sealed
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Opened Letters Archive */}
      {openedLetters.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[#3b6188] uppercase">
            Opened Letters ({openedLetters.length})
          </h2>
          <div className="space-y-2.5">
            {openedLetters.map((letter) => (
              <div
                key={letter.id}
                className="glass-panel flex items-center justify-between rounded-2xl p-4"
              >
                <button
                  type="button"
                  onClick={() => setReadingLetter(letter)}
                  className="pressable min-w-0 flex-1 text-left"
                >
                  <p className="font-serif-quote truncate text-base font-medium text-[#0f2744]">
                    {letter.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#476582]">
                    Written {formatLongDate(letter.createdAt.slice(0, 10))} · Opened{' '}
                    {formatLongDate(letter.unlockDate)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => deleteOpenedLetter(letter.id)}
                  aria-label="Delete opened letter"
                  className="neu-icon-btn ml-2 rounded-full p-2.5 text-[#476582]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Press-and-hold modal to open a due letter */}
      {activeOpeningLetter && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#d7ecfd]/92 p-6 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Open letter from past self"
        >
          <button
            type="button"
            onClick={() => setActiveOpeningLetter(null)}
            aria-label="Close"
            className="neu-icon-btn absolute right-5 top-5 rounded-full p-2.5"
          >
            <X className="h-5 w-5" />
          </button>

          <p className="mb-2 text-xs font-semibold tracking-wider text-[#9c344f] uppercase">
            From {formatLongDate(activeOpeningLetter.createdAt.slice(0, 10))}
          </p>
          <h3 className="font-serif-quote mb-8 text-center text-2xl font-medium text-[#0f2744]">
            {activeOpeningLetter.title}
          </h3>

          <SealCard
            key={activeOpeningLetter.id}
            variant="letter"
            soundEnabled={profile.soundEnabled}
            onUnlock={() => handleBreakLetterSeal(activeOpeningLetter)}
            hint="Press & hold to open your letter"
          />
        </div>
      )}

      {/* Reading modal for opened letter */}
      {readingLetter && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f2744]/30 backdrop-blur-md sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Read letter"
        >
          <div className="glass-modal modal-enter pb-sheet-safe max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl p-6 text-[#0f2744] sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#9c344f]">
                  Written {formatLongDate(readingLetter.createdAt.slice(0, 10))}
                </p>
                <h3 className="font-serif-quote mt-1 text-2xl font-medium">
                  {readingLetter.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingLetter(null)}
                aria-label="Close"
                className="neu-icon-btn rounded-full p-2.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="glass-input selectable-text mt-5 whitespace-pre-wrap rounded-2xl p-4 font-serif-quote text-base leading-relaxed text-[#0f2744]">
              {readingLetter.body}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
