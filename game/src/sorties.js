// ROLE: story + data tables of MIRAGE LINE — Sana Qadir flies the last solar
// glider at noon to wake the twelve seed-vault bloom fields of the Nine Basins seed co-op
// before dust season seals the basins; her father Idris talks her down from the
// Salt Mirror tower. 20 sorties, 20 dune basins, 132 mirage gates, 100 thermal
// columns, 16 oasis strips, 48 solar upgrades, 50 achievements — every count
// the title and HUD claim is recounted from these tables at runtime. Sortie
// kinds: gates, drop, rescue, endurance, storm, race (timed gates), mirror
// (low salt-mirror speed runs) — the twelve bloom fields take twenty noons because
// dust, races, supply runs — and Vex, the seed-company buyer racing Sana
// for the vaults — keep stealing her sky.

export const STORY = {
  pilot: 'Sana Qadir, 41 — ex crop-duster, ex crop-duster turned pollinator, last noon pilot of the seed co-op',
  stakes: 'A desert superbloom once in 16 years: 12 seed-vault fields open only at noon, for 20 noons. The pollinator drones are dust-blind — one solar glider must do the work of the bees.',
  whyNoon: 'Only at noon do the vault flowers open, the thermals stand up, the salt mirror light the old survey gates, and the wing cells charge faster than the motor drinks. At 13:00 the blooms close for another 16 years.',
  hook: 'SANA FLIES AT NOON — OR VEX BUYS THE BLOOM',
  conflict: 'Helios Harvest buyer Vex Marrow lands at Bloom Twelve on the last noon with a contract: pollinate every field and the co-op keeps the vaults — miss one and he buys them for drone trials. Dust season is early, fields wilt a day per missed noon, and Idris’s tower generator is dying.',
  ending: 'Bloom Twelve opens under the mirage bowl, a violet sea to the horizon. Vex tears up the contract in front of the co-op. Idris, who buried the seed, finally logs his daughter home.',
  endingForced: 'Sana walks out of the salt with the pollen bag on her shoulder. The last field opens half-hearted — but she is alive, and Vex cannot buy a bloom that chose her.',
  endingCrash: 'The coral wing folds into the salt. At 13:00 the blooms close, Vex signs for the vaults, and Idris keeps the tower light on for a pilot who is not coming home — press R and rewrite the noon.',
};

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
  { name: 'Widow’s Stair Dunes', hue: 0.94, salt: false },
  { name: 'Glasshouse Saltworks', hue: 1.0, salt: true },
  { name: 'Twelve Blooms Hollow', hue: 0.97, salt: false },
  { name: 'Clockwork Gate Flats', hue: 0.99, salt: true },
  { name: 'Dust Wall Marches', hue: 0.86, salt: false },
  { name: 'Mirror Run Saltworks', hue: 1.05, salt: true },
  { name: 'Supply Chain Dunes', hue: 0.93, salt: false },
  { name: 'Vex Landing Flats', hue: 0.89, salt: true },
  { name: 'Dark Tower Ridge', hue: 0.91, salt: false },
  { name: 'Bee Hollow', hue: 0.98, salt: false },
  { name: 'Wilting Hour Pan', hue: 1.03, salt: true },
];

