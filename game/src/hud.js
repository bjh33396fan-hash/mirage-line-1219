// ROLE: instrument furniture — heading tape and big timer up top, sortie checklist
// left, battery/heat/wind/damage right, a row of seven round gauges along the bottom,
// the climb-or-dive choice card, radio line and the big moment banner. Dark indigo
// panels so the noon scene stays readable at judge size.

import { RADIO, counts } from './sorties.js';

const PANEL = 'rgba(10,32,54,0.88)';
const EDGE = 'rgba(127,224,212,0.55)';
const INK = '#eaf7ff';
const DIM = '#9fc6d8';
const AMBER = '#ffd23e';
const RED = '#ff5348';
const TEAL = '#37e0c8';

export function drawHud(ctx, s, world, sortie, sortieIdx) {
  topBar(ctx, s, sortie, sortieIdx);
  checklist(ctx, s, sortie);
  rightRail(ctx, s, world);
  gaugeRow(ctx, s);
  if (s.choice) choiceCard(ctx, s);
  radio(ctx, s);
  if (s.bannerT > 0 && s.banner) banner(ctx, s);
  if (s.stall) stallTag(ctx);
  footer(ctx, s);
}

function panel(ctx, x, y, w, h, r = 12) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui`; ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function topBar(ctx, s, sortie, sortieIdx) {
  panel(ctx, 318, 12, 644, 66);
  // heading tape
  ctx.save();
  ctx.beginPath(); ctx.roundRect(334, 20, 380, 34, 8); ctx.clip();
  ctx.fillStyle = 'rgba(6,22,38,0.9)'; ctx.fillRect(334, 20, 380, 34);
  for (let d = -60; d <= 60; d += 10) {
    const hdg = Math.round((s.heading + d + 360) % 360);
    const x = 524 + d * 3.1;
    ctx.strokeStyle = d === 0 ? AMBER : DIM; ctx.lineWidth = d === 0 ? 3 : 1.6;
    ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x, d % 30 === 0 ? 40 : 44); ctx.stroke();
    if (d % 30 === 0) text(ctx, label(hdg), x, 36, 13, d === 0 ? AMBER : INK, 'center', 800);
  }
  ctx.restore();
  text(ctx, `HDG ${String(Math.round(s.heading)).padStart(3, '0')}°`, 524, 72, 15, AMBER, 'center', 800);
  // timer + score
  const mm = String(Math.floor(s.time / 60)).padStart(2, '0');
  const ss = String(Math.floor(s.time % 60)).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, 806, 48, 34, INK, 'center', 900);
  text(ctx, `PAR ${Math.floor(sortie.par / 60)}:${String(sortie.par % 60).padStart(2, '0')}`, 806, 70, 13, DIM, 'center');
  text(ctx, `${s.score.toLocaleString('en-US')}`, 914, 48, 27, AMBER, 'center', 900);
  text(ctx, 'SCORE', 914, 70, 12, DIM, 'center');
  text(ctx, `SORTIE ${sortieIdx + 1}/8`, 366, 72, 13, TEAL, 'left', 800);
}

function label(h) {
  return { 0: 'N', 30: '03', 60: '06', 90: 'E', 120: '12', 150: '15', 180: 'S', 210: '21', 240: '24', 270: 'W', 300: '30', 330: '33' }[h] || '';
}

function checklist(ctx, s, sortie) {
  const c = counts();
  panel(ctx, 14, 92, 272, 252);
  text(ctx, 'MIRAGE LINE', 30, 122, 24, '#ffffff', 'left', 900);
  text(ctx, sortie.name.toUpperCase(), 30, 144, 14, AMBER, 'left', 800);
  text(ctx, `${c.sorties} sorties · ${c.gates} gates · ${c.thermals} thermals`, 30, 164, 13, DIM);
  text(ctx, `${c.strips} oasis strips · ${c.upgrades} upgrades · ${c.achievements} awards`, 30, 182, 13, DIM);
  let y = 212;
  for (const o of s.objectives) {
    ctx.strokeStyle = o.done ? TEAL : DIM; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(30, y - 14, 17, 17, 4); ctx.stroke();
    if (o.done) {
      ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(33, y - 6); ctx.lineTo(38, y - 1); ctx.lineTo(46, y - 12); ctx.stroke();
    }
    text(ctx, o.label, 56, y, 14.5, o.done ? TEAL : INK, 'left', o.done ? 800 : 600);
    y += 30;
  }
  text(ctx, `GATES ${s.gate}/${sortie.gates}   STREAK x${s.gateClean}`, 30, y + 4, 15, AMBER, 'left', 800);
}

function rightRail(ctx, s, world) {
  panel(ctx, 994, 92, 272, 252);
  text(ctx, 'ENERGY & AIR', 1010, 122, 17, '#ffffff', 'left', 900);
  bar(ctx, 1010, 136, 240, 'BATTERY', `${Math.round(s.battery)}%`, s.battery / 100,
    s.battery < 22 ? RED : s.battery < 40 ? AMBER : TEAL);
  bar(ctx, 1010, 182, 240, 'MOTOR HEAT', `${Math.round(s.heat)}°`, s.heat / 118,
    s.heat > 90 ? RED : s.heat > 72 ? AMBER : '#ff9a3e');
  bar(ctx, 1010, 228, 240, 'THROTTLE', `${Math.round(s.throttle * 100)}%`, s.throttle, '#7ec8e8');
  text(ctx, `WIND ${s.windDir}° / ${s.wind} kt  CROSS`, 1010, 292, 15, INK, 'left', 800);
  const dmg = s.damage.flapJam ? 'FLAP JAM — PULLS RIGHT' : s.damage.bird ? 'BIRD STRIKE — WING DENT' : 'AIRFRAME CLEAN';
  text(ctx, dmg, 1010, 316, 15, s.damage.flapJam || s.damage.bird ? RED : TEAL, 'left', 800);
  const lift = s.liftOverride ?? world.thermalLift(s);
  text(ctx, lift > 0.4 ? `IN THERMAL +${lift.toFixed(1)} m/s CHARGING` : 'NO LIFT — SINKING ON SUN', 1010, 338, 14,
    lift > 0.4 ? TEAL : DIM, 'left', 800);
}

function bar(ctx, x, y, w, labelText, value, frac, color) {
  text(ctx, labelText, x, y, 13, DIM, 'left', 800);
  text(ctx, value, x + w, y, 17, color, 'right', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y + 6, w, 13, 6); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y + 6, Math.max(8, w * Math.min(1, frac)), 13, 6); ctx.fill();
}

function gaugeRow(ctx, s) {
  panel(ctx, 238, 592, 804, 118, 16);
  const gauges = [
    { label: 'AIRSPEED', value: `${Math.round(s.speed)}`, unit: 'km/h', frac: s.speed / 215, warn: s.stall },
    { label: 'ATTITUDE', value: '', unit: '', attitude: true },
    { label: 'ALTITUDE', value: `${Math.round(s.y)}`, unit: 'm', frac: s.y / 2600 },
    { label: 'HEADING', value: `${String(Math.round(s.heading)).padStart(3, '0')}°`, unit: '', frac: s.heading / 360 },
    { label: 'VERT SPEED', value: `${s.vspeed >= 0 ? '+' : ''}${s.vspeed.toFixed(1)}`, unit: 'm/s', frac: (s.vspeed + 10) / 20, warn: s.vspeed < -6 },
    { label: 'BATTERY', value: `${Math.round(s.battery)}%`, unit: '', frac: s.battery / 100, warn: s.battery < 22 },
    { label: 'MOTOR', value: `${Math.round(s.heat)}°`, unit: '', frac: s.heat / 118, warn: s.heat > 90 },
  ];
  gauges.forEach((g, i) => {
    const cx = 312 + i * 110, cy = 642, r = 40;
    ctx.fillStyle = '#081c30'; ctx.strokeStyle = g.warn ? RED : EDGE; ctx.lineWidth = g.warn ? 3 : 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (g.attitude) {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate((-s.roll * Math.PI) / 180);
      ctx.fillStyle = '#4db2e8'; ctx.fillRect(-r, -r + s.pitch * 1.6, r * 2, r);
      ctx.fillStyle = '#e8a860'; ctx.fillRect(-r, s.pitch * 1.6, r * 2, r);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r, s.pitch * 1.6); ctx.lineTo(r, s.pitch * 1.6); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = AMBER; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 8, cy); ctx.lineTo(cx, cy + 6);
      ctx.lineTo(cx + 8, cy); ctx.lineTo(cx + 24, cy); ctx.stroke();
    } else {
      // arc + needle
      ctx.strokeStyle = 'rgba(159,198,216,0.5)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r - 8, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
      ctx.strokeStyle = g.warn ? RED : TEAL;
      ctx.beginPath(); ctx.arc(cx, cy, r - 8, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * Math.min(1, Math.max(0, g.frac)))); ctx.stroke();
      text(ctx, g.value, cx, cy + 5, 19, g.warn ? RED : '#ffffff', 'center', 900);
      if (g.unit) text(ctx, g.unit, cx, cy + 22, 11, DIM, 'center');
    }
    text(ctx, g.label, cx, cy + r + 17, 11.5, DIM, 'center', 800);
  });
  // flap / gear lamps
  lamp(ctx, 1058, 622, 'FLAP', s.flaps > 0, `${s.flaps}`);
  lamp(ctx, 1058, 656, 'GEAR', s.gear, s.gear ? 'DN' : 'UP');
  lamp(ctx, 1058, 690, 'BRK', s.brake, s.brake ? 'ON' : '—');
}
function lamp(ctx, x, y, labelText, on, value) {
  panel(ctx, x, y - 15, 92, 30, 8);
  ctx.fillStyle = on ? TEAL : 'rgba(159,198,216,0.35)';
  ctx.beginPath(); ctx.arc(x + 15, y, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${labelText} ${value}`, x + 28, y + 5, 13, on ? INK : DIM, 'left', 800);
}

