# 🚀 Artemis II Mission Dashboard

A production-ready, interactive 3D visualization of NASA's Artemis II lunar mission. Built as a hackathon-grade demo with NASA mission control aesthetics and Apple-style 3D UI.

![Artemis II Dashboard](./preview.png)

## 🌌 Features

- **Full 3D Earth–Moon System** — Procedurally textured Earth with atmosphere glow, realistic Moon with craters, rendered in Three.js via React Three Fiber
- **Live Trajectory Simulation** — Free-return trajectory computed via orbital mechanics (Kepler equations, Hohmann transfer, hyperbolic flyby)
- **Spacecraft Tracking** — Real-time position (x,y,z), velocity, altitude, distance from Earth/Moon, G-force, signal delay
- **Mission Phases** — Launch → Earth Orbit → TLI Burn → Translunar Coast → Lunar Flyby → Return → Reentry
- **Telemetry Dashboard** — Glassmorphism UI panels with live simulated data
- **Timeline Scrubber** — Scrub through 240h mission with variable playback speed (1x–500x)
- **4 Camera Modes** — Free orbit, Follow spacecraft, Earth-centered, Moon-centered
- **NASA API Integration** — APOD, Near-Earth Object feed via NASA Open APIs
- **Stars + Milky Way** — 8,000 procedural stars with color temperature variation

## 🧮 Architecture

```
artemis-ii/
├── app/
│   ├── layout.tsx          # Root layout (fonts, meta, CSS overlay effects)
│   ├── page.tsx            # Main page (dynamic 3D import, dashboard overlay)
│   ├── globals.css         # Scanline/CRT effects, glass morphism, custom scrollbars
│   └── api/
│       └── mission/        # NASA API proxy endpoint
│           └── route.ts
│
├── components/
│   ├── 3d/
│   │   ├── Scene.tsx       # Canvas setup, lights, camera controller, simulation tick
│   │   ├── Earth.tsx       # Procedural Earth texture (canvas API), atmosphere glow
│   │   ├── Moon.tsx        # Procedural Moon with craters, synced to orbital position
│   │   ├── Spacecraft.tsx  # Orion MPCV model (geometry primitives), engine glow
│   │   ├── Trajectory.tsx  # Colored path lines by phase, waypoint markers
│   │   ├── Stars.tsx       # 8k stars + Milky Way band (AdditiveBlending)
│   │   └── Labels.tsx      # HTML overlays via @react-three/drei Html
│   │
│   └── ui/
│       ├── Dashboard.tsx       # Main layout wrapper for all panels
│       ├── TelemetryPanel.tsx  # Live telemetry data panel
│       ├── MissionPhases.tsx   # Phase list with progress indicators
│       ├── TimelineSlider.tsx  # Scrubber + playback controls + speed selector
│       ├── CameraControls.tsx  # Camera mode switcher + view toggles
│       └── CrewPanel.tsx       # Crew manifest display
│
├── lib/
│   ├── orbit/
│   │   └── trajectory.ts   # Orbital mechanics engine
│   │       # - Kepler's equations for parking orbit
│   │       # - TLI burn velocity computation
│   │       # - Bezier curve free-return trajectory
│   │       # - Hyperbolic lunar flyby arc
│   │       # - Moon position (circular orbit)
│   │       # - Full telemetry computation
│   │
│   ├── data/
│   │   └── nasaApi.ts      # NASA API integration (APOD, NEO), mission profile
│   │
│   └── store.ts            # Zustand state (time, camera mode, playback, telemetry)
│
└── types/
    └── mission.ts          # TypeScript interfaces
```

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Styling | TailwindCSS + custom CSS |
| 3D Engine | Three.js + React Three Fiber |
| 3D Helpers | @react-three/drei |
| State | Zustand |
| Animation | Framer Motion |
| Fonts | Orbitron + Share Tech Mono |
| APIs | NASA Open APIs (APOD, NEO) |

## ⚡ Quick Start

### 1. Install dependencies
```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Configure NASA API (optional)
```bash
cp .env.local.example .env.local
# Edit .env.local and add your NASA API key from https://api.nasa.gov/
# DEMO_KEY works but has rate limits (30/hour, 50/day)
```

### 3. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### 4. Build for production
```bash
npm run build
npm start
```

## 🎮 Controls

| Control | Action |
|---------|--------|
| Mouse drag (free mode) | Rotate camera |
| Scroll | Zoom in/out |
| ▶/⏸ button | Play/pause simulation |
| Timeline slider | Scrub to any mission time |
| Phase buttons | Jump to mission phases |
| Speed buttons | 1x → 500x playback speed |
| Camera modes | Free / Follow / Earth / Moon |
| Overlay toggles | Show/hide trajectory, labels, grid |

## 🧮 Orbital Mechanics

The trajectory simulation uses:

1. **Launch ascent** — Parametric arc from KSC to 190km parking orbit
2. **Parking orbit** — Circular Keplerian orbit: `v = √(μ/r)`, period ~88 min
3. **TLI Burn** — Accelerates to near-escape velocity: `v_escape = √(2μ/r)`
4. **Translunar coast** — Quadratic Bézier curve from Earth to Moon approach, velocity computed from vis-viva: `v = √(μ(2/r - 1/a))`
5. **Lunar flyby** — Hyperbolic arc around Moon at perilune 9,261 km (Artemis II spec)
6. **Return** — Free-return Bézier trajectory from Moon back to Earth
7. **Reentry** — Descent arc to Pacific Ocean splashdown at 40,000 km/h

Moon position computed as circular orbit with 27.3-day period and 5° inclination.

## 🚀 Deployment

Deploy to Vercel (recommended):

```bash
npx vercel deploy
```

Or any platform supporting Node.js 18+.

## 📡 NASA Data Sources

- **Mission Profile**: Based on official [NASA Artemis II fact sheet](https://www.nasa.gov/artemis/artemis-2/)
- **APOD API**: `https://api.nasa.gov/planetary/apod`
- **NEO Feed**: `https://api.nasa.gov/neo/rest/v1/feed`
- **Trajectory**: Approximated from published free-return trajectory parameters (perilune 9,261 km, max distance ~370,000 km, duration 10 days)

## 🎨 Design System

- **Primary**: `#00E5FF` (Artemis Cyan)
- **Accent**: `#FF6B35` (Engine Orange)
- **Warning**: `#FFB800` (Lunar Gold)
- **Background**: `#010408` (Deep Space)
- **Panels**: Glassmorphism + dark blur
- **Typography**: Orbitron (display) + Share Tech Mono (data)
- **Effects**: Scanlines, CRT vignette, additive star blending

---

Built for hackathon demo. Not affiliated with NASA. Mission parameters based on publicly available Artemis II data.
