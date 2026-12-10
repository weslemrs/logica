// Gerador pseudoaleatório com seed (mesma seed => mesmas questões)
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function makeRng(seed) {
  // embaralha a seed para seeds vizinhas não gerarem questões parecidas
  let h = seed >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16;
  const r = mulberry32(h >>> 0);
  r(); r();
  const api = {
    next: r,
    int: (a, b) => a + Math.floor(r() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(r() * arr.length)],
    chance: (p) => r() < p,
    sign: () => (r() < 0.5 ? -1 : 1),
    nz: (a, b) => { let v = 0; while (v === 0) v = a + Math.floor(r() * (b - a + 1)); return v; },
    shuffle: (arr) => {
      const x = [...arr];
      for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
      return x;
    },
  };
  return api;
}

export const randomSeed = () => (Math.random() * 4294967296) >>> 0;
export const mixSeed = (base, i) => (Math.imul((base ^ (i * 2654435761)) >>> 0, 2246822519) ^ i) >>> 0;

export function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export const dateSeed = (d = new Date()) => hashStr('logica-' + dayKey(d));
