# Agile Loops run report: FISHIN', run 2 (visual run)

- **Brief (Samuel):** "Make this game look significantly better than it does now. This looks more like a PowerPoint presentation." Aim: the painterly, cartoony feel of the cover painting.
- **Versions completed:** v37 to v72 (6 × 6)
- **Winning version:** v72, the single published build (lean mode from v58: only the latest best build is kept playable).
- **Most successful change:** cycle 8's materials (v43-v48). Turning every flat panel into wood planks, paper signs, brass and tape did the most to stop it looking like slides. Close second: the Designer-painted world in cycle 10 (shore, skies, splash, boats, Marge), which made the backdrop read as one painting.
- **Experiment moved away from:** v38's rotating light rays and stacked full-screen blend layers. They doubled frame cost under CPU throttle, so the rays were frozen and the overlays merged into one normal-blend layer.
- **Couldn't verify:**
  - GPU cost of the WebGL water plus light layers on a real phone (headless Chromium renders in software; software WebGL added about 30% main-thread time here).
  - Music and sound by ear, Bluetooth timing calibration, haptics feel and a real screen-reader run (carried over from run 1).

## Cycle highlights
- Cycle 7 (v37-v42): WebGL toon water with per-zone palettes, sun bloom and rays, a horizon haze, a slowly rolling camera, ambient life (motes, jumping fish, a dragonfly), merged grade/vignette/grain layer.
- Cycle 8 (v43-v48): wood/paper/brass materials for the HUD, enemy sign, menus, banjo-neck reel lane, shack, event cards, CB-radio tips, clipboard settings, bottle-cap buttons, and the Bait Shack Gazette end screens.
- Cycle 9 (v49-v54): blinking enemies, wind-up lunges, punch anticipation and follow-through, reel physics (bobber squash, thrashing shadow, straining arm), splash crown and fighting-game title cards, spring camera kicks; camera cost cut by a third.
- Cycle 10 (v55-v60): Designer agents repainted the lake shore, all three skies, the foam splash and the rowboat, and painted Marge for the shop and tips.
- Cycle 11 (v61-v66): painted jon boat and party barge, paint-splat damage numbers and effectiveness ribbons, iris wipe + "Greetings from" zone postcards, red hurt burst and low-guts heartbeat, halftoned photos in the Gazette.
- Cycle 12 (v67-v72): effects above the enemy sign, glass swear jar, hooked title logo with framed cover, bobber sliders and brass toggles, tip/focus fixes, before/after and full test pass.

## Checks
- Every playtest scenario clean on phone (844x390) and desktop (1280x800); real KO and win runs reach the Gazette.
- Balance sim (400 runs, skill .75): 30.3% win rate, 20.4 min average run, same as before the visual work.
- Idle main-thread busy at 4x CPU throttle (no WebGL): about 32%, flat across cycles 10-12.

## Starting brief for the next run
Strongest: v72 (single published build). Protect: the banjo duel feel and calibration, intent + Brace/counter, Marge's shack meta loop, and the run-2 look: WebGL toon water + merged light/vignette layer, wood/paper/brass UI tokens (--wood, --paper, --grain), Designer-painted backgrounds/boats/Marge (generators in art/generators, CommonJS run from a scratch copy), spring camera kicks, splats/ribbons on the fx-top layer, iris + postcard zone intros, Gazette photos. Perf rule: keep overlays merged in one normal-blend layer; measure with CDP TaskDuration at 4x throttle (idle ~32% without GL). Open questions: (1) GPU cost of WebGL water + layers on a real mid-range phone (unverified). (2) Does the duel feel fair with Bluetooth audio on real phones? (3) Remaining flat-ish art: spot-card icons, the net dancer and some ally portraits, lily pads. Ambitious direction: the post-Earl 'Night Fishing' mode or a second biome, using the Designer pipeline for a new boss and backgrounds.

---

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
