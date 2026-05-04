'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { computeFullTrajectory, computeTrajectoryPoint, TOTAL_MISSION_HOURS } from '@/lib/orbit/trajectory';
import { useMissionStore } from '@/lib/store';
import type { MissionPhase } from '@/types/mission';

const PHASE_COLORS: Record<MissionPhase, string> = {
  prelaunch: '#64748b',
  launch: '#FF6B35',
  earth_orbit: '#0B84FF',
  tli: '#00E5FF',
  translunar: '#8B5CF6',
  lunar_flyby: '#FFB800',
  return: '#10B981',
  reentry: '#EF4444',
};

export function Trajectory() {
  const currentTime = useMissionStore((s) => s.currentTime);
  const showTrajectory = useMissionStore((s) => s.showTrajectory);

  // Full trajectory path
  const trajectory = useMemo(() => computeFullTrajectory(800), []);

  // Past trajectory (already flown) - white/blue
  const { pastGeometry, pastMaterial } = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const colors: number[] = [];

    for (const pt of trajectory) {
      if (pt.time <= currentTime) {
        points.push(new THREE.Vector3(...pt.position));
        const col = new THREE.Color(PHASE_COLORS[pt.phase] || '#ffffff');
        colors.push(col.r, col.g, col.b);
      }
    }

    if (points.length < 2) {
      return { pastGeometry: null, pastMaterial: null };
    }

    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const colorArray = new Float32Array(colors);
    geo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      linewidth: 1,
    });

    return { pastGeometry: geo, pastMaterial: mat };
  }, [trajectory, currentTime]);

  // Future trajectory - dimmer
  const { futureGeometry, futureMaterial } = useMemo(() => {
    const points: THREE.Vector3[] = [];

    for (const pt of trajectory) {
      if (pt.time >= currentTime) {
        points.push(new THREE.Vector3(...pt.position));
      }
    }

    if (points.length < 2) {
      return { futureGeometry: null, futureMaterial: null };
    }

    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: '#334466',
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return { futureGeometry: geo, futureMaterial: mat };
  }, [trajectory, currentTime]);

  if (!showTrajectory) return null;

  return (
    <group>
      {/* Past trajectory */}
      {pastGeometry && pastMaterial && (
        <line>
          <primitive object={pastGeometry} />
          <primitive object={pastMaterial} />
        </line>
      )}

      {/* Future trajectory */}
      {futureGeometry && futureMaterial && (
        <line>
          <primitive object={futureGeometry} />
          <primitive object={futureMaterial} />
        </line>
      )}

      {/* Phase waypoint markers */}
      <PhaseMarkers currentTime={currentTime} />
    </group>
  );
}

function PhaseMarkers({ currentTime }: { currentTime: number }) {
  const waypoints = useMemo(() => [
    { time: 0, label: 'LAUNCH', phase: 'launch' as MissionPhase },
    { time: 1.0, label: 'EARTH ORBIT', phase: 'earth_orbit' as MissionPhase },
    { time: 2.0, label: 'TLI BURN', phase: 'tli' as MissionPhase },
    { time: 60, label: 'MID-COURSE', phase: 'translunar' as MissionPhase },
    { time: 125, label: 'LUNAR FLYBY', phase: 'lunar_flyby' as MissionPhase },
    { time: 185, label: 'RETURN', phase: 'return' as MissionPhase },
    { time: 239, label: 'REENTRY', phase: 'reentry' as MissionPhase },
  ], []);

  return (
    <>
      {waypoints.map((wp) => {
        const data = computeTrajectoryPoint(wp.time);
        const [x, y, z] = data.position;
        const passed = currentTime >= wp.time;
        const color = PHASE_COLORS[wp.phase];

        return (
          <mesh key={wp.label} position={[x, y, z]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshBasicMaterial
              color={passed ? color : '#334466'}
              transparent
              opacity={passed ? 1 : 0.4}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        );
      })}
    </>
  );
}

// Earth orbit ring visualization
export function EarthOrbitRing() {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const r = (6371 + 190) / 2000; // 190km parking orbit
    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * Math.PI * 2;
      points.push(new THREE.Vector3(r * Math.cos(angle), r * Math.sin(angle) * 0.1, r * Math.sin(angle)));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  return (
    <line>
      <primitive object={geometry} />
      <lineBasicMaterial color="#0B84FF" transparent opacity={0.15} depthWrite={false} />
    </line>
  );
}
