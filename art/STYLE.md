# FISHIN' art style guide

The look comes from the cover painting: `art/ref/cover-reference.jpg` (a grumpy one-eyed
anglerfish with little fists). **Open that image first and keep it in mind.** Every asset
should look like it was painted by the same person on the same grumpy afternoon.

## The game in one breath
First-person roguelike fishing. You never see the player, only hairy forearms. You hook
things out of a lake (junk, then swearing fish-people, then mutants) and settle it with
turn-based fisticuffs. Tone: Double Fine. Nothing takes itself seriously; everything has
an attitude and a stupid detail you notice on the second look.

## What makes the cover style
- **Lumpy, chunky silhouettes.** Big heads, tiny limbs, bellies, jowls, underbites.
  No straight lines, no perfect circles. Everything sags or bulges a little.
- **Attitude.** Heavy angry brows, one eye bigger than the other, bloodshot veins,
  snaggle teeth, fat lower lip. Asymmetry everywhere. Grumpy beats cute.
- **Thick, dark, coloured outline**: never pure black. Use plum-brown `#2c222b`
  (`stroke-linejoin="round"` `stroke-linecap="round"`). On a 400-unit figure the outer
  contour is 5-6 units wide, inner detail lines 2.5-3.5.
- **Painterly shading from flat layers.** For each form: a base fill (subtle 2-stop
  gradient is fine), a cooler/darker shade shape hugging the lower-right, a warm
  highlight blob upper-left, then texture: warts, speckles, scales, wrinkles, scars.
  Light comes from the upper left and is warm; shadows lean purple/teal.
- **Warm creature against cool world.** Oranges and ochres pop against teal and plum.
- **Small funny details**: band-aids, tattoos, stubble, a missing tooth, a bottle cap,
  a tiny hat, a "KICK ME" barnacle. One or two per asset, readable at phone size.

## Palette (start here; mix neighbours freely, stay in this family)
| Role | Colours |
|---|---|
| Outline / darkest | `#2c222b` (plum-black), `#4c2c39` (dark maroon) |
| Warm flesh / fish orange | `#e0934a`, `#c9793a`, `#986951`, `#794b46` (shadow) |
| Highlights / glow | `#f4c98a`, `#ffd98a`, `#fff1c9` |
| Bellies / lips / pink shade | `#c98a8f`, `#a8607a`, `#673b3f` |
| Teal skin / water / world | `#92b6a4`, `#6f9e95`, `#4a8a90`, `#3f6d75`, `#33515a`, `#2c3643` |
| Purple shadow / coral | `#6b4a7a`, `#8a5a8f`, `#d9737a` |
| Bone / teeth / eyeballs | `#f1ead8`, `#dcbe89`, `#bfa878` (shade) |
| Accent red / green | `#c8483c` (flannel, blood-shot veins), `#8fbf5a`, `#b7e36a` (toxic glow) |

## Hard technical rules (the game inlines these SVGs into the page)
1. Plain SVG only: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="...">`. No width/height attributes.
2. **No** `<style>`, `<script>`, `<image>`, `<text>`, `<filter>`, `<foreignObject>`, external references or fonts.
   Use presentation attributes (`fill=`, `stroke=`, `opacity=`). Letters must be drawn as paths.
3. **Every `id` must start with the file's base name plus a dash** (file `boot.svg` -> `id="boot-g1"`),
   because many SVGs share one page. Gradients/clipPaths in `<defs>` are fine under that rule.
4. Keep each file under ~30 KB (hard limit 45 KB). Round coordinates to 1 decimal. Prefer a few
   confident shapes over hundreds of tiny ones.
5. Transparent background unless the brief says otherwise. Nothing may be cut off by the viewBox
   unless the brief says the shape runs off an edge.
6. The exact viewBox, anchor points and group class names in your brief are load-bearing. Keep them.
7. Must read clearly when shown ~150 px tall on a phone. Squint test: silhouette + face first.

## Checking your work (required)
- Render: `node tools/render-svg.cjs /tmp/out.png path/a.svg [path/b.svg ...] [--face idle|talk|hurt] [--bg "#3f6d75"] [--size 400] [--cols 4]`
  then open the PNG with the Read tool and actually look at it. Compare with the cover.
- Lint: `node tools/check-svg.cjs path/*.svg` must print `ok` for every file.
- Do at least two look-and-fix passes per asset. Fix anything that looks like clip-art,
  flat, symmetrical, generic, broken or off-palette. The bar is "would sit next to the cover".

## After adding or changing art
Run `npm run art:opt` (svgo with ids, classes and groups preserved, 1-decimal precision), then lint. It cut the art by ~20% with pixel-identical renders.
