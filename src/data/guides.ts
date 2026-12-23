import type {
  AspectRatioOption,
  GuideDefinition,
  PracticeScene,
  SceneRecommendation,
} from '../types/composition';
import streetSceneImg from '../assets/scenes/street.jpg';
import spiralSceneImg from '../assets/scenes/spiral.jpg';
import coastSceneImg from '../assets/scenes/coast.jpg';

export const OVERLAY_COLORS = [
  { id: 'white', label: 'Ivory White', value: '#f5f4f0' },
  { id: 'amber', label: 'Leica Gold', value: '#e5a93b' },
  { id: 'cyan', label: 'Optical Cyan', value: '#38bdf8' },
  { id: 'red', label: 'Ruby Red', value: '#f87171' },
  { id: 'green', label: 'Focus Green', value: '#4ade80' },
] as const;

export const GUIDES: GuideDefinition[] = [
  {
    id: 'thirds',
    name: 'Rule of Thirds',
    shortName: 'Thirds',
    tagline: 'Balanced off-center subject placement',
    liveTip: 'Align horizons on the upper or lower line and place key subjects at an intersection.',
    bestFor: ['Landscapes', 'Portraits', 'Everyday scenes'],
    supportsFlip: false,
  },
  {
    id: 'golden-ratio',
    name: 'Golden Ratio (Phi Grid)',
    shortName: 'Phi Grid',
    tagline: '1 : 0.618 : 1 refined natural harmony',
    liveTip: 'Tighter than thirds — anchor your focal point on the inner golden intersections.',
    bestFor: ['Portraits', 'Fine art', 'Editorial'],
    supportsFlip: false,
  },
  {
    id: 'fibonacci',
    name: 'Fibonacci Spiral',
    shortName: 'Spiral',
    tagline: 'Logarithmic curve guiding the eye inward',
    liveTip: 'Place the main subject in the tight spiral eye and let curves flow along the arc.',
    bestFor: ['Staircases', 'Portraits', 'Nature curves'],
    supportsFlip: true,
  },
  {
    id: 'golden-triangles',
    name: 'Golden Triangles',
    shortName: 'Triangles',
    tagline: 'Diagonal tension with 90° reciprocals',
    liveTip: 'Run strong diagonal edges along the main line and seat subjects at the two 90° junctions.',
    bestFor: ['Architecture', 'Action', 'Dynamic street'],
    supportsFlip: true,
  },
  {
    id: 'leading-lines',
    name: 'Leading Lines',
    shortName: 'Lines',
    tagline: 'Converging perspective into depth',
    liveTip: 'Aim roads, hallways, or railings along the rays toward the vanishing point.',
    bestFor: ['Street', 'Corridors', 'Bridges & Roads'],
    supportsFlip: true,
  },
  {
    id: 'symmetry',
    name: 'Center Symmetry',
    shortName: 'Symmetry',
    tagline: 'Mirror balance along central axes',
    liveTip: 'Center your subject on the crosshair and balance left/right visual weight equally.',
    bestFor: ['Architecture', 'Reflections', 'Minimalism'],
    supportsFlip: false,
  },
  {
    id: 'diagonals',
    name: 'Diagonal Method',
    shortName: 'Diagonals',
    tagline: '45° corner diagonals for visual energy',
    liveTip: 'Place eyes, focal details, or strong edges directly along the 45° corner lines.',
    bestFor: ['Close-ups', 'Portraits', 'Editorial'],
    supportsFlip: false,
  },
  {
    id: 'dynamic-symmetry',
    name: 'Dynamic Symmetry',
    shortName: 'Dynamic',
    tagline: 'Classical Baroque & Sinister armature',
    liveTip: 'Align multiple subjects or architectural angles along the intersecting armature lines.',
    bestFor: ['Multi-subject street', 'Cinema frames', 'Architecture'],
    supportsFlip: false,
  },
  {
    id: 'center-frame',
    name: 'Frame in Frame',
    shortName: 'Framing',
    tagline: 'Nested natural border safe zone',
    liveTip: 'Use doorways, windows, or foliage around the outer margin to frame your subject inside.',
    bestFor: ['Travel', 'Storytelling', 'Environmental portraits'],
    supportsFlip: false,
  },
  {
    id: 'none',
    name: 'Clean Viewfinder',
    shortName: 'Off',
    tagline: 'Unobstructed frame for final check',
    liveTip: 'View your scene without guides to judge tonal balance and edge distractions.',
    bestFor: ['Final check'],
    supportsFlip: false,
  },
];

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { id: 'full', label: 'FULL', ratio: null, description: 'Full mobile screen' },
  { id: '4:3', label: '4:3', ratio: 4 / 3, description: 'Classic mobile sensor' },
  { id: '3:2', label: '3:2', ratio: 3 / 2, description: '35mm DSLR standard' },
  { id: '16:9', label: '16:9', ratio: 16 / 9, description: 'Widescreen video / story' },
  { id: '1:1', label: '1:1', ratio: 1, description: 'Square medium format' },
  { id: '9:16', label: '9:16', ratio: 9 / 16, description: 'Vertical portrait' },
  { id: '2.35:1', label: '2.35:1', ratio: 2.35, description: 'Anamorphic cinema' },
];

