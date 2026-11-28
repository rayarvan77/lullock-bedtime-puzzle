// Lullock main: one session, four quiet screens.
// title → the slow puzzle → the breathing cue → goodnight.
// No score, no timer, no fail state. The session only ever gets darker and quieter.

import { CONFIG } from './config.js';
import { DialPuzzle } from './puzzle.js';
import { NightSound } from './audio.js';
import { BreathingCue, drawBreathing } from './breath.js';
import { drawScene, drawTitleScreen, drawGoodnight } from './render.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const hint = document.getElementById('hint');

const puzzle = new DialPuzzle();
const sound = new NightSound();
const breath = new BreathingCue((phaseName) => {
  if (phaseName === 'Breathe in') sound.breathTone(true);
  if (phaseName === 'Breathe out') sound.breathTone(false);
});

// session: 'title' | 'play' | 'breath' | 'goodnight'
let session = 'title';
let dim = 0; // 0..1 darkness veil, eased toward its target
let dimTarget = 0;
let dragging = false;
let lastTime = performance.now();

// ---- dimming and quieting: each settled piece darkens the room one step ----

function applyProgress() {
  const step = puzzle.settled;
  dimTarget = CONFIG.dimSteps[step];
  sound.fadeTo(CONFIG.volumeSteps[step], 5);
}

// ---- pointer and keyboard: turn the dial, slowly ----

function dialCentre() {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CONFIG.width / rect.width;
  const scaleY = CONFIG.height / rect.height;
  return { rect, scaleX, scaleY, cx: (CONFIG.width / 2) * scaleX, cy: 460 * scaleY };
}

function pointerAngle(event) {
  const { rect, scaleX, scaleY } = dialCentre();
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  return { x, y };
}

function insideButton(x, y, bx, by, bw, bh) {
  return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
}

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = pointerAngle(event);
  if (session === 'title' && insideButton(x, y, CONFIG.width / 2 - 130, 660, 260, 58)) {
    beginSession();
    return;
  }
  if (session === 'goodnight' && insideButton(x, y, CONFIG.width / 2 - 110, 580, 220, 52)) {
    restartSession();
    return;
  }
  if (session === 'play') {
    dragging = true;
    canvas.classList.add('dragging');
    puzzle.pointAt(CONFIG.width / 2, 460, x, y);
  }
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging || session !== 'play') return;
  const { x, y } = pointerAngle(event);
  puzzle.pointAt(CONFIG.width / 2, 460, x, y);
});

function endDrag() {
  dragging = false;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointerleave', endDrag);

window.addEventListener('keydown', (event) => {
  if (session === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    beginSession();
    return;
  }
  if (session === 'goodnight' && (event.key === 'Enter' || event.key === ' ')) {
    restartSession();
    return;
  }
  if (session !== 'play') return;
  if (event.key === 'ArrowLeft') puzzle.nudge(-4);
  if (event.key === 'ArrowRight') puzzle.nudge(4);
  if (event.key.toLowerCase() === 'm') sound.setMuted(!sound.muted);
});

// ---- session flow ----

function beginSession() {
  session = 'play';
  sound.start();
  sound.fadeTo(CONFIG.volumeSteps[0], 3);
  hint.textContent = 'drag the dial slowly · or use the arrow keys · M mutes the sound';
}

function restartSession() {
  puzzle.reset();
  breath.reset();
  dim = 0;
  dimTarget = 0;
  session = 'play';
  sound.fadeTo(CONFIG.volumeSteps[0], 3);
}

function beginBreathing() {
  session = 'breath';
  breath.reset();
  hint.textContent = 'breathe with the circle · three slow breaths';
  sound.breathTone(true);
}

function endSession() {
  session = 'goodnight';
  hint.textContent = 'goodnight';
  sound.fadeTo(0.03, 8);
}

// ---- the frame loop ----

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const timeSec = now / 1000;

  if (session === 'play') {
    puzzle.update(dt);
    if (puzzle.justSettled) {
      sound.chime();
      applyProgress();
    }
    if (puzzle.done) beginBreathing();
    // Ease the darkness toward its target so the dimming never jumps.
    dim += (dimTarget - dim) * Math.min(1, dt * 0.5);
    drawScene(ctx, puzzle, timeSec, dim);
  } else if (session === 'breath') {
    breath.update(dt);
    if (breath.finished) endSession();
    else drawBreathing(ctx, breath, timeSec);
  } else if (session === 'goodnight') {
    drawGoodnight(ctx, timeSec);
  } else {
    drawTitleScreen(ctx, timeSec);
  }

  requestAnimationFrame(frame);
}

// ---- screenshot hooks: ?shot=start | ?shot=mid | ?shot=breath ----
// These only pre-set the session state so real renders can be captured;
// the app itself never reads a shot parameter during normal play.

function applyShotParam() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  sound.start();
  if (shot === 'start') {
    session = 'title';
  } else if (shot === 'mid') {
    session = 'play';
    puzzle.settled = 2;
    puzzle.pieceIndex = 2;
    puzzle.angleDeg = 200;
    puzzle.targetAngleDeg = 200;
    dim = CONFIG.dimSteps[2];
    dimTarget = dim;
    sound.fadeTo(CONFIG.volumeSteps[2], 0.1);
  } else if (shot === 'breath') {
    session = 'breath';
    puzzle.settled = 5;
    puzzle.done = true;
    dim = CONFIG.dimSteps[5];
    dimTarget = dim;
    sound.fadeTo(CONFIG.volumeSteps[5], 0.1);
  }
}

// A small handle for automated checks: state, never control of the page.
window.__lullock = {
  session: () => session,
  settled: () => puzzle.settled,
  dim: () => dim,
  angle: () => puzzle.angleDeg,
  target: () => puzzle.targetAngleDeg,
  pieceTarget: () => (puzzle.piece ? puzzle.piece.targetDeg : 0),
  breathFinished: () => breath.finished,
};

applyShotParam();
requestAnimationFrame(frame);
