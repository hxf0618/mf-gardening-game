# mf-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hxf0618/mf-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hxf0618/mf-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunnypatch Garden** — an original tiny gardening game. Hoe 24 beds, plant five crops on different schedules, water them every day, pick ripe crops into crates and sell at the market. Each crop has a favourite season that doubles its price, rain waters every bed for free, and weeds sneak in overnight. Bank 600 coins by the end of Day 24 to win.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests — every script and sound is a file under `game/`. `main.ts` at the repository root hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Play

- **Hoe (1)** — till grass into a bed, clear weeds.
- **Watering Can (2)** — water a bed; watered crops grow overnight.
- **Harvest Basket (3)** — pick ripe crops into crates.
- **Seeds (4–8)** — Lettuce, Carrot, Sunflower, Tomato, Pumpkin; click a seed row to plant it, Buy to stock up.
- **Space / End Day** — grow the watered crops, roll tomorrow's weather, maybe rain.
- **S** — sell all crates at the market. **M** — mute.

Seasons run 8 days each (Spring → Summer → Autumn). Plant each crop in its favourite season to sell for double: Lettuce and Carrot love Spring, Sunflower and Tomato love Summer, Pumpkin loves Autumn.

## How it works

Plain canvas 2D, no libraries. `game/src/config.js` holds the tuning (crops, seasons, prices), `state.js` the rules (planting, growth, weather, selling), `render.js` the drawing (beds, four growth stages per crop, the gardener with the tool in hand, season calendar), `input.js` mouse and keyboard, `audio.js` synthesized WebAudio effects, `shots.js` the staged screenshot scenes, `main.js` the loop. Sounds are synthesized live; there are no copied assets.

## Screenshots

`1-garden` — Summer Day 9: every crop at a different stage, watering can in hand. `2-start` — title screen over a fresh garden. `3-harvest` — Autumn Day 20: ripe pumpkins, crates piled high, goal nearly met.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rgp2h1ss&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
