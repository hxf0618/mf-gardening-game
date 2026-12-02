// Sunnypatch Garden — tuning: crops, seasons, weather, economy.
// All numbers are the game's own design: five crops on different schedules,
// each with a favourite season that doubles its sale price.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 8;
export const TOTAL_DAYS = 24; // Spring + Summer + Autumn; Winter is the calendar's fourth chip.
export const GOAL_COINS = 600;
export const START_COINS = 40;

export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Lettuce', seedPrice: 2, sellPrice: 5, growDays: 1,
    favourite: 'Spring', leaf: '#7ec850', fruit: '#a8e063',
    blurb: 'Grows in a day. Quick cash, thin margins.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', seedPrice: 3, sellPrice: 9, growDays: 2,
    favourite: 'Spring', leaf: '#3f9e4d', fruit: '#ff8c2f',
    blurb: 'Two days underground, then a crunchy payoff.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', seedPrice: 5, sellPrice: 13, growDays: 2,
    favourite: 'Summer', leaf: '#4c9a3f', fruit: '#ffd23e',
    blurb: 'Turns its face to the summer sun.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', seedPrice: 6, sellPrice: 17, growDays: 3,
    favourite: 'Summer', leaf: '#2f7d32', fruit: '#e23b2e',
    blurb: 'Three days on the vine. Worth the wait.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 10, sellPrice: 30, growDays: 4,
    favourite: 'Autumn', leaf: '#2e7d32', fruit: '#ff7a1a',
    blurb: 'Slow, heavy, and the autumn star.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'sunflower', 'tomato', 'pumpkin'];

export const TOOLS = {
  hoe: { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till grass, clear weeds.' },
  water: { id: 'water', name: 'Watering Can', key: '2', blurb: 'Water a bed so crops grow.' },
  harvest: { id: 'harvest', name: 'Harvest Basket', key: '3', blurb: 'Pick ripe crops into crates.' },
};

export const WEATHERS = {
  sunny: { id: 'sunny', name: 'Sunny', icon: '☀', rain: false },
  cloudy: { id: 'cloudy', name: 'Cloudy', icon: '☁', rain: false },
  rainy: { id: 'rainy', name: 'Rainy', icon: '☂', rain: true },
};

export const GRID_COLS = 6;
export const GRID_ROWS = 4;

// Season of a 1-based day number (days 1-8 Spring, 9-16 Summer, 17-24 Autumn).
export function seasonOfDay(day) {
  if (day <= 8) return 'Spring';
  if (day <= 16) return 'Summer';
  return 'Autumn';
}

export function seasonIndexOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function sellValue(cropId, day) {
  const crop = CROPS[cropId];
  return seasonOfDay(day) === crop.favourite ? crop.sellPrice * 2 : crop.sellPrice;
}

// Deterministic pseudo-random from a seed (screenshot scenes stay identical).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