// chapter: Sana's story beat per sortie — brief, checklist story strip, debrief.
export const SORTIES = [
  { name: 'First Light over Salt', kind: 'gates', basin: 0, gates: 6, thermals: 5, par: 170, bloom: 1,
    brief: 'Thread 5 mirage gates before the battery fades. Climb a thermal to charge.',
    chapter: 'Idris logs Sana out at noon. Bloom One is a rumour under the salt mirror.' },
  { name: 'Apricot Gate Run', kind: 'gates', basin: 1, gates: 6, thermals: 5, par: 185, bloom: 2,
    brief: 'Six gates down the dune crests. Dive for speed, watch the motor heat.',
    chapter: 'The co-op votes: sell the glider to Vex now, or bet the vaults on Sana’s twenty noons.' },
  { name: 'Palm Shadow Drop', kind: 'drop', basin: 2, gates: 6, thermals: 5, par: 195, bloom: 3,
    brief: 'Drop the water crate inside the palm ring, then land on the oasis strip.',
    chapter: 'Sana’s niece waves from the palms. The crate is tomorrow’s drinking water.' },
  { name: 'Pillar Rescue', kind: 'rescue', basin: 3, gates: 6, thermals: 5, par: 210, bloom: 4,
    brief: 'Surveyor Lina waits on the salt. Land beside the flare, pick her up, fly home.',
    chapter: 'Lina mapped Bloom Four, then her truck died. Her notebook is the real cargo.' },
  { name: 'Thermal Endurance', kind: 'endurance', basin: 4, gates: 6, thermals: 5, par: 225, bloom: 5,
    brief: 'Ride thermals to 2,400 m on sunshine alone. No motor above 1,800 m.',
    chapter: 'From 2,400 m Sana sees the old river braid — and a fifth gate line nobody charted.' },
  { name: 'White Glare Sprint', kind: 'gates', basin: 5, gates: 7, thermals: 5, par: 200, bloom: 6,
    brief: 'Seven gates over the glare pan. The mirage lies — trust the heading tape.',
    chapter: 'Half the fields blooming. The mirage starts showing Sana flowers that are not there.' },
  { name: 'Dust Wall Return', kind: 'storm', basin: 6, gates: 6, thermals: 5, par: 205, bloom: 7,
    brief: 'A dust wall is closing the basin. Beat it to the strip or divert to the oasis.',
    chapter: 'Dust season arrives nine days early. Every missed noon now wilts a field — Idris shouts her home.' },
  { name: 'Oasis Chain Relay', kind: 'drop', basin: 7, gates: 7, thermals: 5, par: 220, bloom: 8,
    brief: 'Relay the pump seals oasis to oasis. Two drops, one battery, no shade.',
    chapter: 'Eight fields, eight pollen loads, one bag of seed Sana carries on her lap.' },
  { name: 'Widow’s Stair Climb', kind: 'endurance', basin: 9, gates: 6, thermals: 5, par: 230, bloom: 9,
    brief: 'Stair-step thermals up the widow dunes. Spend nothing, climb everything.',
    chapter: 'The stair dunes took Idris’s wing in ’09. He will not say so on the radio.' },
  { name: 'Glasshouse Mirage', kind: 'gates', basin: 10, gates: 7, thermals: 5, par: 215, bloom: 10,
    brief: 'Seven gates through the saltworks glare. Every reflection is a false gate.',
    chapter: 'Ten fields open. The saltworks crew paint a coral glider on the glasshouse roof.' },
  { name: 'Lina’s Last Survey', kind: 'rescue', basin: 11, gates: 6, thermals: 5, par: 210, bloom: 11,
    brief: 'Lina is out again at the hollow. Pick her up before the thermals die.',
    chapter: 'Lina found Bloom Eleven by ear — bees humming under the crust at noon.' },
  { name: 'Clockwork Gate Race', kind: 'race', basin: 12, gates: 6, thermals: 5, par: 150, bloom: 11,
    brief: 'Timed gates: each ring adds seconds. Beat the clock or the blooms close unpollinated.',
    chapter: 'The co-op clockmaker bets his stall Sana cannot thread six gates on one battery.' },
  { name: 'Dust Wall Gauntlet', kind: 'storm', basin: 13, gates: 6, thermals: 5, par: 195, bloom: 11,
    brief: 'A dust wall marches across the course. Thread the gaps, never the wall itself.',
    chapter: 'Dust season sends a scout wall early. Idris: "Gaps, daughter. Only gaps."' },
  { name: 'Mirror Run', kind: 'mirror', basin: 14, gates: 6, thermals: 5, par: 180, bloom: 12,
    brief: 'Skim the salt mirror low: the glare band boosts speed and charge — and cooks the motor.',
    chapter: 'At fifty metres the salt mirror throws the sun back into her wings. Sana laughs out loud.' },
  { name: 'Supply Chain Relay', kind: 'drop', basin: 15, gates: 6, thermals: 5, par: 215, bloom: 12,
    brief: 'Three supply crates, three palm rings, one battery. Drop low, climb, drop again.',
    chapter: 'Medicine, pump seals, seed — the whole seed co-op rides in Sana’s lap for one noon.' },
  { name: 'Vex’s Offer', kind: 'race', basin: 16, gates: 7, thermals: 5, par: 165, bloom: 12,
    brief: 'Vex’s drone tender is racing you gate to gate. Beat his clock or he claims the vault road.',
    chapter: 'Vex lands with a contract and a smile: miss one field and Helios Harvest owns the seed vaults.' },
  { name: 'Tower Dark', kind: 'storm', basin: 17, gates: 7, thermals: 5, par: 205, bloom: 12,
    brief: 'Idris’s tower generator died in the dust. Fly the gaps blind — no radio, no mercy.',
    chapter: 'Mid-sortie the tower goes silent. Sana flies her father’s old line from memory, praying he is only out of fuel.' },
  { name: 'Bees or Drones', kind: 'drop', basin: 18, gates: 8, thermals: 5, par: 230, bloom: 12,
    brief: 'Three pollen crates for the bee hollow — or reboot Vex’s drones and let machines take the bloom.',
    chapter: 'Lina finds the wild bees alive under the crust. Sana chooses wings over rotors: pollen by hand, like her father.' },
  { name: 'The Wilting Hour', kind: 'mirror', basin: 19, gates: 8, thermals: 5, par: 210, bloom: 12,
    brief: 'Fields wilt by the hour now. Skim the mirror, charge hot, reach Bloom Twelve before 13:00.',
    chapter: 'Dust season came early and the unpollinated fields are folding. One noon left. Vex is already parked at Bloom Twelve.' },
  { name: 'Noon Mirage Final', kind: 'gates', basin: 8, gates: 9, thermals: 5, par: 225, bloom: 12,
    brief: 'Nine gates through the full bowl at noon: one battery, Vex watching, no second chances.',
    chapter: 'Bloom Twelve. Vex waits with the contract, Idris with the logbook. Sana flies his line home — or the desert never blooms.' },
];

