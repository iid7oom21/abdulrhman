// Local procedural renderer for Task 33: renders a declared harbour figure template transformed by the Task 29 path.
import {lights, origin} from './rules.js';
import {gridToFigureCanvas, projectPathToFigure, transformPoint} from './figure-rules.js';

const W = 960, H = 540;

function stroke(c, pts, colour, width = 1.5) {
  if (pts.length < 2) return;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke();
}

function shape(c, pts, colour) {
  if (pts.length < 3) return;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = colour;
  c.fill();
}

function circle(c, x, y, r, colour, lineWidth = 0) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (lineWidth) {
    c.strokeStyle = colour;
    c.lineWidth = lineWidth;
    c.stroke();
  } else {
    c.fillStyle = colour;
    c.fill();
  }
}

function drawBackdrop(c, palette, templateId) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.skyMid);
  sky.addColorStop(0.86, palette.skyLow);
  sky.addColorStop(1, '#121e28');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);

  // Deterministic paper grain and faint harbour stars.
  let seed = templateId === 'keeper' ? 9137 : templateId === 'projectionist' ? 4271 : 6841;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1600; i++) {
    c.fillStyle = i % 3 ? '#dce3df0c' : '#0b14201c';
    c.fillRect(rand() * W, rand() * H, 1.4, 0.8);
  }
  for (let i = 0; i < 85; i++) {
    circle(c, rand() * W, rand() * 370, 0.4 + rand() * 0.8, '#d4dde670');
  }

  // Harbour sea band & quay silhouette.
  c.fillStyle = '#172631';
  c.fillRect(0, 444, W, 96);
  for (let i = 0; i < 140; i++) {
    const x = rand() * W, y = 450 + rand() * 82;
    stroke(c, [[x, y], [x + 8 + rand() * 24, y]], i % 2 ? '#a8b7b026' : '#e0b88530', 1);
  }
  // Framing corner brackets matching Task 29's chart language.
  for (const [x, dx] of [[34, 1], [926, -1]]) {
    for (const [y, dy] of [[24, 1], [434, -1]]) {
      stroke(c, [[x + dx * 16, y], [x, y], [x, y + dy * 12]], '#d7c3a477', 1.25);
    }
  }
}

