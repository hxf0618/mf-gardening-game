// Sunnypatch Garden — boot and main loop.
// One canvas, one requestAnimationFrame loop: advance floaters, draw the
// garden, and let input.js own every click and key.

import { VIEW_W, VIEW_H } from './config.js';
import { newGame } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  canvas.style.width = `${VIEW_W}px`;
  canvas.style.height = `${VIEW_H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? shotState(shot) || newGame() : newGame();

function toCanvas(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

attachInput(canvas, state, toCanvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const f of state.floaters) {
    f.y -= 34 * dt;
    f.life -= dt * 0.9;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  render(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
