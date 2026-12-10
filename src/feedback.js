// Vibração + som. No iPhone (iOS 18+) a vibração usa o truque do <input switch>,
// porque o Safari não suporta navigator.vibrate.
let label = null;
function iosTick() {
  if (!label) {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.id = '__haptic';
    input.style.display = 'none';
    label = document.createElement('label');
    label.htmlFor = '__haptic';
    label.style.display = 'none';
    document.body.append(input, label);
  }
  label.click();
}

export function haptic(kind = 'tap') {
  try {
    if (navigator.vibrate) navigator.vibrate(kind === 'error' ? [30, 60, 30] : kind === 'success' ? 15 : 8);
    else iosTick();
  } catch (e) { /* ignora */ }
}

let ctx = null;
function audio() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, start, dur, gain = 0.06, type = 'sine') {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t = a.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export function sound(kind) {
  try {
    if (kind === 'success') { tone(880, 0, 0.12); tone(1320, 0.06, 0.16, 0.04); }
    else if (kind === 'error') { tone(220, 0, 0.18, 0.06, 'triangle'); }
    else if (kind === 'finish') { tone(660, 0, 0.15); tone(880, 0.12, 0.15); tone(1320, 0.24, 0.25); }
  } catch (e) { /* ignora */ }
}

export function feedback(kind, settings) {
  if (settings?.haptics !== false) haptic(kind);
  if (settings?.sound) sound(kind);
}
