import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Cpu,
  Zap,
  ShieldCheck,
  TrendingUp,
  Layers,
  Database,
  Wifi
} from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { Tooltip } from '../UI/Tooltip';

interface PerformanceMonitorProps {}

export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = () => {
  // Mock data for demonstration
  const metrics = [
    { label: 'VRAM Usage', value: '18.4 GB', icon: <Cpu size={16} />, trend: '+2.1%', color: 'text-blue-400' },
    { label: 'GPU Load', value: '42%', icon: <Activity size={16} />, trend: '-5.4%', color: 'text-emerald-400' },
    { label: 'Latency', value: '142ms', icon: <Zap size={16} />, trend: '+12ms', color: 'text-amber-400' },
    { label: 'Tokens/s', value: '45', icon: <TrendingUp size={16} />, trend: '+3', color: 'text-purple-400' },
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {metrics.map((metric) => (
        <GlassCard key={metric.label} className="p-3">
          <div className="flex items-center justify-between mb-2">
            <div className={`p-1.5 rounded-lg bg-white/5 ${metric.color}`}>
              {metric.icon}
            </div>
            <span className={`text-[10px] font-medium ${
              metric.trend.startsWith('+') ? 'text-rose-400' : 'text-emerald-400'
            }`}>
              {metric.trend}
            </span>
          </div>
          <div>
            <div className="text-xs text-white/50 mb-1">{metric.label}</div>
            <div className="text-base font-semibold text-white">{metric.value}</div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
};

// Helper components for the icon rendering in the metrics mapping
function Cpu(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 7h.01"/><path d="M17 7h.01"/><path d="M7 17h.01"/><path d="M17 17h.01"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/></svg>; }
function Activity(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>; }
function Zap(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 17 15 5 11 5"/><path d="M5 16v5h5"/></svg>; }
function TrendingUp(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 7 4 17 25 7 7 21"/></svg>; }
