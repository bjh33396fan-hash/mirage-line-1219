// ROLE: noon dune-sea rendering — white-gold sky, layered apricot dune ridges with
// shadow faces, salt-mirror pans, oasis palms, red rock pillars, a dry river braid,
// the mirage gate ring, thermal columns, dust devils and the oasis strip on approach.
// Canvas 2D projection in the illustrated style the top flight entries win with.

export const W = 1280, H = 720;

export function horizonY(s) {
  return 318 + s.pitch * 3.4 + Math.min(70, s.y * 0.028);
}
export function project(s, wx, wy, wdist) {
  const dz = Math.max(30, wdist - s.dist);
  const k = 920 / (dz + 300);
  return { x: W / 2 + (wx - s.x) * k, y: horizonY(s) + (s.y - wy) * k * 0.52, k, dz };
}

export function drawWorld(ctx, s, world, t) {
  drawSky(ctx, s, t);
  drawFarDunes(ctx, s);
  drawGround(ctx, s, world);
  drawFeatures(ctx, s, world, t);
  drawStrip(ctx, s, world, t);
  drawThermals(ctx, s, world, t);
  drawGate(ctx, s, world, t);
  drawDevils(ctx, s, world, t);
  drawBirds(ctx, s, t);
}

function drawSky(ctx, s, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, '#7ec8e8'); g.addColorStop(0.45, '#cfeef2');
  g.addColorStop(0.78, '#fdf3d0'); g.addColorStop(1, '#ffe9b8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // noon sun, high and hard
  const sx = 1050 - (s.heading - 88) * 2.2, sy = 92;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
  halo.addColorStop(0, 'rgba(255,252,220,0.95)'); halo.addColorStop(0.25, 'rgba(255,240,180,0.55)');
  halo.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = '#fffbe8'; circle(ctx, sx, sy, 34);
  ctx.strokeStyle = 'rgba(255,214,110,0.8)'; ctx.lineWidth = 3; circle(ctx, sx, sy, 42, true);
  // thin high cloud streaks
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 263 - s.dist * 0.06 - s.heading * 3) % 1500 + 1500) % 1500 - 110;
    const cy = 52 + (i % 3) * 44;
    ellipse(ctx, cx, cy, 120 + (i % 4) * 34, 9 + (i % 3) * 3);
    ellipse(ctx, cx + 60, cy + 8, 80, 7);
  }
}

function drawFarDunes(ctx, s) {
  const hy = horizonY(s);
  const layers = [
    { base: hy - 66, amp: 34, col: '#e8b98a', shadow: '#d9a06e', speed: 0.012, seed: 3 },
    { base: hy - 34, amp: 42, col: '#f0c491', shadow: '#dda26f', speed: 0.03, seed: 11 },
    { base: hy - 6, amp: 36, col: '#f7cf9b', shadow: '#e8ac72', speed: 0.07, seed: 23 },
  ];
  for (const L of layers) {
    ctx.beginPath(); ctx.moveTo(-20, hy + 40);
    for (let x = -20; x <= W + 20; x += 16) {
      const u = x * 0.004 + L.seed + s.dist * L.speed + s.heading * 0.006;
      const y = L.base - Math.abs(Math.sin(u)) * L.amp - Math.sin(u * 2.7) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 20, hy + 40); ctx.closePath();
    ctx.fillStyle = L.col; ctx.fill();
    // shadow faces on the lee side of each crest
    ctx.save(); ctx.clip();
    ctx.fillStyle = L.shadow;
    for (let x = -20; x <= W + 20; x += 16) {
      const u = x * 0.004 + L.seed + s.dist * L.speed + s.heading * 0.006;
      if (Math.cos(u) < -0.25) {
        const y = L.base - Math.abs(Math.sin(u)) * L.amp - Math.sin(u * 2.7) * 9;
        ctx.fillRect(x, y, 16, hy + 44 - y);
      }
    }
    ctx.restore();
  }
  // distant red pillars on the horizon
  for (let i = 0; i < 5; i++) {
    const px = ((i * 337 + 180 - s.heading * 4 - s.dist * 0.02) % 1500 + 1500) % 1500 - 110;
    const ph = 46 + (i % 3) * 22;
    ctx.fillStyle = i % 2 ? '#c97a52' : '#b96844';
    ctx.beginPath();
    ctx.moveTo(px - 20, hy + 6); ctx.lineTo(px - 12, hy - ph); ctx.lineTo(px + 10, hy - ph - 8);
    ctx.lineTo(px + 20, hy + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,55,30,0.45)';
    ctx.beginPath(); ctx.moveTo(px + 2, hy - ph - 4); ctx.lineTo(px + 20, hy + 6); ctx.lineTo(px + 2, hy + 6); ctx.closePath(); ctx.fill();
  }
}

