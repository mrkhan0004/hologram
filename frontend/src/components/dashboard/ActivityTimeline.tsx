import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Clock, Terminal } from 'lucide-react';

interface ActivityItem {
  id: string;
  timestamp: string;
  event: string;
  type: 'system' | 'user' | 'ai';
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
  const typeStyles = {
    system: 'text-blue-400 bg-blue-500/10',
    user: 'text-emerald-400 bg-emerald-500/10',
    ai: 'text-purple-400 bg-purple-500/10',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 px-1">
        <Terminal className="w-4 h-4 text-white/40" />
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
          System Activity
        </span>
      </div>

      <div className="relative space-y-4 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[1px] before:bg-white/5">
        {activities.map((activity) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative pl-10"
          >
            <div className={`absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center border border-white/10 ${typeStyles[activity.type]} z-10`}>
              {activity.type === 'system' && <Activity size={14} />}
              {activity.type === 'user' && <Clock size={14} />}
              {activity.type === 'ai' && <Terminal size={14} />}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-white/90">{activity.event}</span>
              <span className="text-[10px] text-white/30 font-mono">{activity.timestamp}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