export function drawStarFigure(canvas, moves, templateId, {compact = false, showBindings = true} = {}) {
  const c = canvas.getContext('2d');
  if (!c) return false;
  const projection = projectPathToFigure(moves, templateId);
  if (!projection) return false;

  const {run, template, effects, trailPoints, bindings} = projection;
  const {palette, pivot, prop} = template;

  c.save();
  c.scale(canvas.width / W, canvas.height / H);
  drawBackdrop(c, palette, template.id);

  // Aura rays modulated by diagonal sweep & turns.
  const auraCenter = transformPoint({x: pivot.x, y: 250}, pivot, effects.leanDeg, effects.liftPx);
  const auraRadius = 155 + Math.round(effects.sweepRatio * 75) + effects.turns * 6;
  const aura = c.createRadialGradient(auraCenter.x, auraCenter.y, 18, auraCenter.x, auraCenter.y, auraRadius);
  aura.addColorStop(0, palette.accent + '2b');
  aura.addColorStop(0.55, palette.rim + '12');
  aura.addColorStop(1, palette.accent + '00');
  circle(c, auraCenter.x, auraCenter.y, auraRadius, aura);

  // Transform declared local figure silhouette by the path's directional lean & lift.
  const silPts = template.silhouette.map(([x, y]) => {
    const p = transformPoint({x, y}, pivot, effects.leanDeg, effects.liftPx);
    return [p.x, p.y];
  });

  // Ground shadow anchored beneath the figure.
  c.fillStyle = '#09101899';
  c.beginPath();
  c.ellipse(pivot.x + effects.leanDeg * 2.2, 460, 118 + Math.abs(effects.leanDeg) * 2, 14, 0, 0, Math.PI * 2);
  c.fill();

  // Main ink coat & rim edge.
  shape(c, silPts, palette.coat);
  stroke(c, [...silPts, silPts[0]], palette.rim, compact ? 2.6 : 2.2);

  // Inner fold line shifted by directional turns.
  const foldTop = transformPoint({x: pivot.x, y: 162}, pivot, effects.leanDeg, effects.liftPx);
  const foldMid = transformPoint({x: pivot.x + effects.leanDeg * 1.6, y: 310}, pivot, effects.leanDeg, effects.liftPx);
  const foldBot = transformPoint({x: pivot.x - effects.leanDeg * 1.1, y: 452}, pivot, effects.leanDeg, effects.liftPx);
  stroke(c, [[foldTop.x, foldTop.y], [foldMid.x, foldMid.y], [foldBot.x, foldBot.y]], palette.coatShade, 4);
  stroke(c, [[foldTop.x + 2, foldTop.y], [foldMid.x + 2, foldMid.y]], palette.rim + '66', 1.2);

  // Template-specific harbour/cinema prop transformed with the figure.
  if (prop.kind === 'lantern') {
    const pole = prop.pole.map(([x, y]) => {
      const p = transformPoint({x, y}, pivot, effects.leanDeg, effects.liftPx);
      return [p.x, p.y];
    });
    const g = transformPoint(prop.glow, pivot, effects.leanDeg, effects.liftPx);
    stroke(c, pole, palette.rim, 3);
    const halo = c.createRadialGradient(g.x, g.y, 2, g.x, g.y, 42);
    halo.addColorStop(0, '#ffe8b0bb');
    halo.addColorStop(1, '#ffe8b000');
    circle(c, g.x, g.y, 42, halo);
    circle(c, g.x, g.y, 9, '#fff2c9');
  } else if (prop.kind === 'reel') {
    const rc = transformPoint(prop.center, pivot, effects.leanDeg, effects.liftPx);
    const bo = transformPoint(prop.beamOrigin, pivot, effects.leanDeg, effects.liftPx);
    circle(c, rc.x, rc.y, prop.center.r, palette.coatShade);
    circle(c, rc.x, rc.y, prop.center.r, palette.rim, 2.2);
    circle(c, rc.x, rc.y, 8, palette.accent);
    // Subtle projector light cone oriented by eastward lean.
    const cone = [
      [bo.x, bo.y],
      [bo.x - 165, bo.y - 54 + effects.leanDeg * 2.5],
      [bo.x - 165, bo.y + 42 + effects.leanDeg * 2.5]
    ];
    shape(c, cone, '#ffd8a81c');
    circle(c, bo.x, bo.y, 6, palette.accent);
  } else if (prop.kind === 'tiller') {
    const pole = prop.pole.map(([x, y]) => {
      const p = transformPoint({x, y}, pivot, effects.leanDeg, effects.liftPx);
      return [p.x, p.y];
    });
    const cp = transformPoint(prop.compass, pivot, effects.leanDeg, effects.liftPx);
    stroke(c, pole, palette.rim, 3.2);
    circle(c, cp.x, cp.y, prop.compass.r, palette.rim, 1.8);
    stroke(c, [[cp.x - 10, cp.y], [cp.x + 10, cp.y]], palette.accent, 1.4);
    stroke(c, [[cp.x, cp.y - 10], [cp.x, cp.y + 10]], palette.accent, 1.4);
  }

  // Luminous binding threads from the 4 constellation lights to the figure's declared anchors.
  if (showBindings) {
    c.save();
    c.setLineDash([5, 5]);
    for (const b of bindings) {
      stroke(c, [[b.star.x, b.star.y], [b.anchor.x, b.anchor.y]], b.lit ? palette.thread : '#b8c7d433', b.lit ? 1.7 : 1);
      circle(c, b.anchor.x, b.anchor.y, b.lit ? 4.2 : 2.6, b.lit ? palette.accent : '#9fb0bd77');
    }
    c.restore();
  }

  // Overlay the exact Task 29 star path directly across the figure.
  if (trailPoints.length > 1) {
    const pts = trailPoints.map(p => [p.x, p.y]);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    stroke(c, pts, '#0c1824d8', compact ? 8 : 7);
    stroke(c, pts, palette.accent, compact ? 3.8 : 3.1);

    // Directional chevrons on each step so heading flow is visibly legible over the figure.
    if (!compact) {
      for (let i = 1; i < trailPoints.length; i++) {
        const a = trailPoints[i - 1], b = trailPoints[i];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        stroke(c, [
          [mx - 7 * Math.cos(ang - 0.55), my - 7 * Math.sin(ang - 0.55)],
          [mx, my],
          [mx - 7 * Math.cos(ang + 0.55), my - 7 * Math.sin(ang + 0.55)]
        ], '#fff8dc', 1.6);
      }
    }
  }

  // Origin diamond & the 4 harbour sky lights (I-IV).
  const start = gridToFigureCanvas(origin);
  stroke(c, [
    [start.x - 6, start.y], [start.x, start.y - 6],
    [start.x + 6, start.y], [start.x, start.y + 6], [start.x - 6, start.y]
  ], '#e5dfd0', 1.5);

  lights.forEach((p, idx) => {
    const pt = gridToFigureCanvas(p);
    const lit = run.touched.includes(idx);
    if (lit) circle(c, pt.x, pt.y, 13, '#f2c28036');
    circle(c, pt.x, pt.y, compact ? 8.5 : 9.5, lit ? '#ffe6ab' : '#cfdbe5', 1.4);
    circle(c, pt.x, pt.y, lit ? 4 : 2.5, lit ? '#fff2c4' : '#cfdbe5');
    if (!compact) {
      c.font = '13px Georgia, serif';
      c.textAlign = 'left';
      c.fillStyle = lit ? '#ffe8b8' : '#d2dce5';
      c.fillText(['I', 'II', 'III', 'IV'][idx], pt.x + 13, pt.y - 8);
    }
  });

  // Star head at the path's final position.
  const end = gridToFigureCanvas(run.current);
  const starPoly = [];
  for (let i = 0; i < 8; i++) {
    const ang = i * Math.PI / 4 - Math.PI / 2;
    const rad = i % 2 ? 3.5 : 11;
    starPoly.push([end.x + Math.cos(ang) * rad, end.y + Math.sin(ang) * rad]);
  }
  const glow = c.createRadialGradient(end.x, end.y, 2, end.x, end.y, 24);
  glow.addColorStop(0, '#ffe3a3b0');
  glow.addColorStop(1, '#ffe3a300');
  circle(c, end.x, end.y, 24, glow);
  shape(c, starPoly, '#fff8de');

  c.restore();
  return true;
}
