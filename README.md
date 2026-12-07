# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lili09-li/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lili09-li/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Paper Lighthouse** — a complete, original point-and-click game that plays offline in a desktop browser from static files.

Wren, a young cartographer, arrives at a tide-locked lighthouse island at dusk. The lantern is dry, the sea chest is locked, and Old Tam the keeper remembers everything you do. Light the lantern before the tide comes in: find the flint striker in the chest, fill the lantern with oil, and strike a spark.

## What is in the game

- A painted dusk scene: sky, sea, the paper lighthouse and its sweeping beam, drawn entirely in code — no image files, no network requests.
- A character, Wren, who walks to wherever you click, and an NPC, Old Tam, whose dialogue changes as the puzzle progresses.
- Three hotspots that look usable: the Brass Lantern, the Sea Chest, and Old Tam.
- A dialogue line, always visible, with a speaker colour for Wren and for Tam.
- An inventory strip with two objects to start (Brass Key, Oil Flask) and a third, the Flint Striker, found in the chest.
- A short puzzle chain, not guesswork: key → chest → flint, oil → lantern, flint → light. Mouse and keyboard (Tab, Enter, 1–3, Esc, M, R).
- Synthesized sound effects (WebAudio, no audio files) with an M mute toggle.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. No build step, no dependencies.

## Screenshots

The three screenshots in `screenshots/` are real renders of the game's own code, staged with `?shot=start`, `?shot=play` and `?shot=end` (see `shots.json`): the opening, a mid-puzzle moment with the flint striker selected, and the lit lantern at the end.

## Entry

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=brisk-finch-77-9265&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
