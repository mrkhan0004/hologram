import React from 'react';
import { SummaryPanel } from './SummaryPanel';
import { SmartSuggestions } from './SmartSuggestions';
import { ActivityTimeline } from './ActivityTimeline';
import { PerformanceMonitor } from '../../components/Avatar/PerformanceMonitor'; // Note: Adjusted path assuming current structure
import { Zap, ShieldCheck, Layers, Cpu } from 'lucide-react';

interface DashboardViewProps {}

// Mock data for demonstration
const MOCK_SUMMARY = "System is stable. GPU memory is optimal for the next inference task. No significant latency spikes detected in the last 10 minutes.";
const MOCK_STATUS: 'stable' | 'warning' | 'critical' = 'stable';

const MOCK_SUGGESTIONS = [
  {
    id: 'opt-vram',
    label: 'Optimize VRAM',
    description: 'Clear unused context buffers to free up 1.2GB of memory.',
    icon: <Cpu size={18} />
  },
  {
    id: 'audit-logs',
    label: 'Audit Activity',
    description: 'Review recent high-latency inference requests.',
    icon: <ShieldCheck size={18} />
  },
  {
    id: 'sync-models',
    label: 'Sync Models',
    description: 'Update local Phi-3.5 weights to the latest version.',
    icon: <Zap size={18} />
  }
];

const MOCK_ACTIVITIES = [
  { id: '1', timestamp: '14:22:05', event: 'Inference completed (Phi-3.5)', type: 'ai' as const },
  { id: '2', timestamp: '14:21:45', event: 'User updated settings', type: 'user' as const },
  { id: '3', timestamp: '14:20:12', event: 'System health check passed', type: 'system' as const },
  { id: '4', timestamp: '14:18:30', event: 'Voice engine reloaded', type: 'system' as const },
];

export const DashboardView: React.FC<DashboardViewProps> = () => {
  const handleAction = (id: string) => {
    console.log('Executing action:', id);
  };

  return (
    <div className="space-y-8">
      {/* Hero Section: Summary */}
      <section>
        <SummaryPanel summary={MOCK_SUMMARY} status={MOCK_STATUS} />
      </section>

      {/* Main Grid: Metrics & Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left & Middle: Metrics & Timeline */}
        <div className="lg:col-span-2 space-y-8">
          <section>
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest">System Telemetry</h3>
                <span className="text-[10px] text-white/20 font-mono uppercase">Live Feed</span>
             </div>
             <PerformanceMonitor />
          </section>

          <section>
            <ActivityTimeline activities={MOCK_ACTIVITIES} />
          </section>
        </div>

        {/* Right: Smart Suggestions */}
        <div className="lg:col-span-1">
           <SmartSuggestions
             suggestions={MOCK_SUGGESTIONS}
             onAction={handleAction}
           />
        </div>
      </div>
    </div>
  );
};
