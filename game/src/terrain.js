// ROLE: noon dune-sea rendering — painted AI backdrop for sky/far dunes only,
// crisp procedural vector ground (crest bands, salt pans, bloom fields) that
// streams with distance, sprite oases / rock pillars / salt mounds / hut with
// contact shadows, mirage gate ring, one clear thermal column, dust walls
// with gaps, pollen drop rings, dust devils and the strip. v9 clarity rule:
// no resampled texture strips, no speed-streak smear, no glow fog ahead —
// everything in front of the glider is a sharp-edged shape (John: 前方抖动模糊).

import { SPRITES, drawSprite, contactShadow } from './sprites.js';

export const W = 1280, H = 720;

export function horizonY(s) {
  return 318 + s.pitch * 3.4 + Math.min(70, s.y * 0.028);
}
export function project(s, wx, wy, wdist) {
  const dz = Math.max(18, wdist - s.dist);
  // Steeper perspective than v5: foreground ground is visible from ~300 m
  // (was ~450 m, everything far and slow), features sweep down and outward
  // at tens of px/s at cruise, and the gate ring grows ~60% in the last
  // 260 m. Forward motion must be impossible to misread.
  const k = 1050 / (dz + 180);
  // Bearing relative to the nose: turning pans the whole world across the
  // screen (course is 090), instead of only sliding a backdrop picture.
  const bearing = Math.atan2(wx - s.x, dz);
  const rel = bearing - ((s.heading - 90) * Math.PI) / 180;
  const x = W / 2 + Math.tan(Math.max(-1.15, Math.min(1.15, rel))) * 880;
  return { x, y: horizonY(s) + (s.y - wy) * k * 0.30, k, dz };
}

export function drawWorld(ctx, s, world, t) {
  if (!drawBackdrop(ctx, s)) {
    drawSky(ctx, s, t);
    drawFarDunes(ctx, s);
  }
  drawGround(ctx, s, world);
  drawBloomFields(ctx, s, world);
  drawFeatures(ctx, s, world, t);
  drawStrip(ctx, s, world, t); // after features so the runway stays readable
  drawRings(ctx, s, world);
  drawWalls(ctx, s, world, t);
  drawThermals(ctx, s, world, t);
  drawGate(ctx, s, world, t);
  drawDevils(ctx, s, world, t);
  drawWingtipLines(ctx, s);
}

// v9: only two thin wingtip lines. The v6-v8 speed streaks + dust puffs
// were a white/amber smear over exactly the view ahead John called blurry.
function drawWingtipLines(ctx, s) {
  if (s.speed < 90 || s.landed || s.crashed) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const len = 40 + s.speed * 0.35;
  for (const dir of [-1, 1]) {
    const x = 640 + dir * 318, y = 452 - dir * s.roll * 2.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dir * len * 0.4, y + len * 0.55); ctx.stroke();
  }
  ctx.restore();
}

// Bloom fields: violet/gold flower carpets on world segments — the rare
// superbloom Sana is pollinating, visible carpets sweeping under the wing.
function drawBloomFields(ctx, s, world) {
  const base = Math.floor(s.dist / 620);
  for (let i = base + 7; i >= base; i--) {
    if (hash(i * 61) < 0.35) continue;
    const wdist = i * 620 + 240 + hash(i * 67) * 260;
    const wx = (hash(i * 71) - 0.5) * 1100;
    const p = project(s, wx, 0, wdist);
    if (p.dz < 40 || p.y > H + 80) continue;
    ctx.fillStyle = 'rgba(122,72,180,0.55)';
    ellipse(ctx, p.x, p.y, 300 * p.k, 52 * p.k);
    ctx.fillStyle = 'rgba(255,190,60,0.6)';
    ellipse(ctx, p.x - 60 * p.k, p.y - 6 * p.k, 190 * p.k, 34 * p.k);
    ctx.fillStyle = 'rgba(255,240,250,0.85)';
    for (let j = 0; j < 14; j++) {
      const fx = p.x + (hash(i * 73 + j * 7) - 0.5) * 520 * p.k;
      const fy = p.y + (hash(i * 79 + j * 11) - 0.5) * 70 * p.k;
      circle(ctx, fx, fy, Math.max(1.2, 5 * p.k));
    }
  }
}

