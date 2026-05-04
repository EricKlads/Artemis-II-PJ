'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { computeTrajectoryPoint } from '@/lib/orbit/trajectory';
import { useMissionStore } from '@/lib/store';

interface SpacecraftProps {
  onPositionUpdate?: (pos: THREE.Vector3) => void;
}

export function Spacecraft({ onPositionUpdate }: SpacecraftProps) {
  const groupRef = useRef<THREE.Group>(null);
  const engineGlowRef = useRef<THREE.PointLight>(null);
  const thrusterRef = useRef<THREE.Mesh>(null);

  const currentTime = useMissionStore((s) => s.currentTime);
  const phase = useMissionStore((s) => s.telemetry.phase);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const data = computeTrajectoryPoint(currentTime);
    const [x, y, z] = data.position;

    groupRef.current.position.set(x, y, z);

    // Look toward velocity direction (approximate)
    const nextData = computeTrajectoryPoint(Math.min(currentTime + 0.01, 240));
    const [nx, ny, nz] = nextData.position;
    const direction = new THREE.Vector3(nx - x, ny - y, nz - z).normalize();
    groupRef.current.lookAt(
      groupRef.current.position.clone().add(direction)
    );

    // Rotate spacecraft slightly
    groupRef.current.rotation.z += delta * 0.2;

    // Engine glow intensity
    if (engineGlowRef.current) {
      const isThrusting = phase === 'launch' || phase === 'tli';
      engineGlowRef.current.intensity = isThrusting
        ? 3 + Math.sin(Date.now() * 0.01) * 1
        : 0.3 + Math.sin(Date.now() * 0.005) * 0.1;
    }

    // Thruster pulse
    if (thrusterRef.current && (phase === 'launch' || phase === 'tli')) {
      const scale = 0.8 + Math.sin(Date.now() * 0.02) * 0.3;
      thrusterRef.current.scale.set(scale, scale * 2, scale);
    }

    // Report position for camera follow
    if (onPositionUpdate) {
      onPositionUpdate(new THREE.Vector3(x, y, z));
    }
  });

  const isThrusting = phase === 'launch' || phase === 'tli';
  const engineColor = isThrusting ? '#00ccff' : '#ff6600';

  return (
    <group ref={groupRef}>
      {/* Orion Capsule (cone-like) */}
      <mesh>
        <coneGeometry args={[0.015, 0.04, 8]} />
        <meshStandardMaterial
          color="#c0c0d0"
          roughness={0.4}
          metalness={0.8}
          emissive="#111133"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Service Module (cylinder) */}
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.06, 8]} />
        <meshStandardMaterial
          color="#888899"
          roughness={0.3}
          metalness={0.9}
          emissive="#002244"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Solar panels */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.05, -0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
          <planeGeometry args={[0.08, 0.02]} />
          <meshStandardMaterial
            color="#1a1aff"
            roughness={0.3}
            metalness={0.7}
            emissive="#000055"
            emissiveIntensity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Engine nozzle */}
      <mesh position={[0, -0.075, 0]}>
        <coneGeometry args={[0.012, 0.02, 8]} />
        <meshStandardMaterial
          color="#555555"
          roughness={0.6}
          metalness={0.8}
        />
      </mesh>

      {/* Engine plume (when thrusting) */}
      {isThrusting && (
        <mesh ref={thrusterRef} position={[0, -0.1, 0]}>
          <coneGeometry args={[0.01, 0.08, 8]} />
          <meshBasicMaterial
            color={engineColor}
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Engine glow light */}
      <pointLight
        ref={engineGlowRef}
        position={[0, -0.1, 0]}
        color={engineColor}
        intensity={isThrusting ? 4 : 0.5}
        distance={3}
        decay={2}
      />

      {/* Spacecraft ambient glow */}
      <pointLight
        position={[0, 0, 0]}
        color="#4488ff"
        intensity={0.8}
        distance={1}
        decay={2}
      />

      {/* Spacecraft marker (visible from distance) */}
      <Sphere args={[0.006, 8, 8]}>
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
        />
      </Sphere>
    </group>
  );
}
