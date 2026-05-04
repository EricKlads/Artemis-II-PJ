import type { TrajectoryPoint, MissionPhase, MissionPhaseData } from '@/types/mission';

// ─── Constants ────────────────────────────────────────────────────────────────
const EARTH_RADIUS_KM = 6371;
const MOON_RADIUS_KM = 1737.4;
const EARTH_MOON_DISTANCE_KM = 384400;
const MU_EARTH = 398600.4418; // km³/s²
const MU_MOON = 4902.8;       // km³/s²

// Scale for Three.js visualization (1 unit = X km)
export const SCALE = 1 / 2000; // 1 unit = 2000 km
export const EARTH_RADIUS = EARTH_RADIUS_KM * SCALE;
export const MOON_RADIUS = MOON_RADIUS_KM * SCALE;
export const EARTH_MOON_DISTANCE = EARTH_MOON_DISTANCE_KM * SCALE;

// ─── Mission Phases ───────────────────────────────────────────────────────────
export const MISSION_PHASES: MissionPhaseData[] = [
  {
    id: 'prelaunch',
    label: 'Pre-Launch',
    description: 'Systems check at Kennedy Space Center, FL',
    startTime: -2,
    endTime: 0,
    color: '#64748b',
    icon: '🔧',
  },
  {
    id: 'launch',
    label: 'Launch & Ascent',
    description: 'SLS rocket lifts off, first stage separation',
    startTime: 0,
    endTime: 0.5,
    color: '#FF6B35',
    icon: '🚀',
  },
  {
    id: 'earth_orbit',
    label: 'Earth Orbit',
    description: 'Parking orbit at ~190 km altitude for systems checkout',
    startTime: 0.5,
    endTime: 1.5,
    color: '#0B84FF',
    icon: '🌍',
  },
  {
    id: 'tli',
    label: 'Trans-Lunar Injection',
    description: 'RL-10 engine burn sends crew toward the Moon',
    startTime: 1.5,
    endTime: 2.5,
    color: '#00E5FF',
    icon: '⚡',
  },
  {
    id: 'translunar',
    label: 'Translunar Coast',
    description: 'Free-return trajectory coast phase, ~372,000 km',
    startTime: 2.5,
    endTime: 120,
    color: '#8B5CF6',
    icon: '🛸',
  },
  {
    id: 'lunar_flyby',
    label: 'Lunar Flyby',
    description: 'Closest approach at ~9,261 km above lunar surface',
    startTime: 120,
    endTime: 130,
    color: '#FFB800',
    icon: '🌕',
  },
  {
    id: 'return',
    label: 'Return Coast',
    description: 'Free-return trajectory back toward Earth',
    startTime: 130,
    endTime: 238,
    color: '#10B981',
    icon: '↩️',
  },
  {
    id: 'reentry',
    label: 'Reentry & Splashdown',
    description: 'Orion capsule reentry at 40,000 km/h, Pacific Ocean splashdown',
    startTime: 238,
    endTime: 240,
    color: '#EF4444',
    icon: '🔥',
  },
];

export const TOTAL_MISSION_HOURS = 240;

// ─── Trajectory Calculation ───────────────────────────────────────────────────

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.clamp(t, 0, 1);
}

// Extend Math for clamp
declare global {
  interface Math {
    clamp: (value: number, min: number, max: number) => number;
  }
}
Math.clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Moon position at time t (Moon orbits Earth in ~27.3 days, simplified circular)
 */
export function getMoonPosition(tHours: number): [number, number, number] {
  const moonPeriodHours = 27.3 * 24;
  const angle = (tHours / moonPeriodHours) * Math.PI * 2;
  return [
    Math.cos(angle) * EARTH_MOON_DISTANCE,
    Math.sin(angle * 0.1) * EARTH_MOON_DISTANCE * 0.05, // slight inclination
    Math.sin(angle) * EARTH_MOON_DISTANCE,
  ];
}

export function getMoonPositionKm(tHours: number): { x: number; y: number; z: number } {
  const moonPeriodHours = 27.3 * 24;
  const angle = (tHours / moonPeriodHours) * Math.PI * 2;
  return {
    x: Math.cos(angle) * EARTH_MOON_DISTANCE_KM,
    y: Math.sin(angle * 0.1) * EARTH_MOON_DISTANCE_KM * 0.05,
    z: Math.sin(angle) * EARTH_MOON_DISTANCE_KM,
  };
}

