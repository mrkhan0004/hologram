// frontend/src/services/websocket.ts
// ============================================================================
// ELSA WebSocket Client - Type-safe real-time communication
// ============================================================================

import {
  WSMessage,
  WSMessageType,
  UserInputPayload,
  StatusPayload,
  TextChunkPayload,
  MediaPayload
} from '../types/websocket';

// Callbacks
export interface ELSAWebSocketCallbacks {
  onConnected?: (clientId: string) => void;
  onStatus?: (status: StatusPayload) => void;
  onTextChunk?: (chunk: TextChunkPayload) => void;
  onAudioReady?: (audio: MediaPayload) => void;
  onVideoReady?: (video: MediaPayload) => void;
  onError?: (error: string) => void;
  onMetrics?: (metrics: any) => void;
  onDisconnected?: () => void;
}

export class ELSAWebSocket {
  private ws: WebSocket | null = null;
  private baseUrl: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // ms

  // Callback properties
  public onConnected?: ELSAWebSocketCallbacks['onConnected'];
  public onStatus?: ELSAWebSocketCallbacks['onStatus'];
  public onTextChunk?: ELSAWebSocketCallbacks['onTextChunk'];
  public onAudioReady?: ELSAWebSocketCallbacks['onAudioReady'];
  public onVideoReady?: ELSAWebSocketCallbacks['onVideoReady'];
  public onError?: ELSAWebSocketCallbacks['onError'];
  public onMetrics?: ELSAWebSocketCallbacks['onMetrics'];
  public onDisconnected?: ELSAWebSocketCallbacks['onDisconnected'];

  constructor(baseUrl: string = 'ws://localhost:8000') {
    this.baseUrl = baseUrl;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const wsUrl = `${this.baseUrl}/ws`;
      console.log(`🔌 Connecting to ${wsUrl}`);

      try {
        this.ws = new WebSocket(wsUrl);
      } catch (e) {
        return reject(e);
      }

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        this.reconnectAttempts = 0;
        resolve();
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('❌ Failed to parse WebSocket message:', error);
          this.onError?.(`Parse error: ${error}`);
        }
      };

      this.ws.onclose = (event) => {
        console.log(`🔌 WebSocket closed: ${event.code} ${event.reason}`);
        this.ws = null;
        this.onDisconnected?.();

        // Auto-reconnect with exponential backoff
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts);
          console.log(`🔄 Reconnecting in ${delay/1000}s... (attempt ${this.reconnectAttempts + 1})`);

          setTimeout(() => {
            this.reconnectAttempts++;
            this.connect().catch(console.error);
          }, delay);
        } else {
          this.onError?.('Max reconnection attempts reached');
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        this.onError?.('Connection error');
        reject(error);
      };
    });
  }

  private handleMessage(message: WSMessage): void {
    switch (message.type) {
      case 'connected':
        this.onConnected?.(message.payload.client_id);
        break;
      case 'status':
        this.onStatus?.(message.payload as StatusPayload);
        break;
      case 'text_chunk':
        this.onTextChunk?.(message.payload as TextChunkPayload);
        break;
      case 'audio_ready':
        this.onAudioReady?.(message.payload as MediaPayload);
        break;
      case 'video_ready':
        this.onVideoReady?.(message.payload as MediaPayload);
        break;
      case 'error':
        this.onError?.(message.payload.message);
        break;
      case 'metrics_update':
        this.onMetrics?.(message.payload);
        break;
      case 'personality_changed':
        break;
    }
  }

  sendUserInput(input: UserInputPayload): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    const message: WSMessage = {
      type: 'user_input',
      payload: input,
      timestamp: Date.now()
    };

    this.ws.send(JSON.stringify(message));
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, 'Client initiated disconnect');
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Singleton Instance
export const elsaWS = new ELSAWebSocket(
  (import.meta as any).env.VITE_ELSA_WS_URL || 'ws://localhost:8000'
);