export const SCENE_RECOMMENDATIONS: SceneRecommendation[] = [
  {
    id: 'portrait',
    label: 'Portrait',
    description: 'People, headshots & environmental portraits',
    recommendedGuides: [
      {
        guideId: 'golden-ratio',
        reason: 'Places the dominant eye naturally inside the tighter golden intersection.',
      },
      {
        guideId: 'thirds',
        reason: 'Classic eye-line placement on the upper third with breathing room in gaze direction.',
      },
      {
        guideId: 'fibonacci',
        reason: 'Curl the spiral eye onto the subject’s face while shoulders sweep along the arc.',
      },
    ],
    proTip: 'Leave extra negative space in the direction your subject is looking.',
  },
  {
    id: 'landscape',
    label: 'Landscape',
    description: 'Coasts, mountains, sunsets & horizons',
    recommendedGuides: [
      {
        guideId: 'thirds',
        reason: 'Keep the horizon off-center — lower third for dramatic skies, upper third for rich foregrounds.',
      },
      {
        guideId: 'golden-triangles',
        reason: 'Great for sloping cliffs, coastlines, or mountain ridges cutting diagonally across the frame.',
      },
      {
        guideId: 'leading-lines',
        reason: 'Use trails, rivers, or shorelines to pull the viewer toward distant peaks.',
      },
    ],
    proTip: 'Avoid cutting the frame in half unless shooting a mirror reflection on calm water.',
  },
  {
    id: 'street',
    label: 'Street',
    description: 'Alleys, candid moments & urban depth',
    recommendedGuides: [
      {
        guideId: 'leading-lines',
        reason: 'Align storefronts, curbs, and shadows toward a walking subject at the vanishing point.',
      },
      {
        guideId: 'dynamic-symmetry',
        reason: 'Balances multiple pedestrians and geometric shadows in busy urban frames.',
      },
      {
        guideId: 'center-frame',
        reason: 'Frame candid moments through arches, café windows, or subway doors.',
      },
    ],
    proTip: 'Lock your composition first, then wait for a subject to walk into the power point.',
  },
  {
    id: 'architecture',
    label: 'Architecture',
    description: 'Buildings, staircases, interiors & geometry',
    recommendedGuides: [
      {
        guideId: 'symmetry',
        reason: 'Locks vertical and horizontal axes for razor-sharp architectural balance.',
      },
      {
        guideId: 'fibonacci',
        reason: 'Ideal for spiral staircases, domes, and sweeping modernist curves.',
      },
      {
        guideId: 'golden-triangles',
        reason: 'Turns dramatic upward facades and roof diagonals into balanced triangles.',
      },
    ],
    proTip: 'Step half a pace left or right until vertical edges run parallel to the frame border.',
  },
  {
    id: 'minimal',
    label: 'Minimal / Product',
    description: 'Clean objects, food & negative space',
    recommendedGuides: [
      {
        guideId: 'golden-ratio',
        reason: 'Creates quiet visual tension with generous negative space around a single object.',
      },
      {
        guideId: 'symmetry',
        reason: 'Delivers bold, iconic overhead flat-lays and centered hero shots.',
      },
      {
        guideId: 'diagonals',
        reason: 'Arranges small details and shadows along energetic 45° lines.',
      },
    ],
    proTip: 'Scan all four corners of the frame before pressing the shutter to eliminate clutter.',
  },
  {
    id: 'action',
    label: 'Motion & Action',
    description: 'Sports, vehicles, pets & moving subjects',
    recommendedGuides: [
      {
        guideId: 'golden-triangles',
        reason: 'Diagonal lines amplify forward speed and kinetic tension.',
      },
      {
        guideId: 'thirds',
        reason: 'Place the moving subject on the trailing third so they move into open space.',
      },
      {
        guideId: 'diagonals',
        reason: 'Align body posture or motion trajectories with the 45° diagonal rails.',
      },
    ],
    proTip: 'Always give moving subjects room to travel into the frame rather than out of it.',
  },
];

export const PRACTICE_SCENES: PracticeScene[] = [
  {
    id: 'street',
    name: 'Golden Alley',
    subtitle: 'Street Perspective',
    imageUrl: streetSceneImg,
    suggestedGuide: 'leading-lines',
    challenge: 'Pan and zoom to align the cobblestone alley walls with Leading Lines and place the walker near the focal point.',
  },
  {
    id: 'spiral',
    name: 'Stone Helix',
    subtitle: 'Architectural Curve',
    imageUrl: spiralSceneImg,
    suggestedGuide: 'fibonacci',
    challenge: 'Flip the Fibonacci Spiral until the sweeping iron railing traces the golden arc into the staircase eye.',
  },
  {
    id: 'coast',
    name: 'Blue Hour Cliff',
    subtitle: 'Coastal Minimal',
    imageUrl: coastSceneImg,
    suggestedGuide: 'thirds',
    challenge: 'Try Rule of Thirds or Golden Triangles to anchor the lighthouse on a power point with the ocean horizon.',
  },
];

export function getGuideById(id: string): GuideDefinition {
  return GUIDES.find((g) => g.id === id) ?? GUIDES[0];
}
