// Synthesized rink sounds: granite rumble, stone clack, sweep swish, crowd.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  deliver() { tone(90, 0.5, 'sine', 0.12, 55); },
  clack() { tone(1400, 0.09, 'square', 0.05, 700); tone(320, 0.14, 'triangle', 0.09, 180); },
  sweep() { tone(500, 0.16, 'sawtooth', 0.015, 900); },
  score() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.09), i * 130)); },
  blank() { tone(330, 0.3, 'triangle', 0.07, 262); },
};
