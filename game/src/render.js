// Sunnypatch Garden — all canvas drawing.
// One 1280x800 canvas, flat colours, procedural plants: every crop is
// recognisable at each of its four growth stages.

import {
  VIEW_W, VIEW_H, CROPS, CROP_ORDER, TOOLS, SEASONS, DAYS_PER_SEASON,
  GOAL_COINS, TOTAL_DAYS, seasonOfDay, seasonIndexOfDay, sellValue,
} from './config.js';
import { cratesValue, totalWealth } from './state.js';

export const GARDEN = { x0: 208, y0: 100, w: 126, h: 132, gap: 10, cols: 6, rows: 4 };
export const TOOLBAR = { x: 8, y: 72, w: 188 };
export const PANEL = { x: 1030, y: 72, w: 242 };

export function plotRect(col, row) {
  return {
    x: GARDEN.x0 + col * (GARDEN.w + GARDEN.gap),
    y: GARDEN.y0 + row * (GARDEN.h + GARDEN.gap),
    w: GARDEN.w,
    h: GARDEN.h,
  };
}

export function plotIndexAt(px, py) {
  for (let r = 0; r < GARDEN.rows; r++) {
    for (let c = 0; c < GARDEN.cols; c++) {
      const rect = plotRect(c, r);
      if (px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h) {
        return r * GARDEN.cols + c;
      }
    }
  }
  return -1;
}

// Clickable regions, shared with input.js.
export function buttonRects() {
  return {
    endDay: { x: 1052, y: 12, w: 100, h: 40 },
    sell: { x: 944, y: 12, w: 100, h: 40 },
    mute: { x: 1160, y: 12, w: 100, h: 40 },
  };
}

export function toolbarToolRect(i) {
  return { x: TOOLBAR.x, y: TOOLBAR.y + 30 + i * 52, w: TOOLBAR.w, h: 46 };
}

export function toolbarSeedRect(i) {
  return { x: TOOLBAR.x, y: TOOLBAR.y + 236 + i * 62, w: TOOLBAR.w, h: 56 };
}

export function seedBuyRect(i) {
  const r = toolbarSeedRect(i);
  return { x: r.x + r.w - 58, y: r.y + 8, w: 50, h: 40 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, crop, stage, cx, baseY, size) {
  // stage 0 seed, 1 sprout, 2 growing, 3 mature.
  const s = size / 60;
  if (stage === 0) {
    ctx.fillStyle = '#5d4037';
    ellipse(ctx, cx - 8 * s, baseY - 4 * s, 3.5 * s, 2.5 * s);
    ellipse(ctx, cx + 6 * s, baseY - 3 * s, 3.5 * s, 2.5 * s);
    ellipse(ctx, cx, baseY - 8 * s, 3.5 * s, 2.5 * s);
    return;
  }
  const stemH = stage === 1 ? 14 * s : stage === 2 ? 26 * s : 34 * s;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - stemH);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, cx, baseY - stemH, 16 * s, -0.7, crop.leaf);
    leaf(ctx, cx, baseY - stemH, 16 * s, 0.7, crop.leaf);
    return;
  }
  leaf(ctx, cx, baseY - stemH * 0.55, 22 * s, -0.8, crop.leaf);
  leaf(ctx, cx, baseY - stemH * 0.7, 22 * s, 0.8, crop.leaf);
  if (stage === 2) {
    leaf(ctx, cx, baseY - stemH, 18 * s, -0.4, crop.leaf);
    leaf(ctx, cx, baseY - stemH, 18 * s, 0.4, crop.leaf);
    return;
  }
  // Mature: each crop shows its own fruit.
  const topY = baseY - stemH;
  if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, baseY - 12 * s, 24 * s, 14 * s);
    ctx.fillStyle = crop.leaf;
    ellipse(ctx, cx - 12 * s, baseY - 16 * s, 10 * s, 8 * s);
    ellipse(ctx, cx + 12 * s, baseY - 16 * s, 10 * s, 8 * s);
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * s, baseY - 26 * s);
    ctx.lineTo(cx + 9 * s, baseY - 26 * s);
    ctx.lineTo(cx, baseY - 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c85a17';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 6 * s, baseY - 18 * s); ctx.lineTo(cx + 6 * s, baseY - 18 * s);
    ctx.moveTo(cx - 4 * s, baseY - 11 * s); ctx.lineTo(cx + 4 * s, baseY - 11 * s);
    ctx.stroke();
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, topY - 8 * s, 17 * s, 17 * s);
    ctx.fillStyle = '#8a5a00';
    ellipse(ctx, cx, topY - 8 * s, 9 * s, 9 * s);
    ctx.fillStyle = '#fff3b0';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 17 * s, topY - 8 * s + Math.sin(a) * 17 * s, 5 * s, 5 * s);
    }
  } else if (crop.id === 'tomato') {
    leaf(ctx, cx, topY + 4 * s, 20 * s, -0.5, crop.leaf);
    leaf(ctx, cx, topY + 4 * s, 20 * s, 0.5, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx - 11 * s, topY + 2 * s, 9 * s, 9 * s);
    ellipse(ctx, cx + 11 * s, topY - 2 * s, 9 * s, 9 * s);
    ellipse(ctx, cx, topY + 10 * s, 9 * s, 9 * s);
    ctx.fillStyle = '#ff8a7a';
    ellipse(ctx, cx - 13 * s, topY, 3 * s, 3 * s);
    ellipse(ctx, cx + 9 * s, topY - 4 * s, 3 * s, 3 * s);
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, baseY - 12 * s, 26 * s, 19 * s);
    ctx.strokeStyle = '#d35400';
    ctx.lineWidth = 2 * s;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, baseY - 12 * s, 6 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 28 * s);
    ctx.quadraticCurveTo(cx + 6 * s, baseY - 38 * s, cx + 12 * s, baseY - 34 * s);
    ctx.stroke();
  }
}

function drawWateringCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4a90d9';
  rr(ctx, -16 * s, -12 * s, 30 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#3572b0';
  ctx.beginPath();
  ctx.moveTo(14 * s, -6 * s);
  ctx.lineTo(30 * s, 2 * s);
  ctx.lineTo(30 * s, 8 * s);
  ctx.lineTo(14 * s, 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6da3';
  ellipse(ctx, 31 * s, 5 * s, 5 * s, 7 * s);
  ctx.strokeStyle = '#3572b0';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(-16 * s, -2 * s, 10 * s, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawGardener(ctx, state, x, y, time) {
  const bob = Math.sin(time / 500) * 2;
  const s = 1;
  // Legs and boots.
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(x - 12 * s, y - 26 * s + bob, 9 * s, 26 * s);
  ctx.fillRect(x + 3 * s, y - 26 * s - bob, 9 * s, 26 * s);
  // Body: green apron overalls.
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, x - 16 * s, y - 62 * s, 32 * s, 40 * s, 8 * s);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x - 16 * s, y - 34 * s, 32 * s, 5 * s);
  // Arms reaching forward, holding the active tool.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 10 * s, y - 54 * s);
  ctx.lineTo(x + 14 * s, y - 38 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 10 * s, y - 54 * s);
  ctx.lineTo(x + 20 * s, y - 40 * s);
  ctx.stroke();
  // Head with straw hat.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, x, y - 72 * s, 12 * s, 12 * s);
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x, y - 80 * s, 22 * s, 6 * s);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(x - 10 * s, y - 92 * s, 20 * s, 12 * s);
  ctx.fillStyle = '#2e2e2e';
  ellipse(ctx, x - 4 * s, y - 74 * s, 1.6 * s, 2 * s);
  ellipse(ctx, x + 4 * s, y - 74 * s, 1.6 * s, 2 * s);
  // The tool in hand.
  if (state.tool === 'water') {
    drawWateringCan(ctx, x + 34 * s, y - 34 * s, 1, -0.25);
    if (state.hover >= 0) {
      ctx.fillStyle = 'rgba(80,160,255,0.9)';
      for (let i = 0; i < 3; i++) {
        const dy = ((time / 16 + i * 12) % 30);
        ellipse(ctx, x + 64 * s + i * 4, y - 34 * s + dy, 2.5 * s, 4 * s);
      }
    }
  } else if (state.tool === 'hoe') {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(x + 22 * s, y - 44 * s);
    ctx.lineTo(x + 44 * s, y - 78 * s);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(x + 44 * s, y - 78 * s);
    ctx.lineTo(x + 58 * s, y - 66 * s);
    ctx.lineTo(x + 50 * s, y - 60 * s);
    ctx.closePath();
    ctx.fill();
  } else if (state.tool === 'harvest') {
    ctx.fillStyle = '#b07a3a';
    ctx.beginPath();
    ctx.moveTo(x + 18 * s, y - 44 * s);
    ctx.lineTo(x + 52 * s, y - 44 * s);
    ctx.lineTo(x + 47 * s, y - 20 * s);
    ctx.lineTo(x + 23 * s, y - 20 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e23b2e';
    ellipse(ctx, x + 30 * s, y - 46 * s, 6 * s, 6 * s);
    ellipse(ctx, x + 42 * s, y - 46 * s, 6 * s, 6 * s);
  } else if (CROPS[state.tool]) {
    const crop = CROPS[state.tool];
    ctx.fillStyle = '#c9a06a';
    ellipse(ctx, x + 34 * s, y - 30 * s, 13 * s, 9 * s);
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, x + 34 * s, y - 36 * s, 7 * s, 5 * s);
  }
}

