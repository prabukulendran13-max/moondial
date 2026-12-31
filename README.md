# Moondial

A phone-first 3D game. The sea has stopped, because the animals that pull it fell asleep on the Moon and got buried in dust. Roll the dust into a ball, let it grow, bowl it over the edge and wake them up, one by one. Twenty beds, seven kinds of sea, then odd beds for ever.

Plain web files with no compile step: host this folder on any static host and open `index.html`. On an iPhone: Share, Add to Home Screen.

- `data.js`: the beds, texts, prices, upgrades, hats and ball colours
- `animals.js`: every animal, drawn as outlines and blown up into 3D
- `ground.js`: the bed, the dust on it and how it is swept
- `look.js`: light, shadow and the toy-like surfaces
- `things.js`: the keeper, the ball, lost things, rocks, hats, the Earth
- `main.js`: rolling, kicking, helpers, money, saving and screens
- `audio.js`: all sound, made on the phone
- `build.py`: run before every commit. It writes `version.js` and `sw.js`, so installed phones get the update.
- `tools/`: players that play and record the game, and tests that try to break it. See `CLAUDE.md`.

Uses [three.js](https://threejs.org) (MIT, in `lib/`), the Bagel Fat One and Baloo 2 fonts (SIL Open Font License), and Earth images from the [three-globe](https://github.com/vasturiano/three-globe) package.
