// ROLE: flight model of the solar glider — lift, stall, bank, battery, motor heat,
// flap/gear drag, crosswind and damage. Pure state stepping, no drawing, so the same
// physics drives live play and the four screenshot scenes.

export function newFlight(sortie) {
  return {
    x: 0, y: 620, dist: 0, heading: 88, speed: 118, vspeed: 0,
    pitch: 0, roll: 0, throttle: 0.55, battery: 78, heat: 41,
    flaps: 0, gear: false, brake: false, view: 'chase',
    stall: false, damage: { wing: 0, flapJam: false, bird: false },
    wind: 14, windDir: 240, score: 0, time: 0, gate: 0, gateClean: 0,
    dropped: false, pickedUp: false, landed: null, crashed: false,
    banner: '', bannerT: 0, radio: 0, choice: null, paused: false,
    objectives: objectivesFor(sortie), upgrades: 3, achieved: 4,
  };
}

export function objectivesFor(sortie) {
  const base = [
    { label: `Thread ${sortie.gates} mirage gates`, done: false },
    { label: 'Keep battery above 15%', done: false },
    { label: 'Motor heat below 90°', done: false },
  ];
  if (sortie.kind === 'drop') base.push({ label: 'Drop crate in the palm ring', done: false });
  if (sortie.kind === 'rescue') base.push({ label: 'Land by the flare, pick up surveyor', done: false });
  if (sortie.kind === 'endurance') base.push({ label: 'Climb to 2,400 m on thermals', done: false });
  if (sortie.kind === 'storm') base.push({ label: 'Land before the dust wall', done: false });
  base.push({ label: 'Land on the oasis strip', done: false });
  return base;
}

// input: {pitch -1..1, roll -1..1, throttleDelta, keys}
export function stepFlight(s, input, dt, world) {
  if (s.paused || s.landed || s.crashed) return;
  s.time += dt;
  s.bannerT = Math.max(0, s.bannerT - dt);

  const jamPull = s.damage.flapJam ? 0.22 : 0;
  s.roll += ((input.roll + jamPull) * 52 - s.roll) * Math.min(1, dt * 3.2);
  s.pitch += (input.pitch * 16 - s.pitch) * Math.min(1, dt * 2.6);
  s.throttle = clamp(s.throttle + input.throttleDelta * dt * 0.55, 0, 1);
  s.heading = (s.heading + Math.sin(rad(s.roll)) * 26 * dt + 360) % 360;
  s.x = clamp(s.x + Math.sin(rad(s.roll)) * s.speed * 0.055 * dt + crosswindPush(s) * dt, -420, 420);

  const liftSpeed = 62 - s.flaps * 9;
  s.stall = s.speed < liftSpeed && s.pitch > 4;
  const motor = s.battery > 0.5 ? s.throttle : 0;
  const drag = 0.16 + s.flaps * 0.1 + (s.gear ? 0.09 : 0) + Math.abs(s.roll) * 0.0022 + (s.brake ? 0.3 : 0);
  s.speed += (motor * 38 - drag * s.speed * 1.15 - s.pitch * 1.55) * dt;
  s.speed = clamp(s.speed, 28, 215);

  const thermal = world.thermalLift(s);
  const sink = s.stall ? -9.5 : -1.15 - Math.abs(s.roll) * 0.028 + s.flaps * 0.35;
  s.vspeed = s.pitch * (s.speed / 46) + motor * 3.4 + sink + thermal;
  s.y += s.vspeed * dt;
  s.dist += s.speed * 0.277 * dt;

  // Battery: sun charges, motor and low hot haze drain; a thermal charges fastest.
  const sun = s.y > 900 ? 1.3 : s.y > 350 ? 0.95 : 0.45;
  s.battery = clamp(s.battery + (sun + thermal * 0.55 - motor * 1.55) * dt, 0, 100);
  // Heat: full throttle low down cooks the motor; climbing cools it.
  s.heat = clamp(s.heat + (motor * motor * 7 - 2.2 - Math.max(0, s.vspeed) * 0.55) * dt, 18, 118);

  if (s.battery < 22 && !s.choice) {
    s.choice = { kind: 'battery', a: 'CLIMB THE THERMAL', aSub: '+charge, slow', b: 'DIVE THE GATE', bSub: 'fast, motor overheats' };
    s.banner = `BATTERY ${Math.round(s.battery)}% — THERMAL OR GATE?`;
    s.bannerT = 4;
  }
  if (s.battery > 45) s.choice = null;
  if (s.heat > 92 && s.bannerT <= 0) { s.banner = 'MOTOR HOT — EASE OFF OR CLIMB'; s.bannerT = 3; }
  if (s.stall && s.bannerT <= 0) { s.banner = 'STALL — NOSE DOWN, ADD POWER'; s.bannerT = 2; }

  world.checkGates(s);
  if (s.y <= 0) {
    s.y = 0;
    const gentle = s.vspeed > -3.2 && s.speed < 96;
    if (gentle && s.gear) {
      s.landed = { grade: gradeLanding(s), sink: s.vspeed, speed: s.speed };
      s.score += 600;
      if (world.sortie.kind === 'rescue' && !s.pickedUp) {
        s.pickedUp = true; s.score += 500;
        s.banner = 'SURVEYOR ABOARD +500 — NOW FLY HER HOME';
        s.bannerT = 5;
      }
      if (!s.pickedUp || world.sortie.kind !== 'rescue') s.banner = `TOUCHDOWN — ${s.landed.grade}`;
    } else {
      s.crashed = true;
      s.banner = s.gear ? 'HARD ARRIVAL — GEAR COLLAPSED' : 'BELLY LANDING ON THE SALT';
    }
    s.bannerT = 6;
  }
  refreshObjectives(s, world.sortie);
}

function refreshObjectives(s, sortie) {
  const o = s.objectives;
  o[0].done = s.gate >= sortie.gates;
  o[1].done = s.battery > 15;
  o[2].done = s.heat < 90;
  for (const item of o) {
    if (item.label.startsWith('Drop')) item.done = s.dropped;
    if (item.label.startsWith('Land by')) item.done = s.pickedUp;
    if (item.label.startsWith('Climb')) item.done = s.y >= 2400;
    if (item.label.startsWith('Land on') || item.label.startsWith('Land before')) item.done = !!s.landed;
  }
}

export function gradeLanding(s) {
  const center = Math.abs(s.x) < 60 ? 2 : Math.abs(s.x) < 160 ? 1 : 0;
  const soft = s.vspeed > -1.2 ? 2 : s.vspeed > -2.4 ? 1 : 0;
  const slow = s.speed < 72 ? 2 : s.speed < 88 ? 1 : 0;
  const total = center + soft + slow;
  return total >= 5 ? 'GREASED IT ★★★' : total >= 3 ? 'FIRM BUT FAIR ★★' : 'ARRIVED, MOSTLY ★';
}

function crosswindPush(s) {
  return Math.sin(rad(s.windDir - s.heading)) * s.wind * 0.55;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rad = (d) => (d * Math.PI) / 180;
