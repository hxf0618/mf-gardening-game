// Sunnypatch Garden — synthesized sound effects (WebAudio, no audio files).
// Every effect is a few oscillators / filtered noise bursts made at play time.

let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function audioCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// Call once from the first user gesture so later sounds are allowed.
export function unlockAudio() { audioCtx(); }

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, freq, when = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export function playClick() { tone(660, 0.07, 'triangle', 0.12); }
export function playPlant() {
  noiseBurst(0.12, 0.25, 900);
  tone(180, 0.12, 'sine', 0.2, 0, 90);
}
export function playWater() {
  noiseBurst(0.35, 0.16, 2400);
  tone(520, 0.3, 'sine', 0.05, 0, 300);
}
export function playHarvest() {
  tone(523, 0.1, 'triangle', 0.16);
  tone(659, 0.1, 'triangle', 0.16, 0.09);
  tone(784, 0.16, 'triangle', 0.18, 0.18);
}
export function playCoin() {
  tone(988, 0.09, 'square', 0.07);
  tone(1319, 0.18, 'square', 0.07, 0.08);
}
export function playError() { tone(140, 0.18, 'sawtooth', 0.1, 0, 90); }
export function playHoe() {
  noiseBurst(0.1, 0.22, 700);
  tone(120, 0.1, 'sine', 0.18, 0, 70);
}
export function playDayEnd() {
  tone(392, 0.14, 'triangle', 0.14);
  tone(523, 0.14, 'triangle', 0.14, 0.13);
  tone(659, 0.22, 'triangle', 0.14, 0.26);
}
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.14));
}
