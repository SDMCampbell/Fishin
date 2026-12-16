# FISHIN' — Combat Gameplay

This document covers what happens **after a successful catch**: the turn-based fight with whatever you dragged out of the lake. It describes the game as it is built right now (build v72), not the original pitch. Every number below comes from the code (`src/game/combat.ts`, `src/game/data.ts`, `src/ui/fight.ts`, `src/game/rewards.ts`, `src/game/save.ts`, `src/game/run.ts`), so if the code changes, this file should change with it.

Sections marked **⚑ Claude's call** are design choices Claude made while building that Samuel has not confirmed yet. They are all easy to change.

---

## 1. The approach in one paragraph

Combat is a first-person, one-on-one, turn-based brawl in a rowboat. You only ever see your own arms. Every turn you pick one of three things: **Fight** (swing your weapon, or Brace), **Stash** (crack a beer or have a smoke) or **Talk** (try to talk the fish down, optionally with a gift). The fish always tells you what it is about to do next, every attack and every fish has a type, and every fish has one gift it likes and usually one it hates. The design goal is that a fight is a small puzzle you read rather than a button you mash: *what is it, what is it about to do, what does it want, and how drunk am I?*

---

## 2. How a fight starts (the hand-off from the catch)

The reel (banjo duel) has already happened; its score sets up the opening of the fight.

| Reel result | What it does to the fight |
|---|---|
| **Perfect** (score ≥ 90%) | Fish loses 15% of its HP and is **stunned** for its first turn. With the **Fiddle** in your band it loses 30% instead. |
| **Good** (≥ 60%) | Fish loses 8% of its HP. |
| **OK** (35–60%) | Nothing special. |
| **Sloppy** (< 35%, or the line snapped) | **The fish swings first**, before you get a turn. |

Your active **lure** can also mark the catch: *Glow Worm* (fish starts stunned, loses its first turn), *Ghost Pepper Jig* (fish starts burning for 3 turns), *Stink Bait* (fish has 20% more HP but you get 4 reward cards instead of 3), *Shiny Spoon* (+60% clams when you win).

Then the fish's name card slams in ("On the line" / "Boss fish"), it says its intro line, and your arm swaps from rod to weapon.

**⚑ Claude's call:** reel quality feeding into the fight (damage, stun, first strike).

---

## 3. Turn order

1. **Your turn.** Start-of-turn checks first: burn ticks, stun/tangle skip your turn, and if you are fully hammered you may trip (see Beer). Then you pick an action.
2. **Allies act** (if you have any), after you and before the fish.
3. **The fish acts:** its own burn/bleed ticks, then a stun/tangle check, then the move it telegraphed. Then it picks and shows its **next** move.

Buzz wears off a little and status timers count down at the end of each of your turns. The fight ends at once when either side hits 0, or when a Talk succeeds.

---

## 4. The combat UI

The screen is landscape and tap-only. Everything sits over the first-person view of the boat, with your arm(s) at the bottom and the fish in front of you.

### 4.1 Your HUD (top left)
- **GUTS** — your health bar with `current/max`. Turns red when under 30% and the screen edges pulse.
- **BUZZ** — 0–100 bar. Label reads **Tipsy** at 50+ and **HAMMERED** at 100.
- **NERVE** — pips (start 1 of 3). Spent on special moves.

### 4.2 The fish's nameplate (top right)
- **Name and title** ("Five-Point Frank — Small-Time Tough").
- **HP bar** (a bar only, no number).
- **Type badge**: Crunchy, Squishy or Slimy, with its icon and colour.
- **Intent line**: `☠ Next: Belly Flop ~22 dmg`. See section 6.
- **Status chips** with turns left, e.g. `burn 2`, `guard 1`, `stun 1`.
- **Swear jar** (only on fish that swear): fills with a coin per bleeped swear.

### 4.3 Narration strip
One line in the middle that says what just happened ("Sharp vs Squishy: super effective!", "You are **blind**!", "It's not listening. Too much fight left in it."). It reads "What will you do?" when it's your move.

### 4.4 The action menu (bottom)
Three big buttons, each opening a sub-menu with a **← Back** button (Esc/Backspace also goes back on desktop):

