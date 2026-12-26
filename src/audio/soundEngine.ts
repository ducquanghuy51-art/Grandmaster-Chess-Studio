/**
 * Self-contained Web Audio API acoustic synthesizer for Grandmaster Chess Studio.
 * Zero external audio URLs; all sounds are procedurally synthesized in real time.
 */
class ChessSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7; // 0.0 .. 1.0

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay restriction until user gesture
      });
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.exp((-i / length) * 6);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    return buffer;
  }

  /**
   * Tactile wooden/stone thock for a standard chess move.
   */
  public playMove(delaySec = 0, pitchJitter = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime + delaySec;
    const gainMaster = this.volume * 0.45;

    // 1. Woody resonant body
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 185 * pitchJitter;
    osc.frequency.setValueAtTime(baseFreq * 1.35, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, t + 0.065);

    oscGain.gain.setValueAtTime(0.0001, t);
    oscGain.gain.linearRampToValueAtTime(gainMaster, t + 0.004);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.085);

    // 2. Crisp contact transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.04);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150 * pitchJitter, t);
    filter.Q.setValueAtTime(1.8, t);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(gainMaster * 0.65, t);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);
    noise.stop(t + 0.042);
  }

  /**
   * Heavier, sharper percussive impact when capturing an opponent piece.
   */
  public playCapture(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const gainMaster = this.volume * 0.58;

    // Low punchy thud
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(68, t + 0.11);

    oscGain.gain.setValueAtTime(0.0001, t);
    oscGain.gain.linearRampToValueAtTime(gainMaster, t + 0.005);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);

    // Sharp snap click
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.06);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(850, t);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(gainMaster * 0.78, t);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);
    noise.stop(t + 0.062);
  }

  /**
   * Distinct two-step King + Rook castling rhythm.
   */
  public playCastle(): void {
    this.playMove(0, 0.96);
    this.playMove(0.115, 1.12);
  }

  /**
   * Bright shimmering ascending triad for Pawn Promotion.
   */
  public playPromote(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6

    notes.forEach((freq, idx) => {
      const start = t + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(this.volume * 0.28, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  /**
   * Dramatic, unmistakable warning chime for CHECK!
   */
  public playCheck(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const masterGain = this.volume * 0.42;

    // Tactile piece impact first
    this.playMove(0, 1.14);

    // Dramatic metallic tension fifth + minor second bell strike
    const freqs = [440, 622.25, 880]; // A4, D#5 (tritone tension!), A5
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 1 ? 'sawtooth' : 'triangle';

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, t);
      filter.frequency.exponentialRampToValueAtTime(700, t + 0.42);

      osc.frequency.setValueAtTime(freq, t + 0.02);
      gain.gain.setValueAtTime(0.0001, t + 0.02);
      gain.gain.linearRampToValueAtTime(
        idx === 1 ? masterGain * 0.42 : masterGain * 0.55,
        t + 0.035
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + 0.02);
      osc.stop(t + 0.5);
    });
  }

  /**
   * Grand resolution audio cue for Checkmate / Victory / Draw.
   */
  public playGameOver(outcome: 'win' | 'loss' | 'draw'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const chord =
      outcome === 'win'
        ? [261.63, 329.63, 392.0, 523.25, 659.25] // Grand C Major fanfare
        : outcome === 'loss'
          ? [392.0, 349.23, 311.13, 261.63] // Solemn descending C minor cadence
          : [329.63, 392.0, 440.0, 392.0]; // Calm neutral draw resolution

    chord.forEach((freq, idx) => {
      const start = t + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(this.volume * 0.3, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  }

  /**
   * Subtle mechanical horological watch tick for low-time warning (< 10s).
   */
  public playLowTimeTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, t);
    osc.frequency.exponentialRampToValueAtTime(784, t + 0.04);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(this.volume * 0.24, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }
}

export const soundEngine = new ChessSoundEngine();
