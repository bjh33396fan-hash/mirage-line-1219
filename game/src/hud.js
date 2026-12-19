// ROLE: instrument furniture + story, simplified v12 — one top bar (sortie,
// timer, score, next gate), a slim checklist with Sana's chapter beat left,
// battery/heat/status right, five round gauges along the bottom, the
// climb-or-dive choice card, radio lines and the big moment banner. No
// duplicated readouts; translucent panels never cover the aircraft.

import { RADIO, STORY, counts } from './sorties.js';

const PANEL = 'rgba(10,32,54,0.80)';
const EDGE = 'rgba(127,224,212,0.55)';
const INK = '#eaf7ff';
const DIM = '#9fc6d8';
const AMBER = '#ffd23e';
const RED = '#ff5348';
const TEAL = '#37e0c8';

export function drawHud(ctx, s, world, sortie, sortieIdx) {
  topBar(ctx, s, world, sortie, sortieIdx);
  checklist(ctx, s, sortie);
  rightRail(ctx, s, world);
  gaugeRow(ctx, s);
  if (s.choice) choiceCard(ctx, s);
  radio(ctx, s);
  if (s.bannerT > 0 && s.banner) banner(ctx, s);
  if (s.deadStick && !s.landed && !s.crashed) impactWarning(ctx, s);
  if (s.crashed) crashTag(ctx, s);
  if (s.stall && !s.crashed) stallTag(ctx);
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

function topBar(ctx, s, world, sortie, sortieIdx) {
  panel(ctx, 330, 12, 620, 58);
  const mm = String(Math.floor(s.time / 60)).padStart(2, '0');
  const ss = String(Math.floor(s.time % 60)).padStart(2, '0');
  text(ctx, `SORTIE ${sortieIdx + 1}/${counts().sorties}`, 352, 38, 17, TEAL, 'left', 900);
  text(ctx, `BLOOM ${sortie.bloom}/12`, 352, 60, 13, DIM, 'left', 800);
  const g = world.gates[s.gate];
  const gateLine = g ? `GATE ${s.gate + 1} · ${Math.max(0, Math.round(g.dist - s.dist))} m` : 'STRIP AHEAD';
  text(ctx, gateLine, 640, 50, 30, TEAL, 'center', 900);
  text(ctx, `${mm}:${ss}`, 818, 38, 23, INK, 'center', 900);
  text(ctx, `PAR ${Math.floor(sortie.par / 60)}:${String(sortie.par % 60).padStart(2, '0')}`, 818, 60, 12, DIM, 'center');
  text(ctx, `${s.score.toLocaleString('en-US')}`, 928, 50, 24, AMBER, 'right', 900);
}

function checklist(ctx, s, sortie) {
  const c = counts();
  panel(ctx, 14, 84, 252, 274);
  text(ctx, 'MIRAGE LINE', 28, 112, 23, '#ffffff', 'left', 900);
  text(ctx, sortie.name.toUpperCase(), 28, 133, 14, AMBER, 'left', 800);
  text(ctx, `${c.sorties} sorties · ${c.gates} gates · ${c.thermals} thermals`, 28, 152, 12, DIM);
  text(ctx, `${c.strips} strips · ${c.upgrades} upgrades · ${c.achievements} awards`, 28, 168, 12, DIM);
  // story strip: Sana's chapter beat for this sortie, translucent amber rule
  ctx.fillStyle = 'rgba(255,210,62,0.16)';
  ctx.beginPath(); ctx.roundRect(24, 176, 232, 54, 8); ctx.fill();
  wrap(ctx, sortie.chapter, 32, 192, 218, 12, '#ffe9a8');
  let y = 252;
  for (const o of s.objectives) {
    ctx.strokeStyle = o.done ? TEAL : DIM; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(30, y - 14, 17, 17, 4); ctx.stroke();
    if (o.done) {
      ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(33, y - 6); ctx.lineTo(38, y - 1); ctx.lineTo(46, y - 12); ctx.stroke();
    }
    text(ctx, o.label, 56, y, 14, o.done ? TEAL : INK, 'left', o.done ? 800 : 600);
    y += 25;
  }
  text(ctx, `GATES ${s.gate}/${sortie.gates}  STREAK x${s.gateClean}  BLOOMS ${sortie.bloom - 1}/12`, 30, y + 2, 13, AMBER, 'left', 800);
}

function rightRail(ctx, s, world) {
  panel(ctx, 1014, 84, 252, 176);
  bar(ctx, 1030, 112, 220, 'BATTERY', `${Math.round(s.battery)}%`, s.battery / 100,
    s.battery < 22 ? RED : s.battery < 40 ? AMBER : TEAL);
  bar(ctx, 1030, 158, 220, 'MOTOR HEAT', `${Math.round(s.heat)}°`, s.heat / 118,
    s.heat > 90 ? RED : s.heat > 72 ? AMBER : '#ff9a3e');
  const dmg = s.crashed ? '💥 CRASHED'
    : s.motorCut ? 'MOTOR CUT — GLIDE OR LAND'
    : s.heatCut ? 'MOTOR HOT-CUT — GLIDING'
    : s.deadStick ? 'MOTOR OFF — W = ON'
    : s.damage.wing ? 'WING TORN — FLY GENTLE'
    : s.damage.flapJam ? 'FLAP JAM — PULLS RIGHT' : s.damage.bird ? 'BIRD STRIKE' : 'AIRFRAME CLEAN';
  text(ctx, dmg, 1030, 212, 14, s.crashed || s.motorCut || s.heatCut || s.deadStick || s.damage.wing || s.damage.flapJam || s.damage.bird ? RED : TEAL, 'left', 800);
  const lift = s.liftOverride ?? world.thermalLift(s);
  const airLine = world.sortie.kind === 'race' ? `RACE CLOCK ${Math.max(0, s.raceClock).toFixed(0)}s (+12s/gate)`
    : world.sortie.kind === 'drop' ? `POLLEN CRATES ${s.cratesDropped}/${s.crates}`
    : s.mirrorSkim ? 'MIRROR SKIM — FAST + HOT'
    : lift > 0.4 ? `IN THERMAL +${lift.toFixed(1)} m/s` : `WIND ${s.windDir}° / ${s.wind} kt`;
  text(ctx, airLine, 1030, 236, 14, s.mirrorSkim ? AMBER : lift > 0.4 ? TEAL : DIM, 'left', 800);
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
  panel(ctx, 340, 592, 600, 118, 16);
  const gauges = [
    { label: 'AIRSPEED', value: `${Math.round(s.speed)}`, unit: 'km/h', frac: s.speed / 215, warn: s.stall },
    { label: 'ATTITUDE', value: '', unit: '', attitude: true },
    { label: 'ALTITUDE', value: `${Math.round(s.y)}`, unit: 'm', frac: s.y / 2600 },
    { label: 'HEADING', value: `${String(Math.round(s.heading)).padStart(3, '0')}°`, unit: '', frac: s.heading / 360 },
    { label: 'VERT SPEED', value: `${s.vspeed >= 0 ? '+' : ''}${s.vspeed.toFixed(1)}`, unit: 'm/s', frac: (s.vspeed + 35) / 50, warn: s.vspeed < -6 },
  ];
  gauges.forEach((g, i) => {
    const cx = 420 + i * 110, cy = 642, r = 40;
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
  lamp(ctx, 956, 622, 'FLAP', s.flaps > 0, `${s.flaps}`);
  lamp(ctx, 956, 656, 'GEAR', s.gear, s.gear ? 'DN' : 'UP');
  lamp(ctx, 956, 690, 'BRK', s.brake, s.brake ? 'ON' : '—');
}
function lamp(ctx, x, y, labelText, on, value) {
  panel(ctx, x, y - 15, 92, 30, 8);
  ctx.fillStyle = on ? TEAL : 'rgba(159,198,216,0.35)';
  ctx.beginPath(); ctx.arc(x + 15, y, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${labelText} ${value}`, x + 28, y + 5, 13, on ? INK : DIM, 'left', 800);
}

function choiceCard(ctx, s) {
  panel(ctx, 14, 366, 252, 118);
  text(ctx, s.choice.kind === 'dead' ? '⚠ DEAD STICK — CHOOSE' : '⚡ THE NOON CHOICE', 28, 391, 15, s.choice.kind === 'dead' ? RED : AMBER, 'left', 900);
  text(ctx, '▲ ' + s.choice.a, 28, 417, 16.5, TEAL, 'left', 900);
  text(ctx, s.choice.aSub, 50, 436, 13, DIM);
  text(ctx, '▼ ' + s.choice.b, 28, 459, 16.5, '#ff9a3e', 'left', 900);
  text(ctx, s.choice.bSub, 50, 478, 13, DIM);
}

function radio(ctx, s) {
  const r = RADIO[s.radio % RADIO.length];
  panel(ctx, 1014, 274, 252, 104);
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(1042, 302, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.arc(1042, 297, 14, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#173f63'; ctx.beginPath(); ctx.arc(1042, 309, 8, 0, Math.PI); ctx.fill();
  text(ctx, r.who, 1064, 298, 12, AMBER, 'left', 800);
  text(ctx, 'RADIO · 121.5', 1064, 315, 11, DIM);
  wrap(ctx, '“' + r.line + '”', 1030, 340, 220, 13.5, INK);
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
  panel(ctx, 640 - w / 2, 82, w, 52, 14);
  text(ctx, s.banner, 640, 82 + 36, size, AMBER, 'center', 900);
  ctx.restore();
}

// v11: dead-stick countdown you cannot miss — altitude, sink rate and
// seconds to impact, ticking every frame under the banner. Hands-off after
// a cut this reads ~20 s and counts down to the crash; dive to best glide,
// flap and flare, or ride a thermal and the number stretches back out.
function impactWarning(ctx, s) {
  const sink = Math.max(0, -s.vspeed);
  const eta = sink > 0.5 ? Math.max(0, s.y / sink) : 99;
  const urgent = eta < 10;
  ctx.save();
  ctx.fillStyle = urgent ? 'rgba(140,18,12,0.92)' : 'rgba(10,32,54,0.92)';
  ctx.strokeStyle = RED; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(340, 142, 600, 50, 12); ctx.fill(); ctx.stroke();
  const label = s.motorCut ? '⚠ MOTOR CUT' : s.heatCut ? '⚠ MOTOR HOT-CUT' : '⚠ MOTOR OFF';
  const line = `${label} · ALT ${Math.round(s.y)} m · SINK ${sink.toFixed(0)} m/s · IMPACT ~${eta.toFixed(0)}s`;
  let size = 25;
  ctx.font = `900 ${size}px system-ui`;
  while (ctx.measureText(line).width > 568 && size > 17) {
    size -= 1; ctx.font = `900 ${size}px system-ui`;
  }
  text(ctx, line, 640, 175, size, urgent ? '#ffffff' : RED, 'center', 900);
  ctx.restore();
}

function crashTag(ctx, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(140,18,12,0.94)';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(330, 142, 620, 84, 14); ctx.fill(); ctx.stroke();
  text(ctx, '💥 CRASHED', 640, 186, 42, '#ffffff', 'center', 900);
  const sub = `${(s.crashReason || 'down on the salt').toUpperCase()} · R TO FLY IT AGAIN`;
  let size = 17;
  ctx.font = `800 ${size}px system-ui`;
  while (ctx.measureText(sub).width > 588 && size > 12) {
    size -= 1; ctx.font = `800 ${size}px system-ui`;
  }
  text(ctx, sub, 640, 213, size, '#ffd9d4', 'center', 800);
  ctx.restore();
}

function stallTag(ctx) {
  panel(ctx, 536, 202, 208, 46, 10);
  text(ctx, '⚠ STALL', 640, 235, 32, RED, 'center', 900);
}

export function drawTitle(ctx, sortie, sortieIdx) {
  const c = counts();
  ctx.fillStyle = 'rgba(8,28,48,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 120, 700, 470, 20);
  text(ctx, 'MIRAGE LINE', 640, 196, 74, '#ffffff', 'center', 900);
  text(ctx, STORY.hook, 640, 232, 20, AMBER, 'center', 900);
  text(ctx, STORY.pilot, 640, 258, 17, INK, 'center', 600);
  wrapCenter(ctx, STORY.conflict, 640, 280, 620, 15);
  text(ctx, `${c.sorties} sorties · ${c.basins} dune basins · ${c.gates} mirage gates · ${c.thermals} thermals`, 640, 344, 19, AMBER, 'center', 800);
  text(ctx, `${c.strips} oasis strips · ${c.upgrades} solar upgrades · ${c.achievements} achievements`, 640, 370, 19, AMBER, 'center', 800);
  text(ctx, `SORTIE ${sortieIdx + 1}/${c.sorties}: ${sortie.name.toUpperCase()} — BLOOM ${sortie.bloom}`, 640, 402, 22, TEAL, 'center', 900);
  wrapCenter(ctx, sortie.chapter, 640, 430, 600, 16);
  wrapCenter(ctx, sortie.brief, 640, 478, 600, 16);
  text(ctx, 'PRESS ANY KEY / CLICK — FLY · 按任意键开始', 640, 534, 26, '#ffffff', 'center', 900);
  text(ctx, 'W/S throttle · ←→/AD roll · ↑↓ pitch · F flaps · G gear · Space drop · hold mouse to steer', 640, 564, 15, DIM, 'center');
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
  panel(ctx, 340, 132, 600, 468, 20);
  text(ctx, s.crashed ? '💥 CRASHED' : s.forced ? 'FORCED LANDING' : 'DEBRIEF', 640, 216, 46, s.crashed ? RED : s.forced ? AMBER : '#ffffff', 'center', 900);
  if (s.crashed) text(ctx, `Sortie failed — ${s.crashReason || 'down on the salt'} · press R to fly it again`, 640, 262, 19, RED, 'center', 800);
  if (s.landed) text(ctx, `Landing: ${s.landed.grade} · sink ${s.landed.sink.toFixed(1)} m/s · ${Math.round(s.landed.speed)} km/h`, 640, 262, 19, TEAL, 'center', 800);
  let y = 306;
  for (const o of s.objectives) {
    text(ctx, (o.done ? '✓ ' : '✗ ') + o.label, 470, y, 18, o.done ? TEAL : DIM, 'left', 700);
    y += 32;
  }
  text(ctx, `SCORE ${s.score.toLocaleString('en-US')}   TIME ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')} / PAR ${Math.floor(sortie.par / 60)}:${String(sortie.par % 60).padStart(2, '0')}`, 640, y + 16, 20, AMBER, 'center', 900);
  wrapCenter(ctx, s.crashed ? STORY.endingCrash
    : s.forced ? STORY.endingForced
    : sortie.bloom >= 12 && s.landed ? STORY.ending : sortie.chapter, 640, y + 48, 560, 15);
  text(ctx, `BLOOMS ${sortie.bloom}/12 · ACHIEVEMENTS ${s.achieved}/${counts().achievements} · UPGRADES ${s.upgrades}/${counts().upgrades}`, 640, y + 92, 15, TEAL, 'center', 800);
  text(ctx, 'ENTER — NEXT SORTIE · R — FLY IT AGAIN', 640, y + 120, 18, INK, 'center', 800);
}
