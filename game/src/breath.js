// Lullock closing breathing cue: three slow breaths, inhale — hold — exhale.
// A circle grows as you breathe in, rests, and shrinks as you breathe out.

import { CONFIG } from './config.js';

const PHASES = [
  { name: 'Breathe in', seconds: CONFIG.breath.inhaleSec, toneHigh: true },
  { name: 'Hold', seconds: CONFIG.breath.holdSec, toneHigh: false },
  { name: 'Breathe out', seconds: CONFIG.breath.exhaleSec, toneHigh: false },
];

export class BreathingCue {
  constructor(onPhase) {
    this.onPhase = onPhase || (() => {});
    this.round = 0; // 0-based breath number
    this.phaseIndex = 0;
    this.phaseElapsed = 0;
    this.finished = false;
    this._announced = -1;
  }

  get phase() {
    return PHASES[this.phaseIndex];
  }

  get totalRounds() {
    return CONFIG.breath.rounds;
  }

  update(dtSec) {
    if (this.finished) return;
    this.phaseElapsed += dtSec;
    if (this.phaseElapsed >= this.phase.seconds) {
      this.phaseElapsed = 0;
      this.phaseIndex += 1;
      if (this.phaseIndex >= PHASES.length) {
        this.phaseIndex = 0;
        this.round += 1;
        if (this.round >= CONFIG.breath.rounds) {
          this.finished = true;
          return;
        }
      }
      this.onPhase(this.phase.name);
    }
  }

  // 0..1 progress of the circle's size within the current phase.
  circleScale() {
    const p = this.phase;
    const t = Math.min(1, this.phaseElapsed / p.seconds);
    if (p.name === 'Breathe in') return 0.45 + 0.55 * smooth(t);
    if (p.name === 'Hold') return 1;
    return 1 - 0.55 * smooth(t);
  }

  get label() {
    return this.phase.name;
  }

  get roundText() {
    return `breath ${Math.min(this.round + 1, this.totalRounds)} of ${this.totalRounds}`;
  }

  reset() {
    this.round = 0;
    this.phaseIndex = 0;
    this.phaseElapsed = 0;
    this.finished = false;
  }
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

export function drawBreathing(ctx, cue, timeSec) {
  const W = CONFIG.width;
  const H = CONFIG.height;
  const palette = CONFIG.palette;

  // A near-dark room: the dimming has finished its work.
  ctx.fillStyle = '#0a0d24';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  const cy = 380;
  const baseR = 150;
  const r = baseR * cue.circleScale();

  // Soft rings around the breathing circle.
  ctx.strokeStyle = 'rgba(233, 228, 247, 0.12)';
  ctx.lineWidth = 1.5;
  for (const rr of [baseR * 0.45, baseR, baseR * 1.35]) {
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // The breathing circle itself, glowing faintly like a night light.
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
  glow.addColorStop(0, 'rgba(242, 227, 179, 0.55)');
  glow.addColorStop(1, 'rgba(242, 227, 179, 0.12)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 227, 179, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.text;
  ctx.font = '40px Georgia, serif';
  ctx.fillText(cue.label, cx, 640);
  ctx.fillStyle = palette.textSoft;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('follow the circle, nothing else', cx, 676);
  ctx.font = '17px Georgia, serif';
  ctx.fillText(cue.roundText, cx, 712);
}
