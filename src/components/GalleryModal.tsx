import React, { useState } from 'react';
import { ArrowLeft, Download, Eye, EyeOff, Image as ImageIcon, Trash2, X } from 'lucide-react';
import { getGuideById, GUIDES } from '../data/guides';
import type { CapturedPhoto, GuideId } from '../types/composition';
import { CompositionOverlay } from './CompositionOverlay';

interface GalleryModalProps {
  isOpen: boolean;
  photos: CapturedPhoto[];
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const GalleryModal: React.FC<GalleryModalProps> = ({
  isOpen,
  photos,
  onDelete,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOverlayInReview, setShowOverlayInReview] = useState(true);
  const [overrideGuide, setOverrideGuide] = useState<GuideId | null>(null);

  if (!isOpen) return null;

  const selectedPhoto = photos.find((p) => p.id === selectedId) ?? null;

  const handleDownload = (photo: CapturedPhoto) => {
    const a = document.createElement('a');
    a.href = photo.dataUrl;
    a.download = `framecraft-${photo.guideId}-${new Date(photo.timestamp).toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`;
    a.click();
  };

  const handleDeleteSelected = () => {
    if (!selectedPhoto) return;
    const id = selectedPhoto.id;
    setSelectedId(null);
    setOverrideGuide(null);
    onDelete(id);
  };

  return (
    <div className="gallery-modal" role="dialog" aria-modal="true" aria-label="Captured Photos Gallery">
      <header className="gallery-header">
        {selectedPhoto ? (
          <button
            type="button"
            className="icon-btn-subtle"
            onClick={() => {
              setSelectedId(null);
              setOverrideGuide(null);
            }}
            aria-label="Back to gallery"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <div className="gallery-title-row">
            <ImageIcon size={18} className="accent-icon" />
            <h2>Practice Gallery</h2>
            <span className="mono-badge">{photos.length}</span>
          </div>
        )}

        {selectedPhoto && (
          <div className="gallery-review-meta">
            <span className="review-guide-name">
              {getGuideById(overrideGuide ?? selectedPhoto.guideId).name}
            </span>
            <span className="mono-sub">
              {selectedPhoto.aspectRatio.toUpperCase()} · {selectedPhoto.source === 'practice' ? 'PRACTICE' : 'CAMERA'}
            </span>
          </div>
        )}

        <button
          type="button"
          className="icon-btn-subtle"
          onClick={() => {
            setSelectedId(null);
            setOverrideGuide(null);
            onClose();
          }}
          aria-label="Close gallery"
        >
          <X size={20} />
        </button>
      </header>

      {!selectedPhoto ? (
        <div className="gallery-body">
          {photos.length === 0 ? (
            <div className="gallery-empty">
              <div className="empty-ring">
                <ImageIcon size={28} />
              </div>
              <h3>No shots captured yet</h3>
              <p>
                Frame a scene using your mobile camera or the built-in Practice Scenes and press the shutter to evaluate your composition here.
              </p>
            </div>
          ) : (
            <div className="gallery-grid">
              {photos.map((photo) => {
                const guide = getGuideById(photo.guideId);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    className="gallery-tile"
                    onClick={() => {
                      setSelectedId(photo.id);
                      setOverrideGuide(null);
                      setShowOverlayInReview(!photo.burnedInGuide);
                    }}
                  >
                    <img src={photo.dataUrl} alt={`Shot composed with ${guide.name}`} loading="lazy" />
                    <span className="tile-badge">{guide.shortName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="gallery-inspector">
          <div className="inspector-stage">
            <div
              className="inspector-frame"
              style={{ aspectRatio: `${selectedPhoto.width} / ${selectedPhoto.height}` }}
            >
              <img src={selectedPhoto.dataUrl} alt="Selected capture" />
              {showOverlayInReview && (overrideGuide ?? selectedPhoto.guideId) !== 'none' && (
                <CompositionOverlay
                  viewportW={selectedPhoto.width}
                  viewportH={selectedPhoto.height}
                  cropRect={{
                    x: 0,
                    y: 0,
                    width: selectedPhoto.width,
                    height: selectedPhoto.height,
                  }}
                  guideId={overrideGuide ?? selectedPhoto.guideId}
                  aspectRatio="full"
                  color="#e5a93b"
                  opacity={0.78}
                  flipX={selectedPhoto.flipX}
                  flipY={selectedPhoto.flipY}
                  showPowerPoints={true}
                  hideMask={true}
                />
              )}
            </div>
          </div>

          <div className="inspector-footer">
            {/* Quick compare with any guide */}
            <div className="inspector-guide-strip">
              {GUIDES.filter((g) => g.id !== 'none').map((g) => {
                const active = (overrideGuide ?? selectedPhoto.guideId) === g.id && showOverlayInReview;
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`mini-pill ${active ? 'active' : ''}`}
                    onClick={() => {
                      setOverrideGuide(g.id);
                      setShowOverlayInReview(true);
                    }}
                  >
                    {g.shortName}
                  </button>
                );
              })}
            </div>

            <div className="inspector-actions">
              <button
                type="button"
                className="action-btn"
                onClick={() => setShowOverlayInReview((v) => !v)}
              >
                {showOverlayInReview ? <EyeOff size={17} /> : <Eye size={17} />}
                <span>{showOverlayInReview ? 'Hide Guide' : 'Show Guide'}</span>
              </button>
              <button
                type="button"
                className="action-btn primary"
                onClick={() => handleDownload(selectedPhoto)}
              >
                <Download size={17} />
                <span>Save JPEG</span>
              </button>
              <button
                type="button"
                className="action-btn danger"
                onClick={handleDeleteSelected}
                aria-label="Delete photo"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
