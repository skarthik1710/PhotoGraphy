export type GuideId =
  | 'thirds'
  | 'golden-ratio'
  | 'fibonacci'
  | 'golden-triangles'
  | 'leading-lines'
  | 'symmetry'
  | 'diagonals'
  | 'dynamic-symmetry'
  | 'center-frame'
  | 'none';

export type AspectRatioId = 'full' | '4:3' | '3:2' | '16:9' | '1:1' | '9:16' | '2.35:1';

export type SceneCategoryId =
  | 'portrait'
  | 'landscape'
  | 'architecture'
  | 'street'
  | 'minimal'
  | 'action';

export interface GuideDefinition {
  id: GuideId;
  name: string;
  shortName: string;
  tagline: string;
  liveTip: string;
  bestFor: string[];
  supportsFlip: boolean;
  supportsRotate?: boolean;
}

export interface AspectRatioOption {
  id: AspectRatioId;
  label: string;
  /** Numeric ratio width / height when in landscape; automatically adapts to viewport orientation */
  ratio: number | null;
  description: string;
}

export interface SceneRecommendation {
  id: SceneCategoryId;
  label: string;
  description: string;
  recommendedGuides: {
    guideId: GuideId;
    reason: string;
  }[];
  proTip: string;
}

export interface PracticeScene {
  id: string;
  name: string;
  subtitle: string;
  imageUrl: string;
  suggestedGuide: GuideId;
  challenge: string;
}

export interface OverlaySettings {
  guideId: GuideId;
  aspectRatio: AspectRatioId;
  color: string;
  opacity: number;
  flipX: boolean;
  flipY: boolean;
  showPowerPoints: boolean;
  showLiveTip: boolean;
  burnGuideOnCapture: boolean;
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  timestamp: number;
  guideId: GuideId;
  aspectRatio: AspectRatioId;
  flipX: boolean;
  flipY: boolean;
  source: 'camera' | 'practice';
  burnedInGuide: boolean;
  width: number;
  height: number;
}
