// ROLE: the coral solar glider, drawn big in chase view — one crisp
// AI-generated sprite (solar-cell wings, glass canopy, pilot Sana, MIRAGE-1
// lettering) rotated by live roll so bank is exact, prop disc and ground
// shadow; code-drawn glider remains as fallback while assets load.

import { SPRITES, drawSprite, contactShadow } from './sprites.js';

export function drawAircraft(ctx, s, t) {
  // the airframe itself answers the throttle: nose rises and the whole
  // glider trembles harder as speed builds, so W is felt, not just read
  // v8: 43/47 Hz tremble aliased against the 60 fps frame clock into a
  // visible jitter; low-frequency, sub-pixel now — the world stays still.
  // v9: zero airframe tremble — John still saw jitter in v8. Only a slow
  // breathing bob; the world and the glider are rock stable.
  const cx = 640;
  // Crashed: the wreck settles low in frame, tipped on a wingtip (roll is
  // driven to ~52° by stepFlight), dust billowing out from under it.
  const crashDrop = s.crashed ? Math.min(1, (s.crashT || 0) * 2.2) * 74 : 0;
  const cy = 452 + Math.sin(t * 1.7) * 3 - s.pitch * 1.6 - s.throttle * 7 + crashDrop;
  if (s.crashed) drawCrashDust(ctx, s, cx, cy + 96);
  // ground shadow racing over the dunes
  const shY = Math.min(694, cy + 150 + s.y * 0.05);
  contactShadow(ctx, cx + 26, shY, 330, 34, 0.36);

  if (drawGliderSprite(ctx, s, t, cx, cy)) {
    drawVortices(ctx, s, cx, cy);
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((s.roll * Math.PI) / 180 * 0.82);
  if (s.stall) ctx.translate(Math.sin(t * 23) * 2.0, Math.cos(t * 21) * 1.6);

  drawWing(ctx, s, -1, t);
  drawWing(ctx, s, 1, t);
  drawTail(ctx, s);
  drawFuselage(ctx, s, t);
  ctx.restore();

  drawVortices(ctx, s, cx, cy);
}

function drawGliderSprite(ctx, s, t, cx, cy) {
  const pose = SPRITES.gliderLevel;
  if (!pose) return false;
  // Big in frame like the previous season's top covers (~55% of width),
  // slight camera push-in with airspeed.
  const w = 704 * (1 + Math.max(0, s.speed - 140) * 0.00055);
  ctx.save();
  ctx.translate(cx, cy - 18);
  ctx.rotate((s.roll * Math.PI) / 180 * 0.92);
  if (s.stall) ctx.translate(Math.sin(t * 23) * 2.0, Math.cos(t * 21) * 1.6);
  drawSprite(ctx, pose, 0, 0, w);
  // pusher prop disc at the tail, below the fuselage
  const px = 0, py = 118;
  ctx.fillStyle = `rgba(240,248,255,${0.06 + s.throttle * 0.12})`;
  ctx.beginPath(); ctx.ellipse(px, py, 46, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(50,60,70,${0.25 + s.throttle * 0.4})`; ctx.lineWidth = 4;
  const a = t * (8 + s.throttle * 52);
  for (const off of [0, Math.PI]) {
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a + off) * 44, py + Math.sin(a + off) * 14); ctx.stroke();
  }
  if (s.damage.flapJam) {
    ctx.fillStyle = '#ffd23e'; ctx.font = '800 16px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⚠ FLAP JAM', 170, 128);
  }
  ctx.restore();
  return true;
}

// Dust and grit thrown up by the impact, expanding and fading over ~2 s.
function drawCrashDust(ctx, s, cx, cy) {
  const ct = s.crashT || 0;
  for (let i = 0; i < 26; i++) {
    const seed = Math.sin(i * 127.1) * 43758.5453;
    const frac = seed - Math.floor(seed);
    const ang = frac * Math.PI * 2;
    const spread = 40 + ct * (150 + frac * 260);
    const x = cx + Math.cos(ang) * spread * 1.7;
    const y = cy + Math.sin(ang) * spread * 0.32 - ct * 26 * frac;
    const r = 16 + frac * 42 + ct * 30;
    const alpha = Math.max(0, 0.34 - ct * 0.15) * (0.5 + frac * 0.5);
    ctx.fillStyle = i % 3 ? `rgba(216,178,128,${alpha})` : `rgba(120,105,92,${alpha})`;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVortices(ctx, s, cx, cy) {
  // wingtip vortices when pulling hard
  if (Math.abs(s.roll) > 18 || s.pitch > 9) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      const tx = cx + dir * 292, ty = cy - 26 - dir * s.roll * 2.4;
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + dir * 26, ty + 44, tx - dir * 8, ty + 96);
      ctx.stroke();
    }
  }
}

function drawWing(ctx, s, dir, t) {
  const rootX = dir * 34, tipX = dir * 298;
  const rootY = 6, tipY = -52 - Math.abs(s.roll) * 0.12; // glider dihedral, tips high
  // main wing slab with solar cells
  const grad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
  grad.addColorStop(0, '#1d4e79'); grad.addColorStop(0.55, '#2568a8'); grad.addColorStop(1, '#3d93cf');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(rootX, rootY - 17);
  ctx.lineTo(tipX, tipY - 8);
  ctx.quadraticCurveTo(tipX + dir * 14, tipY + 2, tipX - dir * 6, tipY + 13);
  ctx.lineTo(rootX, rootY + 20);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  // cell grid
  ctx.strokeStyle = 'rgba(190,230,255,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 12; i++) {
    const f = i / 12;
    const x = rootX + (tipX - rootX) * f, y = rootY + (tipY - rootY) * f;
    ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x - dir * 6, y + 22); ctx.stroke();
  }
  for (let j = -1; j < 3; j++) {
    ctx.beginPath();
    ctx.moveTo(rootX, rootY + j * 11);
    ctx.lineTo(tipX, tipY + j * 8);
    ctx.stroke();
  }
  // sun glint sweeping the cells
  const glint = ((t * 0.14) % 1.4) - 0.2;
  ctx.fillStyle = 'rgba(255,255,240,0.28)';
  ctx.beginPath();
  const gx = rootX + (tipX - rootX) * glint;
  ctx.moveTo(gx, rootY - 24); ctx.lineTo(gx + dir * 52, rootY - 24);
  ctx.lineTo(gx + dir * 20, rootY + 26); ctx.lineTo(gx - dir * 32, rootY + 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // coral leading edge + tip
  ctx.strokeStyle = '#ff5a47'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(rootX, rootY - 16); ctx.lineTo(tipX, tipY - 7); ctx.stroke();
  ctx.fillStyle = '#ff5a47';
  ctx.beginPath(); ctx.ellipse(tipX, tipY + 2, 15, 10, dir * -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dir < 0 ? '#ff3b30' : '#2ee66b';
  ctx.beginPath(); ctx.arc(tipX + dir * 10, tipY + 2, 4.5, 0, Math.PI * 2); ctx.fill();
  // aileron + flap deflection
  const flapDrop = s.flaps * 13 + (s.damage.flapJam && dir > 0 ? 17 : 0);
  ctx.fillStyle = '#e8483a';
  ctx.beginPath();
  ctx.moveTo(dir * 120, 16); ctx.lineTo(dir * 238, -8 + flapDrop * 0.4);
  ctx.lineTo(dir * 238, 6 + flapDrop); ctx.lineTo(dir * 120, 30 + flapDrop * 0.7);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,20,14,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  if (s.damage.flapJam && dir > 0) {
    ctx.fillStyle = '#ffd23e'; ctx.font = '800 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⚠ FLAP JAM', dir * 185, 52 + flapDrop);
  }
}

function drawTail(ctx, s) {
  // horizontal stabilizer behind/below the wing line in chase view
  ctx.fillStyle = '#f2543f';
  ctx.beginPath();
  ctx.moveTo(-118, 58); ctx.lineTo(-16, 44); ctx.lineTo(16, 44); ctx.lineTo(118, 58);
  ctx.lineTo(104, 72); ctx.lineTo(-104, 72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d63d2c';
  ctx.beginPath(); ctx.moveTo(-104, 66); ctx.lineTo(104, 66); ctx.lineTo(104, 72); ctx.lineTo(-104, 72); ctx.closePath(); ctx.fill();
  // vertical fin rising toward camera
  const fin = ctx.createLinearGradient(0, 6, 0, 74);
  fin.addColorStop(0, '#ff7a5c'); fin.addColorStop(1, '#e8483a');
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-7, 74); ctx.quadraticCurveTo(-9, 30, 0, 12);
  ctx.quadraticCurveTo(9, 30, 7, 74); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3e0'; ctx.font = '900 17px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('M1', 0, 58);
}

function drawFuselage(ctx, s, t) {
  // tapered body from nose (far, up) to tail (near, down)
  const grad = ctx.createLinearGradient(-40, 0, 40, 0);
  grad.addColorStop(0, '#d63d2c'); grad.addColorStop(0.32, '#ff6a52');
  grad.addColorStop(0.52, '#ffb09a'); grad.addColorStop(0.72, '#ff6a52'); grad.addColorStop(1, '#c93324');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(27, -104, 34, -58);
  ctx.quadraticCurveTo(38, -6, 26, 44);
  ctx.quadraticCurveTo(18, 76, 0, 82);
  ctx.quadraticCurveTo(-18, 76, -26, 44);
  ctx.quadraticCurveTo(-38, -6, -34, -58);
  ctx.quadraticCurveTo(-27, -104, 0, -118);
  ctx.closePath(); ctx.fill();
  // white cheatline
  ctx.strokeStyle = 'rgba(255,246,230,0.9)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-33, -34); ctx.quadraticCurveTo(0, -22, 33, -34); ctx.stroke();
  // canopy glass with pilot
  const glass = ctx.createLinearGradient(-20, -96, 22, -40);
  glass.addColorStop(0, '#bfeaff'); glass.addColorStop(0.45, '#3f8fc4'); glass.addColorStop(1, '#173f63');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -66, 21, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -72, 9.5, 0, Math.PI * 2); ctx.fill(); // pilot head
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.arc(0, -76, 9.5, Math.PI, Math.PI * 2); ctx.fill(); // cap
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(-6, -76, 10, 20, -0.35, Math.PI * 0.9, Math.PI * 1.65); ctx.stroke();
  ctx.strokeStyle = '#8f2418'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(0, -66, 21, 34, 0, 0, Math.PI * 2); ctx.stroke();
  // nose + spinning prop disc
  ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.ellipse(0, -112, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
  const blur = 0.10 + s.throttle * 0.20;
  ctx.fillStyle = `rgba(240,248,255,${blur})`;
  ctx.beginPath(); ctx.ellipse(0, -116, 86, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(60,70,80,${0.25 + s.throttle * 0.4})`; ctx.lineWidth = 4;
  const a = t * (6 + s.throttle * 46);
  for (const off of [0, Math.PI]) {
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.lineTo(Math.cos(a + off) * 82, -116 + Math.sin(a + off) * 11);
    ctx.stroke();
  }
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.arc(0, -116, 7, 0, Math.PI * 2); ctx.fill();
  // gear
  if (s.gear) {
    ctx.strokeStyle = '#33424e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 20, 34); ctx.lineTo(dir * 44, 66); ctx.stroke();
      ctx.fillStyle = '#1c262e'; ctx.beginPath(); ctx.ellipse(dir * 47, 72, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cfd8de'; ctx.beginPath(); ctx.arc(dir * 47, 72, 4.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = '#1c262e'; ctx.beginPath(); ctx.ellipse(0, -24, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  // registration
  ctx.fillStyle = 'rgba(255,246,230,0.95)'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('MIRAGE-1', 0, 30);
}
