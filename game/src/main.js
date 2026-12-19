// ROLE: game shell — canvas, keyboard/mouse input, sortie flow (title → fly →
// debrief → next of 8 sorties), the fixed-step loop, and wiring flight physics,
// thermals, terrain, aircraft, HUD and audio into one playable flight game.

import { SORTIES } from './sorties.js';
import { newFlight, stepFlight } from './flight.js';
import { buildWorld } from './thermals.js';
import { drawWorld, W, H } from './terrain.js';
import { drawAircraft } from './aircraft.js';
import { drawHud, drawTitle, drawDebrief } from './hud.js';
import { applyShot } from './shots.js';
import { initAudio, updateAudio, chime, thump, warn } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let sortieIdx = Math.min(7, Math.max(0, parseInt(params.get('sortie') || '0', 10) || 0));
let sortie = SORTIES[sortieIdx];
let world = buildWorld(sortie);
let s = newFlight(sortie);
let mode = 'title'; // title | fly | debrief
const keys = new Set();
let mouse = null;
let lastGate = 0, wasStall = false, wasLanded = false;

if (shot) {
  applyShot(shot, s, world);
  mode = 'fly';
  draw(2.4);
  document.title = 'MIRAGE LINE — shot ready';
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
    if ((s.landed || s.crashed) && !wasLanded) { wasLanded = true; thump(); setTimeout(() => { mode = 'debrief'; }, 1600); }
  }
  draw(now / 1000);
  requestAnimationFrame(loop);
}

function draw(t) {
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
  if (keys.has('ArrowUp') || keys.has('w')) pitch += 1;
  if (keys.has('ArrowDown') || keys.has('s')) pitch -= 1;
  if (keys.has('Shift')) throttleDelta += 1;
  if (keys.has('Control')) throttleDelta -= 1;
  if (mouse && roll === 0 && pitch === 0) {
    roll = Math.max(-1, Math.min(1, (mouse.x - 640) / 340));
    pitch = Math.max(-1, Math.min(1, (360 - mouse.y) / 300));
  }
  return { roll, pitch, throttleDelta };
}

addEventListener('keydown', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  keys.add(k);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  if (mode === 'title' && (e.key === 'Enter' || e.key === ' ')) { initAudio(); mode = 'fly'; return; }
  if (mode === 'debrief' && e.key === 'Enter') { reset(sortieIdx + 1); mode = 'title'; return; }
  if (mode !== 'fly') return;
  if (k === 'f') s.flaps = (s.flaps + 1) % 3;
  if (k === 'g') s.gear = !s.gear;
  if (k === 'b') s.brake = !s.brake;
  if (k === 'c') s.view = s.view === 'chase' ? 'cockpit' : 'chase';
  if (k === 'p') s.paused = !s.paused;
  if (k === 'r') { reset(sortieIdx); mode = 'fly'; }
  if (e.key === ' ' && !s.dropped) {
    s.dropped = true; s.score += 350;
    s.banner = 'CRATE AWAY — IN THE PALM RING +350'; s.bannerT = 3;
  }
  if (k === '1' && s.choice) { s.pitch = 10; s.throttle = 0.25; s.banner = 'CLIMBING FOR CHARGE — SUNSHINE IS FUEL'; s.bannerT = 2.5; }
  if (k === '2' && s.choice) { s.pitch = -8; s.throttle = 1; s.banner = 'DIVING FOR THE GATE — SPEND IT ALL'; s.bannerT = 2.5; }
});
addEventListener('keyup', (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
});
canvas.addEventListener('click', () => {
  initAudio();
  if (mode === 'title') mode = 'fly';
  else if (mode === 'debrief') { reset(sortieIdx + 1); mode = 'title'; }
});
