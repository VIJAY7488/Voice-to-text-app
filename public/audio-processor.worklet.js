class AudioProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    
    if (input && input[0]) {
      const channelData = input[0];
      
      // Convert Float32Array to Int16Array
      const pcm16 = new Int16Array(channelData.length);
      for (let i = 0; i < channelData.length; i++) {
        const clamped = Math.max(-1, Math.min(1, channelData[i]));
        pcm16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7FFF;
      }
      
      // Send PCM data to main thread
      this.port.postMessage(pcm16);
    }
    
    return true; // Keep processor alive
  }
}

registerProcessor('audio-processor', AudioProcessor);