function drawGround(ctx, s, world) {
  const hy = horizonY(s);
  const g = ctx.createLinearGradient(0, hy, 0, H);
  g.addColorStop(0, '#f6d29c'); g.addColorStop(0.35, '#f2c184');
  g.addColorStop(0.75, '#eaa96e'); g.addColorStop(1, '#e0955a');
  ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
  // perspective dune bands rushing under the glider
  for (let i = 0; i < 26; i++) {
    const dz = Math.pow(1.24, i) * 26 - (s.dist % 34);
    if (dz < 18) continue;
    const p = project(s, s.x, 0, s.dist + dz);
    const y = p.y;
    if (y > H + 30) continue;
    ctx.strokeStyle = i % 2 ? 'rgba(190,116,58,0.5)' : 'rgba(255,226,170,0.65)';
    ctx.lineWidth = Math.max(1, p.k * 7);
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 32) {
      const wave = Math.sin(x * 0.006 + i * 1.7 + s.heading * 0.01) * p.k * 26;
      x === -20 ? ctx.moveTo(x, y + wave) : ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // scattered stones, dry shrubs and a braided dry-river channel for ground texture
  for (let i = 0; i < 90; i++) {
    const dz = 120 + hash(i * 3 + Math.floor(s.dist / 900)) * 2600;
    const wx = s.x + (hash(i * 7 + 1) - 0.5) * 1500;
    const p = project(s, wx, 0, s.dist + dz - (s.dist % 900));
    if (p.y > H + 10 || p.y < hy + 4) continue;
    if (i % 3 === 0) {
      ctx.strokeStyle = 'rgba(122,92,44,0.8)'; ctx.lineWidth = Math.max(1, 2.4 * p.k);
      for (let b = -1; b <= 1; b++) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + b * 9 * p.k, p.y - 13 * p.k); ctx.stroke();
      }
    } else {
      ctx.fillStyle = i % 2 ? 'rgba(150,88,50,0.65)' : 'rgba(255,230,190,0.7)';
      ellipse(ctx, p.x, p.y, 13 * p.k, 4.5 * p.k);
    }
  }
  ctx.strokeStyle = 'rgba(146,96,58,0.55)';
  for (const off of [-330, 390]) {
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let dz = 200; dz <= 3000; dz += 200) {
      const p = project(s, s.x + off + Math.sin(dz * 0.002 + off) * 130, 0, s.dist + dz);
      dz === 200 ? ctx.moveTo(p.x, Math.min(H + 20, p.y)) : ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  // long crest shadow wedges
  ctx.fillStyle = 'rgba(176,102,52,0.20)';
  for (let i = 0; i < 6; i++) {
    const dz = 240 + i * 420 - (s.dist % 420);
    const p = project(s, s.x + (i % 2 ? 520 : -560), 0, s.dist + dz);
    ctx.beginPath();
    ctx.moveTo(p.x - 420 * p.k, p.y); ctx.lineTo(p.x + 60 * p.k, p.y - 30 * p.k);
    ctx.lineTo(p.x + 420 * p.k, p.y + 90 * p.k); ctx.lineTo(p.x - 120 * p.k, p.y + 120 * p.k);
    ctx.closePath(); ctx.fill();
  }
}

