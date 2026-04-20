import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Server,
  HardDrive,
  Activity,
  ShieldCheck,
  Zap,
  Cpu,
  Network,
  Settings2
} from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { Tooltip } from '../UI/Tooltip';

interface HardwareSelectorProps {
  onSelect?: (id: string) => void;
  selectedId?: string;
}

interface HardwareOption {
  id: string;
  name: string;
  type: string;
  description: string;
  icon: React.ReactNode;
  status: 'online' | 'offline' | 'warning';
}

const HARDWARE_OPTIONS: HardwareOption[] = [
  {
    id: 'runpod-a100',
    name: 'RunPod A100 80GB',
    type: 'GPU Instance',
    description: 'Optimal performance, ultra-low latency',
    icon: <Cpu size={20} />,
    status: 'online'
  },
  {
    id: 'runpod-l40',
    name: 'RunPod L40',
    type: 'GPU Instance',
    description: 'High throughput, balanced cost',
    icon: <Cpu size={20} />,
    status: 'online'
  },
  {
    id: 'local-gpu',
    name: 'Local Workstation',
    type: 'Local Device',
    description: 'Limited availability',
    icon: <HardDrive size={20} />,
    status: 'warning'
  },
  {
    id: 'cloud-cpu',
    name: 'Cloud CPU',
    type: 'Serverless',
    description: 'Testing & Development only',
    icon: <Server size={20} />,
    status: 'offline'
  }
];

export const HardwareSelector: React.FC<HardwareSelectorProps> = ({
  onSelect,
  selectedId
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Settings2 size={20} className="text-elsa-500" />
          Hardware Selection
        </h3>
      </div>

      <div className="grid gap-3">
        {HARDWARE_OPTIONS.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect?.(option.id)}
            className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group ${
              selectedId === option.id
                ? 'bg-elsa-500/20 border-elsa-500 text-white'
                : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`${selectedId === option.id ? 'text-elsa-500' : 'text-white/40 group-hover:text-white/60'} transition-colors`}>
                {option.icon}
              </div>
              <div>
                <div className="text-sm font-medium text-white">{option.name}</div>
                <div className="text-[10px] text-white/40">{option.type} • {option.description}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  option.status === 'online' ? 'bg-emerald-500' :
                  option.status === 'warning' ? 'bg-amber-500' :
                  'bg-slate-500'
                }`}
              />
              <span className="text-[10px] uppercase tracking-wider font-bold opacity-50">
                {option.status}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
