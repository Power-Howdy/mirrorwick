# mirrorwick

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Power-Howdy/mirrorwick/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Power-Howdy/mirrorwick/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirrorwick: The Lamplighter's Ledger** is a spot the difference game for the desktop browser. You get two illustrated pictures that are nearly alike, and you find every difference before the lamp burns down.

![A night-market hunt: four differences ringed in gold, four still hidden](screenshots/1-hunt.jpg)

- **Six hand-composed scenes**, all drawn in code on canvas in one storybook-ink style:
  - Lighthouse Harbor at dusk
  - Lantern Night Market
  - Glasshouse Garden
  - Clocktower Rooftops
  - Coral Reef
  - Snowbound Observatory
- **Differences hidden by design.** Every scene carries an authored pool of changes in three tiers:
  - Easy: an object missing or added, a bold recolour.
  - Medium: a lamp gone dark, a stripe fewer, a flag flying the other way.
  - Sly: a clock hand moved, one petal short, the telescope tilted.
  
  Each puzzle measures its changes pixel by pixel. That places every hit circle exactly, and rejects any change that is invisible, sprawling or overlapping another.
- **The Journey:** twelve levels that grow from 5 to 9 differences, with slyer tiers and a shorter clock. Each level earns 1 to 3 stars, saved between visits.
- **Other modes:** a **Daily Puzzle**, seeded by the date, and an untimed **Zen Hunt**.
- **Feel:**
  - A gold ring draws itself on both pictures with an ink burst and a chime that rises with your combo.
  - A miss costs 5 seconds, and three quick misses rest your marks for a moment.
  - The hint lens glides to the slyest difference left, and each third find earns a new hint.
  - The hourglass bar turns amber, then red, with a pulsing frame and ticking in the last seconds.
  - Hold Shift to magnify the same spot on both pictures.
- **The Ledger** notes each find in words. When time runs out, it and the pictures reveal what you missed.
- **Fully playable from the keyboard**, with screen-reader status messages.

Everything ships as static files under `game/`: no library, no build step, no network request. The sound is synthesized with WebAudio.

## Run it

```sh
node serve.ts    # then open http://localhost:8080
```

- **Controls:**
  - Click a difference in either picture.
  - **H** spends a hint.
  - Hold **Shift** (or the right mouse button) to magnify.
  - **Arrows** aim and **Space** marks.
  - **P** pauses, **M** toggles sound, **R** restarts.
- **Self-test:** open `http://localhost:8080/?selftest`. It checks 62 puzzles and confirms that their two pictures differ exactly where their differences are.
- **Screenshots:** `?shot=hunt|hint|clear|journey|timeup|title` renders the staged frames used for `screenshots/` (see `shots.json`).
- **Hand-in:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?ref=xx6h286m&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards (referral link)</sub>
