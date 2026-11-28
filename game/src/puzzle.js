// Lullock dial puzzle: one piece at a time, turned slowly into its ghost outline.
// The dial never spins fast — the pointer drags it, and it eases along behind.

import { CONFIG } from './config.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function normDeg(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

function angleDiffDeg(a, b) {
  let d = normDeg(a) - normDeg(b);
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export class DialPuzzle {
  constructor() {
    this.pieceIndex = 0; // which of the five pieces is on the dial
    this.angleDeg = 200; // the dial starts far from the first target, on purpose
    this.targetAngleDeg = 200; // the dial rests where it starts until the player turns it
    this.settled = 0; // how many pieces have settled
    this.justSettled = false; // true for one frame after a settle, for the chime
    this.settleFlash = 0; // 0..1 glow that fades after a settle
    this.done = false;
  }

  get piece() {
    return CONFIG.pieces[this.pieceIndex];
  }

  get targetDeg() {
    return this.piece ? this.piece.targetDeg : 0;
  }

  // Pointer drag: the angle from the dial centre to the pointer becomes the goal.
  pointAt(cx, cy, px, py) {
    const a = Math.atan2(py - cy, px - cx) / DEG;
    this.targetAngleDeg = normDeg(a + 90); // 0 degrees is straight up
  }

  // Arrow keys nudge the dial a little, at the same gentle pace as dragging.
  nudge(deg) {
    this.targetAngleDeg = normDeg(this.targetAngleDeg + deg);
  }

  update(dtSec) {
    this.justSettled = false;
    if (this.done) return;

    // Ease toward the pointer's angle, capped so the dial can never whip around.
    const diff = angleDiffDeg(this.targetAngleDeg, this.angleDeg);
    const maxStep = CONFIG.maxTurnDegPerSec * dtSec;
    const step = Math.max(-maxStep, Math.min(maxStep, diff * CONFIG.dragEase * 60 * dtSec));
    this.angleDeg = normDeg(this.angleDeg + step);

    // Close enough, and nearly still: the piece settles into its outline.
    const offTarget = Math.abs(angleDiffDeg(this.angleDeg, this.targetDeg));
    if (offTarget <= CONFIG.settleToleranceDeg && Math.abs(diff) < 4) {
      this.angleDeg = this.targetDeg;
      this.settled += 1;
      this.settleFlash = 1;
      this.justSettled = true;
      this.pieceIndex += 1;
      if (this.pieceIndex >= CONFIG.pieces.length) {
        this.done = true;
      } else {
        // The next piece starts a little way off its target, so there is always a turn to make.
        this.angleDeg = normDeg(this.targetDeg + 140);
        this.targetAngleDeg = this.angleDeg;
      }
    }

    if (this.settleFlash > 0) this.settleFlash = Math.max(0, this.settleFlash - dtSec / 1.6);
  }

  // How far through the session the player is, 0 at the start, 1 when all five settle.
  get progress() {
    return this.settled / CONFIG.pieces.length;
  }

  reset() {
    this.pieceIndex = 0;
    this.angleDeg = 200;
    this.targetAngleDeg = 200;
    this.settled = 0;
    this.justSettled = false;
    this.settleFlash = 0;
    this.done = false;
  }
}

export { TAU, DEG, normDeg, angleDiffDeg };
