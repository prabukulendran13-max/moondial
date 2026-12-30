# Moondial

A phone-first 3D game. The sea has stopped, because the machine on the Moon that moves the tides is buried in dust. You are Keeper Twelve, with a broom. Five stages, each with its own floor, ground, sky and machine: the Dial, the Gearworks, the Frozen Sea, the Far Side and the Heart. Plain web files with no compile step: host this folder on any static host and open `index.html`.

- `data.js`: the story, the five stages, upgrades, jobs, relics, ranks and prices
- `floors.js`: the drawings in the floor of every stage, and the six animals
- `world.js`: crater, dust and sky
- `models.js`: every 3D object
- `main.js`: movement, tools, saving and screens
- `build.py`: run before every commit. It writes `version.js` and `sw.js`, so installed phones get the update.
- `tools/`: the bot that plays and records the game, and the tests that try to break it. See `CLAUDE.md`.

Uses [three.js](https://threejs.org) (MIT, in `lib/`), Forum and Chivo fonts (SIL Open Font License), and Earth images from the [three-globe](https://github.com/vasturiano/three-globe) package.