**Fight** — one button per move your weapon has, plus Brace. Each move button shows:
- move name and **type** (Blunt / Sharp / Hot, colour-coded),
- **damage** (base power, `×2`/`×3` for multi-hit moves),
- **hit chance %** — your real odds right now, after Buzz, Aim and any Soaked/Blind debuff,
- **Nerve cost** if it has one (cig icon + number),
- a **Super effective** (green) or **Weak** (red) tag against this fish's current type.
- Moves you can't afford are greyed out. Long-press/hover shows the flavour text.

**Stash** — *Crack a cold one ×N* and *Smoke break ×N*, each showing what it does and how many you have left.

**Talk** — *Just chat*, *Offer a beer*, *Offer a cig*, *Offer a worm*, *Offer 5 clams*, each with an **odds label** (section 8.3). The narration strip reminds you: "Hurt fish listen better. Gifts it likes work best; gifts it hates make it mad."

While you're deciding, swearing fish keep muttering bleeped insults at you ("Tick tock, ####face.").

### 4.5 Feedback while moves play
- Each attack animates your arm (jab, haymaker, swing, shoot, toss) with projectiles for the flare gun and dynamite.
- Comic words by type: Blunt **WHAM! BONK! THWACK!**, Sharp **SHNK! SLICE!**, Hot **FWOOSH! SIZZLE! KA-BOOM!**
- Damage numbers pop off the fish; **CRIT!**, **MISS / WHIFF!**, **Super effective!** / **Not very effective** pop-ups; hit-stop, camera kick, screen shake and phone haptics scale with heavy hits and crits.
- When the fish hits you: red flash, hurt edges, your arm recoils, **-N** pops at the bottom; **DODGED** if it misses.
- Drinking shows your off-hand tipping a beer back; smoking shows a lighter and smoke puffs.
- The world sways and the fish gets double vision as Buzz rises (section 7).

### 4.6 First-fight tip
The first time you fight, Marge comes over the CB radio with a one-card explanation of Fight / Stash / Talk, the type triangle and Brace. It shows once per player, ever.

---

## 5. Types: weaknesses and strengths

Every attack has one of three types and every fish has one of three body types.

| Attack ↓ / Fish → | **Crunchy** (shells, cans, boots) | **Squishy** (sponges, blobs, tentacles) | **Slimy** (catfish, carp, socks, mutants) |
|---|---|---|---|
| **Blunt** | **×2** cracks shells | ×0.5 | ×1 |
| **Sharp** | ×0.5 | **×2** pops squishies | ×1 |
| **Hot** | ×1 | ×1 | **×2** dries out slime |

Blunt and Sharp are a pair of opposites; Hot is the "no bad matchups" type that only has one strength. Every non-fist weapon also gets the basic Blunt jab, so a Sharp weapon always has a Blunt fallback, and any time you hold cigs you also get **Butt Flick**, a cheap Hot option.

**Earl changes type.** One-Eyed Earl starts Squishy. At half HP he "gets sweaty" and becomes **Slimy** for the rest of the fight (and hits 15% harder), so the weapon that was good at the start may stop being good.

**⚑ Claude's call:** the three-type triangle and the names (Blunt/Sharp/Hot vs Crunchy/Squishy/Slimy), and Earl's phase change.

---

## 6. Enemy intent and Brace

### 6.1 Intent (the fish telegraphs its next move)
After each of its turns, the fish picks its next move (weighted random) and shows it on its nameplate:

- `Next: Big Stomp ~7 dmg` — a single hit, approximate damage.
- `Next: Rainbow Combo 6×3 dmg` — a multi-hit.
- `+ blind` / `+ soaked` / `+ burn` / `+ stun` / `+ tangled` — a debuff it will put on you if it lands.
- `heal 7`, `guard up`, `pump up`, `sulking` — non-attacks.
- The line turns red (**heavy**) when the total is 12 or more.

The shown damage already includes the fish's tier, Pumped, Angry and Earl's phase 2. It does **not** include your toughness, Brace, or the ±15% random spread.

The fish only picks a heal when it's under 60% HP, and won't re-pick a buff it already has.