/**
 * Compute spacecraft trajectory using a piecewise parametric model
 * Approximates Artemis II free-return trajectory
 */
export function computeTrajectoryPoint(tHours: number): {
  position: [number, number, number];
  realPosition: { x: number; y: number; z: number };
  velocity: number;
  phase: MissionPhase;
} {
  const moonPos = getMoonPosition(tHours);
  const moonPosKm = getMoonPositionKm(tHours);

  // ─── Phase: Launch (0 – 0.5h) ──────────────────────────────────────────────
  if (tHours <= 0) {
    const r = EARTH_RADIUS + 0.0001;
    return {
      position: [r, 0, 0],
      realPosition: { x: EARTH_RADIUS_KM + 0.1, y: 0, z: 0 },
      velocity: 0,
      phase: 'prelaunch',
    };
  }

  if (tHours <= 0.5) {
    const t = tHours / 0.5;
    const altitudeKm = lerp(0, 190, t);
    const r = (EARTH_RADIUS_KM + altitudeKm) * SCALE;
    // Launch trajectory is roughly vertical then curved eastward
    const angle = lerp(0, Math.PI * 0.1, t);
    const vOrbit = Math.sqrt(MU_EARTH / (EARTH_RADIUS_KM + altitudeKm));
    return {
      position: [r * Math.cos(angle), r * Math.sin(angle * 0.5), r * Math.sin(angle) * 0.3],
      realPosition: {
        x: (EARTH_RADIUS_KM + altitudeKm) * Math.cos(angle),
        y: (EARTH_RADIUS_KM + altitudeKm) * Math.sin(angle * 0.5),
        z: (EARTH_RADIUS_KM + altitudeKm) * Math.sin(angle) * 0.3,
      },
      velocity: lerp(0, vOrbit, t),
      phase: 'launch',
    };
  }

  // ─── Phase: Earth Parking Orbit (0.5 – 1.5h) ───────────────────────────────
  if (tHours <= 1.5) {
    const t = (tHours - 0.5) / 1.0;
    const altKm = 190;
    const r = (EARTH_RADIUS_KM + altKm) * SCALE;
    // Circular orbit period at 190km ~88 min, so in 1h we do ~0.68 orbits
    const orbitalPeriodH = (2 * Math.PI * (EARTH_RADIUS_KM + altKm)) / (Math.sqrt(MU_EARTH / (EARTH_RADIUS_KM + altKm)) * 3600);
    const angle = (t / orbitalPeriodH) * Math.PI * 2 + 0.1;
    const v = Math.sqrt(MU_EARTH / (EARTH_RADIUS_KM + altKm));
    return {
      position: [r * Math.cos(angle), r * Math.sin(angle) * 0.1, r * Math.sin(angle)],
      realPosition: {
        x: (EARTH_RADIUS_KM + altKm) * Math.cos(angle),
        y: (EARTH_RADIUS_KM + altKm) * Math.sin(angle) * 0.1,
        z: (EARTH_RADIUS_KM + altKm) * Math.sin(angle),
      },
      velocity: v,
      phase: 'earth_orbit',
    };
  }

  // ─── Phase: TLI Burn (1.5 – 2.5h) ──────────────────────────────────────────
  if (tHours <= 2.5) {
    const t = (tHours - 1.5) / 1.0;
    const altStart = 190;
    const altEnd = 800;
    const altKm = lerp(altStart, altEnd, t);
    const r = (EARTH_RADIUS_KM + altKm) * SCALE;
    const angle = lerp(0.1 + (1.0 / 1.5) * Math.PI * 2, Math.PI * 0.05, t);
    const vCirc = Math.sqrt(MU_EARTH / (EARTH_RADIUS_KM + altKm));
    const vEscape = Math.sqrt(2 * MU_EARTH / (EARTH_RADIUS_KM + altKm));
    const v = lerp(vCirc, vEscape * 0.97, t);
    return {
      position: [r * Math.cos(angle), r * Math.sin(angle * 0.2), r * Math.sin(angle)],
      realPosition: {
        x: (EARTH_RADIUS_KM + altKm) * Math.cos(angle),
        y: (EARTH_RADIUS_KM + altKm) * Math.sin(angle * 0.2),
        z: (EARTH_RADIUS_KM + altKm) * Math.sin(angle),
      },
      velocity: v,
      phase: 'tli',
    };
  }

  // ─── Phase: Translunar Coast (2.5 – 120h) ───────────────────────────────────
  if (tHours <= 120) {
    const t = (tHours - 2.5) / (120 - 2.5);
    
    // Interpolate from ~800km above Earth toward Moon
    const startR = (EARTH_RADIUS_KM + 800) * SCALE;
    // Approach the Moon position at t=120
    const moonAt120 = getMoonPosition(120);
    
    // Free-return trajectory: slight curve around the Moon
    // Parametric path using a bezier-like curve
    const controlX = moonAt120[0] * 0.3;
    const controlZ = moonAt120[2] * 0.3 + EARTH_MOON_DISTANCE * 0.2;
    
    // Quadratic bezier: B(t) = (1-t)²P0 + 2(1-t)t·P1 + t²P2
    const p0 = [startR, 0, startR * 0.1];
    const p1 = [controlX, EARTH_MOON_DISTANCE * 0.02, controlZ];
    const p2 = [moonAt120[0] * 0.98, moonAt120[1] * 0.98, moonAt120[2] * 0.98];
    
    const inv = 1 - t;
    const x = inv * inv * p0[0] + 2 * inv * t * p1[0] + t * t * p2[0];
    const y = inv * inv * p0[1] + 2 * inv * t * p1[1] + t * t * p2[1];
    const z = inv * inv * p0[2] + 2 * inv * t * p1[2] + t * t * p2[2];
    
    // Velocity decreases as it climbs out of Earth's gravity well
    const distFromEarth = Math.sqrt(x * x + y * y + z * z) / SCALE;
    const v = Math.sqrt(Math.max(0, 2 * MU_EARTH / distFromEarth - MU_EARTH / (300000)));
    
    return {
      position: [x, y, z],
      realPosition: { x: x / SCALE, y: y / SCALE, z: z / SCALE },
      velocity: Math.max(0.8, v),
      phase: 'translunar',
    };
  }

  // ─── Phase: Lunar Flyby (120 – 130h) ─────────────────────────────────────────
  if (tHours <= 130) {
    const t = (tHours - 120) / 10;
    const moonNow = getMoonPosition(tHours);
    const moonNowKm = getMoonPositionKm(tHours);
    
    // Hyperbolic trajectory around Moon at closest approach ~9,261 km
    const perilune = (MOON_RADIUS_KM + 9261) * SCALE;
    
    // Fly around Moon on a curved arc
    const flybyAngle = lerp(-Math.PI * 0.8, Math.PI * 0.8, t);
    const flybyR = perilune + Math.abs(Math.sin(flybyAngle)) * perilune * 3;
    
    const x = moonNow[0] + flybyR * Math.cos(flybyAngle);
    const y = moonNow[1] + flybyR * Math.sin(flybyAngle) * 0.2;
    const z = moonNow[2] + flybyR * Math.sin(flybyAngle);
    
    const v = Math.sqrt(MU_MOON / perilune * SCALE) * 3;
    
    return {
      position: [x, y, z],
      realPosition: {
        x: moonNowKm.x + (x - moonNow[0]) / SCALE,
        y: moonNowKm.y + (y - moonNow[1]) / SCALE,
        z: moonNowKm.z + (z - moonNow[2]) / SCALE,
      },
      velocity: Math.max(1.5, v),
      phase: 'lunar_flyby',
    };
  }

  // ─── Phase: Return (130 – 238h) ───────────────────────────────────────────
  if (tHours <= 238) {
    const t = (tHours - 130) / (238 - 130);
    
    const moonAt130 = getMoonPosition(130);
    
    // Return trajectory: curve back toward Earth from Moon
    const earthTarget = [(EARTH_RADIUS_KM + 100) * SCALE * 0.5, 0, -(EARTH_RADIUS_KM + 100) * SCALE * 0.5];
    
    // Control point for return curve
    const ctrl = [
      moonAt130[0] * 0.4 + earthTarget[0] * 0.3,
      moonAt130[1] * 0.1,
      moonAt130[2] * 0.6 - EARTH_MOON_DISTANCE * 0.1,
    ];
    
    const p0 = [moonAt130[0] * 0.9, moonAt130[1], moonAt130[2] * 0.9];
    
    const inv = 1 - t;
    const x = inv * inv * p0[0] + 2 * inv * t * ctrl[0] + t * t * earthTarget[0];
    const y = inv * inv * p0[1] + 2 * inv * t * ctrl[1] + t * t * 0;
    const z = inv * inv * p0[2] + 2 * inv * t * ctrl[2] + t * t * earthTarget[2];
    
    const distFromEarth = Math.sqrt(x * x + y * y + z * z) / SCALE;
    const v = Math.sqrt(2 * MU_EARTH / Math.max(distFromEarth, EARTH_RADIUS_KM));
    
    return {
      position: [x, y, z],
      realPosition: { x: x / SCALE, y: y / SCALE, z: z / SCALE },
      velocity: Math.min(12, Math.max(0.9, v)),
      phase: 'return',
    };
  }

  // ─── Phase: Reentry (238 – 240h) ─────────────────────────────────────────
  {
    const t = (tHours - 238) / 2;
    const r = lerp((EARTH_RADIUS_KM + 100) * SCALE * 0.5, EARTH_RADIUS * 1.01, t);
    const angle = lerp(Math.PI * 0.75, Math.PI * 0.5, t);
    const v = lerp(11, 0, t);
    return {
      position: [r * Math.cos(angle), r * Math.sin(angle * 0.1), -r * Math.sin(angle)],
      realPosition: {
        x: (r / SCALE) * Math.cos(angle),
        y: (r / SCALE) * Math.sin(angle * 0.1),
        z: -(r / SCALE) * Math.sin(angle),
      },
      velocity: v,
      phase: 'reentry',
    };
  }
}

