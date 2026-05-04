'use client';

import { motion } from 'framer-motion';
import { useMissionStore } from '@/lib/store';
import type { CameraMode } from '@/types/mission';

const CAMERA_MODES: CameraMode[] = [
  { id: 'free', label: 'FREE ORBIT', icon: '🎮' },
  { id: 'follow', label: 'FOLLOW CRAFT', icon: '🛸' },
  { id: 'earth', label: 'EARTH VIEW', icon: '🌍' },
  { id: 'moon', label: 'MOON VIEW', icon: '🌕' },
];

export function CameraControlsPanel() {
  const cameraMode = useMissionStore((s) => s.cameraMode);
  const setCameraMode = useMissionStore((s) => s.setCameraMode);
  const showTrajectory = useMissionStore((s) => s.showTrajectory);
  const showLabels = useMissionStore((s) => s.showLabels);
  const showGrid = useMissionStore((s) => s.showGrid);
  const toggleTrajectory = useMissionStore((s) => s.toggleTrajectory);
  const toggleLabels = useMissionStore((s) => s.toggleLabels);
  const toggleGrid = useMissionStore((s) => s.toggleGrid);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-[#030a1a]/90 backdrop-blur-md border border-cyan-900/40 rounded-xl overflow-hidden"
    >
      <div className="px-3 py-2 border-b border-cyan-900/30">
        <span className="text-blue-300 font-mono text-xs font-bold uppercase tracking-widest">
          CAMERA
        </span>
      </div>

      <div className="p-2 grid grid-cols-2 gap-1">
        {CAMERA_MODES.map((mode) => (
          <motion.button
            key={mode.id}
            onClick={() => setCameraMode(mode.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`px-2 py-2 rounded-lg text-xs font-mono transition-all border text-left ${
              cameraMode === mode.id
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                : 'bg-white/3 border-white/5 text-gray-400 hover:text-gray-200 hover:bg-white/8'
            }`}
          >
            <div className="text-base mb-0.5">{mode.icon}</div>
            <div className="font-bold text-xs">{mode.label}</div>
          </motion.button>
        ))}
      </div>

      {/* View toggles */}
      <div className="px-3 py-2 border-t border-white/5">
        <div className="text-gray-500 font-mono text-xs uppercase mb-2">OVERLAYS</div>
        <div className="space-y-1.5">
          {[
            { label: 'Trajectory Path', value: showTrajectory, toggle: toggleTrajectory },
            { label: 'Labels', value: showLabels, toggle: toggleLabels },
            { label: 'Reference Grid', value: showGrid, toggle: toggleGrid },
          ].map(({ label, value, toggle }) => (
            <button
              key={label}
              onClick={toggle}
              className="w-full flex items-center justify-between group"
            >
              <span className={`text-xs font-mono transition-colors ${value ? 'text-gray-300' : 'text-gray-600'}`}>
                {label}
              </span>
              <div className={`w-8 h-4 rounded-full transition-all relative ${value ? 'bg-cyan-500/60' : 'bg-white/10'}`}>
                <div className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${value ? 'left-4' : 'left-0.5'}`} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
