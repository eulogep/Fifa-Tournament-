// Synthesized Web Audio API Game Feel Engine — zero external files, instant response

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Crisp 35ms console D-pad / analog stick hover tick */
  public playHoverTick(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.032);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  /** Tactile bass thump + harmonic lock-in confirmation */
  public playConfirmThud(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low kinetic impact
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(165, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.13);
    subGain.gain.setValueAtTime(0.16, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.15);

    // Bright harmonic confirmation ping
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(660, now + 0.02);
    ping.frequency.exponentialRampToValueAtTime(990, now + 0.12);
    pingGain.gain.setValueAtTime(0.06, now + 0.02);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    ping.connect(pingGain);
    pingGain.connect(ctx.destination);
    ping.start(now + 0.02);
    ping.stop(now + 0.17);
  }

  /** Soft downward menu back sweep */
  public playBackSweep(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /** Short double low buzz for validation error */
  public playErrorBuzz(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.09].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now + offset);
      gain.gain.setValueAtTime(0.055, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.07);
    });
  }

  /** FUT-inspired rising pitch sweep leading into identity or opponent reveal */
  public playPackReveal(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Rising tension chord
    const riser = ctx.createOscillator();
    const riserGain = ctx.createGain();
    riser.type = 'triangle';
    riser.frequency.setValueAtTime(220, now);
    riser.frequency.exponentialRampToValueAtTime(587.33, now + 0.32);
    riserGain.gain.setValueAtTime(0.03, now);
    riserGain.gain.linearRampToValueAtTime(0.09, now + 0.28);
    riserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    riser.connect(riserGain);
    riserGain.connect(ctx.destination);
    riser.start(now);
    riser.stop(now + 0.36);

    // Impact drop chord on beat
    [110, 440, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + 0.32);
      if (idx === 0) {
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.65);
      }
      gain.gain.setValueAtTime(idx === 0 ? 0.18 : 0.055, now + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.32);
      osc.stop(now + 0.74);
    });
  }

  /** Kinetic match-cut broadcast wipe whoosh + stadium chime */
  public playWhistleCut(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + 0.26);
    filter.Q.value = 3;

    sweep.frequency.setValueAtTime(120, now);
    sweep.frequency.exponentialRampToValueAtTime(480, now + 0.26);
    sweepGain.gain.setValueAtTime(0.07, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    sweep.connect(filter);
    filter.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.34);

    // Crisp stadium impact beat
    const beat = ctx.createOscillator();
    const beatGain = ctx.createGain();
    beat.type = 'sine';
    beat.frequency.setValueAtTime(150, now + 0.24);
    beat.frequency.exponentialRampToValueAtTime(45, now + 0.45);
    beatGain.gain.setValueAtTime(0.18, now + 0.24);
    beatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    beat.connect(beatGain);
    beatGain.connect(ctx.destination);
    beat.start(now + 0.24);
    beat.stop(now + 0.5);
  }
}

export const gameAudio = new GameAudioEngine();
