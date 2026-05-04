'use client';

import { TelemetryPanel } from './TelemetryPanel';
import { MissionPhasesPanel } from './MissionPhases';
import { TimelineSlider } from './TimelineSlider';
import { CameraControlsPanel } from './CameraControls';
import { CrewPanel } from './CrewPanel';
import { motion } from 'framer-motion';
import { ARTEMIS_II_PROFILE } from '@/lib/data/nasaApi';

export function Dashboard() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-0 left-0 right-0 pointer-events-auto"
      >
        <div className="mx-4 mt-4 bg-[#030a1a]/80 backdrop-blur-md border border-cyan-900/30 rounded-xl px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* NASA logo-like element */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-red-600 flex items-center justify-center font-bold text-white text-xs border-2 border-white/20">
                  NASA
                </div>
                <div>
                  <h1 className="text-white font-bold text-lg tracking-tight">
                    ARTEMIS II
                  </h1>
                  <div className="text-gray-400 text-xs font-mono">Mission Control Dashboard</div>
                </div>
              </div>

              {/* Status badges */}
              <div className="flex items-center gap-2 ml-4">
                <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/30 rounded-full px-3 py-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-green-400 text-xs font-mono font-bold">SIM ACTIVE</span>
                </div>
                <div className="text-gray-500 text-xs font-mono">
                  {ARTEMIS_II_PROFILE.missionDuration}
                </div>
              </div>
            </div>

            {/* Mission stats */}
            <div className="flex items-center gap-6">
              {[
                { label: 'LAUNCH SITE', value: 'KSC LC-39B' },
                { label: 'CREW', value: `${ARTEMIS_II_PROFILE.crewSize} ASTRONAUTS` },
                { label: 'MAX DIST', value: ARTEMIS_II_PROFILE.maxDistance },
                { label: 'TARGET', value: ARTEMIS_II_PROFILE.launchTarget },
              ].map(({ label, value }) => (
                <div key={label} className="text-right">
                  <div className="text-gray-500 text-xs font-mono uppercase">{label}</div>
                  <div className="text-white text-xs font-bold font-mono">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Left sidebar */}
      <div className="absolute top-24 left-4 flex flex-col gap-3 pointer-events-auto">
        <MissionPhasesPanel />
        <CrewPanel />
      </div>

      {/* Right sidebar */}
      <div className="absolute top-24 right-4 flex flex-col gap-3 pointer-events-auto">
        <TelemetryPanel />
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-4 left-4 right-4 pointer-events-auto">
        <div className="flex gap-3 items-end">
          <div className="w-64 flex-shrink-0">
            <CameraControlsPanel />
          </div>
          <div className="flex-1">
            <TimelineSlider />
          </div>
        </div>
      </div>
    </div>
  );
}
