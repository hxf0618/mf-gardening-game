// Sunnypatch Garden — staged scenes for screenshots (?shot=<name>).
// Each scene builds a fixed game state so the screenshots are real renders
// of the game's own code, identical on every run.

import { newGame } from './state.js';

function plant(state, col, row, cropId, growth, watered) {
  const plot = state.plots[row * 6 + col];
  plot.tilled = true;
  plot.crop = cropId;
  plot.growth = growth;
  plot.watered = watered;
}

function till(state, col, row, watered) {
  const plot = state.plots[row * 6 + col];
  plot.tilled = true;
  plot.watered = watered;
}

export function shotState(name) {
  if (name === 'start') {
    const s = newGame();
    s.started = false;
    till(s, 0, 0, false);
    till(s, 1, 0, false);
    till(s, 2, 0, false);
    till(s, 3, 0, true);
    plant(s, 4, 0, 'lettuce', 0, true);
    plant(s, 5, 0, 'carrot', 1, true);
    s.tool = 'water';
    s.message = 'Welcome to Sunnypatch! Hoe a bed, plant a seed, water it daily.';
    return s;
  }

  if (name === 'play') {
    // Cover: mid-summer, every crop at a different stage, can in hand.
    const s = newGame();
    s.started = true;
    s.day = 9;
    s.weather = 'sunny';
    s.coins = 132;
    s.seeds = { lettuce: 3, carrot: 5, sunflower: 4, tomato: 2, pumpkin: 1 };
    s.crates = { lettuce: 2, carrot: 1, sunflower: 0, tomato: 3, pumpkin: 0 };
    s.harvestedTotal = 11;
    s.earnedTotal = 96;
    s.tool = 'water';
    s.hover = 9; // a tomato bed, about to be watered
    plant(s, 0, 0, 'lettuce', 0, true);
    plant(s, 1, 0, 'lettuce', 1, true);
    plant(s, 2, 0, 'carrot', 1, true);
    plant(s, 3, 0, 'carrot', 2, true);
    plant(s, 4, 0, 'sunflower', 1, true);
    plant(s, 5, 0, 'sunflower', 2, true);
    plant(s, 0, 1, 'tomato', 1, true);
    plant(s, 1, 1, 'tomato', 2, true);
    plant(s, 2, 1, 'tomato', 3, true);
    plant(s, 3, 1, 'pumpkin', 2, true);
    plant(s, 4, 1, 'pumpkin', 3, false);
    plant(s, 5, 1, 'pumpkin', 4, true);
    till(s, 0, 2, true);
    till(s, 1, 2, false);
    plant(s, 2, 2, 'carrot', 0, true);
    plant(s, 3, 2, 'sunflower', 0, false);
    plant(s, 4, 2, 'tomato', 0, true);
    s.plots[2 * 6 + 5].tilled = true;
    s.plots[2 * 6 + 5].weed = true;
    plant(s, 0, 3, 'lettuce', 1, false);
    plant(s, 1, 3, 'carrot', 2, true);
    plant(s, 2, 3, 'tomato', 3, true);
    plant(s, 3, 3, 'pumpkin', 1, true);
    till(s, 4, 3, false);
    till(s, 5, 3, false);
    s.justWatered = 9;
    s.message = 'Summer Day 9 — water the tomatoes, the pumpkins are almost ripe!';
    s.log = [
      'Day 9 — Summer. A quiet morning.',
      'Sold 4 crates at the market for 41c.',
      'Rain waters every bed today.',
    ];
    return s;
  }

  if (name === 'harvest') {
    // Late autumn: a full garden, crates piled high, goal nearly met.
    const s = newGame();
    s.started = true;
    s.day = 20;
    s.weather = 'cloudy';
    s.coins = 486;
    s.seeds = { lettuce: 1, carrot: 2, sunflower: 0, tomato: 1, pumpkin: 2 };
    s.crates = { lettuce: 3, carrot: 4, sunflower: 2, tomato: 5, pumpkin: 3 };
    s.harvestedTotal = 34;
    s.earnedTotal = 412;
    s.tool = 'harvest';
    s.hover = 16;
    plant(s, 0, 0, 'pumpkin', 4, true);
    plant(s, 1, 0, 'pumpkin', 4, true);
    plant(s, 2, 0, 'pumpkin', 3, true);
    plant(s, 3, 0, 'tomato', 3, true);
    plant(s, 4, 0, 'tomato', 3, true);
    plant(s, 5, 0, 'carrot', 2, true);
    plant(s, 0, 1, 'tomato', 3, false);
    plant(s, 1, 1, 'tomato', 2, true);
    plant(s, 2, 1, 'carrot', 2, true);
    plant(s, 3, 1, 'sunflower', 2, true);
    plant(s, 4, 1, 'pumpkin', 4, true);
    plant(s, 5, 1, 'pumpkin', 2, false);
    plant(s, 0, 2, 'lettuce', 1, true);
    plant(s, 1, 2, 'carrot', 1, true);
    plant(s, 2, 2, 'tomato', 3, true);
    plant(s, 3, 2, 'pumpkin', 4, true);
    till(s, 4, 2, false);
    till(s, 5, 2, true);
    plant(s, 0, 3, 'pumpkin', 3, true);
    plant(s, 1, 3, 'tomato', 3, true);
    plant(s, 2, 3, 'carrot', 2, false);
    plant(s, 3, 3, 'sunflower', 1, true);
    till(s, 4, 3, true);
    till(s, 5, 3, false);
    s.justHarvested = 16;
    s.message = 'Autumn Day 20 — pumpkins are ripe! Pick them before the season ends.';
    s.log = [
      'Day 20 — Autumn. 3 crops grew; rain waters every bed today.',
      'Sold 6 crates at the market for 88c.',
      'Pumpkin season! Autumn doubles pumpkin prices.',
    ];
    return s;
  }

  return null;
}
