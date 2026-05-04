'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useMissionStore } from '@/lib/store';
import { MISSION_PHASES, getCurrentPhase } from '@/lib/orbit/trajectory';
import type { MissionPhase } from '@/types/mission';

export function MissionPhasesPanel() {
  const currentTime = useMissionStore((s) => s.currentTime);
  const setTime = useMissionStore((s) => s.setTime);
  const currentPhase = getCurrentPhase(currentTime);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-72 bg-[#030a1a]/90 backdrop-blur-md border border-cyan-900/40 rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-950/80 to-indigo-950/80 px-4 py-3 border-b border-cyan-900/30">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          <span className="text-blue-300 font-mono text-xs font-bold uppercase tracking-widest">
            MISSION PHASES
          </span>
        </div>
        <div className="mt-1.5">
          <span className="text-white font-bold text-sm">{currentPhase.label}</span>
          <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">{currentPhase.description}</p>
        </div>
      </div>

      {/* Phase list */}
      <div className="p-3 space-y-1">
        {MISSION_PHASES.filter(p => p.id !== 'prelaunch').map((phase) => {
          const isPast = currentTime > phase.endTime;
          const isCurrent = phase.id === currentPhase.id;
          const isFuture = currentTime < phase.startTime;
          const progress = isCurrent
            ? Math.min(100, ((currentTime - phase.startTime) / (phase.endTime - phase.startTime)) * 100)
            : isPast ? 100 : 0;

          return (
            <motion.button
              key={phase.id}
              onClick={() => setTime(phase.startTime)}
              whileHover={{ scale: 1.01, x: 2 }}
              whileTap={{ scale: 0.99 }}
              className={`w-full text-left rounded-lg overflow-hidden transition-all duration-200 ${
                isCurrent
                  ? 'bg-white/10 border border-white/20 shadow-lg'
                  : isPast
                  ? 'bg-white/3 border border-white/5 opacity-70'
                  : 'bg-white/2 border border-white/5 opacity-40'
              }`}
            >
              <div className="px-3 py-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{phase.icon}</span>
                    <div>
                      <div className={`text-xs font-bold font-mono ${
                        isCurrent ? 'text-white' : isPast ? 'text-gray-300' : 'text-gray-500'
                      }`}>
                        {phase.label}
                      </div>
                      <div className="text-gray-500 text-xs font-mono">
                        T+{phase.startTime.toFixed(1)}h – T+{phase.endTime.toFixed(1)}h
                      </div>
                    </div>
                  </div>
                  {isCurrent && (
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: phase.color }} />
                      <span className="text-xs font-mono" style={{ color: phase.color }}>ACTIVE</span>
                    </div>
                  )}
                  {isPast && (
                    <span className="text-green-400 text-xs">✓</span>
                  )}
                </div>

                {/* Progress bar for current phase */}
                {isCurrent && (
                  <div className="mt-2 h-0.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: phase.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
