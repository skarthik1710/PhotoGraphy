import type { OverlaySettings } from '../types/composition';
import {
  GOLDEN_RECT_H,
  GOLDEN_RECT_W,
  GOLDEN_SPIRAL_GEO,
  projectPointOnLine,
  type Rect,
} from './geometry';

interface CaptureOptions {
  sourceElement: HTMLVideoElement | HTMLImageElement;
  viewportW: number;
  viewportH: number;
  cropRect: Rect;
  settings: OverlaySettings;
  mirrorHorizontal?: boolean;
  /** Pan/zoom state when capturing from a practice scene image */
  panX?: number;
  panY?: number;
  zoom?: number;
}

/**
 * Captures the currently framed viewfinder region (cropped to cropRect) into a high-quality JPEG dataUrl.
 * Optionally burns the active composition overlay directly onto the photo when burnGuideOnCapture is enabled.
 */
export function captureViewfinderFrame({
  sourceElement,
  viewportW,
  viewportH,
  cropRect,
  settings,
  mirrorHorizontal = false,
  panX = 0,
  panY = 0,
  zoom = 1,
}: CaptureOptions): { dataUrl: string; width: number; height: number } {
  const isVideo = sourceElement instanceof HTMLVideoElement;
  const naturalW = isVideo ? sourceElement.videoWidth : sourceElement.naturalWidth;
  const naturalH = isVideo ? sourceElement.videoHeight : sourceElement.naturalHeight;

  // Target output resolution (up to 1600px on the longest edge for crisp mobile gallery storage)
  const maxEdge = 1600;
  const cropRatio = cropRect.width / cropRect.height;
  let outW: number;
  let outH: number;
  if (cropRatio >= 1) {
    outW = Math.min(maxEdge, Math.round(Math.max(cropRect.width * 2, 1080)));
    outH = Math.round(outW / cropRatio);
  } else {
    outH = Math.min(maxEdge, Math.round(Math.max(cropRect.height * 2, 1080)));
    outW = Math.round(outH * cropRatio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, outW, outH);

  if (naturalW > 0 && naturalH > 0) {
    // Replicate CSS object-fit: cover + optional user pan/zoom in viewport coordinates
    const scaleToCover = Math.max(viewportW / naturalW, viewportH / naturalH) * zoom;
    const drawW = naturalW * scaleToCover;
    const drawH = naturalH * scaleToCover;
    const drawX = (viewportW - drawW) / 2 + panX;
    const drawY = (viewportH - drawH) / 2 + panY;

    // Map viewport space -> output canvas space where cropRect maps to [0, outW] x [0, outH]
    const scaleX = outW / cropRect.width;
    const scaleY = outH / cropRect.height;

    ctx.save();
    if (mirrorHorizontal) {
      ctx.translate(outW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(
      sourceElement,
      (drawX - cropRect.x) * scaleX,
      (drawY - cropRect.y) * scaleY,
      drawW * scaleX,
      drawH * scaleY
    );
    ctx.restore();
  }

  if (settings.burnGuideOnCapture && settings.guideId !== 'none') {
    drawGuideOnCanvas(ctx, outW, outH, settings);
  }

  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.9),
    width: outW,
    height: outH,
  };
}

function drawGuideOnCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  settings: OverlaySettings
) {
  const { guideId, color, opacity, flipX, flipY } = settings;
  const lw = Math.max(1.8, Math.min(w, h) / 360);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.globalAlpha = opacity;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 4;

  const line = (x1: number, y1: number, x2: number, y2: number, alphaScale = 1) => {
    ctx.save();
    ctx.globalAlpha = opacity * alphaScale;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  if (guideId === 'thirds') {
    line(w / 3, 0, w / 3, h);
    line((2 * w) / 3, 0, (2 * w) / 3, h);
    line(0, h / 3, w, h / 3);
    line(0, (2 * h) / 3, w, (2 * h) / 3);
  } else if (guideId === 'golden-ratio') {
    line(w * 0.381966, 0, w * 0.381966, h);
    line(w * 0.618034, 0, w * 0.618034, h);
    line(0, h * 0.381966, w, h * 0.381966);
    line(0, h * 0.618034, w, h * 0.618034);
  } else if (guideId === 'fibonacci') {
    ctx.save();
    const isPortraitBox = h > w;
    if (isPortraitBox) {
      const tx = flipX ? w : 0;
      const ty = flipY ? h : 0;
      const sx = (flipX ? -1 : 1) * (w / GOLDEN_RECT_H);
      const sy = (flipY ? -1 : 1) * (h / GOLDEN_RECT_W);
      ctx.transform(0, sy, sx, 0, tx, ty);
      ctx.lineWidth = lw / Math.min(Math.abs(sx), Math.abs(sy));
    } else {
      const tx = flipX ? w : 0;
      const ty = flipY ? h : 0;
      const sx = (flipX ? -1 : 1) * (w / GOLDEN_RECT_W);
      const sy = (flipY ? -1 : 1) * (h / GOLDEN_RECT_H);
      ctx.translate(tx, ty);
      ctx.scale(sx, sy);
      ctx.lineWidth = lw / Math.min(Math.abs(sx), Math.abs(sy));
    }
    const path = new Path2D(GOLDEN_SPIRAL_GEO.spiralPath);
    ctx.stroke(path);
    ctx.restore();
  } else if (guideId === 'golden-triangles') {
    const a = flipX ? { x: 0, y: 0 } : { x: 0, y: h };
    const b = flipX ? { x: w, y: h } : { x: w, y: 0 };
    const c1 = flipX ? { x: w, y: 0 } : { x: 0, y: 0 };
    const c2 = flipX ? { x: 0, y: h } : { x: w, y: h };
    const p1 = projectPointOnLine(c1, a, b);
    const p2 = projectPointOnLine(c2, a, b);
    line(a.x, a.y, b.x, b.y);
    line(c1.x, c1.y, p1.x, p1.y);
    line(c2.x, c2.y, p2.x, p2.y);
  } else if (guideId === 'leading-lines') {
    const vpX = flipX ? w * 0.62 : w * 0.5;
    const vpY = flipY ? h * 0.62 : h * 0.38;
    const targets = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: 0, y: h },
      { x: w, y: h },
      { x: w * 0.25, y: h },
      { x: w * 0.75, y: h },
    ];
    for (const pt of targets) line(vpX, vpY, pt.x, pt.y, 0.85);
  } else if (guideId === 'symmetry') {
    line(w / 2, 0, w / 2, h);
    line(0, h / 2, w, h / 2);
  } else if (guideId === 'diagonals') {
    const d = Math.min(w, h);
    line(0, 0, d, d);
    line(0, h, d, h - d);
    line(w, 0, w - d, d);
    line(w, h, w - d, h - d);
  } else if (guideId === 'dynamic-symmetry') {
    const tl = { x: 0, y: 0 };
    const tr = { x: w, y: 0 };
    const bl = { x: 0, y: h };
    const br = { x: w, y: h };
    line(0, h, w, 0);
    line(0, 0, w, h);
    const r1 = projectPointOnLine(tl, bl, tr);
    const r2 = projectPointOnLine(br, bl, tr);
    const r3 = projectPointOnLine(tr, tl, br);
    const r4 = projectPointOnLine(bl, tl, br);
    line(tl.x, tl.y, r1.x, r1.y, 0.8);
    line(br.x, br.y, r2.x, r2.y, 0.8);
    line(tr.x, tr.y, r3.x, r3.y, 0.8);
    line(bl.x, bl.y, r4.x, r4.y, 0.8);
  } else if (guideId === 'center-frame') {
    ctx.strokeRect(w * 0.16, h * 0.16, w * 0.68, h * 0.68);
  }

  ctx.restore();
}
