import { create } from 'zustand';
import type { CameraMode, MissionPhase } from '@/types/mission';
import { getTelemetry, TOTAL_MISSION_HOURS } from '@/lib/orbit/trajectory';

interface MissionState {
  // Timeline
  currentTime: number; // hours from launch (0 to 240)
  isPlaying: boolean;
  playbackSpeed: number; // multiplier

  // Camera
  cameraMode: CameraMode['id'];

  // UI
  selectedPhase: MissionPhase | null;
  showTrajectory: boolean;
  showLabels: boolean;
  showGrid: boolean;

  // Telemetry
  telemetry: ReturnType<typeof getTelemetry>;

  // Actions
  setTime: (t: number) => void;
  setPlaying: (playing: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setCameraMode: (mode: CameraMode['id']) => void;
  setSelectedPhase: (phase: MissionPhase | null) => void;
  toggleTrajectory: () => void;
  toggleLabels: () => void;
  toggleGrid: () => void;
  tick: (deltaHours: number) => void;
  reset: () => void;
}

const INITIAL_TIME = 0;

export const useMissionStore = create<MissionState>((set, get) => ({
  currentTime: INITIAL_TIME,
  isPlaying: false,
  playbackSpeed: 50,
  cameraMode: 'free',
  selectedPhase: null,
  showTrajectory: true,
  showLabels: true,
  showGrid: false,
  telemetry: getTelemetry(INITIAL_TIME),

  setTime: (t: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_MISSION_HOURS, t));
    set({ currentTime: clamped, telemetry: getTelemetry(clamped) });
  },

  setPlaying: (playing: boolean) => set({ isPlaying: playing }),

  setPlaybackSpeed: (speed: number) => set({ playbackSpeed: speed }),

  setCameraMode: (mode: CameraMode['id']) => set({ cameraMode: mode }),

  setSelectedPhase: (phase: MissionPhase | null) => set({ selectedPhase: phase }),

  toggleTrajectory: () => set((state) => ({ showTrajectory: !state.showTrajectory })),
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

  tick: (deltaHours: number) => {
    const { currentTime, isPlaying, playbackSpeed } = get();
    if (!isPlaying) return;
    const newTime = currentTime + deltaHours * playbackSpeed;
    if (newTime >= TOTAL_MISSION_HOURS) {
      set({ isPlaying: false, currentTime: TOTAL_MISSION_HOURS, telemetry: getTelemetry(TOTAL_MISSION_HOURS) });
    } else {
      set({ currentTime: newTime, telemetry: getTelemetry(newTime) });
    }
  },

  reset: () => {
    set({
      currentTime: 0,
      isPlaying: false,
      telemetry: getTelemetry(0),
    });
  },
}));
