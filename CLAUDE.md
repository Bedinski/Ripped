# Ripped

Static phone web app, no build step. `plan.js` is the workout data, `app.js` the screens and timers, `sw.js` the offline cache.

- Always push to `main`. It deploys to GitHub Pages at https://bedinski.github.io/Ripped/.
- Use relative paths only: the site is served from `/Ripped/`.
- The site is public. Only add pictures with a licence that allows reuse, and credit them in `CREDITS.md`.
- Keep exercise ids in `plan.js` stable: saved weights on the phone are keyed by them (localStorage key `ripped`).
- Bump `CACHE` in `sw.js` with every change, so phones get all the new files together.
- Never put the user's height, weight or other personal details in the repo; the app keeps them in localStorage.
- Every exercise needs a drawing `img/<id>-a.webp` (start) and `img/<id>-b.webp` (finish), with the working muscle in red. Holds, the run and stretches without `two: true` only need `-a`. A missing file stops the offline cache from installing.
- The user wants both for each exercise: that drawing and a realistic photo of a person doing it. Photos go in `img/photo/` under the same names; add the id to `PHOTOS` in `plan.js` once all its frames are there. `docs/pictures.json` is the shot list.
- Each exercise screen must fit a 375 x 548 viewport without scrolling.
