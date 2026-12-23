import React from 'react';
import { Eye, FlipHorizontal, FlipVertical, Sliders, X } from 'lucide-react';
import { getGuideById, OVERLAY_COLORS } from '../data/guides';
import type { OverlaySettings } from '../types/composition';

interface GuideSettingsPopoverProps {
  isOpen: boolean;
  settings: OverlaySettings;
  onChange: (patch: Partial<OverlaySettings>) => void;
  onClose: () => void;
}

export const GuideSettingsPopover: React.FC<GuideSettingsPopoverProps> = ({
  isOpen,
  settings,
  onChange,
  onClose,
}) => {
  if (!isOpen) return null;

  const activeGuide = getGuideById(settings.guideId);

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Overlay settings" onClick={onClose}>
      <div className="bottom-sheet compact-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="sheet-header">
          <div className="sheet-title-group">
            <Sliders size={18} className="accent-icon" />
            <div>
              <h2>Guide Display</h2>
              <p>{activeGuide.name} customization</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn-subtle"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={20} />
          </button>
        </div>

        <div className="settings-stack">
          {/* Opacity slider */}
          <div className="setting-row-block">
            <div className="setting-label-row">
              <label htmlFor="guide-opacity-slider">Guide Opacity</label>
              <span className="mono-value">{Math.round(settings.opacity * 100)}%</span>
            </div>
            <input
              id="guide-opacity-slider"
              type="range"
              min={0.15}
              max={1}
              step={0.05}
              value={settings.opacity}
              onChange={(e) => onChange({ opacity: parseFloat(e.target.value) })}
              className="range-slider"
            />
          </div>

          {/* Color swatches */}
          <div className="setting-row-block">
            <div className="setting-label-row">
              <span>Guide Line Color</span>
              <span className="mono-value">
                {OVERLAY_COLORS.find((c) => c.value === settings.color)?.label ?? 'Custom'}
              </span>
            </div>
            <div className="color-swatches">
              {OVERLAY_COLORS.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  className={`color-swatch ${settings.color === swatch.value ? 'active' : ''}`}
                  style={{ '--swatch-color': swatch.value } as React.CSSProperties}
                  onClick={() => onChange({ color: swatch.value })}
                  aria-label={swatch.label}
                  title={swatch.label}
                />
              ))}
            </div>
          </div>

          {/* Orientation flip controls when supported */}
          {activeGuide.supportsFlip && (
            <div className="setting-row-inline">
              <div>
                <div className="setting-title">Flip Guide Orientation</div>
                <div className="setting-sub">Mirror spiral, triangle, or vanishing point</div>
              </div>
              <div className="flip-btn-pair">
                <button
                  type="button"
                  className={`chip-toggle ${settings.flipX ? 'active' : ''}`}
                  onClick={() => onChange({ flipX: !settings.flipX })}
                  aria-label="Flip horizontally"
                >
                  <FlipHorizontal size={16} />
                  <span>H</span>
                </button>
                <button
                  type="button"
                  className={`chip-toggle ${settings.flipY ? 'active' : ''}`}
                  onClick={() => onChange({ flipY: !settings.flipY })}
                  aria-label="Flip vertically"
                >
                  <FlipVertical size={16} />
                  <span>V</span>
                </button>
              </div>
            </div>
          )}

          {/* Toggle switches */}
          <label className="setting-row-inline clickable">
            <div>
              <div className="setting-title">Power-Point Markers</div>
              <div className="setting-sub">Highlight key focal intersections</div>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={settings.showPowerPoints}
              onChange={(e) => onChange({ showPowerPoints: e.target.checked })}
            />
          </label>

          <label className="setting-row-inline clickable">
            <div>
              <div className="setting-title">On-Screen Framing Tip</div>
              <div className="setting-sub">Show concise coaching hint while composing</div>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={settings.showLiveTip}
              onChange={(e) => onChange({ showLiveTip: e.target.checked })}
            />
          </label>

          <label className="setting-row-inline clickable">
            <div>
              <div className="setting-title">Burn Guide Into Saved Photo</div>
              <div className="setting-sub">Keep off for clean photos (you can still toggle guides in Gallery)</div>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={settings.burnGuideOnCapture}
              onChange={(e) => onChange({ burnGuideOnCapture: e.target.checked })}
            />
          </label>
        </div>

        <div className="pro-tip-bar">
          <Eye size={15} className="accent-icon" />
          <span>Tip: Tap the viewfinder screen anytime to hide or show HUD controls.</span>
        </div>
      </div>
    </div>
  );
};
