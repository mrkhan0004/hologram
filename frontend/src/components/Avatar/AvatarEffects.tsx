import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Wind,
  Zap,
  Ghost,
  Sun,
  Moon,
  Cloud,
  Palette
} from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { Tooltip } from '../UI/Tooltip';
import { useAvatarState } from '../../hooks/useAvatarState';

interface AvatarEffectsProps {
  onClose: () => void;
}

interface EffectOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const EFFECT_OPTIONS: EffectOption[] = [
  { id: 'none', label: 'None', icon: <div className="w-2 h-2 rounded-full bg-white" />, description: 'Standard look', color: 'text-white' },
  { id: 'dreamy', label: 'Dreamy', icon: <Sparkles size={16} />, description: 'Soft focus & glow', color: 'text-purple-400' },
  { id: 'cyber', label: 'Cyberpunk', icon: <Zap size={16} />, description: 'Neon highlights', color: 'text-cyan-400' },
  { id: 'ethereal', label: 'Ethereal', icon: <Wind size={16} />, description: 'Mist & light particles', color: 'text-blue-200' },
  { id: 'noir', label: 'Noir', icon: <Moon size={16} />, description: 'Dramatic shadows', color: 'text-slate-400' },
  { id: 'sunset', label: 'Sunset', icon: <Sun size={16} />, description: 'Warm golden hour', color: 'text-orange-400' },
];

export const AvatarEffects: React.FC<AvatarEffectsProps> = ({ onClose }) => {
  const { isEffectsOpen } = useAvatarState();
  const [selectedEffect, setSelectedEffect] = React.useState('none');

  if (!isEffectsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-md"
      >
        <GlassCard className="p-6 overflow-hidden relative">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Palette className="text-elsa-500" size={20} />
              <h3 className="text-lg font-semibold text-white">Avatar Effects</h3>
            </div>
            <button
              onClick={onClose}
              className="text-white/50 hover:text-white transition-colors"
            >
              <span className="text-2xl">&times;</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {EFFECT_OPTIONS.map((effect) => (
              <button
                key={effect.id}
                onClick={() => setSelectedEffect(effect.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                  selectedEffect === effect.id
                    ? 'bg-elsa-500/20 border-elsa-500 text-white'
                    : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <div className={`${effect.color}`}>
                  {effect.icon}
                </div>
                <div>
                  <div className="text-sm font-medium">{effect.label}</div>
                  <div className="text-[10px] opacity-60">{effect.description}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-elsa-500 hover:bg-elsa-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Apply Effect
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