export const STRIPS = [
  { name: 'Salt Mirror Strip', basin: 0, heading: 90 },
  { name: 'Palm Shadow Strip', basin: 2, heading: 140 },
  { name: 'Pillar Flare Pan', basin: 3, heading: 60 },
  { name: 'River Braid Strip', basin: 4, heading: 200 },
  { name: 'Glare Pan Strip', basin: 5, heading: 110 },
  { name: 'Oasis Chain Strip', basin: 7, heading: 170 },
  { name: 'Copper Crest Strip', basin: 6, heading: 80 },
  { name: 'Glasshouse Strip', basin: 10, heading: 125 },
  { name: 'Twelve Blooms Strip', basin: 11, heading: 95 },
  { name: 'Clockwork Flats Strip', basin: 12, heading: 100 },
  { name: 'Mirror Run Strip', basin: 14, heading: 85 },
  { name: 'Supply Chain Strip', basin: 15, heading: 155 },
  { name: 'Vex Landing Strip', basin: 16, heading: 75 },
  { name: 'Dark Tower Strip', basin: 17, heading: 130 },
  { name: 'Bee Hollow Strip', basin: 18, heading: 105 },
  { name: 'Wilting Hour Strip', basin: 19, heading: 88 },
];

export const UPGRADES = [
  'Winglet Cells +8%', 'Bigger Battery +15%', 'Cooling Fins', 'Feather Prop',
  'Thermal Sniffer', 'Gate Predictor', 'Sand Skis', 'Flap Servo Mk2',
  'Mirror Polish', 'Light Frame', 'Dust Filters', 'Cell Shade Louvers',
  'Auto-Trim', 'Rescue Winch', 'Drop Sight', 'Storm Radar',
  'Heat Sink Spar', 'Noon Sun Tracker', 'Bloom-Song Hydrophone', 'Salt Mirror Visor',
  'Idris’s Old Compass', 'Lina’s Survey Lens', 'Co-op Paint Job', 'Twelve Blooms Plaque',
  'Race Clock HUD', 'Mirror Skim Skids', 'Dust Wall Radar Mk2', 'Triple Crate Rack',
  'Gust Dampers', 'Thermal Core Finder', 'Gate Split Timer', 'Salt Glare Filter',
  'Emergency Battery Pod', 'Winch Cable Long', 'Night-Noon Beacon', 'Bloom-Song Amplifier',
  'Dead-Stick Glide Kit', 'Forced-Landing Skids', 'Pillar Proximity Bell', 'Motor Cut Alarm',
  'Thermal Restart Coils', 'Vex-Proof Contract Case', 'Tower Generator Parts', 'Bee Hollow Pollen Sacks',
  'Wilt Countdown Clock', 'Dust Season Barometer', 'Idris’s Logbook', 'Contract-Tearing Gloves',
];

