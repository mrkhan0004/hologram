// frontend/src/components/Avatar/Avatar.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, Settings, Volume2, VolumeX } from 'lucide-react';

import { GlassCard } from '../UI/GlassCard';
import { useAvatarState, avatarStore } from '../../hooks/useAvatarState';
import { elsaWS, MediaPayload } from '../../services/websocket';

interface AvatarProps {
  className?: string;
  onPopOut?: () => void;
  isPoppedOut?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  className = '',
  onPopOut,
  isPoppedOut = false
}) => {
  const {
    currentState,
    videoBlobUrl,
    audioBlobUrl,
    isMuted,
    toggleMute
  } = useAvatarState();

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleAudioReady = useCallback((audio: MediaPayload) => {
    const byteCharacters = atob(audio.base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: `audio/${audio.format}` });

    avatarStore.set({ audioBlobUrl: URL.createObjectURL(blob) });

    setTimeout(() => {
      audioRef.current?.play().catch(e => console.warn('Auto-play failed:', e));
    }, 100);
  }, []);

  const handleVideoReady = useCallback((video: MediaPayload) => {
    const byteCharacters = atob(video.base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: `video/${video.format}` });

    avatarStore.set({ videoBlobUrl: URL.createObjectURL(blob) });

    if (audioRef.current && videoRef.current) {
      videoRef.current.currentTime = audioRef.current.currentTime;
      videoRef.current.play().catch(console.warn);
    }
  }, []);

  useEffect(() => {
    elsaWS.onAudioReady = handleAudioReady;
    elsaWS.onVideoReady = handleVideoReady;

    return () => {
      if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
      if (videoBlobUrl) URL.revokeObjectURL(videoBlobUrl);
    };
  }, [handleAudioReady, handleVideoReady, audioBlobUrl, videoBlobUrl]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(console.error);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  return (
    <GlassCard
      className={`relative overflow-hidden ${className}`}
      style={{
        backdropFilter: 'blur(12px)',
        background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(12,74,110,0.2))'
      }}
    >
      <div className="relative aspect-square w-full max-w-md mx-auto">
        <video
          ref={videoRef}
          src={videoBlobUrl || undefined}
          className={`w-full h-full object-cover rounded-2xl transition-opacity duration-300 ${
            currentState === 'rendering' ? 'opacity-50' : 'opacity-100'
          }`}
          muted={isMuted}
          playsInline
          loop={false}
          onLoadedData={(e) => {
            (e.target as HTMLVideoElement).play().catch(console.warn);
          }}
        />

        <AnimatePresence>
          {!videoBlobUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-elsa-900/20 to-elsa-500/10 rounded-2xl"
            >
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  rotate: [0, 2, -2, 0]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-elsa-500 to-elsa-900 flex items-center justify-center shadow-2xl"
              >
                <span className="text-4xl">🤖</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {currentState !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute bottom-4 left-4 right-4"
            >
              <div className="px-4 py-2 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-white text-sm font-medium">
                {currentState === 'thinking' && '🧠 ELSA is thinking...'}
                {currentState === 'speaking' && '🔊 Generating voice...'}
                {currentState === 'rendering' && '🎬 Animating avatar...'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <audio
        ref={audioRef}
        src={audioBlobUrl || undefined}
        muted={isMuted}
      />

      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={toggleMute}
          className="p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        {onPopOut && (
          <button
            onClick={isPoppedOut ? undefined : onPopOut}
            className="p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
            title={isPoppedOut ? 'Embed' : 'Pop out window'}
          >
            {isPoppedOut ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        )}

        <button
          className="p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
          title="Avatar settings"
        >
          <Settings size={18} />
        </button>
      </div>

      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        whileTap={{ opacity: 0.1 }}
        style={{ background: 'radial-gradient(circle at center, white, transparent 70%)' }}
      />
    </GlassCard>
  );
};