/**
 * Pre-compute full trajectory for rendering the orbit path
 */
export function computeFullTrajectory(steps = 500): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TOTAL_MISSION_HOURS;
    const data = computeTrajectoryPoint(t);
    points.push({
      time: t,
      ...data,
    });
  }
  return points;
}

/**
 * Get telemetry-style data at time t
 */
export function getTelemetry(tHours: number) {
  const data = computeTrajectoryPoint(tHours);
  const moonPosKm = getMoonPositionKm(tHours);

  const { realPosition } = data;
  const distFromEarth = Math.sqrt(
    realPosition.x ** 2 + realPosition.y ** 2 + realPosition.z ** 2
  );
  const distFromMoon = Math.sqrt(
    (realPosition.x - moonPosKm.x) ** 2 +
    (realPosition.y - moonPosKm.y) ** 2 +
    (realPosition.z - moonPosKm.z) ** 2
  );
  const altitude = Math.max(0, distFromEarth - EARTH_RADIUS_KM);

  // Signal delay: distance from Earth / speed of light
  const signalDelay = distFromEarth / 299792;

  // G-force (approximate, highest during launch and reentry)
  let g = 1.0;
  if (data.phase === 'launch') g = 3.0;
  else if (data.phase === 'tli') g = 2.5;
  else if (data.phase === 'reentry') g = 8.0;
  else if (data.phase === 'translunar' || data.phase === 'return') g = 0.0;

  // Fuel (approximate)
  let fuel = 100;
  if (tHours > 0) fuel = Math.max(15, 100 - (tHours / TOTAL_MISSION_HOURS) * 85);

  // Temperature (simplified)
  let temp = 20;
  if (data.phase === 'reentry') temp = 2760;
  else if (data.phase === 'launch') temp = 300;

  return {
    missionElapsedTime: tHours,
    position: realPosition,
    velocity: data.velocity,
    altitude,
    distanceFromEarth: distFromEarth,
    distanceFromMoon: distFromMoon,
    fuelRemaining: fuel,
    temperature: temp,
    signalDelay,
    phase: data.phase,
    g_force: g,
    threePosition: data.position,
  };
}

export function getCurrentPhase(tHours: number): MissionPhaseData {
  for (const phase of [...MISSION_PHASES].reverse()) {
    if (tHours >= phase.startTime) return phase;
  }
  return MISSION_PHASES[0];
}
