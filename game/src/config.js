// Lullock configuration: one calm session, five gentle pieces, then breath.
// Everything here is a slow number on purpose. Nothing in this file rushes.

export const CONFIG = {
  // Canvas the game draws into (the page stretches it to the window).
  width: 1280,
  height: 800,

  // The five pieces of the night, in the order they are settled.
  // Each piece has a target angle (degrees) on the dial and a soft colour.
  pieces: [
    { name: 'Crescent Moon', shape: 'moon', targetDeg: 38, colour: '#f2e3b3' },
    { name: 'Little Star', shape: 'star', targetDeg: 142, colour: '#ffe9a8' },
    { name: 'Sleepy Cloud', shape: 'cloud', targetDeg: 218, colour: '#cfd6ee' },
    { name: 'Night Owl', shape: 'owl', targetDeg: 296, colour: '#d8c9a3' },
    { name: 'Paper Lantern', shape: 'lantern', targetDeg: 12, colour: '#ffd9a0' },
  ],

  // How close (degrees) a piece must be to its ghost outline before it settles.
  settleToleranceDeg: 7,
  // The dial eases toward the pointer instead of snapping to it.
  dragEase: 0.14,
  // The dial can never spin faster than this (degrees per second).
  maxTurnDegPerSec: 55,

  // Dimming: darkness overlay opacity after each settled piece (0 = bright start).
  dimSteps: [0.0, 0.12, 0.24, 0.36, 0.47, 0.58],
  // Ambient sound volume after each settled piece (1 = full, fades to a whisper).
  volumeSteps: [0.5, 0.42, 0.34, 0.26, 0.17, 0.09],

  // The closing breathing cue: inhale, hold, exhale in seconds, repeated.
  breath: { inhaleSec: 4, holdSec: 4, exhaleSec: 6, rounds: 3 },

  // Palette: a low-contrast dusk that stays readable as it darkens.
  palette: {
    skyTop: '#1b2350',
    skyMid: '#2c2a55',
    skyBottom: '#4a3a5e',
    hillFar: '#241d3f',
    hillNear: '#1a1530',
    dialFace: '#2e2a52',
    dialRim: '#6f639e',
    ghost: 'rgba(242, 227, 179, 0.35)',
    text: '#e9e4f7',
    textSoft: '#b9b0d8',
  },
};