// Dust walls: solid amber wall, one bright gap. Sharp edges, no blur.
function drawWalls(ctx, s, world, t) {
  for (const w of world.walls || []) {
    const p = project(s, 0, 0, w.dist);
    if (p.dz > 3400 || p.dz < 25) continue;
    const top = project(s, 0, 980, w.dist);
    const gap = project(s, w.gapX, 0, w.dist);
    const gapHalf = (w.gapW / 2) * p.k * 2.2;
    ctx.fillStyle = 'rgba(196,124,54,0.82)';
    ctx.fillRect(0, top.y, Math.max(0, gap.x - gapHalf), p.y - top.y);
    ctx.fillRect(gap.x + gapHalf, top.y, W, p.y - top.y);
    ctx.fillStyle = 'rgba(146,84,30,0.9)';
    for (let i = 0; i < 10; i++) {
      const x = hash(i * 31 + w.dist) * W;
      if (Math.abs(x - gap.x) < gapHalf + 20) continue;
      ctx.fillRect(x, top.y + hash(i * 37) * (p.y - top.y) * 0.7, 46 * p.k + 8, 10 * p.k + 3);
    }
    ctx.strokeStyle = '#37e0c8'; ctx.lineWidth = Math.max(2, 5 * p.k);
    ctx.strokeRect(gap.x - gapHalf, top.y, gapHalf * 2, p.y - top.y);
    ctx.fillStyle = '#083b4d'; ctx.textAlign = 'center';
    ctx.font = `900 ${Math.max(13, 24 * p.k)}px system-ui`;
    ctx.fillText('DUST WALL — THREAD THE GAP', 640, Math.max(156, top.y - 14));
  }
}

// Pollen drop rings on the ground.
function drawRings(ctx, s, world) {
  for (const r of world.rings || []) {
    const p = project(s, r.x, 0, r.dist);
    if (p.dz > 3000 || p.dz < 25) continue;
    ctx.strokeStyle = r.hit ? '#37e0c8' : '#ff5a47';
    ctx.lineWidth = Math.max(2, 7 * p.k);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 150 * p.k, 30 * p.k, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, 3 * p.k);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 112 * p.k, 22 * p.k, 0, 0, Math.PI * 2); ctx.stroke();
    if (p.dz < 1600) {
      ctx.fillStyle = '#7a1f14'; ctx.textAlign = 'center';
      ctx.font = `900 ${Math.max(12, 22 * p.k)}px system-ui`;
      ctx.fillText('DROP RING ' + Math.round(p.dz) + ' m', p.x, p.y - 44 * p.k);
    }
  }
}

