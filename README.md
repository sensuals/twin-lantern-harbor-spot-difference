# The Cat Saw It Twice — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sensuals/twin-lantern-harbor-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sensuals/twin-lantern-harbor-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that plays offline in a desktop
browser. Two near-identical harbor scenes sit side by side; find every hidden
difference before the lantern timer burns down.

## Play

Serve the folder with any static server and open `game/index.html`, or:

```sh
node serve.ts
# open http://localhost:8080
```

No network requests, no build step, no dependencies.

## How it plays

- Four hand-drawn scenes of rising difficulty: Lantern Harbor (7 differences),
  Night Market (9), Observatory Garden (11), Dawn Bakery (13) — 40 in all,
  and the same cat watches from every scene.
- Click either panel to mark a difference. A wrong click costs 5 seconds.
- Three hints per scene pulse a ring around one remaining difference.
- Hold Shift (or the Lens button) for a magnifier; arrow keys move a keyboard
  cursor and Enter marks, so the whole game plays without a mouse.
- Streaks build a combo multiplier; finishing fast earns up to three stars.
- Sound is synthesized live with WebAudio. Best scores persist in localStorage.

## Layout

- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the vendored make.fun library.
- `game/` — the static game. Source is split one job per file under
  `game/src/` (scenes, scene art, differences, game state, rendering, HUD,
  audio, input, screenshot states).
- `screenshots/` — real renders of the game, cover first.
- `vendor/makefun-game.ts` — the kit library, unchanged.

Built for the make.fun competition
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
MIT licensed.
