import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Compass,
  FlipHorizontal,
  FlipVertical,
  Image as ImageIcon,
  Images,
  RefreshCw,
  Sliders,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { CompositionOverlay, GuideMiniIcon } from './components/CompositionOverlay';
import { GalleryModal } from './components/GalleryModal';
import { GuideSettingsPopover } from './components/GuideSettingsPopover';
import { SceneRecommenderSheet } from './components/SceneRecommenderSheet';
import { ASPECT_RATIOS, getGuideById, GUIDES, PRACTICE_SCENES } from './data/guides';
import type {
  AspectRatioId,
  CapturedPhoto,
  GuideId,
  OverlaySettings,
} from './types/composition';
import { captureViewfinderFrame } from './utils/capture';
import { computeCropRect } from './utils/geometry';
import { deletePhoto, getAllPhotos, loadSettings, savePhoto, saveSettings } from './utils/storage';

type ViewMode = 'camera' | 'practice';

export function App() {
  const [settings, setSettings] = useState<OverlaySettings>(() => loadSettings());
  const [mode, setMode] = useState<ViewMode>('camera');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  // Practice scene state (pan + zoom to practice framing!)
  const [sceneIndex, setSceneIndex] = useState(0);
  const [practiceZoom, setPracticeZoom] = useState(1.08);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Viewport geometry (auto-adapts to any mobile screen size & orientation)
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const practiceImgRef = useRef<HTMLImageElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 390, height: 844 });

  // UI modals & feedback
  const [recommenderOpen, setRecommenderOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [hudMinimal, setHudMinimal] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);

  const activeGuide = useMemo(() => getGuideById(settings.guideId), [settings.guideId]);
  const activeScene = PRACTICE_SCENES[sceneIndex];

  const cropRect = useMemo(
    () => computeCropRect(stageSize.width, stageSize.height, settings.aspectRatio),
    [stageSize.width, stageSize.height, settings.aspectRatio]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout((showToast as unknown as { _t?: number })._t);
    (showToast as unknown as { _t?: number })._t = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  const updateSettings = useCallback((patch: Partial<OverlaySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  // Load saved gallery photos on mount
  useEffect(() => {
    getAllPhotos().then(setPhotos).catch(() => {});
  }, []);

  // Track viewfinder dimensions via ResizeObserver so overlays adapt seamlessly to screen/orientation
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener('orientationchange', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', updateSize);
    };
  }, []);

  // Manage live WebRTC camera stream
  useEffect(() => {
    if (mode !== 'camera') {
      setCameraReady(false);
      return;
    }

    let cancelled = false;
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      setCameraError(null);
      setCameraReady(false);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API unavailable in this browser. Switched to Practice Mode.');
        setMode('practice');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraReady(true);
      } catch {
        if (!cancelled) {
          setCameraError('No live camera detected — practicing with sample scenes.');
          setMode('practice');
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [mode, facingMode]);

  const handleSelectGuide = (guideId: GuideId) => {
    updateSettings({ guideId });
  };

  const handleCycleAspectRatio = () => {
    const idx = ASPECT_RATIOS.findIndex((a) => a.id === settings.aspectRatio);
    const next = ASPECT_RATIOS[(idx + 1) % ASPECT_RATIOS.length];
    updateSettings({ aspectRatio: next.id as AspectRatioId });
    showToast(`Frame: ${next.label} (${next.description})`);
  };

  const handleCyclePracticeScene = () => {
    const nextIdx = (sceneIndex + 1) % PRACTICE_SCENES.length;
    setSceneIndex(nextIdx);
    setPan({ x: 0, y: 0 });
    setPracticeZoom(1.08);
    const nextScene = PRACTICE_SCENES[nextIdx];
    updateSettings({ guideId: nextScene.suggestedGuide });
    showToast(`Scene: ${nextScene.name} · ${getGuideById(nextScene.suggestedGuide).shortName}`);
  };

  const handleCapture = async () => {
    const sourceEl = mode === 'camera' ? videoRef.current : practiceImgRef.current;
    if (!sourceEl) return;

    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);

    try {
      const { dataUrl, width, height } = captureViewfinderFrame({
        sourceElement: sourceEl,
        viewportW: stageSize.width,
        viewportH: stageSize.height,
        cropRect,
        settings,
        mirrorHorizontal: mode === 'camera' && facingMode === 'user',
        panX: mode === 'practice' ? pan.x : 0,
        panY: mode === 'practice' ? pan.y : 0,
        zoom: mode === 'practice' ? practiceZoom : 1,
      });

      const photo: CapturedPhoto = {
        id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dataUrl,
        timestamp: Date.now(),
        guideId: settings.guideId,
        aspectRatio: settings.aspectRatio,
        flipX: settings.flipX,
        flipY: settings.flipY,
        source: mode,
        burnedInGuide: settings.burnGuideOnCapture,
        width,
        height,
      };

      await savePhoto(photo);
      setPhotos((prev) => [photo, ...prev]);
      showToast(`Saved with ${activeGuide.shortName} guide`);
    } catch {
      showToast('Could not capture frame');
    }
  };

  const handleDeletePhoto = async (id: string) => {
    await deletePhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    showToast('Photo removed');
  };

  // Drag-to-reframe in Practice Mode
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'practice') return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || mode !== 'practice') return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxPanX = stageSize.width * 0.35;
    const maxPanY = stageSize.height * 0.35;
    setPan({
      x: Math.max(-maxPanX, Math.min(maxPanX, dragRef.current.origX + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const moved =
      Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 8;
    dragRef.current.active = false;
    if (!moved) {
      setHudMinimal((v) => !v);
    }
  };

  return (
    <div className="app-shell">
      <h1 className="sr-only">FrameCraft — Mobile Photography Composition Camera</h1>

      {/* Full-bleed Adaptive Viewfinder Stage */}
      <main
        ref={stageRef}
        className={`viewfinder-stage ${mode === 'practice' ? 'is-practice' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        onClick={mode === 'camera' ? () => setHudMinimal((v) => !v) : undefined}
      >
        {mode === 'camera' ? (
          <video
            ref={videoRef}
            className={`camera-feed ${facingMode === 'user' ? 'mirrored' : ''}`}
            playsInline
            muted
            autoPlay
          />
        ) : (
          PRACTICE_SCENES.map((scene, idx) => (
            <img
              key={scene.id}
              ref={idx === sceneIndex ? practiceImgRef : undefined}
              src={scene.imageUrl}
              alt={scene.name}
              className="practice-feed"
              draggable={false}
              style={{
                display: idx === sceneIndex ? 'block' : 'none',
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${practiceZoom})`,
              }}
            />
          ))
        )}

        {/* Loading state while requesting camera */}
        {mode === 'camera' && !cameraReady && (
          <div className="camera-status-overlay">
            <Camera size={28} className="accent-icon" />
            <span>Initializing mobile camera…</span>
          </div>
        )}

        {/* Mathematical Adaptive Composition Overlay + Aspect Ratio Mask */}
        <CompositionOverlay
          viewportW={stageSize.width}
          viewportH={stageSize.height}
          cropRect={cropRect}
          guideId={settings.guideId}
          aspectRatio={settings.aspectRatio}
          color={settings.color}
          opacity={settings.opacity}
          flipX={settings.flipX}
          flipY={settings.flipY}
          showPowerPoints={settings.showPowerPoints}
        />

        {/* Shutter Flash */}
        {shutterFlash && <div className="shutter-flash" aria-hidden="true" />}

        {/* Toast Notification */}
        {toast && (
          <div className="hud-toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        {/* TOP HUD BAR */}
        <header
          className={`top-hud ${hudMinimal ? 'hud-hidden' : ''}`}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="top-hud-left">
            <div className="mode-switch" role="group" aria-label="Viewfinder mode">
              <button
                type="button"
                id="mode-camera-btn"
                className={`mode-pill ${mode === 'camera' ? 'active' : ''}`}
                onClick={() => setMode('camera')}
              >
                <Camera size={14} />
                <span>Live</span>
              </button>
              <button
                type="button"
                id="mode-practice-btn"
                className={`mode-pill ${mode === 'practice' ? 'active' : ''}`}
                onClick={() => setMode('practice')}
              >
                <ImageIcon size={14} />
                <span>Practice</span>
              </button>
            </div>

            <button
              type="button"
              id="aspect-ratio-btn"
              className="hud-chip mono-chip"
              onClick={handleCycleAspectRatio}
              title="Cycle aspect ratio mask"
            >
              {settings.aspectRatio.toUpperCase()}
            </button>
          </div>

          <div className="top-hud-right">
            <button
              type="button"
              id="suggest-guide-btn"
              className="hud-chip accent-chip"
              onClick={() => setRecommenderOpen(true)}
            >
              <Compass size={15} />
              <span>Suggest</span>
            </button>

            <button
              type="button"
              id="guide-settings-btn"
              className="hud-icon-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="Guide display settings"
            >
              <Sliders size={17} />
            </button>
          </div>
        </header>

        {/* FLOATING ON-SCREEN COMPOSITION TIP & QUICK FLIP */}
        {!hudMinimal && settings.showLiveTip && settings.guideId !== 'none' && (
          <div
            className="live-tip-banner"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="live-tip-content">
              <div className="live-tip-head">
                <span className="live-tip-title">{activeGuide.name}</span>
                {mode === 'practice' && (
                  <span className="practice-badge">{activeScene.name}</span>
                )}
              </div>
              <p className="live-tip-text">
                {mode === 'practice' && cameraError
                  ? activeGuide.liveTip
                  : activeGuide.liveTip}
              </p>
            </div>

            {activeGuide.supportsFlip && (
              <div className="inline-flip-controls">
                <button
                  type="button"
                  className={`mini-icon-btn ${settings.flipX ? 'active' : ''}`}
                  onClick={() => updateSettings({ flipX: !settings.flipX })}
                  aria-label="Flip guide horizontally"
                  title="Flip horizontally"
                >
                  <FlipHorizontal size={15} />
                </button>
                <button
                  type="button"
                  className={`mini-icon-btn ${settings.flipY ? 'active' : ''}`}
                  onClick={() => updateSettings({ flipY: !settings.flipY })}
                  aria-label="Flip guide vertically"
                  title="Flip vertically"
                >
                  <FlipVertical size={15} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* PRACTICE MODE ZOOM SLIDER (right edge or above deck) */}
        {!hudMinimal && mode === 'practice' && (
          <div
            className="practice-zoom-bar"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <ZoomIn size={14} className="accent-icon" />
            <input
              type="range"
              min={1}
              max={2.2}
              step={0.02}
              value={practiceZoom}
              onChange={(e) => setPracticeZoom(parseFloat(e.target.value))}
              aria-label="Practice scene zoom"
              className="mini-zoom-slider"
            />
            <span className="mono-zoom">{practiceZoom.toFixed(1)}x</span>
            <span className="drag-hint">Drag frame to practice</span>
          </div>
        )}

        {/* BOTTOM CAMERA DECK */}
        <section
          className={`bottom-deck ${hudMinimal ? 'hud-hidden' : ''}`}
          aria-label="Composition techniques and camera controls"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {/* Prebuilt Composition Techniques Carousel */}
          <div className="guide-carousel" role="listbox" aria-label="Composition guides">
            {GUIDES.map((guide) => {
              const isActive = settings.guideId === guide.id;
              return (
                <button
                  key={guide.id}
                  id={`guide-btn-${guide.id}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`guide-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectGuide(guide.id)}
                >
                  <GuideMiniIcon guideId={guide.id} active={isActive} />
                  <span>{guide.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Primary Camera Controls Row */}
          <div className="shutter-row">
            {/* Gallery Button */}
            <button
              type="button"
              id="open-gallery-btn"
              className="gallery-thumb-btn"
              onClick={() => setGalleryOpen(true)}
              aria-label={`Open gallery (${photos.length} ${photos.length === 1 ? 'photo' : 'photos'})`}
            >
              {photos[0] ? (
                <img src={photos[0].dataUrl} alt="Latest capture" />
              ) : (
                <Images size={20} />
              )}
              {photos.length > 0 && <span className="thumb-count">{photos.length}</span>}
            </button>

            {/* Mechanical Shutter Button */}
            <button
              type="button"
              id="shutter-btn"
              className="shutter-btn"
              onClick={handleCapture}
              aria-label="Capture photo"
            >
              <span className="shutter-inner" />
            </button>

            {/* Flip Camera (Live) OR Switch Practice Scene (Practice) */}
            {mode === 'camera' ? (
              <button
                type="button"
                id="flip-camera-btn"
                className="secondary-circle-btn"
                onClick={() =>
                  setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                }
                aria-label="Switch front or rear camera"
                title="Switch camera"
              >
                <RefreshCw size={20} />
              </button>
            ) : (
              <button
                type="button"
                id="next-scene-btn"
                className="secondary-circle-btn"
                onClick={handleCyclePracticeScene}
                aria-label="Switch practice scene"
                title="Next practice scene"
              >
                <Sparkles size={20} />
              </button>
            )}
          </div>
        </section>
      </main>

      {/* Modals & Sheets */}
      <SceneRecommenderSheet
        isOpen={recommenderOpen}
        activeGuideId={settings.guideId}
        onSelectGuide={(id) => {
          handleSelectGuide(id);
          showToast(`Applied ${getGuideById(id).name}`);
        }}
        onClose={() => setRecommenderOpen(false)}
      />

      <GuideSettingsPopover
        isOpen={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <GalleryModal
        isOpen={galleryOpen}
        photos={photos}
        onDelete={handleDeletePhoto}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
}

export default App;
