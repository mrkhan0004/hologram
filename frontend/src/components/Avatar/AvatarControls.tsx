import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Settings,
  Layers,
  Maximize2,
  Minimize2,
  Cpu,
  Zap,
  Shield
} from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { Tooltip } from '../UI/Tooltip';
import { useAvatarState } from '../../hooks/useAvatarState';

interface AvatarControlsProps {
  onPopOut?: () => void;
  isPoppedOut?: boolean;
}

export const AvatarControls: React.FC<AvatarControlsProps> = ({
  onPopOut,
  isPoppedOut
}) => {
  const {
    isMuted,
    toggleMute,
    toggleSettings,
    toggleEffects,
    isSettingsOpen,
    isEffectsOpen
  } = useAvatarState();

  return (
    <div className="absolute top-4 right-4 flex gap-2 z-30">
      <Tooltip text={isMuted ? 'Unmute' : 'Mute'}>
        <button
          onClick={toggleMute}
          className="p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-all active:scale-95 backdrop-blur-sm"
        >
          {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
      </Tooltip>

      <Tooltip text="Avatar Effects">
        <button
          onClick={toggleEffects}
          className={`p-2 rounded-full transition-all active:scale-95 backdrop-blur-sm ${
            isEffectsOpen
              ? 'bg-elsa-500 text-white'
              : 'bg-black/30 text-white hover:bg-black/50'
          }`}
        >
          <Layers size={18} />
        </button>
      </Tooltip>

      <Tooltip text="Settings">
        <button
          onClick={toggleSettings}
          className={`p-2 rounded-full transition-all active:scale-95 backdrop-blur-sm ${
            isSettingsOpen
              ? 'bg-elsa-500 text-white'
              : 'bg-black/30 text-white hover:bg-black/50'
          }`}
        >
          <Settings size={18} />
        </button>
      </Tooltip>

      {onPopOut && (
        <Tooltip text={isPoppedOut ? 'Embed' : 'Pop out window'}>
          <button
            onClick={isPoppedOut ? undefined : onPopOut}
            className="p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-all active:scale-95 backdrop-blur-sm"
          >
            {isPoppedOut ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </Tooltip>
      )}
    </div>
  );
};
