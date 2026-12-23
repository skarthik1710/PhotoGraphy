import React, { useState } from 'react';
import { Check, Compass, Sparkles, X } from 'lucide-react';
import { getGuideById, SCENE_RECOMMENDATIONS } from '../data/guides';
import type { GuideId, SceneCategoryId } from '../types/composition';
import { GuideMiniIcon } from './CompositionOverlay';

interface SceneRecommenderSheetProps {
  isOpen: boolean;
  activeGuideId: GuideId;
  onSelectGuide: (guideId: GuideId) => void;
  onClose: () => void;
}

export const SceneRecommenderSheet: React.FC<SceneRecommenderSheetProps> = ({
  isOpen,
  activeGuideId,
  onSelectGuide,
  onClose,
}) => {
  const [selectedScene, setSelectedScene] = useState<SceneCategoryId>('street');

  if (!isOpen) return null;

  const scene =
    SCENE_RECOMMENDATIONS.find((s) => s.id === selectedScene) ?? SCENE_RECOMMENDATIONS[0];

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Composition Technique Recommender" onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="sheet-header">
          <div className="sheet-title-group">
            <Compass size={18} className="accent-icon" />
            <div>
              <h2>Suggest a Composition</h2>
              <p>Pick your scene to get the best on-screen guide</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn-subtle"
            onClick={onClose}
            aria-label="Close recommender"
          >
            <X size={20} />
          </button>
        </div>

        <div className="scene-pill-grid" role="tablist" aria-label="Scene categories">
          {SCENE_RECOMMENDATIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selectedScene === item.id}
              className={`scene-pill ${selectedScene === item.id ? 'active' : ''}`}
              onClick={() => setSelectedScene(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="scene-recs-list">
          {scene.recommendedGuides.map((rec, index) => {
            const guide = getGuideById(rec.guideId);
            const isCurrent = activeGuideId === rec.guideId;
            return (
              <button
                key={rec.guideId}
                type="button"
                className={`rec-card ${isCurrent ? 'active' : ''}`}
                onClick={() => {
                  onSelectGuide(rec.guideId);
                  onClose();
                }}
              >
                <div className="rec-icon-box">
                  <GuideMiniIcon guideId={rec.guideId} active={isCurrent} />
                </div>
                <div className="rec-copy">
                  <div className="rec-title-row">
                    <span className="rec-name">{guide.name}</span>
                    {index === 0 && <span className="rec-top-tag">Best Match</span>}
                  </div>
                  <p className="rec-reason">{rec.reason}</p>
                </div>
                <div className="rec-action">
                  {isCurrent ? <Check size={16} /> : <span>Apply</span>}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pro-tip-bar">
          <Sparkles size={15} className="accent-icon" />
          <span>
            <strong>Field Tip:</strong> {scene.proTip}
          </span>
        </div>
      </div>
    </div>
  );
};