function drawFeatures(ctx, s, world, t) {
  // salt pans, oases and pillars placed on a repeating 1400 m lattice
  const base = Math.floor(s.dist / 1400);
  const items = [];
  for (let i = base; i < base + 6; i++) {
    const r = hash(i);
    items.push({ kind: i % 3 === 0 ? 'salt' : i % 3 === 1 ? 'oasis' : 'pillar', dist: i * 1400 + 500 + r * 500, x: (hash(i + 99) - 0.5) * 1100 });
  }
  items.sort((a, b) => b.dist - a.dist);
  for (const it of items) {
    const p = project(s, it.x, 0, it.dist);
    if (p.dz < 40 || p.y > H + 160) continue;
    if (it.kind === 'salt') {
      ctx.fillStyle = 'rgba(250,252,246,0.92)';
      ellipse(ctx, p.x, p.y, 330 * p.k, 58 * p.k);
      ctx.fillStyle = 'rgba(168,216,220,0.55)';
      ellipse(ctx, p.x - 40 * p.k, p.y - 6 * p.k, 210 * p.k, 34 * p.k);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(1, 3 * p.k);
      ctx.beginPath(); ctx.moveTo(p.x - 260 * p.k, p.y + 4 * p.k); ctx.lineTo(p.x + 180 * p.k, p.y - 10 * p.k); ctx.stroke();
    } else if (it.kind === 'oasis') {
      ctx.fillStyle = '#2e8f6e'; ellipse(ctx, p.x, p.y, 250 * p.k, 46 * p.k);
      ctx.fillStyle = '#37b6a4'; ellipse(ctx, p.x, p.y - 4 * p.k, 150 * p.k, 28 * p.k);
      ctx.fillStyle = '#7fe0d4'; ellipse(ctx, p.x - 30 * p.k, p.y - 8 * p.k, 84 * p.k, 15 * p.k);
      for (let j = 0; j < 9; j++) palm(ctx, p.x + (hash(j * 7 + it.dist) - 0.5) * 420 * p.k, p.y + (hash(j + 3) - 0.5) * 40 * p.k, p.k * (0.8 + hash(j) * 0.7));
    } else {
      const hgt = 190 * p.k, wid = 62 * p.k;
      ctx.fillStyle = '#c06a42';
      ctx.beginPath();
      ctx.moveTo(p.x - wid, p.y); ctx.lineTo(p.x - wid * 0.55, p.y - hgt);
      ctx.lineTo(p.x + wid * 0.4, p.y - hgt * 1.06); ctx.lineTo(p.x + wid, p.y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(110,48,24,0.5)';
      ctx.beginPath(); ctx.moveTo(p.x + wid * 0.1, p.y - hgt); ctx.lineTo(p.x + wid, p.y); ctx.lineTo(p.x + wid * 0.1, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,160,0.65)';
      ctx.fillRect(p.x - wid * 0.55, p.y - hgt, wid * 0.95, Math.max(1, 7 * p.k));
    }
  }
}

function palm(ctx, x, y, k) {
  if (k < 0.05) return;
  ctx.strokeStyle = '#6d4a2a'; ctx.lineWidth = Math.max(1, 5 * k);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * k, y - 34 * k, x + 16 * k, y - 58 * k); ctx.stroke();
  ctx.strokeStyle = '#1f7a4d'; ctx.lineWidth = Math.max(1, 4 * k);
  for (let a = 0; a < 7; a++) {
    const ang = Math.PI * (0.08 + a * 0.14);
    ctx.beginPath(); ctx.moveTo(x + 16 * k, y - 58 * k);
    ctx.quadraticCurveTo(x + 16 * k + Math.cos(ang) * 34 * k, y - 58 * k - Math.sin(ang) * 22 * k,
      x + 16 * k + Math.cos(ang) * 52 * k, y - 58 * k - Math.sin(ang) * 6 * k + 14 * k);
    ctx.stroke();
  }
}

