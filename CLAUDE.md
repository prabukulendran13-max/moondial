# Moondial: notes for anyone working on this

Phone-first 3D game, played from a Home Screen icon. Pushing to `main` publishes it. Run `python3 build.py` before every commit: it hashes the files into `version.js` and `sw.js`. Without it, installed phones keep the old copy.

## Before pushing
1. `python3 build.py`
2. `tools/all.sh [folder for pictures]`: saves, layouts, abuse, resume, sheets, rules, feel (parts run three at a time). One part alone: `node tools/check.cjs rules`
3. `node tools/update.cjs OLD_FOLDER`, where OLD_FOLDER is a copy of the version now live
4. `node tools/play.cjs OUTDIR MINUTES [state.json|-] [portrait|land|safari|small]`: a player with a real finger. **Look at every sheet it makes.** Its first run found an invisible ball that every other test had passed.
5. After pushing, check that the live `sw.js` shows the new version

Other tools: `bot.cjs` plays all beds fast and prints money, purchases and times (`GREED=1.5` for a greedy player). `hand.cjs` lets an agent play move by move, seeing only the screen. `icon.cjs` redraws the icons.

## The game in five lines
- One thumb. Slide to roll the ball, tap to kick it. Dust sticks, the ball grows, over the edge it pays: x2, x3, x5 when full, x10 when giant.
- The decision: a ball past full keeps growing at half speed, but then one rock cracks it. Rocks glow red when that can happen.
- Three full balls in a row make the next one gold (pays double). At 83% clean the rest of the dust flies into one last giant ball.
- Every animal that wakes up becomes a helper with a trick. You take two, and each has levels.
- After each payment two offers at the same price: one for the ball, one for an animal. One price ladder (`price(n)`), no shop screen.

## How it is put together
- `LEVELS` in `data.js` is the list of beds, `SEAS` their light and colours, `RULES` the odd beds after the end. `ANIMALS` in `animals.js` are 2D outlines: `sculpt()` makes the height map under the dust, `body()` the moving animal.
- Dust is a 512 x 512 grid on the CPU (`ground.js`), baked to textures on the GPU. `rest()` is the volume left, `near()` finds the closest dust.
- `swell()` grows the ball, `crack()` breaks it, `gild()` turns it gold, `lastBall()` ends a bed, `wake()` plays the waking scene, `results()` shows the page after it, `ending()` is the end of the story.
- The save is `moondial4` and goes through `tidy()`, which treats every save as damaged.

## Rules learned the hard way
- **Everything that appears needs a name and a reason.** The first game had a pattern in the floor and a pillar that rose. The player: "that makes no sense". Now what is under the dust is an animal with eyes that open.
- **Never ask for the same work twice.** A finished bed leads to a new one.
- **An upgrade must be felt, so measure it.** `check.cjs feel` compares each one with and without, at 30, 60 and 120 frames a second. All rates are per second, never per frame.
- **There must be a real decision.** If the safe way always pays best, the game plays itself.
- **Helpers must not cost the player money.** Their dust goes into the player's ball.
- **There must always be something left to buy**, and prices must keep up with income. Check with a late save, not only a new one.
- **Say a thing once, a mark must end, and explain at the moment it matters.** No lists of instructions.
- **Texts:** short, plain, dry. No exclamation marks, no em dashes. A name must say what the thing does.
- **Clean floor must never look white.** A wide sun reflection on it reads as dust.
- **Labels rise by 66 px**, so they start below the message and above the offers.
- **Set every number when an object is made.** An undefined timer became NaN in the scale of the ball, and the ball was gone while everything else worked.

## Phones
- Target 402x874 installed, with 62 px at the top and 34 px at the bottom reserved. Also 390x664 (Safari with its bars), 320x454, sideways and iPad.
- The phone can report a page that is too short when opened from the Home Screen. The picture is drawn to the true height, the buttons stay inside the reported one.
- Buttons act on touch, not click: phones send no click for a second finger.
- iPhones stop the sound after a call. The next touch must restart it.
- Thumbs start at the very edge of the screen. Full speed has to work from there.
- Deleting the icon deletes the save.

## Test mistakes to avoid
- A test for a fault must fail on the old version first.
- `wake()` and `go()` wait on timers: loops that call `tick` must `await null` each step.
- A test player that steers perfectly misses what people do. Copy real habits into `play.cjs`.
- Give long runs a copy of the files, or edits made meanwhile change the test. Each test starts its own server on a free port.
- Do not run more than three browsers at once on four cores: timing tests then fail for no reason.
