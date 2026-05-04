export type MissionPhase = 
  | 'prelaunch'
  | 'launch'
  | 'earth_orbit'
  | 'tli'
  | 'translunar'
  | 'lunar_flyby'
  | 'return'
  | 'reentry';

export interface MissionPhaseData {
  id: MissionPhase;
  label: string;
  description: string;
  startTime: number; // hours from launch
  endTime: number;
  color: string;
  icon: string;
}

export interface TelemetryData {
  missionElapsedTime: number; // hours
  position: { x: number; y: number; z: number };
  velocity: number; // km/s
  altitude: number; // km above Earth
  distanceFromEarth: number; // km
  distanceFromMoon: number; // km
  fuelRemaining: number; // percentage
  temperature: number; // celsius
  signalDelay: number; // seconds
  phase: MissionPhase;
  g_force: number;
}

export interface CameraMode {
  id: 'free' | 'follow' | 'earth' | 'moon';
  label: string;
  icon: string;
}

export interface TrajectoryPoint {
  time: number; // hours from launch
  position: [number, number, number]; // Three.js coords (scaled)
  realPosition: { x: number; y: number; z: number }; // km from Earth center
  velocity: number; // km/s
  phase: MissionPhase;
}