function drawStrip(ctx, s, world, t) {
  // stripDist is the far end; the cleared salt strip runs 1,700 m toward the glider,
  // so on final approach it fills the foreground as a proper runway perspective.
  const p = project(s, 0, 0, world.stripDist);
  if (p.dz > 5600) return;
  const near = project(s, 0, 0, world.stripDist - 1700);
  const wFar = 62 * p.k, wNear = 62 * near.k;
  const yNear = Math.min(H + 60, near.y);
  ctx.fillStyle = '#7d5a3c';
  ctx.beginPath();
  ctx.moveTo(p.x - wFar, p.y); ctx.lineTo(p.x + wFar, p.y);
  ctx.lineTo(near.x + wNear, yNear); ctx.lineTo(near.x - wNear, yNear);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.20)';
  ctx.beginPath();
  ctx.moveTo(p.x - wFar * 0.55, p.y); ctx.lineTo(p.x + wFar * 0.55, p.y);
  ctx.lineTo(near.x + wNear * 0.55, yNear); ctx.lineTo(near.x - wNear * 0.55, yNear);
  ctx.closePath(); ctx.fill();
  // edge lines, centerline dashes, threshold bars and edge lights
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = Math.max(1.4, 5 * p.k);
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(p.x + dir * wFar, p.y); ctx.lineTo(near.x + dir * wNear, yNear); ctx.stroke();
  }
  ctx.setLineDash([16 * p.k + 3, 13 * p.k + 3]);
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(near.x, yNear); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 7; i++) {
    const f = i / 7;
    const lx = p.x + (near.x - p.x) * f, ly = p.y + (yNear - p.y) * f;
    const lw = wFar + (wNear - wFar) * f;
    for (const dir of [-1, 1]) {
      ctx.fillStyle = Math.floor(t * 2 + i) % 2 ? '#ffe9a8' : '#ffffff';
      circle(ctx, lx + dir * (lw + 10 * p.k), ly, Math.max(1.8, 6 * p.k * (1 + f)));
    }
  }
  // PAPI-style approach lights beside the threshold
  for (let i = 0; i < 4; i++) {
    const lx = p.x - wFar - 30 * p.k - i * 24 * p.k;
    ctx.fillStyle = i < 2 ? '#ff5348' : '#ffffff';
    circle(ctx, lx, p.y - 5 * p.k, Math.max(2, 7 * p.k));
  }
  if (p.dz < 3000) {
    ctx.fillStyle = 'rgba(16,42,67,0.9)';
    ctx.font = `800 ${Math.max(12, 24 * p.k)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('OASIS STRIP ' + Math.max(0, Math.round(p.dz - 1700)) + ' m', p.x, p.y - 40 * p.k);
  }
}

function drawGate(ctx, s, world, t) {
  const g = world.gates[s.gate];
  if (!g) return;
  const p = project(s, g.x, g.y, g.dist);
  if (p.dz > 4200) return;
  const r = g.r * p.k * 1.15;
  const pulse = 1 + Math.sin(t * 3.2) * 0.03;
  ctx.save();
  ctx.shadowColor = 'rgba(0,200,210,0.85)'; ctx.shadowBlur = 26;
  ctx.strokeStyle = '#0fb7c4'; ctx.lineWidth = Math.max(3, 13 * p.k);
  circle(ctx, p.x, p.y, r * pulse, true);
  ctx.strokeStyle = '#e8feff'; ctx.lineWidth = Math.max(1.5, 4.5 * p.k);
  circle(ctx, p.x, p.y, r * pulse, true);
  ctx.restore();
  // mirage shimmer under the ring
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + r + 14 + i * 13, r * (0.75 - i * 0.16), 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#083b4d'; ctx.textAlign = 'center';
  ctx.font = `800 ${Math.max(12, 30 * p.k)}px system-ui`;
  ctx.fillText(`GATE ${s.gate + 1}`, p.x, p.y - r - 16);
  ctx.font = `700 ${Math.max(10, 20 * p.k)}px system-ui`;
  ctx.fillText(`${Math.max(0, Math.round(p.dz))} m`, p.x, p.y + r + 52);
}

function drawThermals(ctx, s, world, t) {
  for (const th of world.thermals) {
    const p = project(s, th.x, 0, th.dist);
    if (p.dz > 4600 || p.dz < 30) continue;
    const top = project(s, th.x, 1500, th.dist);
    const wdt = 120 * p.k;
    const grad = ctx.createLinearGradient(0, top.y, 0, p.y);
    grad.addColorStop(0, 'rgba(255,255,255,0.05)');
    grad.addColorStop(0.5, 'rgba(255,240,180,0.48)');
    grad.addColorStop(1, 'rgba(255,214,120,0.22)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(p.x - wdt, p.y); ctx.lineTo(top.x - wdt * 0.55, top.y);
    ctx.lineTo(top.x + wdt * 0.55, top.y); ctx.lineTo(p.x + wdt, p.y);
    ctx.closePath(); ctx.fill();
    // rising spiral rings
    ctx.strokeStyle = 'rgba(255,176,66,0.9)';
    for (let i = 0; i < 6; i++) {
      const f = ((t * 0.24 + i / 6) % 1);
      const y = p.y + (top.y - p.y) * f;
      const rw = wdt * (1 - f * 0.42);
      ctx.lineWidth = Math.max(1, 3.4 * p.k);
      ctx.beginPath(); ctx.ellipse(p.x + Math.sin(t * 2 + i) * 8 * p.k, y, rw, rw * 0.2, 0, Math.PI * 0.08, Math.PI * 1.5); ctx.stroke();
    }
    // birds circling the lift
    ctx.strokeStyle = '#274b5c'; ctx.lineWidth = Math.max(1, 2.4 * p.k);
    for (let i = 0; i < 4; i++) {
      const a = t * 0.9 + i * 1.7;
      const bx = top.x + Math.cos(a) * wdt * 0.8, by = top.y + 60 * p.k + Math.sin(a) * 16 * p.k;
      ctx.beginPath();
      ctx.moveTo(bx - 9 * p.k, by); ctx.quadraticCurveTo(bx, by - 6 * p.k, bx + 2 * p.k, by);
      ctx.quadraticCurveTo(bx + 6 * p.k, by - 6 * p.k, bx + 13 * p.k, by);
      ctx.stroke();
    }
    if (p.dz < 1700) {
      ctx.fillStyle = '#7a4d12'; ctx.textAlign = 'center';
      ctx.font = `800 ${Math.min(20, Math.max(11, 21 * p.k))}px system-ui`;
      ctx.fillText('THERMAL +' + th.strength.toFixed(1) + ' m/s', p.x, top.y - 12);
    }
  }
}

function drawDevils(ctx, s, world, t) {
  for (const dv of world.devils) {
    const p = project(s, dv.x, 0, dv.dist);
    if (p.dz > 3800 || p.dz < 30) continue;
    const top = project(s, dv.x, 820, dv.dist);
    ctx.strokeStyle = 'rgba(196,138,84,0.75)';
    for (let i = 0; i < 9; i++) {
      const f = i / 9;
      const y = p.y + (top.y - p.y) * f;
      const rw = (16 + f * 66) * p.k;
      ctx.lineWidth = Math.max(1, 4 * p.k);
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(t * 5 + i * 1.3) * 10 * p.k, y, rw, rw * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.dz < 1800) {
      ctx.fillStyle = '#8a4d1c'; ctx.textAlign = 'center';
      ctx.font = `800 ${Math.max(11, 20 * p.k)}px system-ui`;
      ctx.fillText('DUST DEVIL', p.x, top.y - 10);
    }
  }
}

function drawBirds(ctx, s, t) {
  ctx.strokeStyle = 'rgba(39,75,92,0.8)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const bx = ((i * 197 + t * 26) % 1400) - 60;
    const by = 150 + (i % 3) * 52 + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 7 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 2, by);
    ctx.quadraticCurveTo(bx + 6, by - 4, bx + 14, by + flap);
    ctx.stroke();
  }
}

export function circle(ctx, x, y, r, stroke = false) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  stroke ? ctx.stroke() : ctx.fill();
}
export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); ctx.fill();
}
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
