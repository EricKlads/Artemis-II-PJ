'use client';

import { Html } from '@react-three/drei';
import { getMoonPosition, EARTH_RADIUS, MOON_RADIUS } from '@/lib/orbit/trajectory';
import { useMissionStore } from '@/lib/store';

export function Labels() {
  const currentTime = useMissionStore((s) => s.currentTime);
  const showLabels = useMissionStore((s) => s.showLabels);

  if (!showLabels) return null;

  const moonPos = getMoonPosition(currentTime);
  const telemetry = useMissionStore((s) => s.telemetry);

  return (
    <>
      {/* Earth label */}
      <Html position={[EARTH_RADIUS + 0.08, 0.04, 0]} center>
        <div className="pointer-events-none select-none">
          <div className="text-xs font-mono text-blue-300 bg-black/50 px-2 py-1 rounded border border-blue-500/30 backdrop-blur-sm whitespace-nowrap">
            🌍 EARTH
          </div>
        </div>
      </Html>

      {/* Moon label */}
      <Html position={[moonPos[0], moonPos[1] + MOON_RADIUS + 0.04, moonPos[2]]} center>
        <div className="pointer-events-none select-none">
          <div className="text-xs font-mono text-yellow-300 bg-black/50 px-2 py-1 rounded border border-yellow-500/30 backdrop-blur-sm whitespace-nowrap">
            🌕 MOON
          </div>
        </div>
      </Html>

      {/* Spacecraft label */}
      <Html position={[
        telemetry.threePosition[0],
        telemetry.threePosition[1] + 0.04,
        telemetry.threePosition[2],
      ]} center>
        <div className="pointer-events-none select-none">
          <div className="text-xs font-mono text-cyan-300 bg-black/60 px-2 py-1 rounded border border-cyan-500/40 backdrop-blur-sm whitespace-nowrap animate-pulse">
            🛸 ORION
          </div>
        </div>
      </Html>
    </>
  );
}
