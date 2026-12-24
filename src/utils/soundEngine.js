// Synthesized playful game sounds using Web Audio API (no external audio files needed)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  getContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, startTime, duration, type = 'sine', volume = 0.18, endFreq = null) {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  playTap() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.tone(520, ctx.currentTime, 0.06, 'sine', 0.12, 680);
  }

  playCoin() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(987.77, now, 0.1, 'triangle', 0.22); // B5
    this.tone(1318.51, now + 0.08, 0.28, 'triangle', 0.24); // E6
  }

  playSplitSuccess() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, now + idx * 0.07, 0.18, 'triangle', 0.2);
    });
  }

  playSpend() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Funny cartoon "uh-oh / boing" downward slide
    this.tone(420, now, 0.18, 'sawtooth', 0.12, 260);
    this.tone(260, now + 0.16, 0.28, 'triangle', 0.16, 150);
  }

  playSave() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Watering drop + happy chime
    this.tone(440, now, 0.12, 'sine', 0.18, 660);
    this.tone(660, now + 0.1, 0.15, 'sine', 0.18, 880);
    this.tone(1046.5, now + 0.22, 0.25, 'triangle', 0.16);
  }

  playSeed() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Magical kindness sparkle
    const notes = [659.25, 783.99, 987.77, 1318.51, 1567.98];
    notes.forEach((n, i) => {
      this.tone(n, now + i * 0.06, 0.22, 'sine', 0.15);
    });
  }

  playGoalReached() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fanfare = [
      { f: 523.25, t: 0, d: 0.12 },
      { f: 659.25, t: 0.12, d: 0.12 },
      { f: 783.99, t: 0.24, d: 0.12 },
      { f: 1046.5, t: 0.36, d: 0.45 },
    ];
    fanfare.forEach((n) => this.tone(n.f, now + n.t, n.d, 'triangle', 0.25));
  }
}

export const sound = new SoundEngine();