// Painted dune-sea backdrop in two parallax layers: a far layer that pans
// mainly with heading, and a nearer ground layer clipped below the horizon
// that streams with distance, so forward flight visibly moves the terrain.
// The tile is drawn 1.5x wider than the screen, stretching the repeat period.
function drawBackdrop(ctx, s) {
  const img = SPRITES.dunes;
  if (!img) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const layer = (zoom, scrollPx, dy, alpha) => {
    const scale = Math.max(W / img.width, H / img.height) * zoom;
    const dw = img.width * scale, dh = img.height * scale;
    const period = dw * 2;
    const scroll = ((scrollPx % period) + period) % period;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let k = -1; k <= 1; k++) {
      const x = -scroll + k * period;
      ctx.drawImage(img, Math.round(x), Math.round(dy), Math.round(dw), Math.round(dh));
      ctx.save();
      ctx.translate(Math.round(x + period), 0); ctx.scale(-1, 1);
      ctx.drawImage(img, 0, Math.round(dy), Math.round(dw), Math.round(dh));
      ctx.restore();
    }
    ctx.restore();
  };
  // far dunes + sky: heading pans it; distance barely creeps (a sideways
  // slide reads as a side-scroller, NOT as forward flight — v5's mistake).
  // v7: the painting's own horizon (mesa bases, ~30.5% down the image) is
  // anchored to the world horizon, so the mesas sit ON the ground line
  // instead of floating above the desert (John: island/snow slabs).
  const farScale = Math.max(W / img.width, H / img.height) * 1.5;
  layer(1.5, s.heading * 13 + s.dist * 0.05, horizonY(s) - img.height * 0.305 * farScale, 1);
  // near ground: true perspective strips of the painted dune texture.
  // Each screen row below the horizon maps to a ground distance; as dist
  // advances the texture expands downward and outward under the glider,
  // faster in the foreground — the optical flow of real forward flight,
  // and it speeds up in direct proportion to airspeed.
  // v9: NO near-ground texture strips. Resampling the painting in 2px rows
  // every frame shimmered and smeared the view ahead (still blurry in v8).
  // The ground below the horizon is crisp procedural vector work in
  // drawGround — sharp at every distance, stable frame to frame.
  return true;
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
  // Crisp procedural ground base (v9): solid noon-sand gradient, opaque, so
  // crest bands / stones / bloom carpets drawn over it stay sharp-edged.
  const g = ctx.createLinearGradient(0, hy, 0, H);
  g.addColorStop(0, '#f3cd96'); g.addColorStop(0.35, '#efba7e');
  g.addColorStop(0.75, '#e7a468'); g.addColorStop(1, '#dd9054');
  ctx.fillStyle = g; ctx.fillRect(0, hy - 2, W, H - hy + 2);
  // Dune crest bands anchored to world distance (one per 55 m segment, each
  // with its own wave phase + lee shadow), streaming under the glider:
  // at cruise a crest crosses the foreground every ~1.2 s, sweeping down
  // and off the bottom corners — the metronome of forward flight.
  const seg0 = Math.floor(s.dist / 40);
  for (let i = seg0 + 64; i >= seg0; i--) {
    const wdist = i * 40 + hash(i * 3) * 20;
    const p = project(s, s.x, 0, wdist);
    if (p.dz < 16 || p.y > H + 60 || p.y < hy - 4) continue;
    const waveAt = (x) => Math.sin(x * 0.005 + hash(i * 7) * 6.28) * p.k * 22;
    // lee shadow under the crest
    ctx.fillStyle = 'rgba(176,102,52,0.36)';
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 32) {
      const y = p.y + waveAt(x);
      x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = W + 20; x >= -20; x -= 32) ctx.lineTo(x, p.y + waveAt(x) + p.k * 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = i % 2 ? 'rgba(170,98,44,0.75)' : 'rgba(255,232,180,0.9)';
    ctx.lineWidth = Math.max(1.2, p.k * 9);
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 32) {
      const y = p.y + waveAt(x);
      x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Stones and dry shrubs scattered by world segment: fixed places in the
  // basin that approach, grow, sweep outward past the wingtips and fall
  // behind. Dense in the near field where optical flow is fastest.
  const cell0 = Math.floor(s.dist / 45);
  for (let c = cell0 + 72; c >= cell0; c--) {
    for (let j = 0; j < 11; j++) {
      const wdist = c * 45 + hash(c * 13 + j * 7) * 45;
      const wx = (hash(c * 29 + j * 11) - 0.5) * 1500;
      const p = project(s, wx, 0, wdist);
      if (p.dz < 18 || p.y > H + 16 || p.y < hy + 4 || p.x < -90 || p.x > W + 90) continue;
      if (j % 3 === 0) {
        ctx.strokeStyle = 'rgba(110,82,38,0.9)'; ctx.lineWidth = Math.max(1, 3.2 * p.k);
        for (let b = -2; b <= 2; b++) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + b * 9 * p.k, p.y - 19 * p.k); ctx.stroke();
        }
      } else {
        ctx.fillStyle = j % 2 ? 'rgba(140,80,44,0.8)' : 'rgba(255,236,200,0.85)';
        ellipse(ctx, p.x, p.y, 19 * p.k, 6.5 * p.k);
        ctx.fillStyle = 'rgba(120,66,34,0.35)';
        ellipse(ctx, p.x + 6 * p.k, p.y + 4 * p.k, 15 * p.k, 4 * p.k);
      }
    }
  }
  // Crisp ground detail: salt-crack polylines + crest ticks on world
  // segments — sharp ink-like marks that stream past, never a texture smear.
  ctx.strokeStyle = 'rgba(146,88,44,0.65)';
  const crack0 = Math.floor(s.dist / 90);
  for (let i = crack0 + 40; i >= crack0; i--) {
    const wdist = i * 90 + hash(i * 83) * 50;
    const wx = (hash(i * 89) - 0.5) * 1400;
    const p = project(s, wx, 0, wdist);
    if (p.dz < 20 || p.y > H + 10 || p.y < hy + 4) continue;
    ctx.lineWidth = Math.max(1, 2.6 * p.k);
    ctx.beginPath();
    let x = p.x, y = p.y;
    ctx.moveTo(x, y);
    for (let j = 1; j <= 4; j++) {
      x += (hash(i * 97 + j) - 0.3) * 90 * p.k;
      y += (hash(i * 101 + j) - 0.5) * 26 * p.k;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,200,0.8)';
    ctx.beginPath(); ctx.moveTo(p.x - 30 * p.k, p.y - 8 * p.k); ctx.lineTo(p.x + 34 * p.k, p.y - 12 * p.k); ctx.stroke();
    ctx.strokeStyle = 'rgba(146,88,44,0.65)';
  }
  // Pebble field: hundreds of world-anchored dark/bright stones, densest in
  // the foreground — the crisp texture the eye tracks for forward speed.
  const peb0 = Math.floor(s.dist / 26);
  for (let c = peb0 + 90; c >= peb0; c--) {
    for (let j = 0; j < 7; j++) {
      const wdist = c * 26 + hash(c * 103 + j * 13) * 26;
      const wx = (hash(c * 107 + j * 17) - 0.5) * 1600;
      const p = project(s, wx, 0, wdist);
      if (p.dz < 18 || p.y > H + 8 || p.y < hy + 3 || p.x < -40 || p.x > W + 40) continue;
      ctx.fillStyle = j % 2 ? 'rgba(122,66,32,0.9)' : 'rgba(255,240,210,0.95)';
      ellipse(ctx, p.x, p.y, Math.max(1.4, 11 * p.k), Math.max(0.8, 4 * p.k));
    }
  }
  // Braided dry-river channel at a fixed world line, meandering with distance.
  ctx.strokeStyle = 'rgba(146,96,58,0.6)';
  for (const baseX of [-460, 520]) {
    ctx.lineWidth = 7;
    ctx.beginPath();
    let started = false;
    for (let dz = 160; dz <= 3400; dz += 160) {
      const wdist = s.dist + dz;
      const p = project(s, baseX + Math.sin(wdist * 0.0016 + baseX) * 240, 0, wdist);
      if (!started) { ctx.moveTo(p.x, Math.min(H + 20, p.y)); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  // Long crest shadow wedges on world segments, alternating sides by hash.
  ctx.fillStyle = 'rgba(176,102,52,0.20)';
  const wedge0 = Math.floor(s.dist / 520);
  for (let i = wedge0 + 8; i >= wedge0; i--) {
    const wdist = i * 520 + hash(i * 17) * 260;
    const side = hash(i * 23) > 0.5 ? 560 : -600;
    const p = project(s, side, 0, wdist);
    if (p.dz < 40 || p.y > H + 160) continue;
    ctx.beginPath();
    ctx.moveTo(p.x - 420 * p.k, p.y); ctx.lineTo(p.x + 60 * p.k, p.y - 30 * p.k);
    ctx.lineTo(p.x + 420 * p.k, p.y + 90 * p.k); ctx.lineTo(p.x - 120 * p.k, p.y + 120 * p.k);
    ctx.closePath(); ctx.fill();
  }
}

function drawFeatures(ctx, s, world, t) {
  // Salt pans, oases, pillars, huts and mounds scattered by world segment
  // (one candidate per 340 m, kind/place/scale hashed from the segment), so
  // landmarks are fixed places that arrive and recede, not a repeating cycle.
  const base = Math.floor(s.dist / 340);
  const kinds = ['salt', 'oasis', 'pillar', 'mound', 'hut', 'pillar', 'salt', 'oasis'];
  const items = [];
  for (let i = base; i < base + 16; i++) {
    if (hash(i * 41) < 0.18) continue; // occasional empty stretch
    let kind = kinds[Math.floor(hash(i * 31) * kinds.length)];
    const idist = i * 340 + 160 + hash(i * 37) * 220;
    if (kind === 'pillar' && world && idist > world.stripDist - 1600) kind = 'salt'; // cleared approach
    items.push({
      kind,
      dist: i * 340 + 160 + hash(i * 37) * 220,
      x: (hash(i * 43 + 99) - 0.5) * 1650,
      scale: 0.75 + hash(i * 53) * 0.7,
    });
  }
  items.sort((a, b) => b.dist - a.dist);
  for (const it of items) {
    const p = project(s, it.x, 0, it.dist);
    if (p.dz < 40 || p.y > H + 160) continue;
    const sprite = { oasis: SPRITES.oasis, pillar: SPRITES.pillar, hut: SPRITES.hut, mound: SPRITES.saltmound }[it.kind];
    if (sprite) {
      const w = { oasis: 238, pillar: 190, hut: 238, mound: 262 }[it.kind] * p.k * (it.scale || 1);
      if (w < 14) continue;
      const h = w * sprite.height / sprite.width;
      // v7 grounding: a sand apron + stronger contact shadow under every
      // landmark sprite, base sunk into the dune surface, so oases, pillars,
      // mounds and the hut sit in the desert instead of hovering over it.
      ctx.fillStyle = 'rgba(232,170,102,0.55)';
      ellipse(ctx, p.x, p.y + 8 * p.k, w * 0.58, Math.max(3, 34 * p.k));
      contactShadow(ctx, p.x, p.y + 6 * p.k, w * 0.52, Math.max(3, 28 * p.k), 0.42);
      drawSprite(ctx, sprite, p.x, p.y - h / 2 + 14 * p.k, w);
      continue;
    }
    if (it.kind === 'salt') {
      // dry salt pan: warm ivory crust with a tan rim, never snow-white
      ctx.fillStyle = 'rgba(214,178,128,0.85)';
      ellipse(ctx, p.x, p.y + 4 * p.k, 252 * p.k, 46 * p.k);
      ctx.fillStyle = 'rgba(243,231,205,0.92)';
      ellipse(ctx, p.x, p.y, 240 * p.k, 42 * p.k);
      ctx.fillStyle = 'rgba(196,205,196,0.45)';
      ellipse(ctx, p.x - 30 * p.k, p.y - 5 * p.k, 155 * p.k, 25 * p.k);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(1, 3 * p.k);
      ctx.beginPath(); ctx.moveTo(p.x - 190 * p.k, p.y + 3 * p.k); ctx.lineTo(p.x + 130 * p.k, p.y - 8 * p.k); ctx.stroke();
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
  const wFar = 74 * p.k, wNear = 74 * near.k;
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
  const r = g.r * p.k * 0.92;
  const pulse = 1 + Math.sin(t * 3.2) * 0.03;
  ctx.save();
  // v9: no shadowBlur at all — glow fog ahead was part of the blur.
  ctx.strokeStyle = '#078794'; ctx.lineWidth = Math.max(4, 16 * p.k);
  circle(ctx, p.x, p.y, r * pulse, true);
  ctx.strokeStyle = '#0fb7c4'; ctx.lineWidth = Math.max(3, 11 * p.k);
  circle(ctx, p.x, p.y, r * pulse, true);
  ctx.strokeStyle = '#e8feff'; ctx.lineWidth = Math.max(1.5, 4.5 * p.k);
  circle(ctx, p.x, p.y, r * pulse, true);
  ctx.restore();
  ctx.fillStyle = '#083b4d'; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.max(14, 26 * p.k)}px system-ui`;
  ctx.fillText(`GATE ${s.gate + 1}`, Math.max(340, Math.min(940, p.x)), Math.max(152, p.y - r - 16));
  // big live distance under the ring, ticking down every frame
  ctx.font = `900 ${Math.max(17, 30 * p.k)}px system-ui`;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(8,59,77,0.9)'; ctx.lineWidth = 5;
  const distLabel = `${Math.max(0, Math.round(p.dz))} m`;
  ctx.strokeText(distLabel, Math.max(90, Math.min(1190, p.x)), Math.min(578, p.y + r + 54));
  ctx.fillText(distLabel, Math.max(90, Math.min(1190, p.x)), Math.min(578, p.y + r + 54));
}

function drawThermals(ctx, s, world, t) {
  // v8: only the two nearest columns get rings. v7 drew 4-5 columns x 6
  // thin wobbling arcs at once — stacked into the blurry orange scribble
  // in John's screenshot. Far columns are a faint shaft only; near rings
  // are fewer, thicker, dark-outlined, and never wobble sideways.
  const ahead = world.thermals
    .map((th) => ({ th, p: project(s, th.x, 0, th.dist) }))
    .filter(({ p }) => p.dz <= 4600 && p.dz >= 30)
    .sort((a, b) => a.p.dz - b.p.dz);
  ahead.forEach(({ th, p }, idx) => {
    const top = project(s, th.x, 1500, th.dist);
    const wdt = 92 * p.k;
    const fade = Math.max(0.25, Math.min(1, 1.6 - p.dz / 2600));
    const grad = ctx.createLinearGradient(0, top.y, 0, p.y);
    grad.addColorStop(0, 'rgba(255,255,255,0.03)');
    grad.addColorStop(0.5, `rgba(255,240,180,${0.30 * fade})`);
    grad.addColorStop(1, `rgba(255,214,120,${0.14 * fade})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(p.x - wdt, p.y); ctx.lineTo(top.x - wdt * 0.55, top.y);
    ctx.lineTo(top.x + wdt * 0.55, top.y); ctx.lineTo(p.x + wdt, p.y);
    ctx.closePath(); ctx.fill();
    if (idx >= 1) return; // v9: ONE clear column, rest are faint shafts
    // rising spiral rings: crisp two-pass stroke (dark rim + bright core)
    for (let i = 0; i < 3; i++) {
      const f = ((t * 0.13 + i / 3) % 1);
      const y = p.y + (top.y - p.y) * f;
      const rw = wdt * (1 - f * 0.42);
      const a = fade * (0.35 + 0.65 * Math.sin(f * Math.PI));
      ctx.strokeStyle = `rgba(146,84,10,${0.85 * a})`;
      ctx.lineWidth = Math.max(3, 8 * p.k);
      ctx.beginPath(); ctx.ellipse(p.x, y, rw, rw * 0.2, 0, Math.PI * 0.08, Math.PI * 1.5); ctx.stroke();
      ctx.strokeStyle = `rgba(255,196,64,${0.95 * a})`;
      ctx.lineWidth = Math.max(1.4, 3.6 * p.k);
      ctx.beginPath(); ctx.ellipse(p.x, y, rw, rw * 0.2, 0, Math.PI * 0.08, Math.PI * 1.5); ctx.stroke();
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
      ctx.fillText('THERMAL +' + th.strength.toFixed(1) + ' m/s', Math.max(340, Math.min(940, p.x)), Math.max(150, top.y - 12));
    }
  });
}

function drawDevils(ctx, s, world, t) {
  for (const dv of world.devils) {
    const p = project(s, dv.x, 0, dv.dist);
    if (p.dz > 3800 || p.dz < 30) continue;
    const top = project(s, dv.x, 820, dv.dist);
    ctx.strokeStyle = 'rgba(196,138,84,0.75)';
    for (let i = 0; i < 5; i++) {
      const f = i / 5;
      const y = p.y + (top.y - p.y) * f;
      const rw = (16 + f * 66) * p.k;
      ctx.lineWidth = Math.max(1, 4 * p.k);
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(t * 2.2 + i * 1.3) * 4 * p.k, y, rw, rw * 0.24, 0, 0, Math.PI * 2);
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
