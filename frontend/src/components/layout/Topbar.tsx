import React from 'react';
import { motion } from 'framer-motion';

interface TopbarProps {
  title: string;
}

export const Topbar: React.FC<TopbarProps> = ({ title }) => {
  return (
    <header className="h-16 border-b border-white/5 bg-slate-950/50 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-40">
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-sm font-medium text-white/60 uppercase tracking-widest"
      >
        {title}
      </motion.h2>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-emerald-500/80 font-mono uppercase tracking-tighter">System Online</span>
        </div>
        <div className="h-4 w-[1px] bg-white/10" />
        <div className="text-[10px] text-white/30 font-mono uppercase tracking-widest">
          Latency: <span className="text-white/60">142ms</span>
        </div>
      </div>
    </header>
  );
};
