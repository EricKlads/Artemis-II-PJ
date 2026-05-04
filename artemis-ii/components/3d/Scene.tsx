'use client';

import { useRef, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { Earth } from './Earth';
import { Moon } from './Moon';
import { Spacecraft } from './Spacecraft';
import { Trajectory, EarthOrbitRing } from './Trajectory';
import { Stars, MilkyWay } from './Stars';
import { Labels } from './Labels';
import { useMissionStore } from '@/lib/store';
import { getMoonPosition, EARTH_MOON_DISTANCE, computeTrajectoryPoint } from '@/lib/orbit/trajectory';

// Camera controller that handles different modes
function CameraController({ spacecraftPos }: { spacecraftPos: React.MutableRefObject<THREE.Vector3> }) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const cameraMode = useMissionStore((s) => s.cameraMode);
  const currentTime = useMissionStore((s) => s.currentTime);

  useFrame((_, delta) => {
    if (cameraMode === 'follow' && spacecraftPos.current) {
      const pos = spacecraftPos.current;
      const offset = new THREE.Vector3(0.2, 0.1, 0.2);
      const targetPos = pos.clone().add(offset);
      camera.position.lerp(targetPos, delta * 2);
      camera.lookAt(pos);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(pos, delta * 2);
      }
    } else if (cameraMode === 'moon') {
      const moonPos = getMoonPosition(currentTime);
      const target = new THREE.Vector3(...moonPos);
      const offset = new THREE.Vector3(0, 0.1, 0.4);
      camera.position.lerp(target.clone().add(offset), delta * 1.5);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(target, delta * 1.5);
      }
    } else if (cameraMode === 'earth') {
      const target = new THREE.Vector3(0, 0, 0);
      camera.position.lerp(new THREE.Vector3(0.5, 0.3, 0.8), delta * 1.5);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(target, delta * 1.5);
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={cameraMode === 'free'}
      enableDamping
      dampingFactor={0.05}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
      minDistance={0.05}
      maxDistance={300}
      enablePan
    />
  );
}

// Simulation tick
function SimulationTick() {
  const tick = useMissionStore((s) => s.tick);

  useFrame((_, delta) => {
    // Convert real seconds to simulated hours
    tick(delta / 3600);
  });

  return null;
}

// Grid helper (optional)
function SceneGrid() {
  const showGrid = useMissionStore((s) => s.showGrid);
  if (!showGrid) return null;
  return (
    <gridHelper
      args={[EARTH_MOON_DISTANCE * 2.5, 20, '#112233', '#112233']}
    />
  );
}

// Sun directional light (approximate direction)
function SunLight() {
  return (
    <>
      <directionalLight
        position={[500, 100, 200]}
        intensity={3}
        color="#fffaf0"
        castShadow={false}
      />
      {/* Ambient for fill */}
      <ambientLight intensity={0.08} color="#112244" />
      {/* Subtle fill from opposite side */}
      <directionalLight
        position={[-200, -50, -100]}
        intensity={0.1}
        color="#224488"
      />
    </>
  );
}

interface SceneProps {
  className?: string;
}

export function Scene({ className }: SceneProps) {
  const spacecraftPos = useRef(new THREE.Vector3());

  const handleSpacecraftPosition = useCallback((pos: THREE.Vector3) => {
    spacecraftPos.current.copy(pos);
  }, []);

  return (
    <div className={`w-full h-full ${className ?? ''}`}>
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          logarithmicDepthBuffer: true,
        }}
        dpr={[1, 2]}
        style={{ background: '#010408' }}
        shadows={false}
      >
        <PerspectiveCamera
          makeDefault
          position={[0.4, 0.2, 0.6]}
          fov={60}
          near={0.001}
          far={2000}
        />

        <SunLight />
        <Stars count={8000} />
        <MilkyWay />

        <Earth />
        <Moon />
        <Spacecraft onPositionUpdate={handleSpacecraftPosition} />
        <Trajectory />
        <EarthOrbitRing />
        <Labels />
        <SceneGrid />

        <CameraController spacecraftPos={spacecraftPos} />
        <SimulationTick />
      </Canvas>
    </div>
  );
}