export const ACHIEVEMENTS = [
  'First Gate Clean', 'Gate x5 Streak', 'Thermal Rider', 'Full Battery at Noon',
  'Dead-Stick Landing', 'Greased It', 'Centerline Hero', 'Stall Recovered',
  'Flap Jam Survivor', 'Dust Devil Dodger', 'Oasis Hopper', 'Salt Pan Rescue',
  'Crate in the Ring', '2,400 m Club', 'Beat the Dust Wall', 'No Motor Home',
  'Crosswind Master', 'Mirage Believer', 'Bloom One Open', 'Half the Blooms',
  'Niece’s Wave', 'Lina Aboard', 'Pump Seals Delivered', 'Widow’s Stair Topped',
  'Glasshouse Roof', 'Bloom-Song Heard', 'Father’s Line Flown', 'Twelve Noons',
  'Desert Blooms Again', 'Noon Legend',
  'Clockwork Champion', 'Through the Dust Gap', 'Mirror Skimmer', 'Triple Drop',
  'Gust Surfer', 'Split-Second Gate', 'Low and Charging', 'Sixteen Noons',
  'Clockmaker Paid Up', 'Dust Season Beaten',
  'Motor Cut Survivor', 'Glide Restart', 'Forced Landing Walked Away', 'Pillar Clipped, Still Flying',
  'Vex Outflown', 'Tower Dark Navigated', 'Bees Over Drones', 'Wilting Hour Beaten',
  'Contract Torn Up', 'Twenty Noons Legend',
];

export const RADIO = [
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Sana, wind 240 at 14. The noon thermals are standing up, daughter.' },
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Battery is life out here. Climb to charge, dive to spend.' },
  { who: 'LINA — SURVEYOR, PILLAR PAN', line: 'I can see your coral wings. The flare is lit, come low and slow.' },
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Dust wall on the west ridge. Divert early or commit now, Sana.' },
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Motor heat kills more sorties than empty batteries. Ease off.' },
  { who: 'LINA — SURVEYOR, THE HOLLOW', line: 'Bloom Eleven is humming under the crust. Hear it? Noon only.' },
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Twenty noons, twelve fields, one buyer circling. Bring my glider home, then we watch it bloom.' },
  { who: 'CLOCKMAKER — GATE FLATS', line: 'Six gates, one battery, my best clock says you cannot. Prove it wrong.' },
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Dust wall marching, Sana. Thread the gaps, never the wall.' },
  { who: 'LINA — SURVEYOR, MIRROR RUN', line: 'Skim the mirror low — the glare feeds your wings. Mind the heat.' },
  { who: 'VEX MARROW — HELIOS HARVEST', line: 'Miss one field, Sana, and the vaults are mine. I brought a pen, not a parachute.' },
  { who: 'IDRIS — SALT MIRROR TOWER', line: 'Generator is coughing, daughter. If I go dark, fly my line and trust the noon.' },
  { who: 'LINA — SURVEYOR, BEE HOLLOW', line: 'The bees are alive under the crust! Pollen by hand, Sana — no drones in this bloom.' },
  { who: 'VEX MARROW — HELIOS HARVEST', line: 'Fields are wilting by the hour. Even I am rooting for you now. Do not tell my board.' },
];

export const TITLE = 'MIRAGE LINE — 20 sorties, 132 mirage gates, 100 thermals, 16 oasis strips: Sana flies at noon or Vex buys the bloom';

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
