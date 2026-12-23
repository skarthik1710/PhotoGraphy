import type { AspectRatioId } from '../types/composition';
import { ASPECT_RATIOS } from '../data/guides';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Computes the largest centered crop rectangle inside the viewport for the chosen aspect ratio.
 * Adapts orientation-aware ratios (4:3, 3:2, 16:9) to match portrait vs. landscape screens,
 * while honoring explicit vertical (9:16) and widescreen cinema (2.35:1) ratios.
 */
export function computeCropRect(
  viewportW: number,
  viewportH: number,
  aspectRatioId: AspectRatioId
): Rect {
  if (viewportW <= 0 || viewportH <= 0) {
    return { x: 0, y: 0, width: 390, height: 844 };
  }

  if (aspectRatioId === 'full') {
    return { x: 0, y: 0, width: viewportW, height: viewportH };
  }

  const option = ASPECT_RATIOS.find((a) => a.id === aspectRatioId);
  if (!option || option.ratio === null) {
    return { x: 0, y: 0, width: viewportW, height: viewportH };
  }

  const isPortraitViewport = viewportH > viewportW;
  let targetRatio = option.ratio;

  // Adapt classic photo ratios (4:3, 3:2, 16:9) to portrait when holding phone vertically,
  // while keeping 9:16 always vertical, 1:1 always square, and 2.35:1 always cinematic wide.
  if (
    isPortraitViewport &&
    (aspectRatioId === '4:3' || aspectRatioId === '3:2' || aspectRatioId === '16:9')
  ) {
    targetRatio = 1 / option.ratio;
  }

  const viewportRatio = viewportW / viewportH;
  let width: number;
  let height: number;

  if (viewportRatio > targetRatio) {
    height = viewportH;
    width = height * targetRatio;
  } else {
    width = viewportW;
    height = width / targetRatio;
  }

  return {
    x: (viewportW - width) / 2,
    y: (viewportH - height) / 2,
    width,
    height,
  };
}

/**
 * Projects point P perpendicularly onto the line segment AB.
 * Used for mathematically exact Golden Triangles and Dynamic Symmetry reciprocals on any screen ratio.
 */
export function projectPointOnLine(p: Point, a: Point, b: Point): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return a;
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  return {
    x: a.x + t * dx,
    y: a.y + t * dy,
  };
}

/**
 * Generates an exact Fibonacci / Golden Spiral SVG path + subdivision boxes
 * inside a canonical golden rectangle of width = PHI * 1000, height = 1000.
 * Rendered with preserveAspectRatio="none" so it cleanly adapts to any active viewfinder crop box.
 */
export const GOLDEN_RECT_W = 1618.034;
export const GOLDEN_RECT_H = 1000;

export interface GoldenSpiralGeometry {
  spiralPath: string;
  subdivisionLines: { x1: number; y1: number; x2: number; y2: number }[];
  focalEye: Point;
}

export function buildGoldenSpiralGeometry(): GoldenSpiralGeometry {
  let x = 0;
  let y = 0;
  let w = GOLDEN_RECT_W;
  let h = GOLDEN_RECT_H;

  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const arcs: string[] = [];

  // 8 recursive golden-square subdivisions (clockwise inward from bottom-left)
  // Step % 4: 0 = left square, 1 = top square, 2 = right square, 3 = bottom square
  for (let i = 0; i < 8; i++) {
    const dir = i % 4;
    if (dir === 0) {
      // Square on the left of size h x h
      const s = h;
      const startX = x;
      const startY = y + s;
      const endX = x + s;
      const endY = y;
      if (i === 0) arcs.push(`M ${startX.toFixed(2)} ${startY.toFixed(2)}`);
      arcs.push(`A ${s.toFixed(2)} ${s.toFixed(2)} 0 0 1 ${endX.toFixed(2)} ${endY.toFixed(2)}`);
      lines.push({ x1: x + s, y1: y, x2: x + s, y2: y + h });
      x += s;
      w -= s;
    } else if (dir === 1) {
      // Square on the top of size w x w
      const s = w;
      const endX = x + s;
      const endY = y + s;
      arcs.push(`A ${s.toFixed(2)} ${s.toFixed(2)} 0 0 1 ${endX.toFixed(2)} ${endY.toFixed(2)}`);
      lines.push({ x1: x, y1: y + s, x2: x + w, y2: y + s });
      y += s;
      h -= s;
    } else if (dir === 2) {
      // Square on the right of size h x h
      const s = h;
      const endX = x + w - s;
      const endY = y + s;
      arcs.push(`A ${s.toFixed(2)} ${s.toFixed(2)} 0 0 1 ${endX.toFixed(2)} ${endY.toFixed(2)}`);
      lines.push({ x1: x + w - s, y1: y, x2: x + w - s, y2: y + h });
      w -= s;
    } else {
      // Square on the bottom of size w x w
      const s = w;
      const endX = x;
      const endY = y + h - s;
      arcs.push(`A ${s.toFixed(2)} ${s.toFixed(2)} 0 0 1 ${endX.toFixed(2)} ${endY.toFixed(2)}`);
      lines.push({ x1: x, y1: y + h - s, x2: x + w, y2: y + h - s });
      h -= s;
    }
  }

  return {
    spiralPath: arcs.join(' '),
    subdivisionLines: lines,
    focalEye: {
      x: x + w / 2,
      y: y + h / 2,
    },
  };
}

export const GOLDEN_SPIRAL_GEO = buildGoldenSpiralGeometry();
