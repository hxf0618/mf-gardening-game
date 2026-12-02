// Sunnypatch Garden — game state and rules.
// A plot is grass until hoed, then tilled soil. Crops grow one step per day
// they were watered (rain waters every plot for free). Harvests go into
// crates; selling crates is where the coins come from.

import {
  CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, GOAL_COINS, START_COINS,
  TOTAL_DAYS, WEATHERS, seasonOfDay, sellValue, mulberry32,
} from './config.js';

export function emptyPlot() {
  return { tilled: false, watered: false, weed: false, crop: null, growth: 0 };
}

export function newGame() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    day: 1,
    coins: START_COINS,
    weather: 'sunny',
    tool: 'water',
    selectedSeed: 'tomato',
    seeds: { lettuce: 4, carrot: 4, sunflower: 2, tomato: 3, pumpkin: 1 },
    crates: { lettuce: 0, carrot: 0, sunflower: 0, tomato: 0, pumpkin: 0 },
    harvestedTotal: 0,
    earnedTotal: 0,
    plots,
    hover: -1,
    message: 'Welcome to Sunnypatch! Hoe a bed, plant a seed, water it daily.',
    log: ['Day 1 — Spring sunshine. The soil is waiting.'],
    floaters: [],
    over: false,
    won: false,
    started: false,
    justPlanted: -1,
    justWatered: -1,
    justHarvested: -1,
  };
}

export function plotAt(state, col, row) {
  return state.plots[row * GRID_COLS + col];
}

export function cratesValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += state.crates[id] * sellValue(id, state.day);
  return total;
}

export function totalWealth(state) {
  return state.coins + cratesValue(state);
}

export function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || '#2e7d32', life: 1 });
}

export function say(state, text) {
  state.message = text;
  state.log.unshift(text);
  if (state.log.length > 4) state.log.length = 4;
}

function plotCenter(col, row) {
  // Matches render.js garden geometry.
  const x0 = 208, y0 = 100, w = 126, h = 132, gap = 10;
  return { x: x0 + col * (w + gap) + w / 2, y: y0 + row * (h + gap) + h / 2 };
}

export function useToolOnPlot(state, index) {
  if (state.over) return;
  const plot = state.plots[index];
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  const c = plotCenter(col, row);
  state.justPlanted = -1;
  state.justWatered = -1;
  state.justHarvested = -1;

  if (state.tool === 'hoe') {
    if (plot.weed) {
      plot.weed = false;
      say(state, 'Weed cleared. The bed breathes again.');
      return 'hoe';
    }
    if (!plot.tilled) {
      plot.tilled = true;
      say(state, 'Bed tilled — ready for seeds.');
      return 'hoe';
    }
    say(state, 'Already tilled. Plant a seed or water it.');
    return 'error';
  }

  if (state.tool === 'water') {
    if (!plot.tilled) { say(state, 'Hoe the grass first, then water.'); return 'error'; }
    if (plot.watered) { say(state, 'Already watered today.'); return 'error'; }
    plot.watered = true;
    state.justWatered = index;
    addFloater(state, c.x, c.y - 30, '💧', '#2f80ed');
    say(state, plot.crop ? `Watered the ${CROPS[plot.crop].name}. It will grow tonight.` : 'Bed watered.');
    return 'water';
  }

  if (state.tool === 'harvest') {
    if (!plot.crop) { say(state, 'Nothing to pick here.'); return 'error'; }
    const crop = CROPS[plot.crop];
    if (plot.growth < crop.growDays) {
      say(state, `${crop.name} is not ripe yet — ${plot.growth}/${crop.growDays} days grown.`);
      return 'error';
    }
    state.crates[plot.crop] += 1;
    state.harvestedTotal += 1;
    state.justHarvested = index;
    addFloater(state, c.x, c.y - 30, `+1 ${crop.name}`, '#b26a00');
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    say(state, `${crop.name} picked into a crate. Sell crates when the price is right.`);
    return 'harvest';
  }

  // A seed is the active "tool": state.tool holds a crop id.
  const crop = CROPS[state.tool];
  if (crop) {
    if (!plot.tilled) { say(state, 'Hoe the bed first, then plant.'); return 'error'; }
    if (plot.crop) { say(state, 'Something already grows here.'); return 'error'; }
    if (plot.weed) { say(state, 'Clear the weed with the hoe first.'); return 'error'; }
    if ((state.seeds[crop.id] || 0) <= 0) {
      say(state, `Out of ${crop.name} seeds — buy more in the seed shop.`);
      return 'error';
    }
    state.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.growth = 0;
    state.justPlanted = index;
    addFloater(state, c.x, c.y - 30, crop.name, '#2e7d32');
    say(state, `${crop.name} planted. Water it every day to grow.`);
    return 'plant';
  }
  return 'error';
}

export function buySeed(state, cropId) {
  if (state.over) return false;
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    say(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`);
    return 'error';
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedPrice}c.`);
  return 'coin';
}

export function sellCrates(state) {
  if (state.over) return 'error';
  const value = cratesValue(state);
  if (value <= 0) { say(state, 'No crates to sell yet — harvest something ripe.'); return 'error'; }
  const count = CROP_ORDER.reduce((n, id) => n + state.crates[id], 0);
  for (const id of CROP_ORDER) state.crates[id] = 0;
  state.coins += value;
  state.earnedTotal += value;
  say(state, `Sold ${count} crate${count > 1 ? 's' : ''} at the market for ${value}c.`);
  return 'coin';
}

function rollWeather(rng) {
  const r = rng();
  if (r < 0.15) return 'rainy';
  if (r < 0.4) return 'cloudy';
  return 'sunny';
}

export function endDay(state) {
  if (state.over) return 'error';
  const rain = WEATHERS[state.weather].rain;
  let grown = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      if ((plot.watered || rain) && plot.growth < crop.growDays) {
        plot.growth += 1;
        grown += 1;
      }
    }
    plot.watered = false;
  }
  // Weeds sneak onto empty tilled beds overnight.
  const rng = mulberry32(state.day * 7919 + 13);
  let weeds = 0;
  for (const plot of state.plots) {
    if (plot.tilled && !plot.crop && !plot.weed && rng() < 0.08 && weeds < 2) {
      plot.weed = true;
      weeds += 1;
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = totalWealth(state) >= GOAL_COINS;
    say(state, state.won
      ? `Harvest season ends — ${totalWealth(state)}c banked. Sunnypatch thrives!`
      : `Harvest season ends at ${totalWealth(state)}c — short of the ${GOAL_COINS}c goal.`);
    return 'day';
  }
  state.weather = rollWeather(mulberry32(state.day * 104729 + 7));
  const season = seasonOfDay(state.day);
  const bits = [];
  if (grown > 0) bits.push(`${grown} crop${grown > 1 ? 's' : ''} grew`);
  if (weeds > 0) bits.push(`${weeds} weed${weeds > 1 ? 's' : ''} sprouted — hoe them`);
  if (state.weather === 'rainy') bits.push('rain waters every bed today');
  say(state, `Day ${state.day} — ${season}. ${bits.join('; ') || 'A quiet morning.'}`);
  return 'day';
}
