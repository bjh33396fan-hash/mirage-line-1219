// ROLE: the living air of the dune sea — thermal columns that lift and charge,
// dust devils that shove the glider sideways, and the mirage-gate course layout
// (gate positions, thermal positions, strip approach) for one sortie.

export function buildWorld(sortie, seed = 7) {
  const rnd = mulberry(seed * 131 + sortie.basin * 17);
  const gates = [];
  let d = 750;
  for (let i = 0; i < sortie.gates; i++) {
    gates.push({ dist: d, x: Math.round((rnd() - 0.5) * 380), y: 420 + Math.round(rnd() * 520), r: 150 });
    d += 820 + rnd() * 380;
  }
  const thermals = [];
  for (let i = 0; i < sortie.thermals; i++) {
    thermals.push({ dist: 550 + i * 1050 + rnd() * 400, x: Math.round((rnd() - 0.5) * 460), strength: 4.6 + rnd() * 2.4, r: 210 });
  }
  const devils = [
    { dist: 1900 + rnd() * 500, x: Math.round((rnd() - 0.5) * 420) },
    { dist: 3600 + rnd() * 700, x: Math.round((rnd() - 0.5) * 420) },
  ];
  return {
    sortie, gates, thermals, devils,
    stripDist: d + 1500,
    thermalLift(s) {
      let lift = 0;
      for (const t of thermals) {
        const dx = s.x - t.x, dd = s.dist - t.dist;
        const q = 1 - Math.sqrt(dx * dx + dd * dd) / t.r;
        if (q > 0) lift = Math.max(lift, t.strength * q);
      }
      for (const dv of devils) {
        const dd = Math.abs(s.dist - dv.dist), dx = s.x - dv.x;
        if (dd < 160 && Math.abs(dx) < 130) s.x += Math.sign(dx || 1) * 26 * 0.016;
      }
      return lift;
    },
    checkGates(s) {
      const g = gates[s.gate];
      if (!g) return;
      if (s.dist >= g.dist) {
        const dx = s.x - g.x, dy = s.y - g.y;
        if (Math.sqrt(dx * dx + dy * dy) < g.r) {
          s.gateClean++;
          const centered = Math.sqrt(dx * dx + dy * dy) < g.r * 0.4 ? 100 : 0;
          const pts = 200 + s.gateClean * 50 + centered;
          s.score += pts;
          s.banner = `GATE ${s.gate + 1} CLEAN x${s.gateClean}  +${pts}`;
        } else {
          s.gateClean = 0;
          s.banner = `GATE ${s.gate + 1} MISSED — MIRAGE WINS THIS ONE`;
        }
        s.bannerT = 3;
        s.gate++;
        s.radio = (s.radio + 1) % 5;
      }
    },
  };
}

function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