### 6.2 Brace
Always available at the bottom of the Fight menu, costs nothing, and gives **+1 Nerve** (if you're not full).
- The fish's next attack does **60% less** damage to you.
- If you survive the hit, you **counter** automatically for `5 + Power + Buzz bonus` damage (a "COUNTER!" jab).
- If the fish heals, buffs or sulks instead of attacking, you get no counter (you still keep the Nerve).

Brace is the answer to a red **heavy** intent. In the balance simulator, a player who braces against telegraphed big hits wins about 37% of runs vs about 30% for the same skill without it.

**⚑ Claude's call:** intent previews and Brace/counter (already listed as unconfirmed in project notes).

---

## 7. Beer and cigs

These are the two consumables everyone starts with (2 of each). They live in **Stash**, each one **uses your turn**, and both double as gifts in Talk.

### 7.1 Beer: health + power, but sloppy
**Crack a cold one:** +10 Guts (up to max) and **+25 Buzz**.

Buzz is the trade-off:

| Effect of Buzz | At 50 Buzz (Tipsy) | At 100 Buzz (HAMMERED) |
|---|---|---|
| Bonus damage on every hit and counter | +3 (rounded: Buzz/100 × 5) | +5 |
| Hit chance on every move | −20% | −40% |
| Chance to trip over the tackle box and lose your turn | — | 30% each turn |

- Buzz wears off by 6 per turn, by 30 after each fight (your cooler sandwich break), and resets to 0 when you nap.
- The **Squint** (+7% aim) upgrade is described as "Helps when drunk" for exactly this reason.
- **Drunk vision:** the world sways more at every 25 Buzz, the fish gets double vision at 50+, and the sky and shore blur when you're very drunk (motion is turned off under Reduce Motion).
- The hit % on each move button always shows your real, drunk-adjusted odds, so you can see the cost of the last beer before you swing.

### 7.2 Cigs: Nerve for specials, costs a little health
**Smoke break:** **+2 Nerve** (up to max), costs **2 Guts** (1 with the Clamshell Ashtray boat upgrade). It can never knock you out (always leaves you at 1+ Guts) and is greyed out when your Nerve is full.

**Nerve** is what heavy/special moves cost (Haymaker 1, Nail Ballad 2, Lake Clearer 3, etc.). You start each run with 1 Nerve and a max of 3. You also get Nerve from Brace (+1), the Net Dancer ally, the Harmonica (reel), some lake events and the Iron Lungs card (+1 max). Some fish drain it (Carl's *Circle Back*).

**Butt Flick:** while you hold any cigs, every weapon gets this extra move: Hot, 6 damage, 90% aim, costs 1 Nerve **and one cig**. It's a weak hit but turns any weapon into a Slimy-killer in a pinch.

**⚑ Claude's call:** the names Guts / Buzz / Nerve, the exact numbers, the Hammered stumble, Butt Flick. (The pitch said "Beer = health + power but sloppier aim, Cigs = energy for specials costing a little health"; that part is as asked.)

---

## 8. Talking it down (gifts, likes and dislikes)

Every fight has a non-violent way out. A successful Talk ends the fight immediately: the fish swims off and you get 60% of its minimum clam payout "for your trouble". It still counts as a cleared catch and you still get your reward card.

### 8.1 Likes and hates
Every fish **likes** one gift and most **hate** one. Gifts are the four things you carry: **Beer**, **Cig**, **Worm** (free and infinite, "Nobody wants it"), **5 Clams**.

- **Liked gift:** best possible odds.
- **Neutral gift:** partial odds based on how nice the gift is (Beer > Clams > Cig > Worm).
- **Hated gift:** zero chance, and the fish gets **Angry** for the rest of the fight: it hits **20% harder** and is **half as likely** to be talked down afterwards.
- A gift is used up whether or not it works (worms are free; clams cost 5).
- Failed talks still use your turn, and the fish then attacks.

### 8.2 The odds formula
`chance = gift score × (1.08 − 0.78 × fish HP fraction)`, then ×0.5 if Angry, ×0.45 against Earl, capped at 95%.

Gift scores: liked 1.0, beer 0.45, clams 0.39, cig 0.36, worm 0.21, just chatting 0.18, hated 0.

So **hurt fish listen better** (exactly the pitch: "higher fish HP + worse gift = more likely it keeps attacking"). Examples with a liked gift: 30% at full HP, 69% at half HP, 92% at 20% HP. Just chatting tops out under 20%.

### 8.3 How the UI shows the odds
The Talk menu never shows a raw number. Each option gets a plain-language label:

| Label | Chance |
|---|---|
| **No chance** (red) | under 5% |
| **Long shot** (red) | 5–20% |
| **Maybe** | 20–45% |
| **Good odds** (green) | 45–70% |
| **Sure thing** (green) | 70%+ |

The labels are how you find out what a fish wants: open Talk and the gift it likes reads better than the others, and the one it hates reads **No chance**. Its talk lines and calm/angry lines also hint ("A WORM? I am FOOTWEAR.").

**⚑ Claude's call:** the gift set (beer, cig, worm, clams), the Angry state, word labels instead of percentages, the 60% clam payout for a talk-down, and that likes are discovered rather than shown outright.

---

## 9. The enemies

Fish come in tiers, one per zone, getting tougher and ruder as you go. Within a zone each catch has 10% more HP than the last. HP below is at the first catch, after tier scaling. Armour is taken off every hit you land (minimum 1 damage), so multi-hit moves suffer against armoured fish.

### Zone 1 — The Golden Shallows (junk)
| Fish | Type | HP / armour | Likes | Hates | Notable moves |
|---|---|---|---|---|---|
| Old Boot, *Size 13, Bad Attitude* | Crunchy | 14 / 0 | Cig | Worm | Big Stomp (6, inaccurate) |
| Scrubs, *Kitchen Sponge, Retired* | Squishy | 16 / 0 | Beer | Cig | Dishwater Spray (soaks you), Reabsorb (heals) |
| Five-Point Frank, *Small-Time Tough* | Crunchy | 18 / 0 | Clams | Worm | Five-Finger Discount (steals 3 clams), Regrow (heals) |
| Rusty, *Recyclable, Refuses* | Crunchy | 15 / 1 | Beer | — | Lid Flip (6) |
| Wet Sock, *Lost in the Wash* | Slimy | 13 / 0 | Worm | Beer | Stink Cloud (blinds you) |
| **Boss: Five-Point Frank, Reef Boss** | Crunchy | 40 / 0 | Clams | Worm | as above, bigger |

### Zone 2 — The Dusk Reeds (funny talking fish people, they swear)
| Fish | Type | HP / armour | Likes | Hates | Notable moves |
|---|---|---|---|---|---|
| Big Mudflap, *Long-Haul Catfish* | Slimy | 41 / 1 | Beer | Worm | Belly Bump (9), Spit Chaw (blinds) |
| Knuckles McPinch, *Undercard Crustacean* | Crunchy | 43 / 2 | Clams | Beer | One-Two Pinch (2 hits), Guard Up (+4 armour) |
| Dr. Blob, *Life Coach (Unlicensed)* | Squishy | 38 / 1 | Cig | Clams | Passive-Aggressive Lecture (soaks), Self-Care Day (heals 7) |
| Carl from Accounting, *Dead Inside* | Slimy | 41 / 1 | Beer | Cig | Mug Toss (9), Circle Back (drains 1 Nerve) |
| **Boss: Big Mudflap, Union Rep** | Slimy | 65 / 1 | Beer | Worm | as above, bigger |

### Zone 3 — The Toxic Deep (mutants)
| Fish | Type | HP / armour | Likes | Hates | Notable moves |
|---|---|---|---|---|---|
| Radioactive Roy, *Glows in the Dark* | Slimy | 70 / 2 | Worm | Cig | Toxic Drool (burns you), Glow Up (heals 10) |
| Mega Prawn, *Never Skips Claw Day* | Crunchy | 78 / 3 | Clams | Worm | Club Punch (13), Rainbow Combo (3 hits), Flex (Pumped: +50% damage) |
| Kraken Jr., *Grounded, Again* | Squishy | 73 / 2 | Cig | Clams | Tentacle Flurry (3 hits), Ink Spray (blinds), Sulk (does nothing) |
| Chad, *Swole Shark* | Crunchy | 73 / 3 | Beer | Cig | Protein Slam (12), Bro Hug (tangles you: lose a turn), Shaker Break (heals 12) |
| **Boss: Chad, Gym Owner** | Crunchy | 96 / 3 | Beer | Cig | as above, bigger |

### Final — Earl's Hole
| Fish | Type | HP / armour | Likes | Hates | Notable moves |
|---|---|---|---|---|---|
| **One-Eyed Earl, King of the Lake** | Squishy → **Slimy** at half HP | 143 / 3 | Beer | Worm | Fist of the Deep (13), Lure Hypnosis (stuns you), One-Eyed Glare (blinds), Belly Flop (20, 65% aim) |

Earl is the only true "boss" in the rules: he's harder to talk down (×0.45), changes type at half HP, and hits 15% harder in phase 2. The three zone bosses are bigger versions of a zone's fish with a new title.

### Status effects
| Status | On you | On the fish |
|---|---|---|
| Soaked | −15% hit chance | — |
| Blind | −30% hit chance | — |
| Stun / Tangled | Lose your turn | Loses its turn |
| Burn | 3 damage per turn | 4 damage per turn |
| Bleed | — | 3 damage per turn |
| Guard | — | +4 armour |
| Pumped | — | +50% damage |

**⚑ Claude's call:** every fish's personality, type, likes and hates, the zone bosses, and the move list.

---

## 10. Your weapons and moves

You start with Bare Fists. New weapons only come from reward cards (and a lake event), and only one weapon is held at a time. Each weapon has a free move and a Nerve-costing heavy move, plus the free **Knuckle Sandwich** jab (Blunt 4, 95%) on every weapon except fists.

| Weapon | Free move | Heavy move |
|---|---|---|
| Bare Fists | Knuckle Sandwich — Blunt 4, 95% | Haymaker — Blunt 10, 80%, 1 Nerve |
| Beer Bottle | Bottle Bonk — Blunt 6, 92% | Bar Fight — **Sharp** 11, 85%, 1 Nerve |
| Brass Knuckles | Brass Tacks — Blunt 9, 92% | Old One-Two — Blunt 8×2, 88%, 1 Nerve / 2 |
| Nail Bat | Batter Up — Blunt 12, 88% | Nail Ballad — **Sharp** 19, 85%, 2 Nerve, 60% bleed |
| Hook Sword | Gut Hook — Sharp 13, 90% | Reel 'Em In — Sharp 20, 85%, 2 Nerve, 50% stun |
| Flare Gun | Flare Shot — Hot 15, 85% | Signal Fire — Hot 18, 85%, 2 Nerve, always burns 3 turns |
| Dynamite | Short Fuse — Hot 14, 95% | Lake Clearer — Hot 34, 80%, 3 Nerve |

**Damage** = (move power + your Power + Buzz bonus) × type multiplier × random 0.9–1.1 × 1.5 on a crit, minus the fish's armour (minimum 1). Crit chance is 8% plus a bit more for every Aim upgrade.

**Which weapons can show up:** a weapon card only offers something better than what you hold, and only up to a cap per zone (zone 1: up to Brass Knuckles; zone 2: up to Hook Sword; zone 3+: anything).

---

## 11. Allies

You can bring up to two allies. They act after you, before the fish, and appear beside the boat.

| Ally | What it does each turn |
|---|---|
| **Backup Fish** | 65% chance to poke the fish for 2 (+1 every 3 turns). 20% chance to take a fish's attack for you entirely. |
| **The Net Dancer** | 30% chance to tangle the fish in her nets (it loses its next turn). Otherwise 40% chance to fire you up for +1 Nerve. |
| **The Mermaid** | Heals you 3 Guts every turn and tail-slaps the fish for 9 every third turn. |

Backup Fish can show up from the first zone; the other two only from zone 2 on.

**⚑ Claude's call:** what each ally does and the two-ally cap.

---

## 12. Upgrades and how they change combat

### 12.1 Between fights (in-run, lost when you black out)
After every fight: a free heal (`max(4, 15% of max Guts)`, "half a cooler sandwich"), Buzz −30, then **pick 1 of 3 cards** (4 with Stink Bait). Cards flip face-up one by one, the rarest last. At most one weapon card per pick.

| Card | Combat effect |
|---|---|
| New weapon (common/rare/epic by rank) | Swaps your weapon and its moves; the card shows the new moves and their types. |
| Thick Skin | +6 max Guts and heal 6 |
| Forearm Day | +1 Power on every hit (and on counters) |
| Squint | +7% hit chance and a little crit chance ("Helps when drunk") |
| Pot Helmet (rare) | Take 1 less damage from every hit |
| Iron Lungs (rare) | +1 max Nerve (up to 6) and refill |
| Six-Pack / Gas Station Cigs | +3 beers / +3 cigs and +1 Nerve |
| Sunken Wallet | +15 clams (more gift money) |
| Nap in the Boat | Heal half max Guts and sober up (only offered if you're hurt) |
| Graphite Rod / Bigger Bobber | Easier reeling, so more Perfect reels (fish start hurt and stunned); Graphite Rod also gives +1 Power |
| Lures | One-catch-at-a-time fight modifiers (section 2) |
| Band members | Washboard (easier reel), Moonshine Jug (each perfect note heals 1 Guts), Harmonica (+1 Nerve per 4 perfect notes), Fiddle (Perfect reels do double damage) |
| Allies (epic, max 2) | See section 11 |

The Bait Shop Dock (once per zone) sells beer (6 clams), 2 cigs (6), a mystery lure (14) and a 60% nap (12), so clams are both shopping money and gift ammo.

### 12.2 Boat upgrades at Marge's shack (permanent)
When you black out, Marge keeps your gear for the bar tab and half your clams; the other half is banked. You win, you bank everything. Banked clams buy boat upgrades that apply at the start of **every** run:

| Upgrade | Cost | Combat effect |
|---|---|---|
| Bolted-On Cooler | 40 | Start with +2 beers |
| Clamshell Ashtray | 40 | Start with +2 cigs; smoke breaks cost 1 Guts instead of 2 |
| Tackle Box | 50 | Start with a random lure |
| Fish Finder | 60 | See exactly which fish is at each spot, and get a third spot to choose from, so you can pick fights your weapon is good against |
| Rod Rack | 70 | Bigger reel hit ring, more Perfect reels |
| Busted Radio | 80 | Start with a random band member |
| Bass Boat | 150 | +8 max Guts every run |
| Party Barge (needs Bass Boat) | 300 | Backup Fish rides along every run |

Balance targets from the simulator: a fresh boat wins about 22–30% of runs, a fully upgraded boat about 80%.

**⚑ Claude's call:** the story reason for the reset (Marge keeps your gear for the bar tab, but the boat is in your name), the half-clams rule, and every upgrade and price.

---

## 13. Winning, losing and the swear jar

- **K.O.:** the fish sinks, you get its clam payout (more for bigger fish, ×1.6 with the Shiny Spoon) plus **1 clam for every 3 swears** in the swear jar.
- **Talked down:** the fish swims off, you get 60% of its minimum payout.
- **Blacked out:** the screen tips over, your eyelids close, Marge's voice drifts in, and the Bait Shack Gazette runs a headline about you, with a photo of the fish that did it.

Every swear is bleeped in both text and audio (censor bars plus a 1 kHz bleep).

**⚑ Claude's call:** the swear jar paying out clams, and the bleep style.

---

## 14. Things worth deciding (quick list of the ⚑ items)

1. The type triangle (Blunt/Sharp/Hot vs Crunchy/Squishy/Slimy) and Earl's mid-fight type change.
2. Enemy intent previews and Brace/counter.
3. Guts / Buzz / Nerve naming and numbers; Hammered stumble; Butt Flick.
4. Talk: the four gifts, Angry state, word labels instead of percentages, likes discovered rather than listed.
5. Reel quality affecting the fight's opening.
6. Ally behaviour and the two-ally cap.
7. Marge's bar-tab reason for the reset, half clams banked on a loss, the boat upgrade list and prices.
8. The swear jar.

Small UI gaps noticed while writing this, in case they matter: the fish's HP has no number (bar only), move buttons show base damage rather than damage after type and armour, and a fish's likes are never written down anywhere (no bestiary), so you have to remember them between runs.
