'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { MOON_RADIUS, getMoonPosition } from '@/lib/orbit/trajectory';
import { useMissionStore } from '@/lib/store';

function createMoonTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base gray
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#b0b0b0');
  grad.addColorStop(0.5, '#888888');
  grad.addColorStop(1, '#606060');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Craters
  const craters = [
    { x: 0.4, y: 0.3, r: 0.08 },
    { x: 0.7, y: 0.55, r: 0.12 },
    { x: 0.25, y: 0.65, r: 0.06 },
    { x: 0.6, y: 0.75, r: 0.05 },
    { x: 0.8, y: 0.3, r: 0.09 },
    { x: 0.15, y: 0.4, r: 0.07 },
    { x: 0.5, y: 0.5, r: 0.04 },
    { x: 0.35, y: 0.8, r: 0.06 },
  ];

  for (const crater of craters) {
    const cx = crater.x * size;
    const cy = crater.y * size;
    const r = crater.r * size;

    // Outer rim (lighter)
    const rimGrad = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.1);
    rimGrad.addColorStop(0, 'rgba(180, 180, 180, 0.5)');
    rimGrad.addColorStop(1, 'rgba(100, 100, 100, 0)');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Inner shadow
    const craterGrad = ctx.createRadialGradient(cx - r * 0.1, cy - r * 0.1, 0, cx, cy, r);
    craterGrad.addColorStop(0, 'rgba(50, 50, 50, 0.8)');
    craterGrad.addColorStop(0.7, 'rgba(70, 70, 70, 0.6)');
    craterGrad.addColorStop(1, 'rgba(120, 120, 120, 0)');
    ctx.fillStyle = craterGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Surface variation
  ctx.fillStyle = 'rgba(60, 60, 60, 0.3)';
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size * 0.45, size * 0.25, size * 0.2, 0.3, 0, Math.PI * 2);
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

export function Moon() {
  const moonRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const currentTime = useMissionStore((s) => s.currentTime);

  const moonTexture = useMemo(() => {
    if (typeof window !== 'undefined') return createMoonTexture();
    return null;
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    const [x, y, z] = getMoonPosition(currentTime);
    groupRef.current.position.set(x, y, z);

    if (moonRef.current) {
      moonRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Moon sphere */}
      <Sphere ref={moonRef} args={[MOON_RADIUS, 48, 48]}>
        <meshStandardMaterial
          map={moonTexture ?? undefined}
          roughness={0.95}
          metalness={0.0}
          color={moonTexture ? undefined : '#aaaaaa'}
        />
      </Sphere>

      {/* Subtle glow */}
      <Sphere args={[MOON_RADIUS * 1.02, 32, 32]}>
        <meshStandardMaterial
          transparent
          opacity={0.04}
          color="#cccccc"
          depthWrite={false}
          side={THREE.BackSide}
        />
      </Sphere>
    </group>
  );
}
