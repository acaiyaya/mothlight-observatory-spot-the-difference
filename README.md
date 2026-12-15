# mothlight-observatory-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/acaiyaya/mothlight-observatory-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/acaiyaya/mothlight-observatory-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

The Mothlight Observatory — a spot-the-difference game of twin telescopes: 8 hand-drawn star-charts, 64 sneaky shifts, magnifier, full keyboard play, hints, streaks and three difficulties. Static files, no network, plays from file:// or any static server.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or simply double-click game/index.html
```

## How to play

Choose an unlocked chart on the map or start **Night Patrol** to play all 8 scenes in order. Compare the twin telescopes and click a difference in either view to circle it in both. Find all eight to unlock the next chart. By the time you reach dawn, you’ll have spotted 64 differences.

| Action | Keys |
| --- | --- |
| Move the cursor | Arrow keys or `WASD` (hold `Shift` for smaller steps) |
| Switch telescopes at the same spot | `Tab`, `Q` or `E` |
| Mark a difference | `Space` or `Enter` |
| Toggle the 2× magnifier | `M` |
| Highlight a clue for 2.5 seconds | `H` |
| Pause or resume | `P` |
| Return to the map | `Esc` |

Each find starts at 100 points. Keep a streak going and each successive find earns 25 more than the last. A miss breaks the streak. You get three hints per chart and still need to mark each clue yourself.

| Difficulty | Time per chart | Time lost per miss | Cost per hint |
| --- | --- | --- | --- |
| Relaxed | Unlimited | None | 150 points |
| Keeper | 5 minutes | 10 seconds | 150 points |
| Comet Rush | 3 minutes | 20 seconds | 300 points |

## What's inside

- **Offline play.** `game/index.html` loads the SVG scenes, game rules and controls as classic scripts from `game/src/`. You can play directly from a `file://` URL.
- **Saved progress.** When browser storage is available, the map remembers unlocked charts, best scores and star ratings. Your difficulty and sound settings carry over too.
- **Results.** Each completed chart has its own score breakdown and star rating. Finish Night Patrol to see your total and rank in **Comet logged**. If time runs out, **Dawn breaks** shows your finds and score, with a shortcut to retry the chart.
- **Screenshot hooks.** Append `?shot=cover` for the map, `?shot=play1` through `?shot=play8` for eight distinct mid-chart moments, or `?shot=complete` for the first chart’s results. Use `?shot=finale` for Comet logged and `?shot=dawn` for Dawn breaks. The views are deterministic at 1280×800 and leave saved progress untouched.
- **Tests.** Run `node --test tests/logic.test.mjs` from the repository root to check the charts, hit detection, scoring, saved progress and screenshot states.

---

<sub>Entered on [make.fun](https://make.fun/?ref=5ttpknjz&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
