// Lullock ambient sound: a soft synthesized night pad and a settling chime.
// Built only from Web Audio oscillators — no audio files, no network.

export class NightSound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padGain = null;
    this.muted = false;
    this.baseVolume = 0.5;
    this._oscillators = [];
  }

  // Must be called from a user gesture (the Begin button) so the browser allows sound.
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.baseVolume;
    this.master.connect(this.ctx.destination);

    // A low, warm pad: two detuned triangle waves a fifth apart, through a soft low-pass.
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(this.master);

    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.16;
    this.padGain.connect(filter);

    const tones = [110.0, 164.81, 220.0]; // A2, E3, A3 — a quiet open fifth
    for (const freq of tones) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 6;
      osc.connect(this.padGain);
      osc.start();
      this._oscillators.push(osc);
    }

    // A slow swell, like breathing, so the pad never sits flat.
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07; // one slow swell every ~14 seconds
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padGain.gain);
    lfo.start();
    this._oscillators.push(lfo);
  }

  // Ease the master volume toward a new level over a few seconds — never a jump.
  fadeTo(level, seconds = 4) {
    this.baseVolume = level;
    if (!this.ctx || !this.master) return;
    const target = this.muted ? 0 : level;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setValueAtTime(this.master.gain.value, this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(target, this.ctx.currentTime + seconds);
  }

  setMuted(muted) {
    this.muted = muted;
    if (!this.ctx || !this.master) return;
    const target = muted ? 0 : this.baseVolume;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setValueAtTime(this.master.gain.value, this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 1.5);
  }

  // A soft bell when a piece settles: one sine note with a long, gentle decay.
  chime() {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 523.25; // C5, soft and high, like a distant wind chime
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 3);
  }

  // An even softer tone for the breathing cue — one low note per breath phase.
  breathTone(high) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = high ? 392.0 : 329.63; // G4 on inhale, E4 on exhale
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 1.2);
    gain.gain.linearRampToValueAtTime(0.0001, t + 3.5);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 3.6);
  }
}
