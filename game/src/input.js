// Sunnypatch Garden — mouse and keyboard input.
// Clicks are resolved in priority order: top-bar buttons, toolbar, garden.

import { CROP_ORDER, TOOLS } from './config.js';
import { useToolOnPlot, buySeed, sellCrates, endDay, newGame } from './state.js';
import {
  plotIndexAt, buttonRects, toolbarToolRect, toolbarSeedRect, seedBuyRect,
} from './render.js';
import {
  playClick, playPlant, playWater, playHarvest, playCoin, playError,
  playHoe, playDayEnd, toggleMute, unlockAudio,
} from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function soundFor(result) {
  if (result === 'plant') playPlant();
  else if (result === 'water') playWater();
  else if (result === 'harvest') playHarvest();
  else if (result === 'coin') playCoin();
  else if (result === 'hoe') playHoe();
  else if (result === 'day') playDayEnd();
  else if (result === 'error') playError();
  else playClick();
}

export function attachInput(canvas, state, toCanvas) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toCanvas(ev);
    state.hover = plotIndexAt(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => { state.hover = -1; });

  canvas.addEventListener('pointerdown', (ev) => {
    unlockAudio();
    const p = toCanvas(ev);
    handleClick(state, p.x, p.y);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const key = ev.key.toLowerCase();
    if (!state.started) {
      if (key === 'enter' || key === ' ') { state.started = true; playClick(); }
      return;
    }
    if (state.over) {
      if (key === 'r') Object.assign(state, newGame(), { started: true });
      return;
    }
    if (key === '1') { state.tool = 'hoe'; playClick(); }
    else if (key === '2') { state.tool = 'water'; playClick(); }
    else if (key === '3') { state.tool = 'harvest'; playClick(); }
    else if (key >= '4' && key <= '8') {
      const crop = CROP_ORDER[Number(key) - 4];
      if (crop) { state.tool = crop; state.selectedSeed = crop; playClick(); }
    } else if (key === ' ' || key === 'enter') {
      ev.preventDefault();
      soundFor(endDay(state));
    } else if (key === 's') {
      soundFor(sellCrates(state));
    } else if (key === 'm') {
      toggleMute();
    }
  });
}

export function handleClick(state, x, y) {
  if (!state.started) {
    // Title overlay's Start button.
    if (x >= 520 && x < 760 && y >= 520 && y < 568) {
      state.started = true;
      playClick();
    }
    return;
  }
  if (state.over) {
    if (x >= 520 && x < 760 && y >= 420 && y < 468) {
      Object.assign(state, newGame(), { started: true });
      playClick();
    }
    return;
  }

  const btns = buttonRects();
  if (inside(x, y, btns.endDay)) { soundFor(endDay(state)); return; }
  if (inside(x, y, btns.sell)) { soundFor(sellCrates(state)); return; }
  if (inside(x, y, btns.mute)) { toggleMute(); playClick(); return; }

  for (let i = 0; i < 3; i++) {
    if (inside(x, y, toolbarToolRect(i))) {
      state.tool = ['hoe', 'water', 'harvest'][i];
      playClick();
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (inside(x, y, seedBuyRect(i))) {
      soundFor(buySeed(state, CROP_ORDER[i]));
      return;
    }
    if (inside(x, y, toolbarSeedRect(i))) {
      state.tool = CROP_ORDER[i];
      state.selectedSeed = CROP_ORDER[i];
      playClick();
      return;
    }
  }

  const index = plotIndexAt(x, y);
  if (index >= 0) {
    soundFor(useToolOnPlot(state, index));
  }
}
