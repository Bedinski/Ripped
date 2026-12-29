# Ripped

Static phone web app, no build step. `plan.js` is the workout data, `app.js` the screens, `sw.js` the offline cache.

- Always push to `main`. It deploys to GitHub Pages at https://bedinski.github.io/Ripped/.
- Use relative paths only: the site is served from `/Ripped/`.
- The site is public. Only add pictures with a licence that allows reuse, and credit them in `CREDITS.md`.
- Keep exercise ids in `plan.js` stable: saved weights on the phone are keyed by them (localStorage key `ripped`).
- Bump `CACHE` in `sw.js` with every change, so phones get all the new files together.
- Never put the user's height, weight or other personal details in the repo; the app keeps them in localStorage.
- Every exercise needs a drawing `img/<id>-a.webp` (start) and `img/<id>-b.webp` (finish), with the working muscle in red. Holds, the run and stretches without `two: true` only need `-a`. A missing file stops the offline cache from installing.
- Drawings only. Realistic photos were tried and dropped.
- One screen: the whole workout is a list and exercises open in place. Do not add separate exercise screens.
- The default is the full body rotation in `ORDER`, which mixes all muscle groups with extra core, shoulders, chest and back. The `FOCUS` workouts are optional extras for one area and do not move the rotation on.
- It is a guide, not a tracker: show sets, reps, weight and rest as plain text. No timers, set buttons, steppers or bottom bar.
- Look: neutral surfaces, few controls, red only for the working muscle, the editable weight and the one main button. No big colour blocks.
- An open exercise must fit on a 375 x 548 viewport without scrolling.
