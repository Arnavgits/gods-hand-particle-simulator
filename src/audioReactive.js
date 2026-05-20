/**
 * Audio Reactive Module
 * Provides Web Audio API microphone input analysis
 * Exposes audio frequency data for physics engine integration
 */

class AudioReactive {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.microphone = null;
    this.dataArray = null;
    this.isActive = false;
    this.isInitialized = false;
    this.averageFrequency = 0;
    this.peakFrequency = 0;
    this.bassEnergy = 0;
    this.trebleEnergy = 0;
    this.FFT_SIZE = 256;
  }

  /**
   * Initialize Web Audio API and request microphone access
   * @returns {Promise<boolean>} Success status
   */
  async initialize() {
    if (this.isInitialized) return true;

    try {
      // Create audio context
      const audioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new audioContextClass();

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Create analyser node
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = this.FFT_SIZE;

      // Connect microphone stream to analyser
      const source = this.audioContext.createMediaStreamSource(stream);
      source.connect(this.analyser);

      // Initialize data array
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      this.isInitialized = true;
      this.isActive = true;

      console.log('Audio Reactive: Microphone initialized successfully');
      return true;
    } catch (error) {
      console.error('Audio Reactive: Failed to initialize microphone', error);
      this.isInitialized = false;
      this.isActive = false;
      return false;
    }
  }

  /**
   * Update audio analysis data
   * Called regularly (e.g., in animation loop)
   */
  update() {
    if (!this.isActive || !this.analyser || !this.dataArray) return;

    // Get frequency data
    this.analyser.getByteFrequencyData(this.dataArray);

    // Calculate average frequency
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      sum += this.dataArray[i];
    }
    this.averageFrequency = sum / this.dataArray.length;

    // Find peak frequency
    this.peakFrequency = Math.max(...this.dataArray);

    // Calculate bass energy (lower frequencies)
    const bassEnd = Math.floor(this.dataArray.length * 0.1);
    let bassSum = 0;
    for (let i = 0; i < bassEnd; i++) {
      bassSum += this.dataArray[i];
    }
    this.bassEnergy = bassSum / bassEnd;

    // Calculate treble energy (higher frequencies)
    const trebleStart = Math.floor(this.dataArray.length * 0.7);
    let trebleSum = 0;
    for (let i = trebleStart; i < this.dataArray.length; i++) {
      trebleSum += this.dataArray[i];
    }
    this.trebleEnergy = trebleSum / (this.dataArray.length - trebleStart);
  }

  /**
   * Get normalized audio data (0-1 range)
   * @returns {Object} Audio metrics normalized to 0-1
   */
  getAudioData() {
    return {
      // Overall average frequency (0-1)
      average: this.averageFrequency / 255,
      // Peak frequency spike (0-1)
      peak: this.peakFrequency / 255,
      // Low frequency energy (0-1)
      bass: this.bassEnergy / 255,
      // High frequency energy (0-1)
      treble: this.trebleEnergy / 255,
      // Raw frequency array for advanced use
      frequencyData: this.dataArray,
      // Activation status
      isActive: this.isActive,
    };
  }

  /**
   * Get raw frequency byte array
   * @returns {Uint8Array} Frequency data array
   */
  getFrequencyArray() {
    return this.dataArray;
  }

  /**
   * Check if audio analysis is active
   * @returns {boolean}
   */
  isAudioActive() {
    return this.isActive && this.isInitialized;
  }

  /**
   * Stop audio analysis
   */
  stop() {
    if (this.audioContext) {
      this.audioContext.close();
    }
    this.isActive = false;
  }

  /**
   * Resume audio analysis (for audio context suspension)
   */
  async resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
      this.isActive = true;
    }
  }
}

// Export singleton instance
export const audioReactive = new AudioReactive();
