# Focus

A focus timer that turns focused time into 3D worlds you build: a **forest**, a **city**, cars in a **garage**, and **space stations**. The world fills the screen; drag to turn it and pinch to zoom.

- Pick a world, a length (15, 25, 45, 60, 90 minutes or anything from 5 to 180) and an optional label, then tap **Start focusing**. Your piece grows as the timer runs.
- **Forest**: each session plants a tree; longer sessions grow bigger species. Stopping early leaves a withered tree. 32 trees make a forest.
- **City**: each session raises a building (houses, apartments, offices, skyscrapers), with a landmark every eighth building. Windows light up at night. 24 buildings make a city.
- **Garage**: every 25 minutes adds a car part. Finished cars park in your garage and the next model starts.
- **Space**: every 30 minutes adds a station module.
- **Strict mode** (Settings): leave Focus for more than 10 seconds and the build fails; the screen stays on. Without it you can lock your phone and the timer carries on.
- Stats (daily goal, streaks, the last 7 days, time by label), a collection you can view in 3D, brown noise, a chime, breaks, and backup and restore.
- Everything is stored on this device and works offline (including the 3D). Use **Settings › Save a backup** now and then.

Credits: 3D with [three.js](https://threejs.org) 0.170.0 and its add-ons (MIT licence, see `LICENSE-three.txt`), bundled into `world.js`. You can delete the old `world3d.js`, `three.module.min.js` and `OrbitControls.js` files.
