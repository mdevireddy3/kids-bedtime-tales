// Web Audio API engine for realistic paper page-turn SFX and optional ambient bedtime music
// with smooth fade in/out and automatic volume ducking during narration.

class BedtimeSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicMasterGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private chimeTimer: number | null = null;
  private melodyStep = 0;

  private musicEnabled = false;
  private baseMusicVolume = 0.38;
  private isDucked = false;

  // Soft F-major pentatonic bedtime music-box melody (Hz)
  private readonly lullabyNotes = [
    523.25, // C5
    659.25, // E5
    587.33, // D5
    440.0,  // A4
    523.25, // C5
    392.0,  // G4
    440.0,  // A4
    349.23, // F4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    523.25, // C5
    440.0,  // A4
    392.0,  // G4
    349.23, // F4
    0,      // gentle rest
  ];

  private readonly bassNotes = [174.61, 130.81, 146.83, 130.81]; // F3, C3, D3, C3

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const duration = 0.65;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise feels warmer and closer to matte storybook paper than harsh white noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.095;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Plays a realistic layered paper page-turn swoosh.
   * direction: 1 (forward flip) or -1 (backward flip)
   * intensity: 0.6 - 1.2 (gentle vs brisk swipe)
   */
  public playPageTurn(direction: 1 | -1 = 1, intensity = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clampedIntensity = Math.min(1.25, Math.max(0.55, intensity));
    const totalDur = direction === 1 ? 0.42 : 0.39;
    const buffer = this.getNoiseBuffer(ctx);

    // Layer 1: Soft finger brush sliding across paper grain
    const brushSource = ctx.createBufferSource();
    brushSource.buffer = buffer;
    brushSource.playbackRate.setValueAtTime(direction === 1 ? 0.95 : 1.05, now);

    const brushFilter = ctx.createBiquadFilter();
    brushFilter.type = 'bandpass';
    brushFilter.Q.setValueAtTime(1.15, now);
    brushFilter.frequency.setValueAtTime(direction === 1 ? 1100 : 1450, now);
    brushFilter.frequency.exponentialRampToValueAtTime(
      direction === 1 ? 2600 : 1950,
      now + totalDur * 0.42
    );
    brushFilter.frequency.exponentialRampToValueAtTime(620, now + totalDur);

    const brushGain = ctx.createGain();
    brushGain.gain.setValueAtTime(0.0001, now);
    brushGain.gain.linearRampToValueAtTime(0.24 * clampedIntensity, now + 0.045);
    brushGain.gain.exponentialRampToValueAtTime(0.42 * clampedIntensity, now + totalDur * 0.44);
    brushGain.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

    brushSource.connect(brushFilter);
    brushFilter.connect(brushGain);
    brushGain.connect(ctx.destination);
    brushSource.start(now, Math.random() * 0.12, totalDur + 0.05);

    // Layer 2: Crisp cardstock arch flutter mid-turn
    const snapSource = ctx.createBufferSource();
    snapSource.buffer = buffer;
    snapSource.playbackRate.setValueAtTime(1.38 + Math.random() * 0.14, now + 0.07);

    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'highpass';
    snapFilter.frequency.setValueAtTime(2100, now + 0.07);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, now + 0.07);
    snapGain.gain.linearRampToValueAtTime(0.14 * clampedIntensity, now + 0.13);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    snapSource.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapSource.start(now + 0.07, Math.random() * 0.18, 0.24);

    // Layer 3: Gentle soft thump as the page settles flat on the stack
    const settleOsc = ctx.createOscillator();
    settleOsc.type = 'sine';
    settleOsc.frequency.setValueAtTime(112, now + totalDur * 0.62);
    settleOsc.frequency.exponentialRampToValueAtTime(58, now + totalDur * 0.96);

    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.0001, now + totalDur * 0.62);
    settleGain.gain.linearRampToValueAtTime(0.045 * clampedIntensity, now + totalDur * 0.7);
    settleGain.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

    settleOsc.connect(settleGain);
    settleGain.connect(ctx.destination);
    settleOsc.start(now + totalDur * 0.62);
    settleOsc.stop(now + totalDur + 0.02);
  }

  private getTargetMusicGain(): number {
    if (!this.musicEnabled) return 0;
    const duckFactor = this.isDucked ? 0.26 : 1;
    return this.baseMusicVolume * duckFactor;
  }

  private applyMusicGain(durationSec = 0.55): void {
    if (!this.ctx || !this.musicMasterGain) return;
    const now = this.ctx.currentTime;
    const target = this.getTargetMusicGain();
    this.musicMasterGain.gain.cancelScheduledValues(now);
    this.musicMasterGain.gain.setValueAtTime(
      Math.max(0.0001, this.musicMasterGain.gain.value),
      now
    );
    if (target <= 0.0001) {
      this.musicMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    } else {
      this.musicMasterGain.gain.exponentialRampToValueAtTime(target, now + durationSec);
    }
  }

  public setMusicVolume(volume: number): void {
    this.baseMusicVolume = Math.min(0.85, Math.max(0.08, volume));
    if (this.musicEnabled) {
      this.applyMusicGain(0.18);
    }
  }

  public setDucked(ducked: boolean): void {
    if (this.isDucked === ducked) return;
    this.isDucked = ducked;
    if (this.musicEnabled) {
      this.applyMusicGain(ducked ? 0.45 : 0.9);
    }
  }

  private playMusicBoxNote(ctx: AudioContext, dest: AudioNode, freq: number, volume: number): void {
    if (freq <= 0) return;
    const now = ctx.currentTime;

    // Warm celesta/music-box bell tone + soft overtone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.22, now + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

    osc1.connect(noteGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(filter);
    filter.connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.45);
    osc2.stop(now + 0.85);
  }

  public setMusicEnabled(enabled: boolean): void {
    if (enabled === this.musicEnabled) return;
    this.musicEnabled = enabled;

    if (enabled) {
      const ctx = this.ensureContext();
      if (!ctx) {
        this.musicEnabled = false;
        return;
      }

      if (!this.musicMasterGain) {
        this.musicMasterGain = ctx.createGain();
        this.musicMasterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        this.musicMasterGain.connect(ctx.destination);
      }

      // Soft warm lullaby harmonic pad
      if (!this.padGain) {
        this.padGain = ctx.createGain();
        this.padGain.gain.setValueAtTime(0.055, ctx.currentTime);
        const padFilter = ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(420, ctx.currentTime);
        this.padGain.connect(padFilter);
        padFilter.connect(this.musicMasterGain);

        const chord = [174.61, 220.0, 261.63]; // F3 major triad
        this.padOscs = chord.map((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          osc.connect(this.padGain!);
          osc.start();
          return osc;
        });
      }

      this.applyMusicGain(1.1);

      // Kick off gentle music-box loop
      const playStep = () => {
        if (!this.musicEnabled || !this.ctx || !this.musicMasterGain) return;
        const freq = this.lullabyNotes[this.melodyStep % this.lullabyNotes.length];
        this.playMusicBoxNote(this.ctx, this.musicMasterGain, freq, 0.24);

        if (this.melodyStep % 4 === 0) {
          const bassIdx = Math.floor(this.melodyStep / 4) % this.bassNotes.length;
          this.playMusicBoxNote(this.ctx, this.musicMasterGain, this.bassNotes[bassIdx], 0.14);
        }
        this.melodyStep += 1;
      };

      playStep();
      if (this.chimeTimer !== null) {
        window.clearInterval(this.chimeTimer);
      }
      this.chimeTimer = window.setInterval(playStep, 1180);
    } else {
      if (this.chimeTimer !== null) {
        window.clearInterval(this.chimeTimer);
        this.chimeTimer = null;
      }
      this.applyMusicGain(0.45);
      const padOscsToStop = this.padOscs;
      const padGainRef = this.padGain;
      this.padOscs = [];
      this.padGain = null;
      window.setTimeout(() => {
        if (!this.musicEnabled) {
          padOscsToStop.forEach((osc) => {
            try {
              osc.stop();
              osc.disconnect();
            } catch {
              // ignore already stopped oscillator
            }
          });
          padGainRef?.disconnect();
        }
      }, 550);
    }
  }

  public dispose(): void {
    this.setMusicEnabled(false);
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
  }
}

export const soundEngine = new BedtimeSoundEngine();
