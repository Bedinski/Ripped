# Ripped

Static phone web app, no build step. `plan.js` is the workout data, `app.js` the screens and timers, `sw.js` the offline cache.

- Always push to `main`. It deploys to GitHub Pages at https://bedinski.github.io/Ripped/.
- Use relative paths only: the site is served from `/Ripped/`.
- The site is public. Only add pictures with a licence that allows reuse, and credit them in `CREDITS.md`.
- Keep exercise ids in `plan.js` stable: saved weights on the phone are keyed by them (localStorage key `ripped`).
- Bump `CACHE` in `sw.js` with every change, so phones get all the new files together.
- Stretches (`STRETCH`) and exercises marked `art: true` are drawn as SVG in `art.js`, not `img/`.
- Never put the user's height, weight or other personal details in the repo; the app keeps them in localStorage.
- Every other exercise needs `img/<id>-a.webp` (start) and `img/<id>-b.webp` (finish); holds only need `-a`. A missing file stops the offline cache from installing.
- Each exercise screen must fit a 375 x 548 viewport without scrolling.
