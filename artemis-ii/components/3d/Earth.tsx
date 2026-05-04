'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { EARTH_RADIUS } from '@/lib/orbit/trajectory';

// Procedural Earth texture using canvas
function createEarthTexture(): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, size);
  oceanGrad.addColorStop(0, '#0a2744');
  oceanGrad.addColorStop(0.3, '#0d3a6b');
  oceanGrad.addColorStop(0.7, '#0b3060');
  oceanGrad.addColorStop(1, '#071c3d');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, size, size);

  // Continents (simplified, but recognizable)
  ctx.fillStyle = '#2d6a2d';
  
  // North America
  ctx.beginPath();
  ctx.ellipse(size * 0.18, size * 0.3, size * 0.12, size * 0.15, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // South America
  ctx.beginPath();
  ctx.ellipse(size * 0.23, size * 0.6, size * 0.06, size * 0.12, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Europe/Africa
  ctx.fillStyle = '#3d7a35';
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size * 0.35, size * 0.07, size * 0.1, 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(size * 0.52, size * 0.58, size * 0.09, size * 0.14, 0.0, 0, Math.PI * 2);
  ctx.fill();

  // Asia
  ctx.beginPath();
  ctx.ellipse(size * 0.68, size * 0.3, size * 0.18, size * 0.12, 0.0, 0, Math.PI * 2);
  ctx.fill();

  // Australia
  ctx.beginPath();
  ctx.ellipse(size * 0.78, size * 0.62, size * 0.06, size * 0.05, 0.0, 0, Math.PI * 2);
  ctx.fill();

  // Polar ice caps
  ctx.fillStyle = '#e8f4f8';
  ctx.beginPath();
  ctx.ellipse(size * 0.5, 0, size * 0.5, size * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size, size * 0.5, size * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cloud overlay
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rx = Math.random() * size * 0.12 + size * 0.03;
    const ry = Math.random() * size * 0.03 + size * 0.01;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, Math.random(), 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

function createNormalMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  // Base normal (pointing outward, neutral blue)
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

export function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  const earthTexture = useMemo(() => {
    if (typeof window !== 'undefined') return createEarthTexture();
    return null;
  }, []);

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.05;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.053;
      cloudsRef.current.rotation.x += delta * 0.005;
    }
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <group>
      {/* Earth core */}
      <Sphere ref={earthRef} args={[EARTH_RADIUS, 64, 64]}>
        <meshStandardMaterial
          map={earthTexture ?? undefined}
          roughness={0.8}
          metalness={0.1}
          color={earthTexture ? undefined : '#1a5f7a'}
        />
      </Sphere>

      {/* Cloud layer */}
      <Sphere ref={cloudsRef} args={[EARTH_RADIUS * 1.005, 64, 64]}>
        <meshStandardMaterial
          transparent
          opacity={0.35}
          color="#ffffff"
          roughness={1}
          depthWrite={false}
        />
      </Sphere>

      {/* Atmosphere glow */}
      <Sphere ref={atmosphereRef} args={[EARTH_RADIUS * 1.03, 64, 64]}>
        <meshStandardMaterial
          transparent
          opacity={0.12}
          color="#4fc3f7"
          roughness={1}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Outer glow rim */}
      <Sphere args={[EARTH_RADIUS * 1.06, 32, 32]}>
        <meshStandardMaterial
          transparent
          opacity={0.05}
          color="#0088ff"
          roughness={1}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </Sphere>
    </group>
  );
}
