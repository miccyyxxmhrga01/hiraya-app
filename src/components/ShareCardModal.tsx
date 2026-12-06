import { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { LanguagePref, Quote } from '../types';
import { formatLongDate } from '../lib/dateUtils';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  quote: Quote;
  dateKey: string;
  isGolden: boolean;
  lang: LanguagePref;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Safari 15 (iPhone 7 Plus / iOS 15.8) does not implement CanvasRenderingContext2D.roundRect,
 * which was added in Safari 16. Using arcTo/quadraticCurveTo guarantees compatibility everywhere.
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSoftCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.arc(54, -14, 68, 0, Math.PI * 2);
  ctx.arc(118, -4, 54, 0, Math.PI * 2);
  ctx.arc(160, 10, 38, 0, Math.PI * 2);
  ctx.arc(-44, 12, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaxSealMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  isGolden: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer scalloped wax edge
  ctx.shadowColor = isGolden ? 'rgba(180, 110, 12, 0.32)' : 'rgba(15, 55, 105, 0.25)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 7;

  const waxGrad = ctx.createRadialGradient(-radius * 0.28, -radius * 0.3, 4, 0, 0, radius);
  if (isGolden) {
    waxGrad.addColorStop(0, '#fde047');
    waxGrad.addColorStop(0.6, '#d97706');
    waxGrad.addColorStop(1, '#92400e');
  } else {
    waxGrad.addColorStop(0, '#f6b35e');
    waxGrad.addColorStop(0.6, '#d97736');
    waxGrad.addColorStop(1, '#9e431a');
  }
  ctx.fillStyle = waxGrad;

  const lobes = 10;
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = radius * (1 + 0.05 * Math.sin(a * lobes));
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Inner embossed ring & sunburst
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255, 247, 237, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fff7ed';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.34, Math.sin(a) * radius * 0.34);
    ctx.lineTo(Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHirayaAppIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);

  // Tile shadow + rounded sky-blue app tile
  ctx.shadowColor = 'rgba(15, 55, 105, 0.24)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  const tileGrad = ctx.createLinearGradient(0, 0, 0, size);
  tileGrad.addColorStop(0, '#7cc0fa');
  tileGrad.addColorStop(0.55, '#c4e4fe');
  tileGrad.addColorStop(1, '#f2f8ff');
  ctx.fillStyle = tileGrad;
  drawRoundedRect(ctx, 0, 0, size, size, size * 0.24);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Sun glow inside icon
  const sunGlow = ctx.createRadialGradient(size * 0.75, size * 0.22, 2, size * 0.75, size * 0.22, size * 0.5);
  sunGlow.addColorStop(0, 'rgba(255, 248, 214, 0.9)');
  sunGlow.addColorStop(1, 'rgba(255, 248, 214, 0)');
  ctx.fillStyle = sunGlow;
  drawRoundedRect(ctx, 0, 0, size, size, size * 0.24);
  ctx.fill();

  // Crisp envelope inside icon
  const ex = size * 0.16;
  const ey = size * 0.3;
  const ew = size * 0.68;
  const eh = size * 0.44;

  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, ex, ey, ew, eh, size * 0.06);
  ctx.fill();

  ctx.strokeStyle = 'rgba(130, 175, 220, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ex + 3, ey + 3);
  ctx.lineTo(ex + ew / 2, ey + eh * 0.56);
  ctx.lineTo(ex + ew - 3, ey + 3);
  ctx.stroke();

  // Mini wax seal inside icon
  const sx = size * 0.5;
  const sy = ey + eh * 0.54;
  const sealGrad = ctx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, size * 0.11);
  sealGrad.addColorStop(0, '#f6b35e');
  sealGrad.addColorStop(1, '#c75922');
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(sx, sy, size * 0.105, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.arc(sx, sy, size * 0.032, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function ShareCardModal({
  open,
  onClose,
  quote,
  dateKey,
  isGolden,
  lang,
}: ShareCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [renderError, setRenderError] = useState<string>('');
  const [cardLang, setCardLang] = useState<LanguagePref>(lang);

  useEffect(() => {
    setCardLang(lang);
  }, [lang, open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setRenderError('');

    const renderCard = async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          try {
            await document.fonts.ready;
          } catch {
            // continue with available fonts
          }
        }
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

      const w = 1080;
      const h = 1920;
      canvas.width = w;
      canvas.height = h;

      // 1. Morning Sky-Blue gradient (or Champagne Gold for Golden Notes)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (isGolden) {
        sky.addColorStop(0, '#96cdfa');
        sky.addColorStop(0.45, '#fef3c7');
        sky.addColorStop(1, '#fde68a');
      } else {
        sky.addColorStop(0, '#87c6fa');
        sky.addColorStop(0.42, '#cbe7fe');
        sky.addColorStop(0.82, '#eef7ff');
        sky.addColorStop(1, '#fff6e8');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft morning sun halo + subtle beams at top-right
      const sunHalo = ctx.createRadialGradient(w * 0.85, h * 0.14, 20, w * 0.85, h * 0.14, 620);
      sunHalo.addColorStop(
        0,
        isGolden ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 250, 232, 0.85)'
      );
      sunHalo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.85, h * 0.14);
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-32, 760);
        ctx.lineTo(32, 760);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 3. Softly layered morning clouds & light motes
      drawSoftCloud(ctx, 180, 260, 1.4, 0.42);
      drawSoftCloud(ctx, 840, 1520, 1.35, 0.48);
      drawSoftCloud(ctx, 120, 1600, 1.0, 0.35);

      const motes = [
        [210, 1460, 7],
        [410, 1530, 5],
        [690, 1480, 8],
        [880, 1390, 5],
        [300, 340, 5],
        [770, 310, 6],
      ];
      for (const [mx, my, mr] of motes) {
        ctx.fillStyle = isGolden ? 'rgba(254, 240, 138, 0.78)' : 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Frosted Glass Quote Card with subtle inner frame
      const cardX = 88;
      const cardY = 340;
      const cardW = w - 176;
      const cardH = 1090;

      ctx.save();
      ctx.shadowColor = isGolden ? 'rgba(180, 110, 12, 0.22)' : 'rgba(15, 68, 122, 0.18)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 24;

      const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      cardGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      cardGrad.addColorStop(1, 'rgba(255, 255, 255, 0.52)');
      ctx.fillStyle = cardGrad;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 52);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 52);
      ctx.stroke();

      // Delicate inset hairline border
      ctx.strokeStyle = isGolden ? 'rgba(217, 119, 6, 0.22)' : 'rgba(23, 88, 176, 0.14)';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, cardX + 24, cardY + 24, cardW - 48, cardH - 48, 36);
      ctx.stroke();

      // 5. Wax Seal Medallion overlapping top of card
      drawWaxSealMedallion(ctx, w / 2, cardY, 54, isGolden);

      // 6. Date / Golden label
      ctx.textAlign = 'center';
      ctx.fillStyle = isGolden ? '#92580a' : '#1758b0';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        isGolden
          ? `✦ GOLDEN NOTE · ${formatLongDate(dateKey).toUpperCase()}`
          : formatLongDate(dateKey).toUpperCase(),
        w / 2,
        cardY + 130
      );

      // Oversized delicate quote mark accent
      ctx.fillStyle = isGolden ? 'rgba(217, 119, 6, 0.16)' : 'rgba(23, 88, 176, 0.12)';
      ctx.font = '600 170px Fraunces, Georgia, serif';
      ctx.fillText('“', w / 2, cardY + 260);

      // 7. Quote typography (single or bilingual Both)
      const primaryText = cardLang === 'tl' ? quote.textTl : quote.textEn;
      const secondaryText = cardLang === 'both' ? quote.textTl : null;

      let fontSize = cardLang === 'both' ? 48 : 58;
      if (primaryText.length > 135) fontSize -= 8;
      else if (primaryText.length > 95) fontSize -= 4;

      ctx.font = `500 ${fontSize}px Fraunces, Georgia, serif`;
      const primaryLines = wrapCanvasText(ctx, `“${primaryText}”`, cardW - 150);
      const primaryLH = Math.round(fontSize * 1.42);

      let secondaryLines: string[] = [];
      const secFontSize = 34;
      const secLH = 50;
      if (secondaryText) {
        ctx.font = `italic 400 ${secFontSize}px Fraunces, Georgia, serif`;
        secondaryLines = wrapCanvasText(ctx, `“${secondaryText}”`, cardW - 180);
      }

      const contentHeight =
        primaryLines.length * primaryLH +
        (secondaryLines.length > 0 ? 52 + secondaryLines.length * secLH : 0);

      const zoneTop = cardY + 225;
      const zoneBottom = cardY + cardH - 90;
      let y = zoneTop + Math.max(20, (zoneBottom - zoneTop - contentHeight) / 2) + fontSize * 0.65;

      ctx.fillStyle = '#0f2744';
      ctx.font = `500 ${fontSize}px Fraunces, Georgia, serif`;
      for (const line of primaryLines) {
        ctx.fillText(line, w / 2, y);
        y += primaryLH;
      }

      if (secondaryLines.length > 0) {
        // Subtle divider dot
        ctx.fillStyle = 'rgba(23, 88, 176, 0.28)';
        ctx.beginPath();
        ctx.arc(w / 2, y + 6, 4, 0, Math.PI * 2);
        ctx.fill();

        y += 52;
        ctx.fillStyle = '#3b6188';
        ctx.font = `italic 400 ${secFontSize}px Fraunces, Georgia, serif`;
        for (const line of secondaryLines) {
          ctx.fillText(line, w / 2, y);
          y += secLH;
        }
      }

      // 8. Brand Footer with Hiraya App Icon
      const footerY = 1585;
      const iconSize = 86;
      drawHirayaAppIcon(ctx, w / 2 - 148, footerY - 62, iconSize);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f2744';
      ctx.font = '600 46px Fraunces, Georgia, serif';
      ctx.fillText('Hiraya', w / 2 - 42, footerY - 22);

      ctx.fillStyle = '#476582';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        cardLang === 'tl' ? 'Isang liwanag, bawat umaga.' : 'A little light, every morning.',
        w / 2 - 42,
        footerY + 14
      );

        if (!cancelled) {
          const url = canvas.toDataURL('image/png');
          setDataUrl(url);
          if (typeof canvas.toBlob === 'function') {
            canvas.toBlob((blob) => {
              if (!cancelled && blob) {
                setCardBlob(blob);
              }
            }, 'image/png');
          }
        }
      } catch {
        if (!cancelled) {
          setRenderError('Could not render card preview on this device.');
        }
      }
    };

    renderCard();
    return () => {
      cancelled = true;
    };
  }, [open, quote, dateKey, isGolden, cardLang]);

  if (!open) return null;

  const isIOSDevice =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  const getPngBlob = async (): Promise<Blob | null> => {
    if (cardBlob) return cardBlob;
    if (!dataUrl) return null;
    try {
      const res = await fetch(dataUrl);
      return await res.blob();
    } catch {
      return null;
    }
  };

  const triggerBlobDownload = async () => {
    if (!dataUrl) return;
    const filename = `hiraya-${dateKey}-${cardLang}.png`;
    const blob = await getPngBlob();
    if (blob) {
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };

  const handleNativeShare = async () => {
    if (!dataUrl) return;
    try {
      const blob = await getPngBlob();
      const shareText =
        cardLang === 'both'
          ? `“${quote.textEn}”\n“${quote.textTl}”`
          : `“${cardLang === 'tl' ? quote.textTl : quote.textEn}”`;

      if (blob) {
        const file = new File([blob], `hiraya-${dateKey}-${cardLang}.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Hiraya',
            text: shareText,
          });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({
          title: 'Hiraya',
          text: shareText,
        });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
    }
    await triggerBlobDownload();
  };

  const handleDownload = async () => {
    if (!dataUrl) return;
    // On iOS Safari, <a download> on data/blob URLs rarely saves to Photos; the native Share Sheet provides "Save Image".
    if (isIOSDevice && typeof navigator.share === 'function') {
      await handleNativeShare();
      return;
    }
    await triggerBlobDownload();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f2744]/30 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Share story card"
    >
      <div className="glass-modal modal-enter pb-sheet-safe w-full max-w-sm rounded-t-3xl p-5 text-[#0f2744] sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/icon.svg" alt="" className="h-6 w-6 rounded-lg" />
            <h3 className="font-serif-quote text-lg font-medium">Share Story Card</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="neu-icon-btn rounded-full p-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3-way Language toggle for the exported card */}
        <div className="mb-3 flex justify-center">
          <div className="neu-well inline-grid grid-cols-3 gap-1.5 rounded-full p-1 text-xs font-semibold">
            {(
              [
                ['en', 'English'],
                ['tl', 'Tagalog'],
                ['both', 'Both'],
              ] as [LanguagePref, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCardLang(val)}
                className={`rounded-full px-3.5 py-1.5 ${
                  cardLang === val ? 'neu-btn-active text-[#14509e]' : 'neu-btn text-[#476582]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
        <div className="mx-auto mb-4 aspect-[9/16] w-48 overflow-hidden rounded-2xl border border-white/90 bg-white/40 shadow-xl">
          {renderError ? (
            <div className="flex h-full items-center justify-center p-4 text-center text-xs text-[#6584a3]">
              {renderError}
            </div>
          ) : dataUrl ? (
            <img
              src={dataUrl}
              alt="Hiraya story card preview"
              className="allow-callout h-full w-full object-cover"
            />
          ) : (
            <div className="glass-skeleton h-full w-full" />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!dataUrl}
            onClick={handleDownload}
            className="neu-btn flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>Save PNG</span>
          </button>
          <button
            type="button"
            disabled={!dataUrl}
            onClick={handleNativeShare}
            className="neu-btn-primary flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-60"
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </button>
        </div>

        <p className="mt-2.5 text-center text-[11px] leading-snug text-[#476582]">
          On iPhone: tap <strong>Share → Save Image</strong>, or press &amp; hold the card above to save to Photos.
        </p>
      </div>
    </div>
  );
}
