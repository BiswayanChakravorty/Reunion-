import { GridSize, RelationshipType } from './types';
import { RELATIONSHIP_LABELS } from './constants';
import { loadImageFromUrl } from './media';

export interface StoryCardOptions {
  imageSrc: string;
  photoTitle: string;
  participants: string[];
  relationship: RelationshipType;
  gridSize: GridSize;
  durationSeconds: number;
  moves: number;
  caption: string;
  appLink: string;
  dateLabel?: string;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

/**
 * Generates a high-resolution 1080x1920 (9:16) PNG data URL ready for
 * Instagram Stories, Facebook Stories, or WhatsApp Status.
 */
export async function renderStoryCardPng(opts: StoryCardOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Background: Warm Ivory cotton paper
  ctx.fillStyle = '#FAF6F1';
  ctx.fillRect(0, 0, width, height);

  // Soft dusty rose editorial blush at top-right and bottom-left
  const topGlow = ctx.createRadialGradient(900, 180, 40, 900, 180, 620);
  topGlow.addColorStop(0, 'rgba(235, 216, 220, 0.72)');
  topGlow.addColorStop(1, 'rgba(250, 246, 241, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  const bottomGlow = ctx.createRadialGradient(160, 1740, 40, 160, 1740, 560);
  bottomGlow.addColorStop(0, 'rgba(235, 216, 220, 0.52)');
  bottomGlow.addColorStop(1, 'rgba(250, 246, 241, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, width, height);

  // Subtle stationery inner frame
  ctx.strokeStyle = '#E0D0C8';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 28);
  ctx.stroke();

  // Brand header
  ctx.fillStyle = '#2A1E1C';
  ctx.textAlign = 'center';
  ctx.font = '600 54px "Fraunces", Georgia, serif';
  ctx.fillText('Reunion', width / 2, 168);

  const dateText =
    opts.dateLabel ||
    new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  ctx.fillStyle = '#6C5A55';
  ctx.font = '400 28px "DM Sans", -apple-system, sans-serif';
  ctx.fillText(
    `${RELATIONSHIP_LABELS[opts.relationship]}  ·  ${dateText}`,
    width / 2,
    220
  );

  // Photo frame (square 820x820 keepsake print)
  const frameX = 130;
  const frameY = 290;
  const frameW = 820;
  const frameH = 820;

  ctx.save();
  ctx.shadowColor = 'rgba(42, 30, 28, 0.12)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, frameX - 24, frameY - 24, frameW + 48, frameH + 48, 22);
  ctx.fill();
  ctx.restore();

  // Draw clipped puzzle photo
  try {
    const img = await loadImageFromUrl(opts.imageSrc);
    ctx.save();
    drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 12);
    ctx.clip();

    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const minS = Math.min(iw, ih);
    ctx.drawImage(
      img,
      (iw - minS) / 2,
      (ih - minS) / 2,
      minS,
      minS,
      frameX,
      frameY,
      frameW,
      frameH
    );

    // Delicate translucent grid lines recalling the completed jigsaw
    ctx.strokeStyle = 'rgba(250, 246, 241, 0.32)';
    ctx.lineWidth = 2;
    const cell = frameW / opts.gridSize;
    for (let i = 1; i < opts.gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(frameX + i * cell, frameY);
      ctx.lineTo(frameX + i * cell, frameY + frameH);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(frameX, frameY + i * cell);
      ctx.lineTo(frameX + frameW, frameY + i * cell);
      ctx.stroke();
    }
    ctx.restore();
  } catch {
    ctx.fillStyle = '#EBD8DC';
    drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 12);
    ctx.fill();
  }

  // Names headline
  const namesLine =
    opts.participants.length >= 2
      ? `${opts.participants[0]} & ${opts.participants[1]}`
      : opts.participants[0] || 'Together on Reunion';

  ctx.fillStyle = '#2A1E1C';
  ctx.font = '500 58px "Fraunces", Georgia, serif';
  ctx.fillText(namesLine, width / 2, 1244, 860);

  // Photo title + caption
  ctx.fillStyle = '#965B67';
  ctx.font = 'italic 400 34px "Fraunces", Georgia, serif';
  ctx.fillText(`“${opts.photoTitle}”`, width / 2, 1304, 860);

  if (opts.caption.trim()) {
    ctx.fillStyle = '#4A3B37';
    ctx.font = '400 30px "DM Sans", -apple-system, sans-serif';
    const lines = wrapText(ctx, opts.caption.trim(), 780);
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, 1372 + idx * 42);
    });
  }

  // Hairline rule above metrics
  ctx.strokeStyle = '#E0D0C8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 1522);
  ctx.lineTo(860, 1522);
  ctx.stroke();

  // Metrics row (tabular)
  ctx.fillStyle = '#2A1E1C';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText(
    `${opts.gridSize * opts.gridSize} pieces   ·   ${formatDuration(opts.durationSeconds)}   ·   ${opts.moves} swaps`,
    width / 2,
    1580,
    820
  );

  // Footer CTA bar in espresso charcoal containing clean app name or short custom URL
  const barW = 760;
  const barH = 132;
  const barX = (width - barW) / 2;
  const barY = 1658;

  ctx.fillStyle = '#2A1E1C';
  drawRoundedRect(ctx, barX, barY, barW, barH, 20);
  ctx.fill();

  const rawLabel = (opts.appLink || '').replace(/^https?:\/\//, '').split('/')[0];
  const isInternalHost =
    !rawLabel ||
    rawLabel.toLowerCase() === 'reunion' ||
    rawLabel.startsWith('ais-dev-') ||
    rawLabel.startsWith('ais-pre-') ||
    rawLabel.endsWith('.run.app') ||
    rawLabel.includes('localhost') ||
    rawLabel.startsWith('127.0.0.1');

  ctx.fillStyle = '#EBD8DC';
  ctx.font = '400 24px "DM Sans", -apple-system, sans-serif';
  ctx.fillText(
    isInternalHost
      ? 'Solved together while on video call with'
      : 'Solved together while on video call at',
    width / 2,
    barY + 46,
    barW - 64
  );

  ctx.fillStyle = '#FAF6F1';
  if (isInternalHost) {
    ctx.font = '600 44px "Fraunces", Georgia, serif';
    ctx.fillText('Reunion', width / 2, barY + 100, barW - 64);
  } else {
    ctx.font = '500 32px "JetBrains Mono", monospace';
    ctx.fillText(rawLabel, width / 2, barY + 96, barW - 64);
  }

  return canvas.toDataURL('image/png');
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
