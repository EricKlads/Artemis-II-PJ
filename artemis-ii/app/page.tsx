'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { Dashboard } from '@/components/ui/Dashboard';

// Dynamically import the 3D scene to avoid SSR issues
const Scene = dynamic(
  () => import('@/components/3d/Scene').then((mod) => mod.Scene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#010408]">
        <div className="relative">
          {/* Animated loading indicator */}
          <div className="w-24 h-24 rounded-full border-2 border-cyan-900/40 animate-spin-slow" />
          <div className="absolute inset-2 rounded-full border-2 border-cyan-500/30 animate-spin" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
          <div className="absolute inset-6 rounded-full border-2 border-blue-500/30 animate-spin-slow" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-cyan-500 text-xs font-mono">🚀</div>
          </div>
        </div>
        <div className="mt-6 text-cyan-500/60 font-mono text-sm tracking-widest animate-pulse">
          INITIALIZING MISSION SYSTEMS...
        </div>
        <div className="mt-2 text-gray-600 font-mono text-xs">
          LOADING 3D ENVIRONMENT
        </div>
      </div>
    ),
  }
);

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#010408]">
      {/* 3D Scene - fills entire viewport */}
      <div id="three-canvas-container" className="absolute inset-0">
        <Suspense fallback={null}>
          <Scene className="w-full h-full" />
        </Suspense>
      </div>

      {/* UI Dashboard overlay */}
      <Dashboard />
    </main>
  );
}
