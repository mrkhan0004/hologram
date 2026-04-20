// frontend/src/hooks/useAvatarState.ts
import { useState, useCallback, useEffect } from 'react';
import { AvatarState, AvatarStateInterface } from '../types/avatar';

// Singleton state for the avatar
let globalState: AvatarStateInterface = {
  currentState: 'idle',
  videoBlobUrl: null,
  audioBlobUrl: null,
  isMuted: false,
  isSettingsOpen: false,
  isEffectsOpen: false,
};

// Listeners for state changes
const listeners = new Set<(state: AvatarStateInterface) => void>();

export const avatarStore = {
  get: () => globalState,
  set: (updates: Partial<AvatarStateInterface>) => {
    globalState = { ...globalState, ...updates };
    listeners.forEach(listener => listener({ ...globalState }));
  },
  subscribe: (listener: (state: AvatarStateInterface) => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};

export const useAvatarState = () => {
  const [state, setState] = useState<AvatarStateInterface>(globalState);

  useEffect(() => {
    return avatarStore.subscribe(setState);
  }, []);

  const setCurrentState = useCallback((newState: AvatarState) => {
    avatarStore.set({ currentState: newState });
  }, []);

  const setVideoBlobUrl = useCallback((url: string | null) => {
    avatarStore.set({ videoBlobUrl: url });
  }, []);

  const setAudioBlobUrl = useCallback((url: string | null) => {
    avatarStore.set({ audioBlobUrl: url });
  }, []);

  const toggleMute = useCallback(() => {
    avatarStore.set({ isMuted: !globalState.isMuted });
  }, []);

  const toggleSettings = useCallback(() => {
    avatarStore.set({ isSettingsOpen: !globalState.isSettingsOpen });
  }, []);

  const toggleEffects = useCallback(() => {
    avatarStore.set({ isEffectsOpen: !globalState.isEffectsOpen });
  }, []);

  return {
    ...state,
    setCurrentState,
    setVideoBlobUrl,
    setAudioBlobUrl,
    toggleMute,
    toggleSettings,
    toggleEffects,
  };
};

export const useAvatarStateDirect = () => {
  return {
    setState: (updates: Partial<AvatarStateInterface>) => {
      avatarStore.set(updates);
    }
  };
};
