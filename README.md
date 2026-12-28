# Focus

A focus timer that turns focused time into coins you spend on 3D worlds: a **forest**, a **city**, a car in your **garage** and a **spaceship**. The world fills the screen; drag to turn it and pinch to zoom.

- Pick a world, a length (15, 25, 45, 60, 90 minutes or anything from 5 to 180) and an optional label, then tap **Start focusing**. Your piece grows as the timer runs.
- **Forest**: each session plants a tree; longer sessions grow bigger species. Stopping early leaves a withered tree. 32 trees make a forest.
- **City**: each session raises a building (houses, apartments, offices, skyscrapers), with a landmark every eighth building. Windows light up at night. 24 buildings make a city.
- **Garage**: every 25 minutes adds a car part. Finished cars park in your garage and the next model starts.
- **Space**: every 30 minutes adds a station module.
- **Strict mode** (Settings): leave Focus for more than 10 seconds and the build fails; the screen stays on. Without it you can lock your phone and the timer carries on.
- Stats (daily goal, streaks, the last 7 days, time by label), a collection you can view in 3D, brown noise, a chime, breaks, and backup and restore.
- Everything is stored on this device and works offline (including the 3D). Use **Settings › Save a backup** now and then.

Credits: 3D with [three.js](https://threejs.org) 0.170.0 and its add-ons (MIT licence, see `LICENSE-three.txt`), bundled into `world.js`. You can delete the old `world3d.js`, `three.module.min.js` and `OrbitControls.js` files.

## Coins and the shop

Every finished session earns coins: 1 a minute, plus your city bonus (a stopped session earns nothing). Tap the coin
button next to **Start focusing** to open the shop for the world you’ve picked:

- **Forest**: rocks, saplings, flower beds, mushroom rings, bushes, birch, oak, pine, blossom, maple, willow, a pond and
  giant redwoods. A full island (32 spaces) goes into your collection and a new one starts.
- **City**: a corner shop, office block, office tower, skyscraper and landmark HQ. Each building adds a percentage to
  every session’s coins (+2% to +35%, up to +300% in total), so the city is how your income grows.
- **Garage**: buy your car part by part, and new paint. Finished cars go into your collection.
- **Space**: build a spaceship part by part (frame, hull, cockpit, wings, engines, tail fins, thrusters, solar panels,
  antenna, lights). Finished ships go into your collection and a bigger model starts.

The worlds also look better: water round the forest island, grass, distant clouds, a garage with walls, shelves and
lights, and a nebula behind the stars. Everything you’d already built stays, and you start with 50 coins.

Detail: surfaces have colour variation (a faceted meadow on the forest island) and simple textures (rippled water, paving, brick, floor tiles, hull panels), and the worlds have many small props: ferns, logs, stumps, a pebble path and wild flowers; a city with mixed blocks (paving, grass, parking, plazas), off-centre buildings, rooftop units, scattered street trees, benches, traffic lights, a river with a bridge and a park; a garage with paint cans, spray cans, bottles, boxes and a toolbox on the shelves, a vice, tools, a drill and a lamp on the bench, a pegboard, posters, oil drums and cones; asteroids and a cratered moon in space. (`cartoon.js` is no longer used and can be deleted.)

The garage is a corner room, so instead of spinning it sways gently across the front (and you can’t turn behind its walls); the other worlds turn slowly as before.
