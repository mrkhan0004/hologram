import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Cpu,
  Zap,
  Shield,
  Sliders,
  ChevronRight,
  X
} from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { Tooltip } from '../UI/Tooltip';
import { useAvatarState } from '../../hooks/useAvatarState';

interface SettingsPanelProps {
  onClose: () => void;
}

interface SettingItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const SETTING_ITEMS: SettingItem[] = [
  { id: 'model', label: 'LLM Model', icon: <Cpu size={18} />, description: 'Llama-3-8B-Instruct' },
  { id: 'tts', label: 'TTS Engine', icon: <Zap size={18} />, description: 'Coqui XTTS v2' },
  { id: 'security', label: 'Safety Filter', icon: <Shield size={18} />, description: 'Enabled (Standard)' },
  { id: 'latency', label: 'Performance', icon: <Sliders size={18} />, description: 'High-speed mode' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose }) => {
  const { isSettingsOpen } = useAvatarState();
  const [activeTab, setActiveTab] = React.useState('general');

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-lg"
      >
        <GlassCard className="p-0 overflow-hidden relative">
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Settings className="text-elsa-500" size={20} />
              <h3 className="text-lg font-semibold text-white">System Settings</h3>
            </div>
            <button
              onClick={onClose}
              className="text-white/50 hover:text-white transition-colors"
            >
              <span className="text-2xl">&times;</span>
            </button>
          </div>

          <div className="flex h-[400px]">
            <div className="w-1/3 border-r border-white/10 bg-white/5 p-4">
              <nav className="space-y-1">
                {['General', 'AI Engine', 'Network', 'Advanced'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab.toLowerCase())}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeTab === tab.toLowerCase()
                        ? 'bg-elsa-500/20 text-white'
                        : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Core Configuration</h4>
                  {SETTING_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-white/60 group-hover:text-elsa-500 transition-colors">
                          {item.icon}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white/90">{item.label}</div>
                          <div className="text-[10px] text-white/40">{item.description}</div>
                        </div>
                      </div>
                      <ChevronRight size={14} className="text-white/20 group-hover:text-white/50 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-white/5 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-elsa-500 hover:bg-elsa-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Save Changes
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
