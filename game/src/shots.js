// ROLE: the four screenshot scenes (?shot=cover|thermal|stall|landing). Each one
// poses the real flight state mid-sortie — banked at the gate with the battery
// choice open, climbing a thermal, stalling with a jammed flap, and on final
// approach to the oasis strip — then freezes it for a true rendered frame.

export function applyShot(name, s, world) {
  const g = world.gates[0];
  if (name === 'cover') {
    Object.assign(s, {
      x: g.x - 120, y: g.y + 40, dist: g.dist - 980, heading: 94, speed: 132,
      vspeed: 2.4, pitch: 3, roll: -26, throttle: 0.72, battery: 18, heat: 78,
      flaps: 0, gear: false, score: 1450, time: 96, gate: 2, gateClean: 2, radio: 1,
    });
    world.gates[2] && Object.assign(world.gates[2], { dist: s.dist + 980, x: s.x + 90, y: s.y - 30 });
    world.thermals[0] && Object.assign(world.thermals[0], { dist: s.dist + 1250, x: s.x - 360, strength: 5.8 });
    s.choice = { kind: 'battery', a: 'CLIMB THE THERMAL', aSub: '+charge, slow, gate clock runs', b: 'DIVE THE GATE', bSub: 'fast, motor overheats' };
    s.banner = 'BATTERY 18% — THERMAL OR GATE?'; s.bannerT = 9;
    s.objectives[0].done = false; s.objectives[1].done = false; s.objectives[2].done = true;
  } else if (name === 'thermal') {
    const th = world.thermals[0];
    Object.assign(s, {
      x: th.x - 150, y: 1480, dist: th.dist - 760, heading: 121, speed: 96,
      vspeed: 6.8, pitch: 6, roll: 22, throttle: 0.18, battery: 57, heat: 44,
      flaps: 1, gear: false, score: 2300, time: 154, gate: 3, gateClean: 3, radio: 0,
    });
    world.gates[3] && Object.assign(world.gates[3], { dist: s.dist + 1900, x: s.x + 330, y: 1580 });
    s.liftOverride = 6.8;
    s.banner = 'THERMAL +6.8 m/s — CHARGING ON SUNSHINE'; s.bannerT = 9;
    s.objectives.forEach((o, i) => { o.done = i < 3; });
  } else if (name === 'stall') {
    Object.assign(s, {
      x: 90, y: 540, dist: 3100, heading: 76, speed: 54,
      vspeed: -7.6, pitch: 13, roll: 19, throttle: 0.94, battery: 39, heat: 96,
      flaps: 1, gear: true, score: 980, time: 121, gate: 2, gateClean: 0, radio: 4,
      stall: true,
    });
    s.damage.flapJam = true;
    world.devils[0] && Object.assign(world.devils[0], { dist: s.dist + 1250, x: s.x + 300 });
    world.gates[2] && Object.assign(world.gates[2], { dist: s.dist + 2400, x: s.x - 140, y: 640 });
    s.banner = 'STALL + FLAP JAM — NOSE DOWN, FLY THE WING'; s.bannerT = 9;
    s.objectives[1].done = true; s.objectives[2].done = false;
  } else if (name === 'landing') {
    Object.assign(s, {
      x: -150, y: 118, dist: world.stripDist - 1880, heading: 90, speed: 79,
      vspeed: -1.8, pitch: -3, roll: -7, throttle: 0.24, battery: 31, heat: 58,
      flaps: 2, gear: true, score: 3650, time: 187, gate: 4, gateClean: 4, radio: 3,
    });
    s.banner = 'FINAL — OASIS STRIP, WIND 240/14'; s.bannerT = 9;
    s.objectives.forEach((o, i) => { o.done = i < s.objectives.length - 1; });
  }
  return s;
}
