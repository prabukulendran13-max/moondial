# Moondial

A phone-first 3D game about sweeping dust off a giant star dial buried on the Moon. Plain web files with no build step: host this folder on any static host and open `index.html`.

- `data.js`: upgrades, jobs, relics, ranks and prices
- `world.js`: crater, dust, sky and floor
- `models.js`: every 3D object
- `main.js`: movement, tools, saving and screens
- `sw.js`: offline support. Change the version in `V` whenever any file changes, or phones keep the old copy.

Uses [three.js](https://threejs.org) (MIT, in `lib/`), Forum and Chivo fonts (SIL Open Font License), and Earth images from the [three-globe](https://github.com/vasturiano/three-globe) package.
