# MIRAGE LINE — 8 sorties, 36 mirage gates, 24 thermals, 6 oasis strips: climb to charge or dive the gate before the battery dies

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/bjh33396fan-hash/mirage-line-1219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/bjh33396fan-hash/mirage-line-1219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

A noon dune-sea solar glider flight game. There is no fuel and no runway: sunshine is
fuel, altitude is money, and every mirage gate asks the same question — climb the
thermal column and charge slowly while the clock runs, or dive the gate fast and cook
the motor. Battery, motor heat, stall, flap jams, crosswind, dust devils and a graded
oasis-strip landing turn each sortie into a chain of choices.

**Content (recounted from `game/src/sorties.js`):** 8 sorties (gate runs, supply drop,
salt-pan rescue, thermal endurance, dust-wall return), 9 dune basins, 36 mirage gates,
24 thermal columns, 6 oasis strips, 18 solar upgrades, 20 achievements.

**Fly it:** open `game/index.html` in a desktop browser (offline, no network), or
`node serve.ts` and visit http://localhost:8080.

**Controls:** ←→/AD roll · ↑↓/WS pitch · Shift/Ctrl throttle · F flaps · G gear ·
B brake · Space drop crate · 1/2 answer the battery choice · C cockpit/chase ·
R restart · P pause · mouse steers.

**Source map:** `game/src/sorties.js` data tables · `flight.js` lift/stall/battery/heat
physics · `thermals.js` thermals, dust devils, gate course · `terrain.js` dune-sea
rendering · `aircraft.js` the coral solar glider · `hud.js` gauges, checklist, choice
card, radio · `audio.js` synthesized motor/wind/chimes · `shots.js` screenshot scenes ·
`main.js` shell and sortie flow. `main.ts` hands `game/` + `screenshots/` to the
make.fun dossier builder (`text_max_bytes: 163840`).
