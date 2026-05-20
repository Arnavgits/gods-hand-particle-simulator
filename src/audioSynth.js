// Generative Audio Engine (Web Audio API)
// Hybrid Engine: Sample-based loops with smooth crossfading + Synthesized effects

export class AudioSynth {
  constructor() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();

    // C Minor Pentatonic frequencies (C2 to C6)
    this.scale = [
      65.41, 77.78, 87.31, 98.00, 116.54, // C2 - Bb2
      130.81, 155.56, 174.61, 196.00, 233.08, // C3 - Bb3
      261.63, 311.13, 349.23, 392.00, 466.16, // C4 - Bb4
      523.25, 622.25, 698.46, 783.99, 932.33, // C5 - Bb5
      1046.50, 1244.51, 1396.91, 1567.98, 1864.66 // C6 - Bb6
    ];

    this.isPlaying = false;
    this.isInitialized = false;
    this.currentGesture = null;
    this.lastTriggerTime = 0;

    /** Looping gesture beds (palm is one-shot only — see `palmCanPlay`). */
    this.loopSampleNames = ["fist", "pinch", "point"];
    this.buffers = {};
    this.sources = {};
    this.gains = {};

    /** Re-arms after the hand leaves Open Palm so palm audio fires once per new palm show. */
    this.palmCanPlay = true;
  }

  async loadSample(url) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      return await this.ctx.decodeAudioData(arrayBuffer);
    } catch (e) {
      console.error("Failed to load sample:", url, e);
      return null;
    }
  }

  async initializeSynth() {
    if (this.isInitialized) return;

    // Master Output
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.ctx.destination);

    // Reverb / Delay Network for the Synths (The "Concert Hall" effect)
    this.delay = this.ctx.createDelay();
    this.delay.delayTime.value = 0.45;
    
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.5;
    
    this.reverbFilter = this.ctx.createBiquadFilter();
    this.reverbFilter.type = 'lowpass';
    this.reverbFilter.frequency.value = 1500;

    this.delay.connect(this.delayFeedback);
    this.delayFeedback.connect(this.reverbFilter);
    this.reverbFilter.connect(this.delay);
    this.delay.connect(this.masterGain);

    const loadTasks = [
      ...this.loopSampleNames.map(async (name) => {
        const buffer = await this.loadSample(`/sounds/${name}.mp3`);
        this.buffers[name] = buffer;

        if (buffer) {
          const gainNode = this.ctx.createGain();
          gainNode.gain.value = 0;
          gainNode.connect(this.masterGain);
          this.gains[name] = gainNode;

          const source = this.ctx.createBufferSource();
          source.buffer = buffer;
          source.loop = true;
          source.connect(gainNode);
          source.start(0);
          this.sources[name] = source;
        }
      }),
      (async () => {
        this.buffers.palm = await this.loadSample("/sounds/palm.mp3");
      })()
    ];
    await Promise.all(loadTasks);

    this.isInitialized = true;
  }

  start() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.isInitialized) this.initializeSynth();
    this.isPlaying = true;
  }

  // Crossfade utility for the background loops
  crossfadeTo(activeName) {
    const now = this.ctx.currentTime;
    const fadeDuration = 1.0; // 1-second smooth transition

    for (const name of this.loopSampleNames) {
      if (!this.gains[name]) continue;
      
      // Prevent clicking by canceling scheduled values
      this.gains[name].gain.cancelScheduledValues(now);
      this.gains[name].gain.setValueAtTime(this.gains[name].gain.value, now);
      
      if (name === activeName) {
        // Fade In
        this.gains[name].gain.linearRampToValueAtTime(1.0, now + fadeDuration);
      } else {
        // Fade Out
        this.gains[name].gain.linearRampToValueAtTime(0.0, now + fadeDuration);
      }
    }
  }

  // Synthesize a Triumphant Brass Swell
  playBrassSwell() {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.value = this.scale[5]; // C3
    osc2.frequency.value = this.scale[5] * 1.01;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(2500, this.ctx.currentTime + 0.5);
    filter.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 1.5);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.8);
    
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delay);
    
    osc1.start();
    osc2.start();
    osc1.stop(this.ctx.currentTime + 1.8);
    osc2.stop(this.ctx.currentTime + 1.8);
  }

  /** Plays `palm.mp3` once (no loop). Called only when `palmCanPlay` is true. */
  playPalmOnce() {
    const buffer = this.buffers.palm;
    if (!buffer || !this.ctx || !this.masterGain) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = false;

    const gain = this.ctx.createGain();
    gain.gain.value = 1;
    source.connect(gain);
    gain.connect(this.masterGain);

    const startAt = this.ctx.currentTime;
    source.start(startAt);
    source.stop(startAt + buffer.duration);
  }

  // Synthesize Shimmering Chimes
  playChime() {
    const freq = this.scale[15 + Math.floor(Math.random() * 10)]; // Random high notes
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2.5);
    
    osc.connect(gain);
    gain.connect(this.delay);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 2.5);
  }

  // Main interaction loop
  updateFromGesture(gestureObj) {
    if (!this.isPlaying || !this.ctx || !this.isInitialized) return;

    if (!gestureObj) {
      this.palmCanPlay = true;
      this.currentGesture = null;
      return;
    }

    const { gesture } = gestureObj;
    const now = this.ctx.currentTime;

    // Open Palm: one-shot per palm presentation (re-arms when palm is hidden)
    if (gesture === "Open Palm") {
      if (this.palmCanPlay) {
        this.playPalmOnce();
        this.palmCanPlay = false;
      }
    } else {
      this.palmCanPlay = true;
    }

    // Check if gesture changed
    if (gesture !== this.currentGesture) {
      this.currentGesture = gesture;

      // Looping beds — palm excluded (one-shot above)
      if (gesture === "Fist") {
        this.crossfadeTo("fist");
      } else if (gesture === "Pinch") {
        this.crossfadeTo("pinch");
      } else if (gesture === "Point") {
        this.crossfadeTo("point");
      }
      // If Thumbs Up or Peace Sign, we can leave the last loop playing or fade it out.
      // Let's fade out the loops slightly for the synth effects to shine, or just keep them playing.
      // I'll keep the last ambient loop playing under the synthesized effects.
      
      // Trigger synth one-shots
      if (gesture === "Thumbs Up") {
        this.playBrassSwell();
      }
    }

    // Continuous Modulations for remaining synth effects
    if (gesture === "Peace Sign") {
      // Random twinkling chimes over whatever loop is playing
      if (now - this.lastTriggerTime > 0.15) {
        if (Math.random() > 0.6) this.playChime();
        this.lastTriggerTime = now;
      }
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    }
    this.crossfadeTo(null); // Fade out all loops
  }
}

export const audioSynth = new AudioSynth();
