# Course IQ – drop-in module

The Course IQ shot simulator as one self-contained folder: aerial map + photo from the tee, player/club/shape/height/ground settings, wind dial, 10/25/50 shots, Lines switch.

## What's inside

| File | What it is |
|---|---|
| `index.html` | The screen (markup only) |
| `course-iq.css` | All the styles. **The theme block at the very top is the only part you need to change** |
| `course-iq.js` | All the logic: shot simulation, map, photo mode, settings sheet, wind dial |
| `physics.js` | Ball flight (drag, lift from spin, spin axis curve, wind), tuned to TrackMan tour averages |
| `holes.js` | All 18 traced holes (format explained at the top of the file) |
| `players.json` | Player profiles from the Nov 2026 TrackMan testing export |
| `assets/holes/` | Aerial images, one per hole |
| `assets/sample-hole9-black.jpg` | Sample tee photo (hole 9, black tee) |

## In the practice app: My Caddy

It is in the app as **My Caddy**, the 4th tile of Golf IQ, which links to `course-iq-Official/index.html`. It runs as its own page, so nothing clashes with the app's code (its `holes.js` uses the same `IMG.course` name as the game's).

- The look matches the app: navy `#002d5b`, light `#f3f7fb` background, white cards and round white buttons, the app's bottom sheet, light mode only. The colours are the theme block at the top of `course-iq.css`.
- Fonts come from the app itself (`../css/fonts.css`: Archivo and Barlow Condensed), so nothing is loaded from the internet.
- The back arrow goes to `../index.html#/GolfIQHub`.
- The target is the app's red X. The photo view has no "Play it here" marker: the curved path shows how much to allow.
- The colours of the shot dots (fairway, rough, bunker, water, trees, OB) are the `OUT` list near the top of `course-iq.js`.

If you'd rather put it inside an existing page instead of its own page: copy the markup inside `<div id="phone">`, include `course-iq.css`, then `holes.js`, `physics.js`, `course-iq.js` in that order. The element ids are plain words (`map`, `club`, `player`…), so rename any that clash with the page.

## Good to know

- It has to be served over http(s), like the rest of the app. Opening `index.html` straight from the disk won't load `players.json`.
- **Adding holes:** put the aerial in `assets/holes/holeN.jpg` (tee at the bottom, green at the top) and add an entry to `holes.js`. Tee yardages come from the scorecard (Black, Blue, White, Gold, Red).
- **Photo alignment** for the sample is the `SAMPLE9` line in `course-iq.js` (Turn −10°, Size 3 m).
- **Player data:** `players.json` holds first name + last initial and swing numbers only (no birthdays, IDs or teams). It's juniors' data, so keep the app behind the academy login rather than on a public link. To refresh it, export the new TrackMan testing file and rebuild the list the same way.
