export class AudioCapture {
  private audioContext?: AudioContext;
  private workletNode?: AudioWorkletNode;
  private source?: MediaStreamAudioSourceNode;
  private stream?: MediaStream;
  private isCapturing = false;
  private onAudioChunk?: (chunk: Int16Array) => void;

  async start(onAudioChunk: (chunk: Int16Array) => void): Promise<void> {
    if (this.isCapturing) {
      throw new Error('Audio capture already in progress');
    }

    this.onAudioChunk = onAudioChunk;

    try {
      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });

      // Create audio context
      this.audioContext = new AudioContext({ sampleRate: 16000 });
      console.log(`Audio context sample rate: ${this.audioContext.sampleRate}Hz`);

      // Load AudioWorklet module
      await this.audioContext.audioWorklet.addModule('/audio-processor.worklet.js');

      // Create worklet node
      this.workletNode = new AudioWorkletNode(this.audioContext, 'audio-processor');
      
      // Listen for audio data from worklet
      this.workletNode.port.onmessage = (event) => {
        if (this.isCapturing && this.onAudioChunk) {
          this.onAudioChunk(event.data);
        }
      };

      // Connect audio graph
      this.source = this.audioContext.createMediaStreamSource(this.stream);
      this.source.connect(this.workletNode);
      this.workletNode.connect(this.audioContext.destination);
      
      this.isCapturing = true;
    } catch (error) {
      this.cleanup();
      
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        throw new Error('Microphone permission denied');
      } else if (error instanceof DOMException && error.name === 'NotFoundError') {
        throw new Error('No microphone found');
      }
      throw error;
    }
  }

  stop(): void {
    this.isCapturing = false;
    this.cleanup();
  }

  private cleanup(): void {
    this.workletNode?.disconnect();
    this.source?.disconnect();
    this.stream?.getTracks().forEach(track => track.stop());
    this.audioContext?.close();
    
    this.workletNode = undefined;
    this.source = undefined;
    this.stream = undefined;
    this.audioContext = undefined;
    this.onAudioChunk = undefined;
  }

  isActive(): boolean {
    return this.isCapturing;
  }
}