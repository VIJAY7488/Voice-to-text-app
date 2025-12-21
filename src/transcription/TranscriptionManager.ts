import { AudioCapture } from '../audio/AudioCapture';
import { DeepgramTranscriber } from './DeepgramTranscriber';

export interface TranscriptionOptions {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (error: Error) => void;
  onStateChange?: (state: TranscriptionState) => void;
}

export enum TranscriptionState {
  IDLE = 'idle',
  CONNECTING = 'connecting',
  ACTIVE = 'active',
  ERROR = 'error',
  STOPPING = 'stopping'
}

export class TranscriptionManager {
  private audioCapture: AudioCapture;
  private transcriber: DeepgramTranscriber;
  private state: TranscriptionState = TranscriptionState.IDLE;
  private options?: TranscriptionOptions;

  constructor() {
    this.audioCapture = new AudioCapture();
    this.transcriber = new DeepgramTranscriber();
  }

  async start(options: TranscriptionOptions): Promise<void> {
    if (this.state !== TranscriptionState.IDLE) {
      throw new Error(`Cannot start: current state is ${this.state}`);
    }

    this.options = options;
    this.setState(TranscriptionState.CONNECTING);

    try {
      await this.transcriber.start(
        options.onTranscript,
        (error) => {
          this.setState(TranscriptionState.ERROR);
          options.onError?.(error);
        }
      );

      await this.audioCapture.start((chunk) => {
        this.transcriber.sendAudio(chunk);
      });

      this.setState(TranscriptionState.ACTIVE);
    } catch (error) {
      this.setState(TranscriptionState.ERROR);
      await this.cleanup();
      
      const errorMessage = error instanceof Error ? error : new Error(String(error));
      options.onError?.(errorMessage);
      throw errorMessage;
    }
  }

  async stop(): Promise<void> {
    if (this.state === TranscriptionState.IDLE) {
      return;
    }

    this.setState(TranscriptionState.STOPPING);
    await this.cleanup();
    this.setState(TranscriptionState.IDLE);
  }

  private async cleanup(): Promise<void> {
    this.audioCapture.stop();
    await new Promise(resolve => setTimeout(resolve, 100));
    this.transcriber.stop();
  }

  private setState(newState: TranscriptionState): void {
    this.state = newState;
    this.options?.onStateChange?.(newState);
  }

  getState(): TranscriptionState {
    return this.state;
  }

  isActive(): boolean {
    return this.state === TranscriptionState.ACTIVE;
  }
}