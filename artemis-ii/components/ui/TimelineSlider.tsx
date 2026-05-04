'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { useMissionStore } from '@/lib/store';
import { MISSION_PHASES, TOTAL_MISSION_HOURS, getCurrentPhase } from '@/lib/orbit/trajectory';

const SPEEDS = [1, 10, 50, 100, 500];

export function TimelineSlider() {
  const currentTime = useMissionStore((s) => s.currentTime);
  const isPlaying = useMissionStore((s) => s.isPlaying);
  const playbackSpeed = useMissionStore((s) => s.playbackSpeed);
  const setTime = useMissionStore((s) => s.setTime);
  const setPlaying = useMissionStore((s) => s.setPlaying);
  const setPlaybackSpeed = useMissionStore((s) => s.setPlaybackSpeed);
  const reset = useMissionStore((s) => s.reset);
  const currentPhase = getCurrentPhase(currentTime);

  const handleSlider = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setTime(Number(e.target.value));
  }, [setTime]);

  const formatTime = (h: number) => {
    if (h < 1) return `${(h * 60).toFixed(0)}min`;
    if (h < 24) return `${h.toFixed(1)}h`;
    return `${(h / 24).toFixed(1)}d`;
  };

  const progressPct = (currentTime / TOTAL_MISSION_HOURS) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#030a1a]/90 backdrop-blur-md border border-cyan-900/40 rounded-xl overflow-hidden"
    >
      {/* Phase markers bar */}
      <div className="relative h-2 bg-white/5">
        {MISSION_PHASES.filter(p => p.id !== 'prelaunch').map((phase) => {
          const left = (phase.startTime / TOTAL_MISSION_HOURS) * 100;
          const width = ((phase.endTime - phase.startTime) / TOTAL_MISSION_HOURS) * 100;
          const isActive = phase.id === currentPhase.id;
          return (
            <div
              key={phase.id}
              className="absolute h-full transition-opacity duration-300"
              style={{
                left: `${left}%`,
                width: `${Math.max(width, 0.3)}%`,
                background: phase.color,
                opacity: isActive ? 1 : 0.3,
              }}
            />
          );
        })}
        {/* Progress indicator */}
        <div
          className="absolute h-full bg-white/30 transition-all duration-100"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="px-4 py-3">
        {/* Main slider */}
        <div className="relative mb-3">
          <input
            type="range"
            min={0}
            max={TOTAL_MISSION_HOURS}
            step={0.01}
            value={currentTime}
            onChange={handleSlider}
            className="w-full h-1 appearance-none bg-transparent cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-4
              [&::-webkit-slider-thumb]:h-4
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-cyan-400
              [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(0,229,255,0.8)]
              [&::-webkit-slider-thumb]:cursor-pointer
              [&::-webkit-slider-thumb]:border-2
              [&::-webkit-slider-thumb]:border-white
              [&::-webkit-slider-runnable-track]:bg-white/10
              [&::-webkit-slider-runnable-track]:rounded-full
              [&::-webkit-slider-runnable-track]:h-1"
          />
        </div>

        {/* Controls row */}
        <div className="flex items-center justify-between">
          {/* Playback controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={reset}
              className="w-7 h-7 flex items-center justify-center rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all text-xs"
              title="Reset"
            >
              ⏮
            </button>
            <button
              onClick={() => setPlaying(!isPlaying)}
              className={`w-9 h-9 flex items-center justify-center rounded-full font-bold transition-all ${
                isPlaying
                  ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/30'
                  : 'bg-white/10 border border-white/20 text-white hover:bg-white/15'
              }`}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
          </div>

          {/* Time display */}
          <div className="text-center">
            <div className="text-white font-mono text-sm font-bold">
              T+ {formatTime(currentTime)}
            </div>
            <div className="text-gray-500 font-mono text-xs">
              / {formatTime(TOTAL_MISSION_HOURS)}
            </div>
          </div>

          {/* Speed controls */}
          <div className="flex items-center gap-1">
            <span className="text-gray-500 text-xs font-mono mr-1">SPEED</span>
            {SPEEDS.map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-1.5 py-0.5 rounded text-xs font-mono transition-all ${
                  playbackSpeed === speed
                    ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                    : 'text-gray-500 hover:text-gray-300 border border-white/5 hover:border-white/15'
                }`}
              >
                {speed >= 1000 ? `${speed / 1000}k` : `${speed}x`}
              </button>
            ))}
          </div>
        </div>

        {/* Phase quick-jumps */}
        <div className="flex gap-1 mt-2 overflow-x-auto pb-1">
          {MISSION_PHASES.filter(p => p.id !== 'prelaunch').map((phase) => (
            <button
              key={phase.id}
              onClick={() => setTime(phase.startTime)}
              className={`flex-shrink-0 px-2 py-1 rounded text-xs font-mono transition-all border ${
                phase.id === currentPhase.id
                  ? 'border-white/30 text-white bg-white/10'
                  : 'border-white/5 text-gray-500 hover:text-gray-300 hover:border-white/15'
              }`}
              style={{
                borderColor: phase.id === currentPhase.id ? phase.color + '80' : undefined,
                color: phase.id === currentPhase.id ? phase.color : undefined,
              }}
            >
              {phase.icon} {phase.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