function drawPlot(ctx, state, index, time) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  const rect = plotRect(col, row);
  const plot = state.plots[index];
  const hovered = state.hover === index;

  if (!plot.tilled) {
    ctx.fillStyle = hovered ? '#8fce6e' : '#79b657';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.fillStyle = '#5da244';
    for (let i = 0; i < 5; i++) {
      const tx = rect.x + 16 + i * 22;
      ctx.beginPath();
      ctx.moveTo(tx, rect.y + rect.h - 14);
      ctx.lineTo(tx + 4, rect.y + rect.h - 26);
      ctx.lineTo(tx + 8, rect.y + rect.h - 14);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = plot.watered ? '#5a3d24' : '#8a6238';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.strokeStyle = plot.watered ? '#4a3018' : '#74491f';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      const fy = rect.y + (i * rect.h) / 4;
      ctx.beginPath();
      ctx.moveTo(rect.x + 12, fy);
      ctx.lineTo(rect.x + rect.w - 12, fy);
      ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = 'rgba(90,170,255,0.5)';
      ellipse(ctx, rect.x + 24, rect.y + 22, 5, 7);
      ellipse(ctx, rect.x + rect.w - 28, rect.y + 30, 5, 7);
      ellipse(ctx, rect.x + rect.w / 2, rect.y + rect.h - 20, 5, 7);
    }
  }

  if (plot.weed) {
    ctx.strokeStyle = '#1e5c2a';
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const wx = rect.x + 24 + i * 18;
      ctx.beginPath();
      ctx.moveTo(wx, rect.y + rect.h - 30);
      ctx.lineTo(wx + 5, rect.y + rect.h - 58 - (i % 2) * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WEED!', rect.x + rect.w / 2, rect.y + 20);
  } else if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = plot.growth >= crop.growDays ? 3 : plot.growth === 0 ? 0 : plot.growth === 1 ? 1 : 2;
    drawCrop(ctx, crop, stage, rect.x + rect.w / 2, rect.y + rect.h - 22, 60);
    if (stage === 3) {
      const pulse = 1 + Math.sin(time / 300) * 0.04;
      ctx.save();
      ctx.translate(rect.x + rect.w / 2, rect.y + 16);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ RIPE ★', 0, 0);
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${crop.name} ${plot.growth}/${crop.growDays}`, rect.x + rect.w / 2, rect.y + 18);
    }
  } else if (plot.tilled) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
  }

  if (hovered) {
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 4;
    rr(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 10);
    ctx.stroke();
  }
  if (state.justPlanted === index || state.justWatered === index || state.justHarvested === index) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    rr(ctx, rect.x + 5, rect.y + 5, rect.w - 10, rect.h - 10, 9);
    ctx.stroke();
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e5d34';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('☀ Sunnypatch Garden', 14, 40);

  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`🪙 ${state.coins}c`, 300, 40);
  ctx.fillStyle = '#fff';
  ctx.fillText(`Day ${Math.min(state.day, TOTAL_DAYS)}/${TOTAL_DAYS} · ${seasonOfDay(state.day)}`, 420, 40);

  // Season calendar: four chips, eight day-dots each.
  let cx = 600;
  for (let s = 0; s < 4; s++) {
    const cur = seasonIndexOfDay(state.day) === s;
    ctx.fillStyle = cur ? '#ffd23e' : 'rgba(255,255,255,0.16)';
    rr(ctx, cx, 14, 58, 36, 8);
    ctx.fill();
    ctx.fillStyle = cur ? '#2e5d34' : '#fff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASONS[s].slice(0, 3), cx + 29, 28);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const done = dayNum < state.day || (state.over && dayNum <= TOTAL_DAYS);
      ctx.fillStyle = done ? (cur ? '#2e5d34' : '#ffd23e') : 'rgba(255,255,255,0.45)';
      ellipse(ctx, cx + 9 + d * 6, 41, 2.4, 2.4);
    }
    cx += 62;
  }

  const weatherIcon = state.weather === 'rainy' ? '☂ Rainy' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(weatherIcon, 856, 40);

  // Buttons.
  const btns = buttonRects();
  for (const [key, b] of Object.entries(btns)) {
    ctx.fillStyle = key === 'endDay' ? '#ffd23e' : 'rgba(255,255,255,0.18)';
    rr(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.fill();
    ctx.fillStyle = key === 'endDay' ? '#2e5d34' : '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(key === 'endDay' ? 'End Day ⏭' : key === 'sell' ? 'Sell 🧺' : 'Sound ♪', b.x + b.w / 2, b.y + 26);
  }
  ctx.textAlign = 'left';
}

function drawToolbar(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, 668, 14);
  ctx.fill();
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Tools', TOOLBAR.x + 12, TOOLBAR.y + 22);
  const toolIds = ['hoe', 'water', 'harvest'];
  toolIds.forEach((id, i) => {
    const r = toolbarToolRect(i);
    const active = state.tool === id;
    ctx.fillStyle = active ? '#ffd23e' : '#eef3e6';
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.fillStyle = '#2e5d34';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${TOOLS[id].key} · ${TOOLS[id].name}`, r.x + 10, r.y + 20);
    ctx.fillStyle = '#5a6b52';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(TOOLS[id].blurb, r.x + 10, r.y + 37);
  });

  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Seed Shop', TOOLBAR.x + 12, TOOLBAR.y + 228);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = toolbarSeedRect(i);
    const active = state.tool === id;
    ctx.fillStyle = active ? '#ffd23e' : '#eef3e6';
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.fillStyle = '#2e5d34';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`${i + 4} · ${crop.name}`, r.x + 10, r.y + 19);
    const fav = seasonOfDay(state.day) === crop.favourite;
    ctx.fillStyle = fav ? '#b26a00' : '#5a6b52';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`${crop.growDays}d · ${sellValue(id, state.day)}c${fav ? ' ★ ×2' : ''}`, r.x + 10, r.y + 36);
    ctx.fillStyle = '#2e5d34';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[id] || 0}`, r.x + r.w - 66, r.y + 20);
    const buy = seedBuyRect(i);
    ctx.fillStyle = state.coins >= crop.seedPrice ? '#3f7d3a' : '#9aa0a6';
    rr(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.seedPrice}c`, buy.x + buy.w / 2, buy.y + 26);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = '#5a6b52';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Click a tool or seed,', TOOLBAR.x + 12, TOOLBAR.y + 560);
  ctx.fillText('then click a garden bed.', TOOLBAR.x + 12, TOOLBAR.y + 578);
  ctx.fillText('Keys: 1-3 tools, 4-8 seeds,', TOOLBAR.x + 12, TOOLBAR.y + 598);
  ctx.fillText('Space ends the day.', TOOLBAR.x + 12, TOOLBAR.y + 616);
}

