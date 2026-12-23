import React, { useId } from 'react';
import type { AspectRatioId, GuideId } from '../types/composition';
import {
  GOLDEN_RECT_H,
  GOLDEN_RECT_W,
  GOLDEN_SPIRAL_GEO,
  projectPointOnLine,
  type Rect,
} from '../utils/geometry';

interface CompositionOverlayProps {
  viewportW: number;
  viewportH: number;
  cropRect: Rect;
  guideId: GuideId;
  aspectRatio: AspectRatioId;
  color: string;
  opacity: number;
  flipX: boolean;
  flipY: boolean;
  showPowerPoints: boolean;
  /** When true, hides the outer letterbox mask (used inside saved photo inspector) */
  hideMask?: boolean;
}

const PHI_LOW = 0.381966;
const PHI_HIGH = 0.618034;

export const CompositionOverlay: React.FC<CompositionOverlayProps> = ({
  viewportW,
  viewportH,
  cropRect,
  guideId,
  aspectRatio,
  color,
  opacity,
  flipX,
  flipY,
  showPowerPoints,
  hideMask = false,
}) => {
  const uid = useId();
  const maskId = `crop-mask-${uid}`;
  const clipId = `crop-clip-${uid}`;

  const { x, y, width: w, height: h } = cropRect;
  const strokeW = Math.max(1.1, Math.min(1.8, Math.min(w, h) / 300));
  const faintOpacity = Math.max(0.18, opacity * 0.42);
  const shadowFilter = 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.72))';

  const renderPowerPoint = (px: number, py: number, key: string) => {
    if (!showPowerPoints) return null;
    const rOuter = Math.max(6.5, Math.min(10, Math.min(w, h) / 52));
    const rInner = Math.max(2.2, rOuter * 0.32);
    return (
      <g key={key}>
        <circle cx={px} cy={py} r={rOuter} fill="none" stroke={color} strokeWidth={strokeW} opacity={opacity * 0.78} />
        <circle cx={px} cy={py} r={rInner} fill={color} opacity={opacity} />
      </g>
    );
  };

  const renderGuideContent = () => {
    if (guideId === 'none') return null;

    switch (guideId) {
      case 'thirds': {
        const x1 = w / 3;
        const x2 = (2 * w) / 3;
        const y1 = h / 3;
        const y2 = (2 * h) / 3;
        return (
          <g>
            <line x1={x1} y1={0} x2={x1} y2={h} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={x2} y1={0} x2={x2} y2={h} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={0} y1={y1} x2={w} y2={y1} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={0} y1={y2} x2={w} y2={y2} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            {renderPowerPoint(x1, y1, 't-1')}
            {renderPowerPoint(x2, y1, 't-2')}
            {renderPowerPoint(x1, y2, 't-3')}
            {renderPowerPoint(x2, y2, 't-4')}
          </g>
        );
      }

      case 'golden-ratio': {
        const x1 = w * PHI_LOW;
        const x2 = w * PHI_HIGH;
        const y1 = h * PHI_LOW;
        const y2 = h * PHI_HIGH;
        return (
          <g>
            <line x1={x1} y1={0} x2={x1} y2={h} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={x2} y1={0} x2={x2} y2={h} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={0} y1={y1} x2={w} y2={y1} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={0} y1={y2} x2={w} y2={y2} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            {renderPowerPoint(x1, y1, 'g-1')}
            {renderPowerPoint(x2, y1, 'g-2')}
            {renderPowerPoint(x1, y2, 'g-3')}
            {renderPowerPoint(x2, y2, 'g-4')}
          </g>
        );
      }

      case 'fibonacci': {
        const isPortraitBox = h > w;
        let transformStr: string;
        let eyeX: number;
        let eyeY: number;

        if (isPortraitBox) {
          // Rotate canonical 1618x1000 golden rectangle 90deg so long axis matches portrait height
          const tx = flipX ? w : 0;
          const ty = flipY ? h : 0;
          const sx = (flipX ? -1 : 1) * (w / GOLDEN_RECT_H);
          const sy = (flipY ? -1 : 1) * (h / GOLDEN_RECT_W);
          transformStr = `matrix(0, ${sy}, ${sx}, 0, ${tx}, ${ty})`;
          eyeX = tx + sx * GOLDEN_SPIRAL_GEO.focalEye.y;
          eyeY = ty + sy * GOLDEN_SPIRAL_GEO.focalEye.x;
        } else {
          const tx = flipX ? w : 0;
          const ty = flipY ? h : 0;
          const sx = (flipX ? -1 : 1) * (w / GOLDEN_RECT_W);
          const sy = (flipY ? -1 : 1) * (h / GOLDEN_RECT_H);
          transformStr = `translate(${tx}, ${ty}) scale(${sx}, ${sy})`;
          eyeX = tx + GOLDEN_SPIRAL_GEO.focalEye.x * sx;
          eyeY = ty + GOLDEN_SPIRAL_GEO.focalEye.y * sy;
        }

        return (
          <g>
            <g transform={transformStr}>
              {GOLDEN_SPIRAL_GEO.subdivisionLines.map((line, idx) => (
                <line
                  key={idx}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke={color}
                  strokeWidth={strokeW}
                  vectorEffect="non-scaling-stroke"
                  opacity={faintOpacity}
                />
              ))}
              <path
                d={GOLDEN_SPIRAL_GEO.spiralPath}
                fill="none"
                stroke={color}
                strokeWidth={strokeW * 1.45}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                opacity={opacity}
              />
            </g>
            {renderPowerPoint(eyeX, eyeY, 'spiral-eye')}
          </g>
        );
      }

      case 'golden-triangles': {
        const a = flipX ? { x: 0, y: 0 } : { x: 0, y: h };
        const b = flipX ? { x: w, y: h } : { x: w, y: 0 };
        const c1 = flipX ? { x: w, y: 0 } : { x: 0, y: 0 };
        const c2 = flipX ? { x: 0, y: h } : { x: w, y: h };
        const p1 = projectPointOnLine(c1, a, b);
        const p2 = projectPointOnLine(c2, a, b);

        return (
          <g>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={strokeW * 1.15} opacity={opacity} />
            <line x1={c1.x} y1={c1.y} x2={p1.x} y2={p1.y} stroke={color} strokeWidth={strokeW} opacity={opacity * 0.9} />
            <line x1={c2.x} y1={c2.y} x2={p2.x} y2={p2.y} stroke={color} strokeWidth={strokeW} opacity={opacity * 0.9} />
            {renderPowerPoint(p1.x, p1.y, 'gt-1')}
            {renderPowerPoint(p2.x, p2.y, 'gt-2')}
          </g>
        );
      }

      case 'leading-lines': {
        const vpX = flipX ? w * 0.62 : w * 0.5;
        const vpY = flipY ? h * 0.62 : h * 0.38;
        const targets = [
          { x: 0, y: 0 },
          { x: w, y: 0 },
          { x: 0, y: h },
          { x: w, y: h },
          { x: w * 0.25, y: h },
          { x: w * 0.75, y: h },
          { x: 0, y: h * 0.65 },
          { x: w, y: h * 0.65 },
        ];
        return (
          <g>
            <line
              x1={0}
              y1={vpY}
              x2={w}
              y2={vpY}
              stroke={color}
              strokeWidth={strokeW}
              strokeDasharray="6 6"
              opacity={faintOpacity * 1.3}
            />
            {targets.map((pt, i) => (
              <line
                key={i}
                x1={vpX}
                y1={vpY}
                x2={pt.x}
                y2={pt.y}
                stroke={color}
                strokeWidth={strokeW}
                opacity={opacity * 0.85}
              />
            ))}
            <circle cx={vpX} cy={vpY} r={11} fill="none" stroke={color} strokeWidth={strokeW * 1.2} opacity={opacity} />
            <circle cx={vpX} cy={vpY} r={2.5} fill={color} opacity={opacity} />
          </g>
        );
      }

      case 'symmetry': {
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.14;
        return (
          <g>
            <line x1={cx} y1={0} x2={cx} y2={h} stroke={color} strokeWidth={strokeW * 1.1} opacity={opacity} />
            <line x1={0} y1={cy} x2={w} y2={cy} stroke={color} strokeWidth={strokeW * 1.1} opacity={opacity} />
            <line x1={w * 0.25} y1={cy - 10} x2={w * 0.25} y2={cy + 10} stroke={color} strokeWidth={strokeW} opacity={faintOpacity * 1.4} />
            <line x1={w * 0.75} y1={cy - 10} x2={w * 0.75} y2={cy + 10} stroke={color} strokeWidth={strokeW} opacity={faintOpacity * 1.4} />
            <line x1={cx - 10} y1={h * 0.25} x2={cx + 10} y2={h * 0.25} stroke={color} strokeWidth={strokeW} opacity={faintOpacity * 1.4} />
            <line x1={cx - 10} y1={h * 0.75} x2={cx + 10} y2={h * 0.75} stroke={color} strokeWidth={strokeW} opacity={faintOpacity * 1.4} />
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke={color} strokeWidth={strokeW} strokeDasharray="4 5" opacity={opacity * 0.8} />
            {renderPowerPoint(cx, cy, 'sym-c')}
          </g>
        );
      }

      case 'diagonals': {
        const d = Math.min(w, h);
        return (
          <g>
            <line x1={0} y1={0} x2={d} y2={d} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={0} y1={h} x2={d} y2={h - d} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={w} y1={0} x2={w - d} y2={d} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={w} y1={h} x2={w - d} y2={h - d} stroke={color} strokeWidth={strokeW} opacity={opacity} />
            <line x1={0} y1={0} x2={w} y2={h} stroke={color} strokeWidth={strokeW * 0.85} strokeDasharray="5 6" opacity={faintOpacity} />
            <line x1={w} y1={0} x2={0} y2={h} stroke={color} strokeWidth={strokeW * 0.85} strokeDasharray="5 6" opacity={faintOpacity} />
          </g>
        );
      }

      case 'dynamic-symmetry': {
        const tl = { x: 0, y: 0 };
        const tr = { x: w, y: 0 };
        const bl = { x: 0, y: h };
        const br = { x: w, y: h };

        const r1 = projectPointOnLine(tl, bl, tr);
        const r2 = projectPointOnLine(br, bl, tr);
        const r3 = projectPointOnLine(tr, tl, br);
        const r4 = projectPointOnLine(bl, tl, br);

        return (
          <g>
            <line x1={0} y1={h} x2={w} y2={0} stroke={color} strokeWidth={strokeW * 1.1} opacity={opacity} />
            <line x1={0} y1={0} x2={w} y2={h} stroke={color} strokeWidth={strokeW * 1.1} opacity={opacity} />
            <line x1={tl.x} y1={tl.y} x2={r1.x} y2={r1.y} stroke={color} strokeWidth={strokeW * 0.9} opacity={opacity * 0.78} />
            <line x1={br.x} y1={br.y} x2={r2.x} y2={r2.y} stroke={color} strokeWidth={strokeW * 0.9} opacity={opacity * 0.78} />
            <line x1={tr.x} y1={tr.y} x2={r3.x} y2={r3.y} stroke={color} strokeWidth={strokeW * 0.9} opacity={opacity * 0.78} />
            <line x1={bl.x} y1={bl.y} x2={r4.x} y2={r4.y} stroke={color} strokeWidth={strokeW * 0.9} opacity={opacity * 0.78} />
            {renderPowerPoint(r1.x, r1.y, 'ds-1')}
            {renderPowerPoint(r2.x, r2.y, 'ds-2')}
            {renderPowerPoint(r3.x, r3.y, 'ds-3')}
            {renderPowerPoint(r4.x, r4.y, 'ds-4')}
          </g>
        );
      }

      case 'center-frame': {
        const padX = w * 0.16;
        const padY = h * 0.16;
        const innerW = w - padX * 2;
        const innerH = h - padY * 2;
        const corner = Math.min(innerW, innerH) * 0.14;
        return (
          <g>
            <rect
              x={padX}
              y={padY}
              width={innerW}
              height={innerH}
              fill="none"
              stroke={color}
              strokeWidth={strokeW}
              strokeDasharray="6 6"
              opacity={opacity * 0.85}
            />
            <path
              d={`
                M ${padX} ${padY + corner} L ${padX} ${padY} L ${padX + corner} ${padY}
                M ${padX + innerW - corner} ${padY} L ${padX + innerW} ${padY} L ${padX + innerW} ${padY + corner}
                M ${padX + innerW} ${padY + innerH - corner} L ${padX + innerW} ${padY + innerH} L ${padX + innerW - corner} ${padY + innerH}
                M ${padX + corner} ${padY + innerH} L ${padX} ${padY + innerH} L ${padX} ${padY + innerH - corner}
              `}
              fill="none"
              stroke={color}
              strokeWidth={strokeW * 2}
              strokeLinecap="square"
              opacity={opacity}
            />
            {renderPowerPoint(w / 2, h / 2, 'cf-center')}
          </g>
        );
      }

      default:
        return null;
    }
  };

  const hasMask = !hideMask && aspectRatio !== 'full' && (x > 0.5 || y > 0.5);
  const bracket = 16;

  return (
    <svg
      className="composition-overlay-svg"
      viewBox={`0 0 ${viewportW} ${viewportH}`}
      aria-hidden="true"
    >
      {/* Aspect Ratio Letterbox / Pillarbox Mask */}
      {hasMask && (
        <g>
          <defs>
            <mask id={maskId}>
              <rect x={0} y={0} width={viewportW} height={viewportH} fill="white" />
              <rect x={x} y={y} width={w} height={h} fill="black" />
            </mask>
          </defs>
          <rect
            x={0}
            y={0}
            width={viewportW}
            height={viewportH}
            fill="rgba(5, 5, 7, 0.76)"
            mask={`url(#${maskId})`}
          />
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={1}
          />
          <path
            d={`
              M ${x} ${y + bracket} L ${x} ${y} L ${x + bracket} ${y}
              M ${x + w - bracket} ${y} L ${x + w} ${y} L ${x + w} ${y + bracket}
              M ${x + w} ${y + h - bracket} L ${x + w} ${y + h} L ${x + w - bracket} ${y + h}
              M ${x + bracket} ${y + h} L ${x} ${y + h} L ${x} ${y + h - bracket}
            `}
            fill="none"
            stroke="#f5f4f0"
            strokeWidth={2}
            opacity={0.85}
          />
        </g>
      )}

      {/* Active Composition Guide clipped cleanly inside cropRect's local coordinates (0..w, 0..h) */}
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={w} height={h} />
        </clipPath>
      </defs>
      <g
        transform={`translate(${x}, ${y})`}
        clipPath={`url(#${clipId})`}
        style={{ filter: shadowFilter }}
      >
        {renderGuideContent()}
      </g>
    </svg>
  );
};

