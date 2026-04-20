import React from 'react';
import { Avatar } from './components/Avatar/Avatar';
import { AvatarControls } from './components/Avatar/AvatarControls';
import { AvatarEffects } from './components/Avatar/AvatarEffects';
import { SettingsPanel } from './components/Avatar/SettingsPanel';
import { ChatInput } from './components/Chat/ChatInput';
import { PerformanceMonitor } from './components/Dashboard/PerformanceMonitor';
import { useAvatarState } from './hooks/useAvatarState';
import { AnimatePresence } from 'framer-motion';

function App() {
  const { isSettingsOpen, isEffectsOpen, toggleSettings, toggleEffects } = useAvatarState();

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(14,165,233,0.1),transparent_70%)]" />
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-elsa-500/5 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-elsa-900/10 blur-[120px]" />

      <main className="relative z-10 max-w-7xl mx-auto px-4 h-screen flex flex-col md:flex-row gap-8 items-center justify-center">

        {/* Left Column: Avatar Display */}
        <div className="w-full max-w-md flex flex-col gap-6">
          <div className="relative group">
            <Avatar />
            <AvatarControls />
          </div>

          <div className="hidden md:block">
             <PerformanceMonitor />
          </div>
        </div>

        {/* Right Column: Interaction & Dashboard */}
        <div className="flex-1 w-full max-w-2xl flex flex-col gap-6 h-full justify-center">
          <div className="space-y-4">
             <div className="space-y-1">
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-elsa-400 to-elsa-600">
                  ELSA
                </h1>
                <p className="text-white/40 text-sm">
                  Evolving Life-like Synthetic Avatar
                </p>
             </div>
          </div>

          <div className="flex-1 flex flex-col justify-end">
            <ChatInput />
          </div>
        </div>
      </main>

      {/* Overlays */}
      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsPanel onClose={toggleSettings} />
        )}
        {isEffectsOpen && (
          <AvatarEffects onClose={toggleEffects} />
        )}
      </AnimatePresence>

      {/* Bottom HUD Info */}
      <div className="fixed bottom-4 left-4 right-4 flex justify-between items-center px-6 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-[10px] text-white/30 uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            System Online
          </span>
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-elsa-500" />
            Connection: Secure
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span>v1.0.0-alpha</span>
          <span className="text-white/10">|</span>
          <span>Latency: 142ms</span>
        </div>
      </div>
    </div>
  );
}

export default App;
