'use client';

import { useMissionStore } from '@/lib/store';
import { motion } from 'framer-motion';

function TelemetryRow({
  label,
  value,
  unit,
  color = 'text-cyan-400',
  highlight = false,
}: {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  highlight?: boolean;
}) {
  return (
    <div className={`flex justify-between items-center py-1.5 border-b border-white/5 ${highlight ? 'bg-white/5 px-2 -mx-2 rounded' : ''}`}>
      <span className="text-gray-400 text-xs font-mono uppercase tracking-wider">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className={`font-mono font-bold text-sm ${color}`}>{value}</span>
        {unit && <span className="text-gray-500 text-xs font-mono">{unit}</span>}
      </div>
    </div>
  );
}

function GaugeBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.3 }}
      />
    </div>
  );
}

function formatHMS(hours: number) {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const s = Math.floor(((hours - h) * 60 - m) * 60);
  return `${String(h).padStart(3, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TelemetryPanel() {
  const telemetry = useMissionStore((s) => s.telemetry);

  const vel = telemetry.velocity.toFixed(2);
  const alt = telemetry.altitude < 1000
    ? `${telemetry.altitude.toFixed(0)}`
    : `${(telemetry.altitude / 1000).toFixed(1)}k`;
  const altUnit = telemetry.altitude < 1000 ? 'km' : 'km';
  const distEarth = telemetry.distanceFromEarth > 1000
    ? `${(telemetry.distanceFromEarth / 1000).toFixed(1)}k`
    : `${telemetry.distanceFromEarth.toFixed(0)}`;
  const distMoon = telemetry.distanceFromMoon > 1000
    ? `${(telemetry.distanceFromMoon / 1000).toFixed(1)}k`
    : `${telemetry.distanceFromMoon.toFixed(0)}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-72 bg-[#030a1a]/90 backdrop-blur-md border border-cyan-900/40 rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-950/80 to-blue-950/80 px-4 py-3 border-b border-cyan-900/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-cyan-300 font-mono text-xs font-bold uppercase tracking-widest">
              TELEMETRY
            </span>
          </div>
          <span className="text-cyan-500/60 font-mono text-xs">LIVE SIM</span>
        </div>
        <div className="mt-2 font-mono text-lg font-bold text-white tracking-wider">
          T+ {formatHMS(telemetry.missionElapsedTime)}
        </div>
      </div>

      {/* Data rows */}
      <div className="p-4 space-y-0.5">
        <TelemetryRow
          label="VELOCITY"
          value={vel}
          unit="km/s"
          color="text-cyan-300"
          highlight
        />
        <TelemetryRow
          label="ALTITUDE"
          value={alt}
          unit={altUnit}
          color="text-blue-300"
        />
        <TelemetryRow
          label="DIST FROM EARTH"
          value={distEarth}
          unit="km"
          color="text-green-300"
        />
        <TelemetryRow
          label="DIST FROM MOON"
          value={distMoon}
          unit="km"
          color="text-yellow-300"
        />
        <TelemetryRow
          label="SIGNAL DELAY"
          value={telemetry.signalDelay < 1 ? telemetry.signalDelay.toFixed(3) : telemetry.signalDelay.toFixed(2)}
          unit="sec"
          color="text-purple-300"
        />
        <TelemetryRow
          label="G-FORCE"
          value={telemetry.g_force.toFixed(1)}
          unit="g"
          color={telemetry.g_force > 3 ? 'text-red-400' : 'text-orange-300'}
          highlight={telemetry.g_force > 3}
        />

        {/* Fuel gauge */}
        <div className="pt-3">
          <div className="flex justify-between mb-1">
            <span className="text-gray-400 text-xs font-mono uppercase tracking-wider">FUEL</span>
            <span className="text-orange-300 font-mono text-xs font-bold">
              {telemetry.fuelRemaining.toFixed(1)}%
            </span>
          </div>
          <GaugeBar
            value={telemetry.fuelRemaining}
            max={100}
            color="linear-gradient(90deg, #ff6600, #ffaa00)"
          />
        </div>

        {/* Position readout */}
        <div className="pt-3">
          <div className="text-gray-500 text-xs font-mono uppercase tracking-wider mb-1.5">
            POSITION (km)
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(['X', 'Y', 'Z'] as const).map((axis) => (
              <div key={axis} className="bg-white/5 rounded px-1.5 py-1 text-center">
                <div className="text-gray-500 text-xs font-mono">{axis}</div>
                <div className="text-white/70 font-mono text-xs">
                  {(telemetry.position[axis.toLowerCase() as 'x' | 'y' | 'z'] / 1000).toFixed(0)}k
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Temperature */}
        {(telemetry.phase === 'reentry' || telemetry.phase === 'launch') && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pt-2"
          >
            <TelemetryRow
              label="HEAT SHIELD TEMP"
              value={telemetry.temperature.toFixed(0)}
              unit="°C"
              color={telemetry.temperature > 1000 ? 'text-red-400 animate-pulse' : 'text-orange-300'}
              highlight
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
