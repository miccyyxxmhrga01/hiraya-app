import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share2, X } from 'lucide-react';
import { LanguagePref, Quote } from '../types';
import { formatLongDate } from '../lib/dateUtils';
import {
  InstalledSocialApps,
  SocialAppId,
  detectInstalledSocialApps,
  isNativeApp,
  sharePngNatively,
  sharePngToSocialApp,
} from '../lib/nativeBridge';
import { useHiraya } from '../lib/store';
import { resolveEffectiveWeather } from './WeatherSkyBackdrop';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  quote: Quote;
  dateKey: string;
  isGolden: boolean;
  isDiamond?: boolean;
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
  alpha: number,
  colorRgb = '255, 255, 255'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(${colorRgb}, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.arc(54, -14, 68, 0, Math.PI * 2);
  ctx.arc(118, -4, 54, 0, Math.PI * 2);
  ctx.arc(160, 10, 38, 0, Math.PI * 2);
  ctx.arc(-44, 12, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrescentMoon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.42);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(224, 242, 254, 0.55)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#f4f8ff';
  ctx.beginPath();
  ctx.arc(0, 0, radius, Math.PI * 0.5, -Math.PI * 0.5, false);
  ctx.bezierCurveTo(-radius * 0.65, -radius * 0.52, -radius * 0.65, radius * 0.52, 0, radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWaxSealMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  tier: 'daily' | 'golden' | 'diamond'
) {
  ctx.save();
  ctx.translate(cx, cy);

  const isDiamond = tier === 'diamond';
  const isGolden = tier === 'golden';

  // Outer scalloped wax edge
  ctx.shadowColor = isDiamond
    ? 'rgba(14, 165, 233, 0.36)'
    : isGolden
    ? 'rgba(180, 110, 12, 0.32)'
    : 'rgba(15, 55, 105, 0.25)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 7;

  const waxGrad = ctx.createRadialGradient(-radius * 0.28, -radius * 0.3, 4, 0, 0, radius);
  if (isDiamond) {
    waxGrad.addColorStop(0, '#bae6fd');
    waxGrad.addColorStop(0.55, '#0ea5e9');
    waxGrad.addColorStop(1, '#4338ca');
  } else if (isGolden) {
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

  // Inner embossed ring & crest
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255, 247, 237, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  if (isDiamond) {
    const s = radius * 0.46;
    const crownY = -s * 0.56;
    const girdleY = -s * 0.08;
    const tipY = s * 0.88;

    // Upper crown left & right bevels
    ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.54, crownY);
    ctx.lineTo(-s * 0.28, girdleY);
    ctx.lineTo(-s * 0.95, girdleY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(237, 233, 254, 0.92)';
    ctx.beginPath();
    ctx.moveTo(s * 0.54, crownY);
    ctx.lineTo(s * 0.95, girdleY);
    ctx.lineTo(s * 0.28, girdleY);
    ctx.closePath();
    ctx.fill();

    // Bright crown table facet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-s * 0.54, crownY);
    ctx.lineTo(s * 0.54, crownY);
    ctx.lineTo(s * 0.28, girdleY);
    ctx.lineTo(-s * 0.28, girdleY);
    ctx.closePath();
    ctx.fill();

    // Left, right & center pavilion facets
    ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, girdleY);
    ctx.lineTo(-s * 0.28, girdleY);
    ctx.lineTo(0, tipY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(196, 181, 253, 0.86)';
    ctx.beginPath();
    ctx.moveTo(s * 0.95, girdleY);
    ctx.lineTo(s * 0.28, girdleY);
    ctx.lineTo(0, tipY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(240, 249, 255, 0.95)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, girdleY);
    ctx.lineTo(s * 0.28, girdleY);
    ctx.lineTo(0, tipY);
    ctx.closePath();
    ctx.fill();

    // Crisp white specular facet lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.54, crownY);
    ctx.lineTo(s * 0.54, crownY);
    ctx.lineTo(s * 0.95, girdleY);
    ctx.lineTo(0, tipY);
    ctx.lineTo(-s * 0.95, girdleY);
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, girdleY);
    ctx.lineTo(s * 0.95, girdleY);
    ctx.moveTo(-s * 0.54, crownY);
    ctx.lineTo(-s * 0.28, girdleY);
    ctx.lineTo(0, tipY);
    ctx.lineTo(s * 0.28, girdleY);
    ctx.lineTo(s * 0.54, crownY);
    ctx.stroke();

    // 4-point star glint
    const gx = s * 0.72;
    const gy = crownY - s * 0.1;
    const gr = s * 0.22;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(gx, gy - gr);
    ctx.lineTo(gx + gr * 0.28, gy - gr * 0.28);
    ctx.lineTo(gx + gr, gy);
    ctx.lineTo(gx + gr * 0.28, gy + gr * 0.28);
    ctx.lineTo(gx, gy + gr);
    ctx.lineTo(gx - gr * 0.28, gy + gr * 0.28);
    ctx.lineTo(gx - gr, gy);
    ctx.lineTo(gx - gr * 0.28, gy - gr * 0.28);
    ctx.closePath();
    ctx.fill();
  } else {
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
  isDiamond = false,
  lang,
}: ShareCardModalProps) {
  const { weather, weatherOverride } = useHiraya();
  const { effectiveMood, isNight, effectiveLabel } = resolveEffectiveWeather(
    weather,
    weatherOverride
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [renderError, setRenderError] = useState<string>('');
  const [cardLang, setCardLang] = useState<LanguagePref>(lang);
  const [socialApps, setSocialApps] = useState<InstalledSocialApps>({
    instagram: false,
    tiktok: false,
    facebook: false,
  });
  const [showSocialPicker, setShowSocialPicker] = useState(false);

  useEffect(() => {
    setCardLang(lang);
    setShowSocialPicker(false);
    if (!open) return;
    let active = true;
    detectInstalledSocialApps().then((detected) => {
      if (active) setSocialApps(detected);
    });
    return () => {
      active = false;
    };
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

      const tier: 'daily' | 'golden' | 'diamond' = isDiamond
        ? 'diamond'
        : isGolden
        ? 'golden'
        : 'daily';

      // 1. Real-time Sky Gradient matching live weather, rarity tier & day/night state
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (isNight) {
        if (isDiamond) {
          sky.addColorStop(0, '#08142e');
          sky.addColorStop(0.5, '#172c5c');
          sky.addColorStop(1, '#2b3669');
        } else if (isGolden) {
          sky.addColorStop(0, '#0a152e');
          sky.addColorStop(0.5, '#1b2f58');
          sky.addColorStop(1, '#3a3428');
        } else if (effectiveMood === 'storm' || effectiveMood === 'rain') {
          sky.addColorStop(0, '#060d1c');
          sky.addColorStop(0.55, '#101e38');
          sky.addColorStop(1, '#1a2f52');
        } else if (effectiveMood === 'cloudy') {
          sky.addColorStop(0, '#0b152b');
          sky.addColorStop(0.55, '#17294a');
          sky.addColorStop(1, '#243b66');
        } else {
          sky.addColorStop(0, '#081228');
          sky.addColorStop(0.46, '#13264c');
          sky.addColorStop(0.82, '#1f3a6b');
          sky.addColorStop(1, '#294a7d');
        }
      } else if (isDiamond) {
        sky.addColorStop(0, '#bae6fd');
        sky.addColorStop(0.48, '#e0f2fe');
        sky.addColorStop(1, '#ede9fe');
      } else if (isGolden) {
        sky.addColorStop(0, '#96cdfa');
        sky.addColorStop(0.45, '#fef3c7');
        sky.addColorStop(1, '#fde68a');
      } else if (effectiveMood === 'storm') {
        sky.addColorStop(0, '#4c6c96');
        sky.addColorStop(0.55, '#7a9bc2');
        sky.addColorStop(1, '#b6cde6');
      } else if (effectiveMood === 'rain') {
        sky.addColorStop(0, '#6b96c4');
        sky.addColorStop(0.55, '#9bbcdf');
        sky.addColorStop(1, '#cfe2f5');
      } else if (effectiveMood === 'cloudy') {
        sky.addColorStop(0, '#9bbfe0');
        sky.addColorStop(0.55, '#c7dff5');
        sky.addColorStop(1, '#e5f1fc');
      } else {
        sky.addColorStop(0, '#87c6fa');
        sky.addColorStop(0.42, '#cbe7fe');
        sky.addColorStop(0.82, '#eef7ff');
        sky.addColorStop(1, '#fff6e8');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      if (isDiamond) {
        // Soft diagonal prismatic crystal light beams
        ctx.save();
        ctx.translate(w * 0.5, h * 0.44);
        ctx.rotate(-0.42);
        const beamGrad = ctx.createLinearGradient(-420, 0, 420, 0);
        beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        beamGrad.addColorStop(0.35, 'rgba(224, 242, 254, 0.26)');
        beamGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.42)');
        beamGrad.addColorStop(0.68, 'rgba(237, 233, 254, 0.24)');
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-520, -1400, 1040, 2800);
        ctx.restore();
      }

      // 2. Nighttime stars & glowing crescent moon OR daytime sun halo & rays
      if (isNight) {
        const stars = [
          [110, 120, 3.2], [290, 95, 2.5], [480, 155, 3], [670, 88, 2.2], [920, 185, 3.5],
          [165, 255, 2.8], [390, 230, 2.2], [580, 265, 3.2], [790, 290, 2.5], [990, 340, 2.8],
          [85, 420, 2.4], [250, 510, 3], [960, 540, 3.2], [130, 740, 2.6], [980, 790, 2.4],
          [90, 1020, 2.8], [975, 1120, 3], [140, 1340, 2.5], [930, 1410, 3.2], [210, 1510, 2.6],
          [420, 1565, 3], [660, 1500, 2.4], [835, 1580, 3.4], [150, 1690, 2.5], [340, 1775, 2.8],
          [760, 1740, 2.6], [945, 1715, 3], [540, 1840, 2.2],
        ];
        const starBaseAlpha = effectiveMood === 'clear' ? 0.85 : 0.38;
        for (let i = 0; i < stars.length; i++) {
          const [sx, sy, sr] = stars[i];
          const alpha = starBaseAlpha * (i % 3 === 0 ? 1 : 0.68);
          ctx.fillStyle = `rgba(240, 247, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }

        if (effectiveMood === 'clear' || effectiveMood === 'cloudy') {
          const moonHalo = ctx.createRadialGradient(w * 0.82, h * 0.12, 16, w * 0.82, h * 0.12, 460);
          moonHalo.addColorStop(
            0,
            effectiveMood === 'clear' ? 'rgba(226, 239, 255, 0.45)' : 'rgba(191, 219, 254, 0.28)'
          );
          moonHalo.addColorStop(0.5, 'rgba(147, 197, 253, 0.14)');
          moonHalo.addColorStop(1, 'rgba(147, 197, 253, 0)');
          ctx.fillStyle = moonHalo;
          ctx.fillRect(0, 0, w, h);

          drawCrescentMoon(ctx, w * 0.82, h * 0.12, 66, effectiveMood === 'clear' ? 0.92 : 0.56);
        }
      } else if (effectiveMood === 'clear') {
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
      }

      // 3. Weather clouds, raindrops, storm flash, snow & light motes
      const cloudRgb = isNight
        ? effectiveMood === 'rain' || effectiveMood === 'storm'
          ? '108, 136, 178'
          : '148, 179, 222'
        : '255, 255, 255';
      const cloudOp = isNight ? 0.24 : effectiveMood === 'clear' ? 0.42 : 0.68;
      drawSoftCloud(ctx, 180, 250, 1.4, cloudOp, cloudRgb);
      drawSoftCloud(ctx, 840, 1520, 1.35, cloudOp * 1.1, cloudRgb);
      drawSoftCloud(ctx, 120, 1620, 1.0, cloudOp * 0.85, cloudRgb);
      if (effectiveMood !== 'clear') {
        drawSoftCloud(ctx, 760, 310, 1.25, cloudOp, cloudRgb);
      }

      if (effectiveMood === 'rain' || effectiveMood === 'storm') {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = isNight ? 'rgba(191, 219, 254, 0.42)' : 'rgba(255, 255, 255, 0.56)';
        const dropCount = effectiveMood === 'storm' ? 46 : 34;
        for (let i = 0; i < dropCount; i++) {
          const rx = ((i * 173 + 67) % 1040) + 20;
          const ry = ((i * 293 + 41) % 1840) + 30;
          const len = 38 + (i % 3) * 18;
          ctx.lineWidth = i % 2 === 0 ? 3 : 2;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - len * 0.2, ry + len);
          ctx.stroke();
        }
        ctx.restore();

        if (effectiveMood === 'storm') {
          const lightningGlow = ctx.createRadialGradient(w * 0.68, h * 0.16, 10, w * 0.68, h * 0.16, 480);
          lightningGlow.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
          lightningGlow.addColorStop(1, 'rgba(147, 197, 253, 0)');
          ctx.fillStyle = lightningGlow;
          ctx.fillRect(0, 0, w, h);
        }
      }

      if (effectiveMood === 'snow') {
        for (let i = 0; i < 34; i++) {
          const fx = ((i * 197 + 43) % 1020) + 30;
          const fy = ((i * 269 + 89) % 1820) + 40;
          const fr = 4 + (i % 4) * 2.5;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const motes = [
        [210, 1460, 7],
        [410, 1530, 5],
        [690, 1480, 8],
        [880, 1390, 5],
        [300, 340, 5],
        [770, 310, 6],
      ];
      for (const [mx, my, mr] of motes) {
        ctx.fillStyle = isDiamond
          ? 'rgba(186, 230, 253, 0.85)'
          : isNight
          ? 'rgba(224, 242, 254, 0.6)'
          : isGolden
          ? 'rgba(254, 240, 138, 0.78)'
          : 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isDiamond) {
        const prismStars = [
          [165, 225, 20],
          [915, 260, 24],
          [140, 1490, 18],
          [935, 1465, 22],
          [780, 165, 14],
        ];
        for (const [sx, sy, sr] of prismStars) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr);
          ctx.lineTo(sx + sr * 0.24, sy - sr * 0.24);
          ctx.lineTo(sx + sr, sy);
          ctx.lineTo(sx + sr * 0.24, sy + sr * 0.24);
          ctx.lineTo(sx, sy + sr);
          ctx.lineTo(sx - sr * 0.24, sy + sr * 0.24);
          ctx.lineTo(sx - sr, sy);
          ctx.lineTo(sx - sr * 0.24, sy - sr * 0.24);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 4. Frosted Glass Quote Card with subtle inner frame
      const cardX = 88;
      const cardY = 340;
      const cardW = w - 176;
      const cardH = 1090;

      ctx.save();
      ctx.shadowColor = isDiamond
        ? 'rgba(14, 165, 233, 0.24)'
        : isNight
        ? 'rgba(4, 10, 26, 0.52)'
        : isGolden
        ? 'rgba(180, 110, 12, 0.22)'
        : 'rgba(15, 68, 122, 0.18)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 24;

      const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      if (isNight) {
        cardGrad.addColorStop(0, 'rgba(244, 249, 255, 0.88)');
        cardGrad.addColorStop(1, 'rgba(226, 239, 255, 0.76)');
      } else {
        cardGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
        cardGrad.addColorStop(1, 'rgba(255, 255, 255, 0.52)');
      }
      ctx.fillStyle = cardGrad;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 52);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isNight ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 52);
      ctx.stroke();

      // Delicate inset hairline border
      ctx.strokeStyle = isDiamond
        ? 'rgba(2, 132, 199, 0.28)'
        : isGolden
        ? 'rgba(217, 119, 6, 0.22)'
        : 'rgba(23, 88, 176, 0.14)';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, cardX + 24, cardY + 24, cardW - 48, cardH - 48, 36);
      ctx.stroke();

      // 5. Wax Seal Medallion overlapping top of card
      drawWaxSealMedallion(ctx, w / 2, cardY, 54, tier);

      // 6. Date / Live Sky & Rarity label
      const skyTag =
        weather.tempC !== null && weatherOverride === 'auto'
          ? `${weather.tempC}° ${effectiveLabel}`
          : effectiveLabel;
      ctx.textAlign = 'center';
      ctx.fillStyle = isDiamond ? '#0369a1' : isGolden ? '#92580a' : '#1758b0';
      ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        isDiamond
          ? `◆ DIAMOND NOTE · ${formatLongDate(dateKey).toUpperCase()}`
          : isGolden
          ? `✦ GOLDEN NOTE · ${formatLongDate(dateKey).toUpperCase()}`
          : `${formatLongDate(dateKey).toUpperCase()} · ${skyTag.toUpperCase()}`,
        w / 2,
        cardY + 130
      );

      // Oversized delicate quote mark accent
      ctx.fillStyle = isDiamond
        ? 'rgba(2, 132, 199, 0.16)'
        : isGolden
        ? 'rgba(217, 119, 6, 0.16)'
        : 'rgba(23, 88, 176, 0.12)';
      ctx.font = '600 170px Fraunces, Georgia, serif';
      ctx.fillText('“', w / 2, cardY + 260);

      // 7. Quote typography (single or bilingual Both — intentionally excludes in-app explanations when shared as image/story)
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
      ctx.fillStyle = isNight ? '#f0f7ff' : '#0f2744';
      ctx.font = '600 46px Fraunces, Georgia, serif';
      ctx.fillText('Hiraya', w / 2 - 42, footerY - 22);

      ctx.fillStyle = isNight ? '#a5c8ef' : '#476582';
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
  }, [open, quote, dateKey, isGolden, isDiamond, cardLang, effectiveMood, isNight, effectiveLabel, weather.tempC, weatherOverride]);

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
    const shareText =
      cardLang === 'both'
        ? `“${quote.textEn}”\n“${quote.textTl}”`
        : `“${cardLang === 'tl' ? quote.textTl : quote.textEn}”`;
    const filename = `hiraya-${dateKey}-${cardLang}.png`;

    if (isNativeApp()) {
      await sharePngNatively(dataUrl, filename, shareText);
      return;
    }

    try {
      const blob = await getPngBlob();
      if (blob) {
        const file = new File([blob], filename, { type: 'image/png' });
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

  const detectedSocialList: { id: SocialAppId; label: string }[] = [
    ...(socialApps.instagram ? [{ id: 'instagram' as SocialAppId, label: 'IG Story' }] : []),
    ...(socialApps.facebook ? [{ id: 'facebook' as SocialAppId, label: 'FB Story' }] : []),
    ...(socialApps.tiktok ? [{ id: 'tiktok' as SocialAppId, label: 'TikTok' }] : []),
  ];

  const handleShareButtonTap = async () => {
    if (!dataUrl) return;
    if (detectedSocialList.length > 0) {
      setShowSocialPicker((prev) => !prev);
      return;
    }
    await handleNativeShare();
  };

  const handleShareToSocial = async (app: SocialAppId) => {
    if (!dataUrl) return;
    const shareText =
      cardLang === 'both'
        ? `“${quote.textEn}”\n“${quote.textTl}”`
        : `“${cardLang === 'tl' ? quote.textTl : quote.textEn}”`;
    const filename = `hiraya-${dateKey}-${cardLang}.png`;
    if (isNativeApp()) {
      await sharePngToSocialApp(app, dataUrl, filename, shareText);
      return;
    }
    await handleNativeShare();
  };

  const handleDownload = async () => {
    if (!dataUrl) return;
    if (isNativeApp()) {
      await handleNativeShare();
      return;
    }
    // On iOS Safari, <a download> on data/blob URLs rarely saves to Photos; the native Share Sheet provides "Save Image".
    if (isIOSDevice && typeof navigator.share === 'function') {
      await handleNativeShare();
      return;
    }
    await triggerBlobDownload();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f2744]/35 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Share story card"
    >
      <div className="glass-modal modal-enter pb-sheet-safe max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-t-3xl p-5 text-[#0f2744] sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/icon.svg" alt="" className="h-6 w-6 rounded-lg" />
            <div>
              <h3 className="font-serif-quote text-lg leading-tight font-medium">
                Share Story Card
              </h3>
              <p className="text-[11px] font-medium text-[#476582]">
                {isNight ? 'Live Night Sky' : 'Live Day Sky'} ·{' '}
                {weather.tempC !== null && weatherOverride === 'auto'
                  ? `${weather.tempC}° ${effectiveLabel}`
                  : effectiveLabel}
              </p>
            </div>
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
            onClick={handleShareButtonTap}
            className="neu-btn-primary flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-60"
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </button>
        </div>

        {/* Detected social app quick targets (only rendered when apps are detected) */}
        {showSocialPicker && detectedSocialList.length > 0 && (
          <div className="glass-panel soft-enter mt-3 rounded-2xl p-3">
            <p className="mb-2 text-center text-[11px] font-semibold tracking-wide text-[#3b6188] uppercase">
              Share to installed app
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {detectedSocialList.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleShareToSocial(app.id)}
                  className="neu-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#0f2744]"
                >
                  {app.id === 'instagram' && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#8b5cf6] text-white">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                  )}
                  {app.id === 'tiktok' && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#0f172a] text-white">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16.5 3c.5 2.2 2 3.8 4 4.3v3c-1.5 0-3-.5-4-1.3v6.2a5.5 5.5 0 1 1-5-5.5v3a2.5 2.5 0 1 0 2 2.4V3h3Z" />
                      </svg>
                    </span>
                  )}
                  {app.id === 'facebook' && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#1877f2] text-white">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M14 13.5h2.5l1-4H14v-2c0-1 .3-2 2-2h1.5V2.1C17.2 2 16 2 14.8 2c-2.7 0-4.8 1.6-4.8 4.7v2.8H7v4h3V22h4v-8.5Z" />
                      </svg>
                    </span>
                  )}
                  <span>{app.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={handleNativeShare}
                className="neu-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#1758b0]"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>More</span>
              </button>
            </div>
          </div>
        )}

        <p className="mt-2.5 text-center text-[11px] leading-snug text-[#476582]">
          {isNativeApp() ? (
            <>Tap <strong>Share</strong> or <strong>Save PNG</strong> to save or post directly to your Story.</>
          ) : (
            <>On iPhone: tap <strong>Share → Save Image</strong>, or press &amp; hold the card above to save to Photos.</>
          )}
        </p>
      </div>
    </div>,
    document.body
  );
}
