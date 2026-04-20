import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Info } from 'lucide-react';

interface SummaryPanelProps {
  summary: string;
  status: 'stable' | 'warning' | 'critical';
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({ summary, status }) => {
  const statusColors = {
    stable: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    warning: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-2xl border backdrop-blur-sm ${statusColors[status]}`}
    >
      <div className="flex items-start gap-4">
        <div className="p-2 rounded-lg bg-white/5">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">AI Insight</span>
            <div className="h-[1px] flex-1 bg-white/10" />
          </div>
          <p className="text-sm text-white/90 leading-relaxed font-medium">
            {summary}
          </p>
        </div>
      </div>
    </motion.div>
  );
};
