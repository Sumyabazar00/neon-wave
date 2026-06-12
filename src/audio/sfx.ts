import type { GameEvent } from '../game/types';

// All SFX are synthesized oscillator sweeps — no audio assets.
export class Sfx {
  muted = false;
  private ctx: AudioContext | null = null;

  private audio(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private sweep(startFreq: number, endFreq: number, duration: number, type: OscillatorType, volume: number): void {
    if (this.muted) return;
    const ctx = this.audio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  play(events: GameEvent[]): void {
    for (const ev of events) {
      switch (ev.type) {
        case 'shot': this.sweep(880, 220, 0.07, 'square', 0.03); break;
        case 'explosion': this.sweep(220, 30, ev.big ? 0.6 : 0.25, 'sawtooth', 0.1); break;
        case 'pickup': this.sweep(440, 1320, 0.15, 'triangle', 0.08); break;
        case 'playerHit': this.sweep(330, 55, 0.4, 'sawtooth', 0.12); break;
        case 'bossSpawn': this.sweep(110, 440, 0.8, 'square', 0.08); break;
        case 'gameOver': this.sweep(440, 40, 1.2, 'sawtooth', 0.1); break;
      }
    }
  }
}
