# FrameCraft — Mobile Photography Composition Camera (PWA)

An adaptive, mobile-first Progressive Web App (PWA) camera viewfinder that overlays mathematically accurate photography composition guides onto your live mobile camera (or built-in practice scenes) so you can frame shots with confidence and practice anywhere.

## Features

- **9 Prebuilt Composition Techniques**:
  - **Rule of Thirds** with power-point intersection markers
  - **Golden Ratio (Phi Grid)** (`1 : 0.618 : 1`)
  - **Fibonacci Spiral (Golden Spiral)** — orientation-aware for both portrait and landscape viewports, with horizontal/vertical flip controls
  - **Golden Triangles** with exact 90° reciprocal projections and flip support
  - **Leading Lines** converging perspective rays + horizon guide
  - **Center Symmetry** with crosshair, balance ticks, and center reticle
  - **Diagonal Method** (true 45° Westhoff corner diagonals)
  - **Dynamic Symmetry** (Baroque & Sinister diagonals + all 4 perpendicular reciprocals)
  - **Frame in Frame** nested framing brackets
- **Adaptive Screen & Aspect Ratio Masks**:
  - Dynamically adapts to any mobile screen size and portrait/landscape orientation via `ResizeObserver`
  - Built-in letterbox/pillarbox crop masks for `FULL`, `4:3`, `3:2`, `16:9`, `1:1`, `9:16`, and `2.35:1` Cinema
- **Scene-Based Technique Recommender**:
  - Pick what you're shooting (*Portrait, Landscape, Street, Architecture, Minimal/Product, Motion & Action*) for tailored composition suggestions and field tips
- **Practice Mode & Local Review Gallery**:
  - Pan and zoom built-in practice photography scenes when testing without a camera
  - Capture photos into local on-device IndexedDB storage, then inspect them in the **Practice Gallery** with toggleable post-capture composition overlays (or test alternative guides over any saved shot)
- **Overlay Customization**:
  - Adjustable line opacity, 5 optical HUD colors, power-point toggle, on-screen coaching tips, and optional guide burn-in on capture
- **Installable PWA**:
  - Includes web app manifest, custom icon, safe-area viewport support, and offline service worker

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

> **Tip for Mobile Testing**: Mobile browsers require **HTTPS** (or `localhost`) to access the live camera (`navigator.mediaDevices.getUserMedia`). Deploy the `dist/` folder to any HTTPS host (such as GitHub Pages, Vercel, Netlify, or Cloud Run), open it on your phone, and tap **Add to Home Screen** to use it as a full-screen camera app.
