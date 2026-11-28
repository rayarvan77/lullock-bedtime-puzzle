// Lullock rendering: a quiet night sky, a moon dial, and the piece on it.
// Everything is drawn on one canvas with soft shapes — no images, no files.

import { CONFIG } from './config.js';
import { TAU, DEG } from './puzzle.js';

// Fixed stars so the sky feels the same every night.
const STARS = [];
for (let i = 0; i < 90; i++) {
  const seed = (i * 2654435761) % 1000 / 1000;
  const seed2 = (i * 40503) % 1000 / 1000;
  STARS.push({
    x: seed * CONFIG.width,
    y: seed2 * CONFIG.height * 0.62,
    r: 0.6 + seed * 1.5,
    twinkle: 0.4 + seed2 * 0.6,
    phase: seed * TAU,
  });
}

function drawStarShape(ctx, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMoonShape(ctx, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  // Bite taken out of the disc makes the crescent.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(r * 0.45, -r * 0.18, r * 0.92, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawCloudShape(ctx, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(-r * 0.55, r * 0.15, r * 0.5, 0, TAU);
  ctx.arc(0, -r * 0.25, r * 0.68, 0, TAU);
  ctx.arc(r * 0.55, r * 0.15, r * 0.5, 0, TAU);
  ctx.fill();
  ctx.fillRect(-r * 1.05, -r * 0.1, r * 2.1, r * 0.55);
  ctx.restore();
}

function drawOwlShape(ctx, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  // Body: a soft rounded shape, two ear tufts, two closed sleepy eyes.
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.85, r * 1.05, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, -r * 0.75);
  ctx.lineTo(-r * 0.45, -r * 1.25);
  ctx.lineTo(-r * 0.15, -r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.7, -r * 0.75);
  ctx.lineTo(r * 0.45, -r * 1.25);
  ctx.lineTo(r * 0.15, -r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241d3f';
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.2, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.32, -r * 0.2, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawLanternShape(ctx, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  // A paper lantern: a warm rounded body with a small cap and tassel.
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.8, r * 1.0, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(-r * 0.3, -r * 1.25, r * 0.6, r * 0.28);
  ctx.fillRect(-r * 0.08, r * 1.0, r * 0.16, r * 0.55);
  ctx.strokeStyle = 'rgba(36, 29, 63, 0.55)';
  ctx.lineWidth = r * 0.06;
  for (const yy of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, yy * r);
    ctx.quadraticCurveTo(0, (yy + 0.12) * r, r * 0.72, yy * r);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPieceShape(ctx, shape, x, y, r, colour) {
  if (shape === 'moon') drawMoonShape(ctx, x, y, r, colour);
  else if (shape === 'star') drawStarShape(ctx, x, y, r, colour);
  else if (shape === 'cloud') drawCloudShape(ctx, x, y, r, colour);
  else if (shape === 'owl') drawOwlShape(ctx, x, y, r, colour);
  else if (shape === 'lantern') drawLanternShape(ctx, x, y, r, colour);
}

function drawHills(ctx, palette) {
  ctx.fillStyle = palette.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 560, 640, 620);
  ctx.quadraticCurveTo(960, 680, 1280, 600);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 700);
  ctx.quadraticCurveTo(400, 640, 800, 700);
  ctx.quadraticCurveTo(1100, 750, 1280, 690);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
}

function drawProgressStars(ctx, settled, total) {
  const y = 56;
  const gap = 46;
  const startX = CONFIG.width / 2 - ((total - 1) * gap) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * gap;
    if (i < settled) {
      drawStarShape(ctx, x, y, 13, '#ffe9a8');
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(233, 228, 247, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawDial(ctx, puzzle, timeSec, palette) {
  const cx = CONFIG.width / 2;
  const cy = 460;
  const outerR = 235;

  // The dial face and its rim.
  const face = ctx.createRadialGradient(cx, cy, 40, cx, cy, outerR);
  face.addColorStop(0, '#3a3468');
  face.addColorStop(1, palette.dialFace);
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = palette.dialRim;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Tick marks around the rim, one every 30 degrees.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(233, 228, 247, 0.35)';
  ctx.lineWidth = 2;
  for (let d = 0; d < 360; d += 30) {
    const a = d * DEG;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (outerR - 16), -Math.cos(a) * (outerR - 16));
    ctx.lineTo(Math.sin(a) * (outerR - 4), -Math.cos(a) * (outerR - 4));
    ctx.stroke();
  }
  ctx.restore();

  const piece = puzzle.piece;
  if (!piece) return;

  // The ghost outline: where this piece belongs, fixed at the top of the dial.
  const ghostR = 62;
  const gx = cx;
  const gy = cy - 150;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = CONFIG.palette.ghost;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.arc(gx, gy, ghostR + 12, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  drawPieceShape(ctx, piece.shape, gx, gy, ghostR, 'rgba(242, 227, 179, 0.22)');

  // The piece itself, riding the dial as it turns.
  const a = puzzle.angleDeg * DEG;
  const px = cx + Math.sin(a) * 150;
  const py = cy - Math.cos(a) * 150;
  const glow = 0.25 + puzzle.settleFlash * 0.75;
  ctx.save();
  ctx.shadowColor = piece.colour;
  ctx.shadowBlur = 18 + puzzle.settleFlash * 30;
  ctx.globalAlpha = 0.55 + glow * 0.45;
  drawPieceShape(ctx, piece.shape, px, py, ghostR, piece.colour);
  ctx.restore();

  // A small pointer on the rim follows the piece, so the turn is easy to track.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  ctx.fillStyle = piece.colour;
  ctx.beginPath();
  ctx.moveTo(0, -outerR - 14);
  ctx.lineTo(-9, -outerR + 4);
  ctx.lineTo(9, -outerR + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, puzzle, timeSec, dim) {
  const palette = CONFIG.palette;
  const W = CONFIG.width;
  const H = CONFIG.height;

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyMid);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars, twinkling very slowly.
  for (const s of STARS) {
    const tw = 0.5 + 0.5 * Math.sin(timeSec * 0.35 * s.twinkle + s.phase);
    ctx.globalAlpha = 0.35 + 0.5 * tw;
    ctx.fillStyle = '#e9e4f7';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawHills(ctx, palette);
  drawProgressStars(ctx, puzzle.settled, CONFIG.pieces.length);

  // Title and the current piece's name, kept low-contrast and calm.
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.text;
  ctx.font = '42px Georgia, serif';
  ctx.fillText('Lullock', W / 2, 128);
  ctx.fillStyle = palette.textSoft;
  ctx.font = 'italic 19px Georgia, serif';
  if (puzzle.done) {
    ctx.fillText('the night is settled — breathe now', W / 2, 162);
  } else {
    ctx.fillText(`turn the ${puzzle.piece.name.toLowerCase()} into its outline`, W / 2, 162);
  }

  drawDial(ctx, puzzle, timeSec, palette);

  // The dimming veil: the scene gradually darkens as pieces settle.
  if (dim > 0) {
    ctx.fillStyle = `rgba(6, 8, 24, ${dim.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // The settled stars stay faintly visible through the dark.
    ctx.globalAlpha = 1 - dim * 0.5;
    drawProgressStars(ctx, puzzle.settled, CONFIG.pieces.length);
    ctx.globalAlpha = 1;
  }
}

export function drawTitleScreen(ctx, timeSec) {
  const palette = CONFIG.palette;
  const W = CONFIG.width;
  const H = CONFIG.height;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyMid);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    const tw = 0.5 + 0.5 * Math.sin(timeSec * 0.35 * s.twinkle + s.phase);
    ctx.globalAlpha = 0.35 + 0.5 * tw;
    ctx.fillStyle = '#e9e4f7';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHills(ctx, palette);

  // A big sleepy moon over the hills.
  drawMoonShape(ctx, W / 2, 300, 110, '#f2e3b3');

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.text;
  ctx.font = '64px Georgia, serif';
  ctx.fillText('Lullock', W / 2, 500);
  ctx.fillStyle = palette.textSoft;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('the bedtime puzzle that dims you to sleep', W / 2, 540);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('one slow puzzle · five gentle pieces · then a breath', W / 2, 580);
  ctx.fillText('no score · no timer · nothing to win or lose', W / 2, 610);

  // The Begin button, drawn as a soft pill.
  const bw = 260;
  const bh = 58;
  const bx = W / 2 - bw / 2;
  const by = 660;
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 0.8);
  ctx.fillStyle = `rgba(242, 227, 179, ${0.14 + pulse * 0.06})`;
  ctx.strokeStyle = 'rgba(242, 227, 179, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 29);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2e3b3';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Begin winding down', W / 2, by + 37);
}

export function drawGoodnight(ctx, timeSec) {
  const palette = CONFIG.palette;
  const W = CONFIG.width;
  const H = CONFIG.height;
  ctx.fillStyle = '#070a1c';
  ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    const tw = 0.5 + 0.5 * Math.sin(timeSec * 0.3 * s.twinkle + s.phase);
    ctx.globalAlpha = 0.25 + 0.45 * tw;
    ctx.fillStyle = '#e9e4f7';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMoonShape(ctx, W / 2, 250, 70, 'rgba(242, 227, 179, 0.85)');
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.text;
  ctx.font = '52px Georgia, serif';
  ctx.fillText('Goodnight.', W / 2, 420);
  ctx.fillStyle = palette.textSoft;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('the night is settled, and so are you', W / 2, 462);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('close the tab whenever you like — or begin again, slowly', W / 2, 520);

  const bw = 220;
  const bh = 52;
  const bx = W / 2 - bw / 2;
  const by = 580;
  ctx.fillStyle = 'rgba(242, 227, 179, 0.1)';
  ctx.strokeStyle = 'rgba(242, 227, 179, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2e3b3';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Begin again', W / 2, by + 33);
}