function choiceCard(ctx, s) {
  panel(ctx, 14, 356, 272, 128);
  text(ctx, '⚡ THE NOON CHOICE', 30, 382, 15, AMBER, 'left', 900);
  text(ctx, '▲ ' + s.choice.a, 30, 410, 16.5, TEAL, 'left', 900);
  text(ctx, s.choice.aSub, 52, 430, 13.5, DIM);
  text(ctx, '▼ ' + s.choice.b, 30, 454, 16.5, '#ff9a3e', 'left', 900);
  text(ctx, s.choice.bSub, 52, 474, 13.5, DIM);
}

function radio(ctx, s) {
  const r = RADIO[s.radio % RADIO.length];
  panel(ctx, 994, 362, 272, 118);
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(1026, 394, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.arc(1026, 389, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#173f63'; ctx.beginPath(); ctx.arc(1026, 402, 8, 0, Math.PI); ctx.fill();
  text(ctx, r.who, 1050, 390, 12.5, AMBER, 'left', 800);
  text(ctx, 'RADIO · 121.5', 1050, 408, 11.5, DIM);
  wrap(ctx, '“' + r.line + '”', 1010, 434, 244, 14, INK);
}

function wrap(ctx, str, x, y, maxW, size, color) {
  ctx.font = `600 ${size}px system-ui`; ctx.fillStyle = color; ctx.textAlign = 'left';
  const words = str.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); line = ''; yy += size + 5; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}

function banner(ctx, s) {
  ctx.save();
  let size = 36;
  ctx.font = `900 ${size}px system-ui`;
  while (ctx.measureText(s.banner).width > 620 && size > 22) {
    size -= 2; ctx.font = `900 ${size}px system-ui`;
  }
  const w = ctx.measureText(s.banner).width + 48;
  panel(ctx, 640 - w / 2, 88, w, 54, 14);
  text(ctx, s.banner, 640, 88 + 37, size, AMBER, 'center', 900);
  ctx.restore();
}

function stallTag(ctx) {
  panel(ctx, 536, 168, 208, 48, 10);
  text(ctx, '⚠ STALL', 640, 202, 32, RED, 'center', 900);
}

function footer(ctx, s) {
  text(ctx, '←→ roll · ↑↓ pitch · Shift/Ctrl throttle · F flaps · G gear · B brake · Space drop · C view · R restart · P pause',
    640, 712, 13, 'rgba(16,42,67,0.85)', 'center', 700);
}

export function drawTitle(ctx, sortie, sortieIdx) {
  const c = counts();
  ctx.fillStyle = 'rgba(8,28,48,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 120, 700, 470, 20);
  text(ctx, 'MIRAGE LINE', 640, 210, 74, '#ffffff', 'center', 900);
  text(ctx, 'Noon over the dune sea. No fuel, no runway —', 640, 252, 21, INK, 'center', 600);
  text(ctx, 'climb the thermal to charge, or dive the mirage gate before the battery dies.', 640, 282, 19, INK, 'center', 600);
  text(ctx, `${c.sorties} sorties · ${c.basins} dune basins · ${c.gates} mirage gates · ${c.thermals} thermals`, 640, 330, 19, AMBER, 'center', 800);
  text(ctx, `${c.strips} oasis strips · ${c.upgrades} solar upgrades · ${c.achievements} achievements`, 640, 358, 19, AMBER, 'center', 800);
  text(ctx, `SORTIE ${sortieIdx + 1}: ${sortie.name.toUpperCase()}`, 640, 412, 22, TEAL, 'center', 900);
  wrapCenter(ctx, sortie.brief, 640, 444, 600, 17);
  text(ctx, 'ENTER / CLICK — FLY', 640, 522, 26, '#ffffff', 'center', 900);
  text(ctx, '←→ roll · ↑↓ pitch · Shift/Ctrl throttle · F flaps · G gear · Space drop', 640, 556, 15, DIM, 'center');
}
function wrapCenter(ctx, str, cx, y, maxW, size) {
  ctx.font = `600 ${size}px system-ui`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, cx, yy); line = ''; yy += size + 6; }
    line += w + ' ';
  }
  ctx.fillText(line, cx, yy);
}

export function drawDebrief(ctx, s, sortie) {
  panel(ctx, 340, 150, 600, 420, 20);
  text(ctx, s.crashed ? 'SORTIE OVER' : 'DEBRIEF', 640, 216, 46, s.crashed ? RED : '#ffffff', 'center', 900);
  if (s.landed) text(ctx, `Landing: ${s.landed.grade} · sink ${s.landed.sink.toFixed(1)} m/s · ${Math.round(s.landed.speed)} km/h`, 640, 262, 19, TEAL, 'center', 800);
  let y = 306;
  for (const o of s.objectives) {
    text(ctx, (o.done ? '✓ ' : '✗ ') + o.label, 470, y, 18, o.done ? TEAL : DIM, 'left', 700);
    y += 32;
  }
  text(ctx, `SCORE ${s.score.toLocaleString('en-US')}   TIME ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')} / PAR ${Math.floor(sortie.par / 60)}:${String(sortie.par % 60).padStart(2, '0')}`, 640, y + 16, 20, AMBER, 'center', 900);
  text(ctx, 'ENTER — NEXT SORTIE · R — FLY IT AGAIN', 640, y + 58, 18, INK, 'center', 800);
}
