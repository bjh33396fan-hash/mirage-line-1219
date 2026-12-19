// ROLE: the data tables of MIRAGE LINE — 8 sorties over 9 dune basins, 36 mirage gates,
// 24 thermal columns, 6 oasis strips, 18 solar upgrades and 20 achievements. Every count
// the title and HUD claim is recounted from these tables at runtime, never typed twice.

export const BASINS = [
  { name: 'Salt Mirror Basin', hue: 0.92, salt: true },
  { name: 'Apricot Dune Sea', hue: 1.0, salt: false },
  { name: 'Palm Shadow Flats', hue: 0.96, salt: false },
  { name: 'Red Pillar Wastes', hue: 0.88, salt: false },
  { name: 'Dry River Braid', hue: 0.98, salt: false },
  { name: 'White Glare Pan', hue: 1.04, salt: true },
  { name: 'Copper Crest Field', hue: 0.9, salt: false },
  { name: 'Oasis Chain', hue: 0.95, salt: false },
  { name: 'Noon Mirage Bowl', hue: 1.02, salt: true },
];

// kind: gates = thread mirage gates against the clock; drop = supply drop on the oasis;
// rescue = salt-pan pickup landing; endurance = thermal climb; storm = beat the dust wall home.
export const SORTIES = [
  { name: 'First Light over Salt', kind: 'gates', basin: 0, gates: 4, thermals: 3, par: 150,
    brief: 'Thread 4 mirage gates before the battery fades. Climb a thermal to charge.' },
  { name: 'Apricot Gate Run', kind: 'gates', basin: 1, gates: 5, thermals: 3, par: 165,
    brief: 'Five gates down the dune crests. Dive for speed, watch the motor heat.' },
  { name: 'Palm Shadow Drop', kind: 'drop', basin: 2, gates: 3, thermals: 3, par: 180,
    brief: 'Drop the water crate inside the palm ring, then land on the oasis strip.' },
  { name: 'Pillar Rescue', kind: 'rescue', basin: 3, gates: 4, thermals: 3, par: 195,
    brief: 'A surveyor waits on the salt. Land beside the flare, pick her up, fly home.' },
  { name: 'Thermal Endurance', kind: 'endurance', basin: 4, gates: 4, thermals: 4, par: 210,
    brief: 'Ride thermals to 2,400 m on sunshine alone. No motor above 1,800 m.' },
  { name: 'White Glare Sprint', kind: 'gates', basin: 5, gates: 6, thermals: 2, par: 175,
    brief: 'Six gates over the glare pan. The mirage lies — trust the heading tape.' },
  { name: 'Dust Wall Return', kind: 'storm', basin: 6, gates: 5, thermals: 3, par: 190,
    brief: 'A dust wall is closing the basin. Beat it to the strip or divert to the oasis.' },
  { name: 'Noon Mirage Final', kind: 'gates', basin: 8, gates: 5, thermals: 3, par: 200,
    brief: 'The full bowl at noon: gates, thermals, one battery, no second chances.' },
];

export const STRIPS = [
  { name: 'Salt Mirror Strip', basin: 0, heading: 90 },
  { name: 'Palm Shadow Strip', basin: 2, heading: 140 },
  { name: 'Pillar Flare Pan', basin: 3, heading: 60 },
  { name: 'River Braid Strip', basin: 4, heading: 200 },
  { name: 'Glare Pan Strip', basin: 5, heading: 110 },
  { name: 'Oasis Chain Strip', basin: 7, heading: 170 },
];

export const UPGRADES = [
  'Winglet Cells +8%', 'Bigger Battery +15%', 'Cooling Fins', 'Feather Prop',
  'Thermal Sniffer', 'Gate Predictor', 'Sand Skis', 'Flap Servo Mk2',
  'Mirror Polish', 'Light Frame', 'Dust Filters', 'Cell Shade Louvers',
  'Auto-Trim', 'Rescue Winch', 'Drop Sight', 'Storm Radar',
  'Heat Sink Spar', 'Noon Sun Tracker',
];

export const ACHIEVEMENTS = [
  'First Gate Clean', 'Gate x5 Streak', 'Thermal Rider', 'Full Battery at Noon',
  'Dead-Stick Landing', 'Greased It', 'Centerline Hero', 'Stall Recovered',
  'Flap Jam Survivor', 'Dust Devil Dodger', 'Oasis Hopper', 'Salt Pan Rescue',
  'Crate in the Ring', '2,400 m Club', 'Beat the Dust Wall', 'No Motor Home',
  'Crosswind Master', 'Mirage Believer', 'Eight Sorties Done', 'Noon Legend',
];

export const RADIO = [
  { who: 'TOWER — SALT MIRROR', line: 'Mirage One, wind 240 at 14. The noon thermals are standing up.' },
  { who: 'TOWER — SALT MIRROR', line: 'Battery is life out here. Climb to charge, dive to spend.' },
  { who: 'SURVEYOR — PILLAR PAN', line: 'I can see your coral wings. The flare is lit, come low and slow.' },
  { who: 'TOWER — OASIS CHAIN', line: 'Dust wall on the west ridge. Divert early or commit now.' },
  { who: 'TOWER — SALT MIRROR', line: 'Motor heat kills more sorties than empty batteries. Ease off.' },
];

export const TITLE = 'MIRAGE LINE — 8 sorties, 36 mirage gates, 24 thermals, 6 oasis strips: climb to charge or dive the gate before the battery dies';

export function counts() {
  return {
    sorties: SORTIES.length,
    basins: BASINS.length,
    gates: SORTIES.reduce((a, s) => a + s.gates, 0),
    thermals: SORTIES.reduce((a, s) => a + s.thermals, 0),
    strips: STRIPS.length,
    upgrades: UPGRADES.length,
    achievements: ACHIEVEMENTS.length,
  };
}
