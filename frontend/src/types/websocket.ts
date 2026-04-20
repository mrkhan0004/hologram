// frontend/src/types/websocket.ts
// ============================================================================
// ELSA WebSocket Type Definitions
// ============================================================================

export type WSMessageType =
  | 'connected'
  | 'user_input'
  | 'status'
  | 'text_chunk'
  | 'audio_ready'
  | 'video_ready'
  | 'video_url'
  | 'error'
  | 'metrics_update'
  | 'personality_changed';

export interface WSMessage {
  type: WSMessageType;
  payload: Record<string, any>;
  timestamp?: number;
}

export interface UserInputPayload {
  text: string;
  personality?: string;
  hardware_pref?: 'local' | 'cloud' | 'auto';
}

export interface StatusPayload {
  state: 'idle' | 'thinking' | 'speaking' | 'rendering';
  message: string;
}

export interface TextChunkPayload {
  token: string;
  complete: boolean;
  full_text?: string;
}

export interface MediaPayload {
  base64: string;
  format: 'wav' | 'mp4';
  duration_sec?: number;
  sync_with_audio?: boolean;
}
