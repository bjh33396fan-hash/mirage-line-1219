// ROLE: flight model of the solar glider — lift, stall, bank, battery, motor heat,
// flap/gear drag, crosswind, gusts and damage, plus the play systems: race
// clock (timed gates), salt-mirror skim band (low = fast + charging + hot),
// dust-wall gaps and triple supply crates. v11 consequences, calibrated so a
// player FEELS them: cut the motor or drain the battery and do nothing and
// the glider is on the salt in about twenty seconds — speed bleeds fast,
// sink steepens hard below best-glide speed, stall drops the nose, hard
// ground contact crashes with dust and a tilted wreck, gentle contact is a
// forced landing. Dive to hold ~98 km/h, flap up and flare, or ride a
// thermal back to 15% and you live. Pure state stepping, no drawing, so the
// same physics drives live play and the four screenshot scenes.

export function newFlight(sortie) {
  return {
    x: 0, y: 480, dist: 0, heading: 90, speed: 150, vspeed: 0,
    pitch: 0, roll: 0, throttle: 0.8, battery: 78, heat: 41,
    flaps: 0, gear: false, brake: false, view: 'chase',
    stall: false, motorOn: true, deadStick: false, motorCut: false, heatCut: false,
    crashReason: '', crashT: 0, forced: false, warned: 0,
    damage: { wing: 0, flapJam: false, bird: false },
    wind: 14, windDir: 240, score: 0, time: 0, gate: 0, gateClean: 0,
    dropped: false, crates: sortie.kind === 'drop' ? 3 : 1, cratesDropped: 0,
    pickedUp: false, landed: null, crashed: false,
    raceClock: sortie.kind === 'race' ? 75 : 0, mirrorSkim: false, gust: 0,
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
  if (sortie.kind === 'drop') base.push({ label: 'Drop 3 crates in palm rings', done: false });
  if (sortie.kind === 'rescue') base.push({ label: 'Land by the flare, pick up surveyor', done: false });
  if (sortie.kind === 'endurance') base.push({ label: 'Climb to 2,400 m on thermals', done: false });
  if (sortie.kind === 'storm') base.push({ label: 'Thread dust-wall gaps, land ahead', done: false });
  if (sortie.kind === 'race') base.push({ label: 'Beat the race clock (+12s/gate)', done: false });
  if (sortie.kind === 'mirror') base.push({ label: 'Skim salt mirror low to charge', done: false });
  base.push({ label: 'Land on the oasis strip', done: false });
  return base;
}

// input: {pitch -1..1, roll -1..1, throttleDelta, keys}
export function stepFlight(s, input, dt, world) {
  if (s.crashed) {
    // Wreck animation state: the glider slews, tips onto a wingtip and
    // stops while dust settles (aircraft.js draws the smoke from crashT).
    s.crashT += dt;
    s.roll += (52 - s.roll) * Math.min(1, dt * 2.2);
    s.pitch += (-16 - s.pitch) * Math.min(1, dt * 2.6);
    s.speed = Math.max(0, s.speed - 90 * dt);
    s.vspeed = 0; s.y = 0;
    return;
  }
  if (s.paused || s.landed) return;
  s.time += dt;
  s.bannerT = Math.max(0, s.bannerT - dt);

  const jamPull = s.damage.flapJam ? 0.22 : 0;
  s.roll += ((input.roll + jamPull) * 46 - s.roll) * Math.min(1, dt * 3.4);
  s.pitch += (input.pitch * 11 - s.pitch) * Math.min(1, dt * 2.6);
  s.throttle = clamp(s.throttle + input.throttleDelta * dt * 1.15, 0, 1);
  s.heading = (s.heading + Math.sin(rad(s.roll)) * 9 * dt + 360) % 360;
  // World advance follows the nose: heading off the 090 course trades some
  // forward progress for lateral travel, and bank itself slides the glider
  // across the basin, so turning really moves you sideways.
  const yaw = rad(s.heading - 90);
  const groundSpeed = s.speed * 0.277; // km/h -> m/s
  s.x = clamp(s.x + (Math.sin(yaw) * 0.4 + Math.sin(rad(s.roll)) * 0.42) * groundSpeed * dt + crosswindPush(s) * dt, -900, 900);

  // --- v10 consequences: power is life -------------------------------------
  // Motor cut hysteresis: drain the battery to zero and the motor stays dead
  // until a thermal (or a long solar glide) brings back 15% — no flickering
  // back to life the second the sun adds half a percent. Cook it past 105°
  // and it shuts down until it cools under 70°. Throttle at zero is a plain
  // dead-stick glide you can undo with W, if you still have charge.
  if (s.battery <= 0.5 && !s.motorCut) {
    s.motorCut = true;
    s.banner = 'BATTERY DEAD — MOTOR CUT · GLIDE FOR A THERMAL OR THE STRIP';
    s.bannerT = 5;
    s.choice = { kind: 'dead', a: 'RIDE A THERMAL', aSub: 'climb + charge, restart at 15%', b: 'FORCED LANDING', bSub: 'gear down, flare on the salt' };
  }
  if (s.motorCut && s.battery >= 15) {
    s.motorCut = false; s.choice = null;
    s.banner = 'MOTOR RESTARTS — 15% AND CLIMBING'; s.bannerT = 3;
  }
  if (s.heat >= 105 && !s.heatCut) {
    s.heatCut = true;
    s.banner = 'MOTOR OVERHEATED — SHUT DOWN · GLIDE WHILE IT COOLS'; s.bannerT = 5;
  }
  if (s.heatCut && s.heat <= 70) {
    s.heatCut = false;
    s.banner = 'MOTOR COOL — POWER BACK'; s.bannerT = 3;
  }
  const liftSpeed = 58 - s.flaps * 8;
  s.motorOn = !s.motorCut && !s.heatCut && s.throttle > 0.02 && s.battery > 0.5;
  s.deadStick = !s.motorOn;
  const motor = s.motorOn ? s.throttle : 0;
  // Stall is a wing state, not a pitch state: below lift speed the wing
  // quits unless you are already diving to trade height for speed.
  s.stall = s.speed < liftSpeed && s.pitch > -3;
  if (s.stall) s.pitch += (-10 - s.pitch) * Math.min(1, dt * 3.2); // nose drops on its own
  const drag = 0.15 + s.flaps * 0.09 + (s.gear ? 0.08 : 0) + Math.abs(s.roll) * 0.0011 + (s.brake ? 0.3 : 0);
  // Cruise equilibrium: ~155 km/h at the 72% start throttle, ~195 flat out,
  // and a full climb input still holds >95 km/h instead of bleeding to a stall.
  // Salt-mirror skim band: below ~220 m the glare throws sun back into the
  // wing cells — faster and charging, but the motor cooks. A real choice:
  // dive low to refuel at speed, climb out before the heat wins.
  s.mirrorSkim = s.y > 25 && s.y < 220 && !s.gear && s.motorOn;
  const skimBoost = s.mirrorSkim ? 14 : 0;
  // Deterministic gusts: the noon air shoves the glider sideways in pulses
  // the pilot must correct for, strongest low over the crests.
  s.gust = Math.sin(s.time * 0.9 + s.dist * 0.004) * (s.y < 500 ? 9 : 4);
  s.x = clamp(s.x + s.gust * dt, -900, 900);
  if (s.motorOn) {
    s.speed += (motor * 40 - drag * s.speed * 1.05 - s.pitch * 0.85 + skimBoost) * dt;
  } else {
    // Dead-stick energy, v11 calibration: hands-off the nose sits level and
    // speed bleeds FAST toward 66 km/h — well under best glide — so sink
    // steepens second by second and the salt arrives in ~20 s. Nose down
    // buys speed back with height (hold ~98 and the glide stretches);
    // nose up bleeds into a stall. No free cruise without the motor.
    const glideTarget = clamp(66 - s.pitch * 5.2 - s.flaps * 4 - (s.gear ? 5 : 0) - (s.brake ? 14 : 0), 28, 180);
    s.speed += (glideTarget - s.speed) * Math.min(1, dt * 0.5);
  }
  s.speed = clamp(s.speed, 26, 212);
  if (world.sortie.kind === 'race' && s.gate < world.sortie.gates) {
    s.raceClock -= dt;
    if (s.raceClock <= 0 && s.bannerT <= 0) { s.banner = 'RACE CLOCK DEAD — FLY FOR THE BLOOMS ANYWAY'; s.bannerT = 3; s.raceClock = 0; }
  }

  const thermal = world.thermalLift(s);
  // Sink, v11: powered flight nearly holds height. Dead-stick sink is a
  // steep function of speed — at best glide (~98, or ~68 with full flap)
  // about 8 m/s, but every km/h under best glide adds 0.62 m/s of sink, so
  // the hands-off bleed to 66 km/h sinks near 28 m/s and a stall pays 34.
  // From the 480 m start that is roughly twenty seconds to impact: long
  // enough to dive, flap, flare or find a thermal — not long enough to
  // ignore. Inside a thermal the column carries most of the sink, which
  // is what makes the charge-and-restart rescue flyable.
  const bestGlide = 98 - s.flaps * 15 - (s.gear ? 4 : 0);
  const deadSink = 8.5 - s.flaps * 0.8
    + Math.max(0, bestGlide - s.speed) * 0.62
    + Math.max(0, s.speed - 155) * 0.07
    + Math.abs(s.roll) * 0.04;
  const sink = s.stall ? 34
    : s.deadStick ? Math.max(2.5, deadSink - thermal * 2.6)
    : 1.05 + Math.abs(s.roll) * 0.02 - s.flaps * 0.35;
  s.vspeed = s.pitch * (s.speed / 92) + motor * 3.2 - sink + thermal;
  // Ground effect: the last metres cushion a flown approach — but only a
  // gentle one. Arriving at -28 m/s hands-off is a crash, not a cushion.
  if (s.y < 14 && s.vspeed < 0 && s.vspeed > -12 && !s.stall) s.vspeed *= 0.55;
  s.y += s.vspeed * dt;
  s.dist += Math.max(0.25, Math.cos(yaw)) * groundSpeed * dt;

  // Battery: sun charges, motor drains; a thermal charges fastest. With the
  // motor cut the cells only trickle in level glide — a thermal is the way back.
  const sun = s.motorCut ? 0.18 : s.y > 900 ? 1.3 : s.y > 350 ? 0.95 : 0.45;
  const skimCharge = s.mirrorSkim ? 1.15 : 0; // mirror glare feeds the cells
  s.battery = clamp(s.battery + (sun + skimCharge + thermal * 0.55 - motor * 1.55) * dt, 0, 100);
  // Heat: full throttle low down cooks the motor; gliding cools it fast.
  s.heat = clamp(s.heat + (motor * motor * 4.6 + (s.mirrorSkim ? 2.6 : 0) - (s.motorOn ? 2.2 : 5.5) - Math.max(0, s.vspeed) * 0.55) * dt, 18, 118);

  // Warning chain: 35% heads-up, 22% the choice card, 10% urgent, 0% cut.
  if (s.battery < 35 && s.warned < 1 && !s.motorCut) {
    s.warned = 1;
    if (s.bannerT <= 0) { s.banner = `BATTERY ${Math.round(s.battery)}% — PLAN A THERMAL`; s.bannerT = 3; }
  }
  if (s.battery < 22 && !s.choice && !s.motorCut) {
    s.choice = { kind: 'battery', a: 'CLIMB THE THERMAL', aSub: '+charge, slow', b: 'DIVE THE GATE', bSub: 'fast, motor overheats' };
    s.banner = `BATTERY ${Math.round(s.battery)}% — THERMAL OR GATE?`;
    s.bannerT = 4;
  }
  if (s.battery < 10 && s.warned < 2 && !s.motorCut) {
    s.warned = 2;
    s.banner = 'BATTERY CRITICAL — MOTOR CUTS AT 0%'; s.bannerT = 4;
  }
  if (s.battery > 45) { s.choice = null; s.warned = 0; }
  if (s.deadStick && !s.motorCut && !s.heatCut && s.throttle <= 0.02 && s.bannerT <= 0 && s.y > 60) {
    s.banner = 'MOTOR OFF — FALLING · W TO RESTART OR DIVE TO 98'; s.bannerT = 2.5;
  }
  if (s.heat > 92 && !s.heatCut && s.bannerT <= 0) { s.banner = 'MOTOR HOT — EASE OFF OR CLIMB'; s.bannerT = 3; }
  if (s.stall && s.bannerT <= 0) { s.banner = 'STALL — NOSE DOWN, DIVE FOR SPEED'; s.bannerT = 2; }

  world.checkGates(s);
  checkPillars(s, world);
  if (s.y <= 0 && !s.landed && !s.crashed) {
    s.y = 0;
    // Ground contact is judged, not forgiven: sink rate, speed and bank
    // decide between a landing, a forced landing and a crash.
    const hard = s.vspeed < -7.5 || s.speed > 128 || Math.abs(s.roll) > 38;
    const gentle = s.vspeed > -3.2 && s.speed < 96 && Math.abs(s.roll) <= 25;
    const survivable = s.vspeed > -5.6 && s.speed < 112 && Math.abs(s.roll) <= 32;
    if (!hard && gentle && s.gear) {
      s.landed = { grade: gradeLanding(s), sink: s.vspeed, speed: s.speed };
      s.score += 600;
      if (world.sortie.kind === 'rescue' && !s.pickedUp) {
        s.pickedUp = true; s.score += 500;
        s.banner = 'SURVEYOR ABOARD +500 — NOW FLY HER HOME';
        s.bannerT = 5;
      }
      if (!s.pickedUp || world.sortie.kind !== 'rescue') s.banner = `TOUCHDOWN — ${s.landed.grade}`;
    } else if (!hard && survivable) {
      // Dead-stick arrival you walk away from: low grade, sortie over.
      s.forced = true;
      s.landed = { grade: 'FORCED LANDING ★', sink: s.vspeed, speed: s.speed };
      s.score += 150;
      s.banner = s.gear ? 'FORCED LANDING — DOWN IN ONE PIECE' : 'BELLY FORCED LANDING ON THE SALT';
    } else {
      s.crashed = true;
      s.crashReason = s.vspeed < -7.5 ? `sank at ${Math.abs(s.vspeed).toFixed(1)} m/s`
        : s.speed > 128 ? `hit at ${Math.round(s.speed)} km/h`
        : Math.abs(s.roll) > 38 ? 'wingtip dug in' : 'gear collapsed';
      s.banner = '💥 CRASHED — ' + s.crashReason.toUpperCase();
    }
    s.bannerT = 6;
  }
  refreshObjectives(s, world.sortie);
}

// Rock pillars are solid. Positions replicate terrain.js's hashed landmark
// scatter (340 m segments) so what you see is what you can hit: clip one low
// and slow and you lose battery and speed; hit one fast or near the ground
// and the sortie ends in the rocks.
function checkPillars(s, world) {
  if (s.y > 230 || s.landed || s.crashed) return;
  const kinds = ['salt', 'oasis', 'pillar', 'mound', 'hut', 'pillar', 'salt', 'oasis'];
  const seg = Math.floor(s.dist / 340);
  for (let i = Math.max(0, seg - 1); i <= seg + 1; i++) {
    if (hash(i * 41) < 0.18) continue;
    if (kinds[Math.floor(hash(i * 31) * kinds.length)] !== 'pillar') continue;
    const pdist = i * 340 + 160 + hash(i * 37) * 220;
    if (world && pdist > world.stripDist - 1600) continue; // strip approach corridor is cleared
    const px = (hash(i * 43 + 99) - 0.5) * 1650;
    const top = 150 * (0.75 + hash(i * 53) * 0.7);
    if (Math.abs(s.dist - pdist) < 26 && Math.abs(s.x - px) < 48 && s.y < top) {
      if (s.speed > 118 || s.y < 55) {
        s.crashed = true;
        s.crashReason = 'flew into a rock pillar';
        s.banner = '💥 CRASHED — ROCK PILLAR';
        s.bannerT = 6;
      } else if (!s.pillarHit || s.time - s.pillarHit > 4) {
        s.pillarHit = s.time;
        s.damage.wing = 1;
        s.battery = Math.max(0, s.battery - 25);
        s.speed = Math.max(52, s.speed - 42);
        s.banner = 'PILLAR CLIP — WING TORN, BATTERY BLEEDING';
        s.bannerT = 4;
      }
      return;
    }
  }
}
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function refreshObjectives(s, sortie) {
  const o = s.objectives;
  o[0].done = s.gate >= sortie.gates;
  o[1].done = s.battery > 15;
  o[2].done = s.heat < 90;
  for (const item of o) {
    if (item.label.startsWith('Drop')) item.done = s.cratesDropped >= s.crates;
    if (item.label.startsWith('Land by')) item.done = s.pickedUp;
    if (item.label.startsWith('Climb')) item.done = s.y >= 2400;
    if (item.label.startsWith('Beat')) item.done = s.gate >= sortie.gates && s.raceClock > 0;
    if (item.label.startsWith('Skim')) item.done = s.mirrorSkim && s.speed > 150;
    if (item.label.startsWith('Land on') || item.label.startsWith('Thread')) item.done = !!s.landed;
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
  return Math.sin(rad(s.windDir - s.heading)) * s.wind * 0.22;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rad = (d) => (d * Math.PI) / 180;
