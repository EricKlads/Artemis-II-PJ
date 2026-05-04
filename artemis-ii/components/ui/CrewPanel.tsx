'use client';

import { motion } from 'framer-motion';
import { ARTEMIS_II_PROFILE } from '@/lib/data/nasaApi';

export function CrewPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#030a1a]/90 backdrop-blur-md border border-cyan-900/40 rounded-xl overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-cyan-900/30">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-orange-400" />
          <span className="text-orange-300 font-mono text-xs font-bold uppercase tracking-widest">
            CREW MANIFEST
          </span>
        </div>
        <div className="text-white/50 font-mono text-xs mt-1">{ARTEMIS_II_PROFILE.vehicle}</div>
      </div>

      <div className="p-3 grid grid-cols-2 gap-2">
        {ARTEMIS_II_PROFILE.crew.map((member) => (
          <div
            key={member.name}
            className="bg-white/5 rounded-lg p-2.5 border border-white/5"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500/30 to-red-500/30 border border-orange-500/30 flex items-center justify-center text-lg mb-1.5">
              👨‍🚀
            </div>
            <div className="text-white text-xs font-bold leading-tight">{member.name.split(' ')[1]}</div>
            <div className="text-gray-500 text-xs font-mono">{member.role.split(' ')[0]}</div>
            <div className={`text-xs font-mono mt-0.5 ${
              member.agency === 'NASA' ? 'text-blue-400' : 'text-red-400'
            }`}>
              {member.agency}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
