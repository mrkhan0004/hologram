// frontend/src/types/avatar.ts
// ============================================================================
// ELSA Avatar State Interfaces
// ============================================================================

export type AvatarState = 'idle' | 'thinking' | 'speaking' | 'rendering';

export interface AvatarStateInterface {
  currentState: AvatarState;
  videoBlobUrl: string | null;
  audioBlobUrl: string | null;
  isMuted: boolean;
  isSettingsOpen: boolean;
  isEffectsOpen: boolean;
}