function drawPanel(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, 668, 14);
  ctx.fill();
  // Goal progress.
  const wealth = totalWealth(state);
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Goal ${GOAL_COINS}c — ${wealth}c`, PANEL.x + 12, PANEL.y + 22);
  ctx.fillStyle = '#dfe8d8';
  rr(ctx, PANEL.x + 12, PANEL.y + 30, PANEL.w - 24, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, PANEL.x + 12, PANEL.y + 30, Math.max(8, (PANEL.w - 24) * Math.min(1, wealth / GOAL_COINS)), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Harvest Crates 🧺', PANEL.x + 12, PANEL.y + 64);
  let y = PANEL.y + 92;
  let any = false;
  for (const id of CROP_ORDER) {
    const n = state.crates[id] || 0;
    if (n === 0) continue;
    any = true;
    ctx.fillStyle = '#2e2e2e';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`${CROPS[id].name} ×${n}`, PANEL.x + 12, y);
    ctx.textAlign = 'right';
    ctx.fillText(`${n * sellValue(id, state.day)}c`, PANEL.x + PANEL.w - 12, y);
    ctx.textAlign = 'left';
    y += 26;
  }
  if (!any) {
    ctx.fillStyle = '#5a6b52';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('No crates yet — pick ripe crops.', PANEL.x + 12, y);
    y += 26;
  }
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Crates worth: ${cratesValue(state)}c`, PANEL.x + 12, y + 6);
  y += 40;

  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Market — today', PANEL.x + 12, y + 6);
  y += 34;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const fav = seasonOfDay(state.day) === crop.favourite;
    ctx.fillStyle = fav ? '#b26a00' : '#2e2e2e';
    ctx.font = (fav ? 'bold ' : '') + '14px system-ui, sans-serif';
    ctx.fillText(`${crop.name}${fav ? ' ★ ×2' : ''}`, PANEL.x + 12, y);
    ctx.textAlign = 'right';
    ctx.fillText(`${sellValue(id, state.day)}c`, PANEL.x + PANEL.w - 12, y);
    ctx.textAlign = 'left';
    y += 24;
  }
  y += 10;
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Garden Notes', PANEL.x + 12, y + 6);
  y += 32;
  ctx.fillStyle = '#3a3a3a';
  ctx.font = '13px system-ui, sans-serif';
  for (const line of state.log) {
    wrapText(ctx, line, PANEL.x + 12, y, PANEL.w - 24, 17);
    y += 34;
  }
  ctx.fillStyle = '#5a6b52';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Harvested: ${state.harvestedTotal} · Earned: ${state.earnedTotal}c`, PANEL.x + 12, PANEL.y + 640);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawBottomBar(ctx, state, time) {
  ctx.fillStyle = '#2e5d34';
  ctx.fillRect(0, 748, VIEW_W, 52);
  drawGardener(ctx, state, 240, 788, time);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(state.message, 350, 772);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '13px system-ui, sans-serif';
  const toolName = CROPS[state.tool] ? `${CROPS[state.tool].name} seeds` : TOOLS[state.tool].name;
  ctx.fillText(`Holding: ${toolName}  ·  Watered crops grow overnight  ·  Sell crates before the season ends`, 350, 790);
}

function drawOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e1';
  rr(ctx, 340, 150, 600, 440, 18);
  ctx.fill();
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('☀ Sunnypatch Garden', VIEW_W / 2, 220);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#3a3a3a';
  ctx.fillText('A tiny gardening game: hoe, plant, water, harvest, sell.', VIEW_W / 2, 258);
  ctx.textAlign = 'left';
  const lines = [
    '1 · Hoe the grass to open a bed.',
    '2 · Buy seeds, plant them in tilled beds.',
    '3 · Water every day — dry crops do not grow.',
    '4 · Pick ripe crops into crates, sell at the market.',
    `5 · Bank ${GOAL_COINS} coins by the end of Day ${TOTAL_DAYS} to win.`,
    '★ Plant each crop in its favourite season to sell for double.',
    '☂ Rain waters every bed for free. Weeds sneak in overnight — hoe them!',
  ];
  ctx.font = '16px system-ui, sans-serif';
  let y = 300;
  for (const line of lines) {
    ctx.fillText(line, 390, y);
    y += 30;
  }
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, 520, 520, 240, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶ Start gardening', VIEW_W / 2, 551);
  ctx.textAlign = 'left';
}

function drawEndOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e1';
  rr(ctx, 340, 200, 600, 340, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2e5d34';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText(state.won ? '🏆 Harvest Complete!' : '🌧 Season Over', VIEW_W / 2, 280);
  ctx.fillStyle = '#3a3a3a';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(
    state.won
      ? `You banked ${totalWealth(state)} coins — Sunnypatch thrives!`
      : `You banked ${totalWealth(state)} coins, short of ${GOAL_COINS}.`,
    VIEW_W / 2, 326,
  );
  ctx.fillText(`Harvested ${state.harvestedTotal} crops · Earned ${state.earnedTotal}c from sales.`, VIEW_W / 2, 360);
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, 520, 420, 240, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('↻ Play again (R)', VIEW_W / 2, 451);
  ctx.textAlign = 'left';
}

export function render(ctx, state, time) {
  // Sky and lawn.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#bfe8ff');
  sky.addColorStop(0.5, '#dff3c8');
  sky.addColorStop(1, '#cdebb0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#8fce6e';
  ctx.fillRect(196, 64, 834, 684);

  drawTopBar(ctx, state);
  drawToolbar(ctx, state);
  drawPanel(ctx, state);
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i++) drawPlot(ctx, state, i, time);

  // Floating "+1 Tomato" style labels.
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  drawBottomBar(ctx, state, time);
  if (!state.started) drawOverlay(ctx, state);
  else if (state.over) drawEndOverlay(ctx, state);
}
