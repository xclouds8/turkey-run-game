# Turkey Run: Escape the Farm

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/xclouds8/turkey-run-game/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/xclouds8/turkey-run-game/reward.svg)](https://make.fun/c/turkey-run-game-01)

A turkey escape game for [make.fun's turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01): you are the turkey, Thanksgiving is coming, and the farmer is already up. Run the farmyard, slip past the ovens in the kitchen, dodge the carving knives, and reach the FREEDOM gate — or become dinner.

## How to play

- **Move:** WASD / arrow keys, or click anywhere to run there
- **Dash:** Shift or Space (short burst, then a cooldown)
- **Hide:** hold H behind a hay bale — the farmer loses your scent
- **Goal:** grab corn for points, reach the FREEDOM gate to clear a stage
- **Stages:** 1 · The Farmyard → 2 · The Kitchen (ovens, faster knives, two farmers)
- **Lives:** 3 hearts. Ovens and knives cost one each. If the farmer catches you, it's over.
- **Restart:** R, or click on the end screen. M mutes, P pauses.

## What it is

A complete 2D canvas game in vanilla JavaScript — no engine, no libraries, no network requests, no external files of any kind. Every sprite is drawn in code; every sound is synthesized live with WebAudio.

- `game/src/main.js` — game loop, states (title → run → caught / escaped) and the deterministic screenshot mode (`?shot=start|play|kitchen|end|caught&seed=N`)
- `game/src/turkey.js` — the player: movement, dash, hiding, and its drawn art
- `game/src/farmer.js` — the farmer AI: patrol → chase → search, with a vision cone, hay-blocked sight and cornering speed
- `game/src/obstacles.js` — ovens, falling and sliding carving knives, hay bales, corn, the freedom gate
- `game/src/stages.js` — farmyard and kitchen layouts, seeded
- `game/src/hud.js` — score, distance, lives, stage ribbon, dash meter, alerts
- `game/src/render.js` — the farmyard, the kitchen, the title and end screens
- `game/src/audio.js` — synthesized gobbles, alarms and a banjo-ish loop
- `game/src/input.js` — keyboard + mouse, one intent object per frame
- `game/src/config.js` — every tuning number in one place
- `game/src/random.js` — seeded RNG and small geometry helpers

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop browser, keyboard and mouse ready. To hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts` library. It runs twice and writes the same bytes both times.

## License

MIT — see [LICENSE](LICENSE).
