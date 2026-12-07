# The Last Train from Emberwick

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/j2xxx/last-train-from-emberwick/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/j2xxx/last-train-from-emberwick/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure game, built for make.fun's
"Make the best point and click game" bounty ($100 in USDC).
Entry: https://make.fun/bounty/best-point-and-click-game-20261206-2000

## The game

You are Wren, a traveller stranded at Emberwick — a tiny countryside station
where the last train leaves at midnight. Your ticket is torn in half, and
Conductor Bram won't let you board on half a ticket.

Explore one richly painted scene — a lamplit platform at dusk, with a
shuttered ticket booth, a brass-bound trunk and a glowing departure board —
talk to the conductor, and solve a three-step puzzle to make your ticket
whole and catch the last train.

**Originality:** the story, characters, art and sounds are original and made
for this game. The two painted scenes were generated for this entry; the
dialogue, puzzle and interface are hand-written. Nothing is copied from a
commercial game.

## How to play

- **Mouse:** click a glowing hotspot to explore it or talk. Click an item in
  your inventory to pick it up, then click something in the scene to use it.
- **Keyboard:** `1`–`3` select an inventory item, `Esc` puts it away,
  `Enter`/`Space` finishes a dialogue line, `R` restarts, `?` shows help.
- **Sounds** are synthesized live with WebAudio (clicks, chimes, a whistle
  on winning) — no audio files. Toggle with the speaker button.

## The puzzle

1. **Talk to Conductor Bram** — your ticket is torn, and his punch is locked
   in the old trunk.
2. **Select the Brass Key** in your inventory, then click the **Old Trunk** —
   inside is the conductor's Ticket Punch.
3. **Select the Ticket Punch, then click the Torn Ticket** in your inventory
   — two neat holes, and the ticket is whole again.
4. **Select the Punched Ticket, then click Conductor Bram** — all aboard!

The objective line at the top always tells you the next step, and the
departure board changes to NOW BOARDING when you win.

## What's in the screenshots

1. `1-start.jpg` — the opening scene: painted station, Conductor Bram, three
   glowing hotspots, his opening line, and the inventory strip (Brass Key,
   Torn Ticket).
2. `2-trunk.jpg` — the trunk opened with the key; the Ticket Punch joins
   your inventory.
3. `3-conductor.jpg` — the punch used on the ticket, played live: the Ticket
   Punch on the Torn Ticket, the Punched Ticket in the inventory, and Bram's
   reaction — "A whole ticket, is it? Let me see it, then."
4. `4-ending.jpg` — the ending: the last train arrives, doors open, golden
   light on the platform.

All four are real renders of the game's own code in a desktop browser
(`?shot=start|trunk|conductor|end` poses the same states you can reach by
playing).

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open `game/index.html` in desktop Chrome (served over HTTP) and play — no
network request, no build step. Or hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output dir and writes `dossier.json` with the vendored make.fun library.
- `game/index.html`, `game/src/style.css`, `game/src/main.js` — the game.
- `game/assets/` — the two painted scenes and Bram's portrait.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `screenshots/` — 4 real renders of the game.
- `serve.ts` — a tiny static server for local playtesting (dev convenience).
