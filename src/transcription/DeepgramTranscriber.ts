type TranscriptCallback = (text: string, isFinal: boolean) => void;
type ErrorCallback = (error: Error) => void;

export class DeepgramTranscriber {
  private socket?: WebSocket;
  private isConnecting = false;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectTimeout?: number;

  async start(
    onTranscript: TranscriptCallback,
    onError?: ErrorCallback
  ): Promise<void> {
    if (this.isConnecting || this.isConnected) {
      throw new Error('Transcriber already started');
    }

    // Detect if running in Tauri or browser
    const isTauri = typeof window !== 'undefined' && '__TAURI__' in window;
    
    let apiKey: string;
    
    if (isTauri) {
      // Running in Tauri desktop app - get key from Rust backend
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        apiKey = await invoke<string>('get_deepgram_key');
      } catch (error) {
        const errorMsg = `Failed to get API key from Tauri: ${error}`;
        console.error(errorMsg);
        throw new Error(errorMsg);
      }
    } else {
      // Running in browser - get key from environment variable
      apiKey = import.meta.env.VITE_DEEPGRAM_API_KEY;
      
      if (!apiKey) {
        throw new Error('VITE_DEEPGRAM_API_KEY environment variable is not set');
      }
    }

    return new Promise((resolve, reject) => {
      this.isConnecting = true;

      this.socket = new WebSocket(
        "wss://api.deepgram.com/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000&interim_results=true",
        ["token", apiKey]
      );

      this.socket.onopen = () => {
        console.log('Deepgram connection established');
        this.isConnecting = false;
        this.isConnected = true;
        this.reconnectAttempts = 0;
        resolve();
      };

      this.socket.onmessage = (message) => {
        try {
          const data = JSON.parse(message.data);
          
          if (data.type === 'KeepAlive') {
            return;
          }

          if (data.type === 'Metadata') {
            console.log('Deepgram metadata:', data);
            return;
          }

          const alt = data.channel?.alternatives?.[0];
          if (alt?.transcript) {
            onTranscript(alt.transcript, data.is_final ?? false);
          }
        } catch (error) {
          console.error('Error parsing Deepgram message:', error);
          onError?.(new Error('Failed to parse transcript'));
        }
      };

      this.socket.onerror = (event) => {
        console.error('Deepgram WebSocket error:', event);
        this.isConnecting = false;
        this.isConnected = false;
        
        const error = new Error('Deepgram connection error');
        onError?.(error);
        
        if (this.reconnectAttempts === 0) {
          reject(error);
        }
      };

      this.socket.onclose = (event) => {
        console.log(`Deepgram connection closed: ${event.code} ${event.reason}`);
        this.isConnecting = false;
        this.isConnected = false;

        if (event.code === 1000 || event.code === 1001) {
          return;
        }

        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
          
          console.log(`Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);
          
          this.reconnectTimeout = window.setTimeout(() => {
            this.start(onTranscript, onError).catch((error) => {
              console.error('Reconnection failed:', error);
              onError?.(error);
            });
          }, delay);
        } else {
          const error = new Error('Max reconnection attempts reached');
          onError?.(error);
        }
      };

      setTimeout(() => {
        if (this.isConnecting) {
          this.socket?.close();
          this.isConnecting = false;
          reject(new Error('Connection timeout'));
        }
      }, 10000);
    });
  }

  sendAudio(chunk: Int16Array): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      this.socket.send(chunk.buffer);
      return true;
    } catch (error) {
      console.error('Error sending audio:', error);
      return false;
    }
  }

  stop(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = undefined;
    }

    this.reconnectAttempts = this.maxReconnectAttempts;
    this.isConnecting = false;
    this.isConnected = false;

    if (this.socket) {
      if (this.socket.readyState === WebSocket.OPEN) {
        this.socket.close(1000, 'Client closed connection');
      } else {
        this.socket.close();
      }
      this.socket = undefined;
    }
  }

  isActive(): boolean {
    return this.isConnected;
  }
}