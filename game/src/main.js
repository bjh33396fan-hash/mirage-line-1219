// ROLE: game shell — canvas, keyboard/mouse input, sortie flow (title → fly →
// debrief → next of 20 sorties, Sana's twenty-noon superbloom), the fixed-step loop,
// thermals, terrain, aircraft, HUD and audio into one playable flight game.

import { SORTIES } from './sorties.js';
import { newFlight, stepFlight } from './flight.js';
import { buildWorld } from './thermals.js';
import { drawWorld, W, H } from './terrain.js';
import { drawAircraft } from './aircraft.js';
import { drawHud, drawTitle, drawDebrief } from './hud.js';
import { applyShot } from './shots.js';
import { initAudio, updateAudio, chime, thump, warn } from './audio.js';
import { spritesReady } from './sprites.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.tabIndex = 0;
canvas.style.outline = 'none';
canvas.focus();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
// v8: render at the display's real resolution. The fixed 1280x720 backing
// store was CSS-upscaled on larger / hi-dpi screens, softening everything
// ahead of the glider; logical coordinates stay 1280x720 via setTransform.
// Shot mode keeps exactly 1280x720 for the judged screenshots.
let viewScale = 1;
function fitCanvas() {
  if (shot) return;
  const cssW = canvas.clientWidth || W;
  viewScale = Math.min(2, Math.max(1, (cssW / W) * (window.devicePixelRatio || 1)));
  canvas.width = Math.round(W * viewScale);
  canvas.height = Math.round(H * viewScale);
}
addEventListener('resize', fitCanvas);
requestAnimationFrame(fitCanvas);

let sortieIdx = Math.min(SORTIES.length - 1, Math.max(0, parseInt(params.get('sortie') || '0', 10) || 0));
let sortie = SORTIES[sortieIdx];
let world = buildWorld(sortie);
let s = newFlight(sortie);
let mode = 'title'; // title | fly | debrief
const keys = new Set();
let mouse = null;
let mouseSteer = false; // mouse steers only while held down, never by resting position
let lastGate = 0, wasStall = false, wasLanded = false;

if (shot) {
  applyShot(shot, s, world);
  mode = 'fly';
  const renderShot = () => {
    if (!spritesReady) { setTimeout(renderShot, 60); return; }
    draw(2.4);
    document.title = 'MIRAGE LINE — shot ready';
  };
  renderShot();
} else {
  requestAnimationFrame(loop);
}

function reset(idx) {
  sortieIdx = idx % SORTIES.length;
  sortie = SORTIES[sortieIdx];
  world = buildWorld(sortie);
  s = newFlight(sortie);
  lastGate = 0; wasStall = false; wasLanded = false;
}

let prev = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  if (mode === 'fly') {
    stepFlight(s, readInput(), dt, world);
    updateAudio(s);
    if (s.gate > lastGate) { lastGate = s.gate; chime(); }
    if (s.stall && !wasStall) warn();
    wasStall = s.stall;
    if ((s.landed || s.crashed) && !wasLanded) {
      wasLanded = true; thump();
      const ended = s; // R during the crash animation resets s — a stale timer must not debrief the new flight
      setTimeout(() => { if (s === ended && (s.landed || s.crashed)) mode = 'debrief'; }, s.crashed ? 2600 : 1600);
    }
  }
  draw(now / 1000);
  requestAnimationFrame(loop);
}

function draw(t) {
  ctx.setTransform(viewScale, 0, 0, viewScale, 0, 0);
  ctx.clearRect(0, 0, W, H);
  drawWorld(ctx, s, world, t);
  if (s.view === 'chase') drawAircraft(ctx, s, t);
  else drawCockpit(ctx, s);
  drawHud(ctx, s, world, sortie, sortieIdx);
  if (mode === 'title') drawTitle(ctx, sortie, sortieIdx);
  if (mode === 'debrief') drawDebrief(ctx, s, sortie);
  if (s.paused && mode === 'fly') {
    ctx.fillStyle = 'rgba(8,28,48,0.5)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = '900 44px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — P TO RESUME', 640, 360);
  }
}

function drawCockpit(ctx, s) {
  ctx.fillStyle = '#10283e';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 560); ctx.quadraticCurveTo(640, 470, 1280, 560);
  ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff5a47'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(640, 470, 1280, 560); ctx.stroke();
  ctx.fillStyle = '#ffd23e'; ctx.font = '800 17px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('COCKPIT — C FOR CHASE VIEW', 640, 566);
}