/**
 * Miniature SVG icon representing each composition guide inside the bottom quick-picker carousel.
 */
export const GuideMiniIcon: React.FC<{ guideId: GuideId; active?: boolean }> = ({
  guideId,
  active,
}) => {
  const stroke = active ? '#e5a93b' : 'currentColor';
  const sw = 1.5;

  return (
    <svg viewBox="0 0 36 26" width={36} height={26} fill="none" aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="34"
        height="24"
        rx="3"
        stroke={stroke}
        strokeOpacity={active ? 0.9 : 0.35}
        strokeWidth="1.2"
      />
      {guideId === 'thirds' && (
        <>
          <line x1="12.5" y1="1" x2="12.5" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="23.5" y1="1" x2="23.5" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="9" x2="35" y2="9" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="17" x2="35" y2="17" stroke={stroke} strokeWidth={sw} />
        </>
      )}
      {guideId === 'golden-ratio' && (
        <>
          <line x1="14.5" y1="1" x2="14.5" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="21.5" y1="1" x2="21.5" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="10.2" x2="35" y2="10.2" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="15.8" x2="35" y2="15.8" stroke={stroke} strokeWidth={sw} />
        </>
      )}
      {guideId === 'fibonacci' && (
        <path
          d="M 3 23 A 20 20 0 0 1 23 3 A 12 12 0 0 1 33 15 A 7 7 0 0 1 26 22 A 4.5 4.5 0 0 1 21.5 17.5 A 2.5 2.5 0 0 1 24 15"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {guideId === 'golden-triangles' && (
        <>
          <line x1="1" y1="25" x2="35" y2="1" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="1" x2="12.5" y2="17" stroke={stroke} strokeWidth={sw} />
          <line x1="35" y1="25" x2="23.5" y2="9" stroke={stroke} strokeWidth={sw} />
        </>
      )}
      {guideId === 'leading-lines' && (
        <>
          <line x1="18" y1="9" x2="1" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="18" y1="9" x2="35" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="18" y1="9" x2="1" y2="1" stroke={stroke} strokeWidth={sw} strokeOpacity="0.6" />
          <line x1="18" y1="9" x2="35" y2="1" stroke={stroke} strokeWidth={sw} strokeOpacity="0.6" />
          <circle cx="18" cy="9" r="2" fill={stroke} />
        </>
      )}
      {guideId === 'symmetry' && (
        <>
          <line x1="18" y1="1" x2="18" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="13" x2="35" y2="13" stroke={stroke} strokeWidth={sw} />
          <circle cx="18" cy="13" r="4.5" stroke={stroke} strokeWidth="1.2" />
        </>
      )}
      {guideId === 'diagonals' && (
        <>
          <line x1="1" y1="1" x2="25" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="25" x2="25" y2="1" stroke={stroke} strokeWidth={sw} />
          <line x1="35" y1="1" x2="11" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="35" y1="25" x2="11" y2="1" stroke={stroke} strokeWidth={sw} />
        </>
      )}
      {guideId === 'dynamic-symmetry' && (
        <>
          <line x1="1" y1="1" x2="35" y2="25" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="25" x2="35" y2="1" stroke={stroke} strokeWidth={sw} />
          <line x1="1" y1="1" x2="13" y2="17" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.7" />
          <line x1="35" y1="1" x2="23" y2="17" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.7" />
        </>
      )}
      {guideId === 'center-frame' && (
        <rect x="7" y="5.5" width="22" height="15" rx="1.5" stroke={stroke} strokeWidth={sw} strokeDasharray="3 2" />
      )}
      {guideId === 'none' && (
        <line x1="6" y1="20" x2="30" y2="6" stroke={stroke} strokeWidth={sw} strokeOpacity="0.55" />
      )}
    </svg>
  );
};
