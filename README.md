# Studio Booking

A web app that lets an independent yoga, Pilates, barre or small-group fitness studio publish its class schedule, take bookings, run waitlists, and sell class packs and memberships under its own brand. Built for studios with 1 to 5 staff that find Mindbody-class platforms too expensive, too locked-in and too complex.

Built task by task by [INPACT](https://inpact.live) contributors.

## How work lands here
- Each product task is built on its own branch, `tasks/<task id>-<contributor>`, starting from the latest `main`.
- A pull request opens automatically. CI type-checks, builds and runs the task's INPACT checks.
- When CI passes, the pull request merges into `main`, with the contributor as the commit's author.
- Onboarding practice tasks (T0.x) live on `learners/<contributor>` branches. CI checks them; they never merge.

`.inpact/` and `.github/` belong to the INPACT platform. Contributors don't change them.

## Run it on your machine
```
npm install --no-save vite@5 @vitejs/plugin-react@4
npx vite --config .inpact/vite.config.mjs
```
