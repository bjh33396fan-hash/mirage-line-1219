# MIRAGE LINE — 20 sorties, 132 mirage gates, 100 thermals, 16 oasis strips: Sana flies at noon or Vex buys the bloom

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/bjh33396fan-hash/mirage-line-1219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/bjh33396fan-hash/mirage-line-1219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

A desert superbloom comes once in 16 years: twelve seed-vault flower fields
open only at noon, for twenty noons, and the pollinator drones are
dust-blind. Sana Qadir, 41, ex crop-duster — the woman who used to spray
these fields — now flies the seed co-op's last solar glider to do the work
of the bees, talked down by her father Idris, who buried the seed, with
surveyor Lina waiting on the salt. Only at noon do the vault flowers open,
the thermals stand up, the salt mirror light the old survey gates, and the
wing cells charge faster than the motor drinks; at 13:00 the blooms close
for another 16 years. There is no fuel: sunshine is fuel, altitude is
money, and every mirage gate asks the same question — climb the thermal
and charge slowly while the flowers wait, or dive the gate fast and cook
the motor. Helios Harvest buyer Vex Marrow lands at Bloom Twelve on the
last noon with a contract: pollinate every field and the co-op keeps the
vaults — miss one and he buys them for drone trials. Dust season is nine
days early, unpollinated fields wilt by the hour, Idris's tower generator
is dying, and the wild bees under the crust force Sana's hardest choice:
pollen by hand, or reboot Vex's drones and let machines take the bloom.
Cut the motor or drain the battery and the glider falls for real — do
nothing and she is on the salt in about twenty seconds, impact countdown
ticking; dive to best glide, flap and flare, or ride a thermal back to
15% and she lives. Stall drops the nose, hard contact crashes, gentle
contact is a forced landing, and the ending branches on how she comes home.

**Content (recounted from `game/src/sorties.js`):** 20 story sorties (gate
runs, pollen-crate drops, salt-pan pickups, thermal endurance, dust-wall
gap runs, a timed clockwork gate race, a low salt-mirror skim run, the Noon
Vex's Offer race, Tower Dark, Bees or Drones, The Wilting Hour, Noon Mirage Final), 20 dune basins, 132 mirage gates, 100 thermal columns, 16
oasis strips, 48 solar upgrades, 50 achievements. Play systems: race clock
(+12 s per gate), mirror-skim band (low = fast + charging + hot), dust
walls with one flyable gap, triple pollen crates, gusts, stall, flap jams,
graded oasis landings — and real consequences: cut the motor or drain the
battery and sink steepens as speed bleeds (hands-off, impact in ~20 s with
a live ALT/SINK/IMPACT countdown), stall drops the nose, hard ground
contact crashes the sortie in dust, gentle contact is a forced landing,
rock pillars and dust walls tear speed and battery away. Ending: Bloom Twelve opens under the mirage bowl, a
violet sea to the horizon, and Idris finally logs his daughter home.

**Fly it:** open `game/index.html` in a desktop browser (offline, no network), or
`node serve.ts` and visit http://localhost:8080.

**Controls:** W/S throttle (Shift/Ctrl also) · ←→/AD roll · ↑↓ pitch · F flaps ·
G gear · B brake · Space drop crate · 1/2 answer the battery choice ·
C cockpit/chase · R restart · P pause · hold mouse button to steer.

**Source map:** `game/src/sorties.js` data tables · `flight.js` lift/stall/battery/heat
physics · `thermals.js` thermals, dust devils, gate course · `terrain.js` dune-sea
rendering · `aircraft.js` the coral solar glider · `sprites.js` asset loading ·
`hud.js` gauges, checklist, choice card, radio · `audio.js` synthesized
motor/wind/chimes · `shots.js` screenshot scenes · `main.js` shell and sortie flow.
`main.ts` hands `game/` + `screenshots/` to the make.fun dossier builder
(`text_max_bytes: 163840`).

**Art assets:** the glider sprite, oasis / rock pillar / salt
mound / airstrip hut sprites and the painted dune-sea backdrop in `game/assets/`
were AI-generated for this entry, then magenta-keyed, despilled, warm-corrected
and sharpened offline; all animation, HUD and gameplay are code.
