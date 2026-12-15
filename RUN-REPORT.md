# Agile Loops run report: FISHIN', run 1

- **Versions completed:** v1 to v36 (6 × 6)
- **Winning version:** v36, "Wrap-up: replay tips and a README" (now the default in `site/index.html`)
- **Most successful change:** v24, enemy intent + Brace/counter. Fights went from "pick the best attack" to reading the fish. In the simulator a player who braces against telegraphed big hits wins 37.5% of runs vs 30% at the same skill. Close second: v12/v22 balance passes with the headless sim (win rate went from 5% to a fair ~30% for a decent player, ~80% with a fully upgraded boat).
- **Experiment moved away from:** v7, a two-thumb control layout (attacks on the left thumb, items on the right). It scattered the controls across the screen and made the menu harder to read on a phone, so it was discarded and the single bottom-left menu kept.
- **Couldn't verify:**
  - Music mix and feel by ear (v19); no audio output in the test environment.
  - Timing calibration with real Bluetooth latency on a phone (v21).
  - GPU raster cost on a real phone (v23); headless Chromium composites in software. Main-thread frames held ~55 fps at 6× CPU throttle.
  - How the vibration patterns feel on a real Android phone (v30); iOS Safari ignores vibrate.
  - A real screen reader run (v32).

## Cycle highlights
- Cycle 1 (v1-v6): banjo call-and-response reel duel, turn-based first-person fights with types, Stash (beer/cigs), Talk with gifts, rewards, and a full four-zone run.
- Cycle 2 (v7-v12): swearing fish with bleeped mutters and a swear jar, lures, band instruments, allies (backup fish, net dancer, mermaid), and the balance simulator.
- Cycle 3 (v13-v18): Marge's Bait Shack with persistent boat upgrades, comic hit feel, Earl's entrance and phase 2, fishing-spot choice and bait dock, lake events, first-run tips.
- Cycle 4 (v19-v24): music, mid-run save/resume, settings with timing calibration, rebalance with boat upgrades, duel performance fix, enemy intent + Brace.
- Cycle 5 (v25-v30): Designer redraw of the crab, hit particles, face-down loot cards, knockout and victory sequences, trophy shelf, haptics.
- Cycle 6 (v31-v36): title polish, accessibility, real-speed run and run clock, 32% smaller download, final balance and new-player walkthrough, README.

## Starting brief for the next run
Strongest: v36 (default in site/). Protect: the banjo duel feel (timing windows, calibration, ResizeObserver-cached lane), intent + Brace/counter, Marge's shack meta loop and the KO/victory beats, the art style in art/STYLE.md. Open questions: (1) Does the duel feel fair on real phones with Bluetooth audio, and is calibration found? Needs real-device playtests. (2) Is ~25-35 min the right run length, and is Chad/Earl the right difficulty wall (sim: fresh 22-30%, full boat ~80%)? (3) Which art reads weakest on a phone now that the crab is redone (net dancer, sponge, splash, Bass Boat)? Ambitious direction: a second biome set or an endless "Night Fishing" mode after beating Earl, with new fish, a new boss and a new instrument, reusing the systems.
