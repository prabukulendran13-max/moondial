# Moondial: notes for anyone working on this

Phone-first 3D game, played from a Home Screen icon. Pushing to `main` publishes it. Run `python3 build.py` before every commit: it hashes the files into `version.js` and `sw.js`. Without it, installed phones keep the old copy.

## Before pushing
1. `python3 build.py`
2. `tools/all.sh` (breaks saves, storage, sound, layouts, abuse, tutorial; about 3 minutes, in parallel parts)
3. `node tools/update.cjs OLD_FOLDER` where OLD_FOLDER is the version now live: the save must carry over and the second open must show the new version
4. After pushing, check that the live `sw.js` shows the new version

`node tools/look.cjs OUT.jpg STATE.json "x,z,yaw,pitch,tool;..."` takes stills of chosen views, for example the dark day.

`node tools/play.cjs NAME SECONDS portrait|land|safari [state.json]` plays with real touch events and records two frames per second. Look at the frames, not only the log: the log missed a cut-off rank name, a broom as wide as the phone and a burnt-out sun reflection.

`node tools/shots.cjs STAGE OUTDIR` (0 to 4) photographs one stage in 15 seconds: dusty, half clean, finished, from above.

## How the game is put together
- `STAGES` in `data.js` holds everything about a stage: texts, hardness, light, colours, the names of its seven sections (`parts`) and the radio messages. `goStage()` builds it, `travel(i)` goes there, `finish()` ends it.
- Every finished section gets a `reveal()`: the camera leaves the player for 6 seconds, shows what woke up, says its name and what it does, then hands control back. A tap after 2.4 seconds skips it. Tests set `moondial.quick=true` to do without.
- `when` remembers at what moment every spot got clean. `playFilm()` plays that back when a stage is finished.
- `S.v` is the save version. Saves from before the stages (v 1 and 2) go on at stage 2 if their first dial was done.

## Rules learned the hard way
- **Everything that appears needs a name and a reason.** The first version had an abstract pattern in the floor and a pillar that rose when a section was clean. The player: "that makes no sense" and "nobody knows what it means". Now each section is a picture you can name, and the camera introduces it.
- **Never ask for the same work twice.** Finishing the dial used to bring the dust back on the same floor. That reads as losing your progress. A finished stage leads to a new place.
- **Introduce helpers.** The player owned a drone for ten minutes and did not know it. A new drone now gets the camera, a name and one sentence.
- **Say what an upgrade changes, in numbers** (`STAT`), and make tools different in kind: the broom cuts crust, the vacuum clears loose dust from far away, Blast breaks what nothing else can.
- **Target screen:** 402x874, installed, with 62 px at the top and 34 px at the bottom reserved. Also check 390x664 (Safari with its bars), 320x454, sideways, and iPad. A bug that blocked the tutorial only showed at 664.
- **Messages:** every message goes in the `#mid` stack. Separate absolutely placed messages always ended up covering each other.
- **Cards over the play area** must let touches through (`pointer-events:none`), except their buttons.
- **No pulsing, camera zoom or slow motion.** Highlights are steady. No exclamation marks or em dashes in on-screen text. Short, plain sentences.
- **An upgrade must feel better than what it replaces.** The first vacuum was slower than the broom. Measure with `tools/tools.cjs`.
- **Keep changes to feel** (speed, look, jump) in their own commits.
- **Saves:** treat every save as damaged until `tidy()` has checked it. Deleting the icon deletes the save, so the backup code must keep working across versions.
- **Tutorial progress** is separate from lifetime totals, so replaying it never changes them.
- **Sound:** iPhones stop sound after a call. The next touch must restart it.
- **Buttons must act on touch, not click** (`tapOn`). Phones send no click for a second finger, so while one thumb walked, Shop, Drive and "Got it" did nothing.
- **A small message under a big one is never seen.** `#hud.loud` hides it. Put what matters in the big message.
- **Anything new and solid** can push the player into something else. `break.cjs d` gets out of the rover beside walls to catch that.
- **Keep drawing light.** Wrap new models in `MD.bake()` and use `many()` for copies. Parts that move must be named in `userData`. `break.cjs r` prints the draw count (228 in the busiest direction).
- **There must always be something left to buy.** Check with a finished save, not only a new one.
- **Tell the player where to look** when something changes. "I don't see any difference" is a bug report.

## What a real iPhone recording taught us
- **The phone can report a page that is too short.** Opened from the Home Screen, the game stopped 62 px above the bottom of the screen (measured in the video, the height of the status bar). `fullH()` draws the picture to the true height, and the buttons stay inside the reported height. Shop > Controls shows both numbers. No test browser does this by itself, so `play.cjs` and `break.cjs f` fake it.
- **People look down.** The broom head sank through the floor below about -0.5 rad, and dust at the player's feet could not be reached. The broom now lands where you look (`reach`). It also rides over the kerb (`landing()`), and the lamp moves back so it does not glare on the broom.
- **Say a thing once.** The "too hard" message came back every 6 seconds while the player was only passing by.
- **A mark must end.** The Lamp button stayed orange for five minutes because it was never needed. Marks expire, or go when the thing has been used.
- **Never show a job the player cannot do yet**, and show the one that is moving. One job sat on screen for the whole recording.
- **The shop opens on what you can afford.** The player scrolled to the very bottom to find the one thing within budget. The list keeps its order until the shop is closed, so a second tap never buys something else.
- **Explain at the moment it goes wrong.** The jetpack tip was tapped away in a second and the jetpack was never used. A short tap on Jump now says to keep holding.
- **Thumbs start at the very edge of the screen.** Full speed left has to work from there.
- **Every upgrade must be felt, so measure it.** `clean()` took a speed but nobody multiplied it by `dt`, so all dust cleared in one frame and Harder bristles and Spin motor did almost nothing. Rates are now per second (`*dt`). `break.cjs h` compares kg swept with and without each upgrade, and at 30, 60 and 120 frames a second. Run it after any change to rates.
- **A full tank changes what the broom does.** It stops clearing, so it must lie on top of the dust, not at floor level inside it.
- **Helpers must look like they have a plan.** Drones picked random spots, which reads as broken even though the amount cleaned was the same. They now sweep lanes along the rings, one section at a time (`lane()`, `pick()`), and `break.cjs g` measures it from the dust alone.
- **A name must say what the thing does.** "Thump" was read as "thumb". It is now Blast. Player texts never say "thumb".
- It ran at a steady 60 frames a second in Low Power Mode and used about 2% battery in 8 minutes, screen recording included.

## Test mistakes to avoid
- A test player that always looks ahead and always holds buttons properly misses what people do. Copy real habits into `play.cjs`.
- Lifting one of two fingers needs `touchEnd` and then pressing the other again, or buttons stay held.
- Stopped tests can leave servers running on old files. Each test starts its own server on a free port.
- Give long recordings a copy of the files (`ROOT=...`), or edits made meanwhile change the test.
- Parallel runs must not share temp files. Three photo runs once overwrote each other and looked fine.
- A test for a fault must fail on the old version first. One leg-collision test passed on both. So did the first test for the broom in the dust, because the test player stood on the dust and not on clean floor.
- Refill dust with `W.fill()`, not by writing to `W.dust`. The game keeps its own count (`W.left`) and dissolves a section it thinks is finished.
- Check that the bot is playing. It once stood still for two minutes with a clean log.