function readInput() {
  let roll = 0, pitch = 0, throttleDelta = 0;
  if (keys.has('ArrowLeft') || keys.has('a')) roll -= 1;
  if (keys.has('ArrowRight') || keys.has('d')) roll += 1;
  if (keys.has('ArrowUp')) pitch += 1;
  if (keys.has('ArrowDown')) pitch -= 1;
  // W/S is throttle (forward/back, as players expect); Shift/Ctrl also works.
  if (keys.has('w') || keys.has('Shift')) throttleDelta += 1;
  if (keys.has('s') || keys.has('Control')) throttleDelta -= 1;
  if (mouseSteer && mouse && roll === 0 && pitch === 0) {
    roll = Math.max(-1, Math.min(1, (mouse.x - 640) / 340));
    pitch = Math.max(-1, Math.min(1, (360 - mouse.y) / 300));
  }
  return { roll, pitch, throttleDelta };
}

// Map by physical key (e.code) first so IME composition, caps lock and
// keyboard layout never swallow W/A/S/D; fall back to e.key.
function keyName(e) {
  if (e.code && e.code.startsWith('Key')) return e.code.slice(3).toLowerCase();
  if (e.code && e.code.startsWith('Digit')) return e.code.slice(5);
  if (e.code === 'Space') return ' ';
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') return 'Shift';
  if (e.code === 'ControlLeft' || e.code === 'ControlRight') return 'Control';
  return e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
}
function startFlying() {
  initAudio();
  canvas.focus();
  if (mode === 'title') {
    mode = 'fly';
    s.banner = 'AIRBORNE — W/S 油门 · ↑↓ 俯仰 · ←→ 转弯';
    s.bannerT = 4;
  }
}
addEventListener('keydown', (e) => {
  const k = keyName(e);
  keys.add(k);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd'].includes(k)) e.preventDefault();
  // ANY key starts the flight: a player who opens the game and presses W
  // (forward) must move, not sit on the title screen.
  if (mode === 'title') { startFlying(); return; }
  if (mode === 'debrief' && (e.key === 'Enter' || k === 'r')) {
    reset(k === 'r' ? sortieIdx : sortieIdx + 1); mode = 'fly'; return;
  }
  if (mode !== 'fly') return;
  if (k === 'f') s.flaps = (s.flaps + 1) % 3;
  if (k === 'g') s.gear = !s.gear;
  if (k === 'b') s.brake = !s.brake;
  if (k === 'c') s.view = s.view === 'chase' ? 'cockpit' : 'chase';
  if (k === 'p') s.paused = !s.paused;
  if (k === 'r') { reset(sortieIdx); mode = 'fly'; }
  if (k === ' ' && s.cratesDropped < s.crates) {
    s.cratesDropped++; s.dropped = s.cratesDropped >= s.crates;
    const ring = (world.rings || []).find((r) => !r.hit && Math.abs(r.dist - s.dist) < 420 && Math.abs(r.x - s.x) < 260);
    if (ring) { ring.hit = true; s.score += 400; s.banner = `POLLEN CRATE IN THE RING +400 (${s.cratesDropped}/${s.crates})`; }
    else { s.score += 120; s.banner = `CRATE AWAY (${s.cratesDropped}/${s.crates}) — AIM FOR THE RED RING`; }
    s.bannerT = 3;
  }
  if (k === '1' && s.choice) {
    if (s.choice.kind === 'dead') { s.pitch = -2; s.banner = 'GLIDING FOR THE THERMAL — HOLD 98 KM/H'; }
    else { s.pitch = 10; s.throttle = 0.25; s.banner = 'CLIMBING FOR CHARGE — SUNSHINE IS FUEL'; }
    s.bannerT = 2.5;
  }
  if (k === '2' && s.choice) {
    if (s.choice.kind === 'dead') { s.gear = true; s.flaps = 2; s.pitch = -3; s.banner = 'FORCED LANDING — GEAR DOWN, FLARE LATE'; }
    else { s.pitch = -8; s.throttle = 1; s.banner = 'DIVING FOR THE GATE — SPEND IT ALL'; }
    s.bannerT = 2.5;
  }
});
addEventListener('keyup', (e) => keys.delete(keyName(e)));
addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
});
canvas.addEventListener('mousedown', () => { mouseSteer = true; });
addEventListener('mouseup', () => { mouseSteer = false; });
// Click or tap ANYWHERE starts (not just the canvas), and grabs focus so
// the keyboard works immediately afterwards.
addEventListener('pointerdown', () => {
  if (mode === 'title') startFlying();
  else if (mode === 'debrief') { reset(sortieIdx + 1); mode = 'fly'; }
  else canvas.focus();
});
