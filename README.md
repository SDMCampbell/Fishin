# FISHIN'

A first-person roguelike fishing game for the browser, made for phones held sideways (tap only) and playable on desktop with a mouse or keyboard. You only ever see your own hairy forearms.

1. **Cast and reel.** Wait for a bite, then win a banjo duel to reel the catch in. The fish plays a lick on the teal picks; you tap it back when each orange pick hits the ring. Clean reeling starts the fight with the fish dizzy and bruised.
2. **Fight.** Turn-based, first person. Types matter: Blunt cracks Crunchy, Sharp cuts Squishy, Hot cooks Slimy. The fish's next move is shown under its name, so you can Brace for big hits and counter. Stash beers (health and power, worse aim) and smokes (Nerve for specials, costs a little Guts). You can always Talk instead and offer a gift. Tough fish and bad gifts mean it keeps swinging.
3. **Loot.** After every fish you pick a reward: rod upgrades, lures, band instruments, weapons (fists to dynamite) and allies.
4. **Four waters.** Golden Shallows (angry junk), Dusk Reeds (swearing fish-people, every swear bleeped), Toxic Deep (mutants) and Earl's Hole (One-Eyed Earl). Between catches you choose a fishing spot, sometimes a bait-shop dock, and odd things happen on the lake.
5. **Blacking out.** Marge from the bait shack fishes you out and keeps your gear for the bar tab. The boat is in your name, though, so boat upgrades bought at her shack stay between runs.

A full run takes roughly 25-35 minutes.

## Develop

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check + single-file build in dist/index.html (~1.1 MB)
npm run sim -- 400 0.75 [--boat=all] [--brace]   # headless balance simulator
npm run art:opt    # optimise SVGs after adding or changing art, then lint
```

Everything is in one HTML file: TypeScript + DOM + inline SVG, fonts inlined, and all sound synthesised with Web Audio (no audio files). The banjo tunes are original.

## Deploy (Cloudflare Workers)

`wrangler.jsonc` makes Cloudflare Workers Builds run `npm run build` and serve `dist/` as static assets, so every push to the branch the Worker watches redeploys the game. No build command is needed in the dashboard; the deploy command stays `npx wrangler deploy`.

## Layout

- `src/game/`: pure rules (combat, data, rewards, zones, spots, events, saves), shared with the simulator.
- `src/ui/`: screens (lure/duel, fight, rewards, shack, spots, events, tips, settings, knockout/victory).
- `src/audio/`: synth engine, banjo/band, sound effects, looping music.
- `src/art/`: 68 SVGs drawn to `art/STYLE.md`, which matches the cover painting in `art/ref/`.
- `tools/`: Playwright playtests (`playtest.cjs`), SVG render/lint, balance sim, agile-loops round recorder and timeline site builder.
- `versions/` + `iteration-state.json`: snapshots and state from the agile-loops development run. `npm run site` builds `site/` with the best version and a timeline of every version.

## Test hooks

Add `?test` to the URL to enable flags used by `tools/playtest.cjs`: `autoplay=perfect|sloppy`, `fast`, `automove`, `zone=N`, `short`, `seed=N`, `events`, `tips`, `lure=`, `band=`, `allies=`.
