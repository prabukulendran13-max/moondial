# Moondial

A phone-first 3D game about sweeping dust off a giant star dial buried on the Moon. Plain web files with no compile step: host this folder on any static host and open `index.html`.

- `data.js`: upgrades, jobs, relics, ranks and prices
- `world.js`: crater, dust, sky and floor
- `models.js`: every 3D object
- `main.js`: movement, tools, saving and screens
- `build.py`: run before every commit. It writes `version.js` and `sw.js`, so installed phones get the update.
- `tools/`: the bot that plays and records the game, and the tests that try to break it. See `CLAUDE.md`.

Uses [three.js](https://threejs.org) (MIT, in `lib/`), Forum and Chivo fonts (SIL Open Font License), and Earth images from the [three-globe](https://github.com/vasturiano/three-globe) package.
