/**
 * Pure procedural Web Audio API sound engine.
 * Zero external MP3/audio files. Muted by default per luxury UX guidelines.
 */
class NocturneAudio {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.ensureContext();
      this.playInspectChime();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    slideTo?: number,
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Soft crystalline chime when focusing on an artifact */
  public playInspectChime(): void {
    if (!this.enabled) return;
    this.playTone(587.33, 0, 0.55, 0.04, 'triangle'); // D5
    this.playTone(880.0, 0.06, 0.7, 0.03, 'sine'); // A5
  }

  /** Warm magical sparkle arpeggio when adding an artifact to the Trunk */
  public playAddToTrunk(): void {
    if (!this.enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5 major shimmer
    notes.forEach((freq, i) => {
      this.playTone(freq, i * 0.055, 0.75, 0.045 - i * 0.004, i % 2 === 0 ? 'sine' : 'triangle');
    });
  }

  /** Deeper warm bell chord for Owl Post demo dispatch */
  public playOwlDispatch(): void {
    if (!this.enabled) return;
    this.playTone(392.0, 0, 1.3, 0.05, 'triangle'); // G4
    this.playTone(587.33, 0.08, 1.25, 0.04, 'sine'); // D5
    this.playTone(739.99, 0.16, 1.35, 0.035, 'sine'); // F#5
    this.playTone(1174.66, 0.24, 1.5, 0.03, 'sine'); // D6
  }
}

export const nocturneAudio = new NocturneAudio();
