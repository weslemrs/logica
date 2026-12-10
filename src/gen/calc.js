import { num } from './util.js';
import { n, poly, sub, sup, MINUS } from '../format.js';

const sgn = (v) => (v < 0 ? ` ${MINUS} ${Math.abs(v)}` : ` + ${v}`);

// Nível 1 — soma e subtração
function addSub(r, d) {
  const R = [[2, 20], [10, 99], [100, 999]][d - 1];
  const R2 = [[2, 20], [10, 99], [20, 999]][d - 1];
  if (r.chance(0.5)) {
    const a = r.int(...R), b = r.int(...R2);
    return num(`${a} + ${b}`, a + b);
  }
  const ans = r.int(...R), b = r.int(...R2);
  return num(`${ans + b} ${MINUS} ${b}`, ans);
}

// Nível 2 — multiplicação e divisão (resposta primeiro)
function mulDiv(r, d) {
  let a, b;
  if (d === 1) { a = r.int(2, 9); b = r.int(2, 10); }
  else if (d === 2) { a = r.int(12, 99); b = r.int(2, 9); }
  else { a = r.int(11, 35); b = r.int(11, 25); }
  if (r.chance(0.55)) return num(`${a} × ${b}`, a * b);
  return num(`${a * b} ÷ ${b}`, a);
}

// Nível 3 — equações e funções de 1º grau
function firstDegree(r, d) {
  const ask = 'x = ?';
  if (d === 1) {
    const x = r.int(1, 12);
    const t = r.int(0, 2);
    if (t === 0) { const a = r.int(2, 9); return num(`${a}x = ${a * x}`, x, { ask }); }
    if (t === 1) { const b = r.int(1, 20); return num(`x + ${b} = ${x + b}`, x, { ask }); }
    const b = r.int(1, 20); return num(`x ${MINUS} ${b} = ${n(x - b)}`, x, { ask });
  }
  if (d === 2) {
    const x = r.nz(-10, 10), a = r.nz(-9, 9), b = r.nz(-20, 20);
    const lhs = poly([[a, 1], [b, 0]]);
    return num(`${lhs} = ${n(a * x + b)}`, x, { ask, neg: true });
  }
  const t = r.int(0, 2);
  if (t === 0) {
    const x = r.nz(-9, 9); let a = r.nz(-9, 9), c = r.nz(-9, 9);
    if (a === c) c = a + 1 || 2;
    const b = r.int(-15, 15), e = a * x + b - c * x;
    return num(`${poly([[a, 1], [b, 0]])} = ${poly([[c, 1], [e, 0]])}`, x, { ask, neg: true });
  }
  if (t === 1) {
    const a = r.nz(-9, 9), b = r.int(-20, 20), k = r.int(-6, 6);
    return num(`f(x) = ${poly([[a, 1], [b, 0]])}`, a * k + b, { ask: `f(${n(k)}) = ?`, neg: true, explain: `${n(a)}·${n(k)}${sgn(b)}` });
  }
  const x = r.nz(-9, 9), a = r.nz(-6, 6), b = -a * x;
  return num(`f(x) = ${poly([[a, 1], [b, 0]])}`, x, { ask: 'Raiz de f: x = ?', neg: true });
}

// Nível 4 — equações e funções de 2º grau (raízes primeiro)
function secondDegree(r, d) {
  if (d <= 2) {
    const r1 = d === 1 ? r.int(1, 9) : r.int(-9, 9);
    const r2 = d === 1 ? r.int(1, 9) : r.int(-9, 9);
    const a = d === 1 ? 1 : r.pick([1, 1, 2, 3]);
    const b = -a * (r1 + r2), c = a * r1 * r2;
    const big = Math.max(r1, r2), small = Math.min(r1, r2);
    const wantBig = r.chance(0.5) || r1 === r2;
    return num(`${poly([[a, 2], [b, 1], [c, 0]])} = 0`, wantBig ? big : small, {
      ask: r1 === r2 ? 'Raiz (dupla) = ?' : wantBig ? 'Maior raiz = ?' : 'Menor raiz = ?',
      neg: d > 1,
      explain: `Raízes: ${n(small)} e ${n(big)}`,
    });
  }
  const t = r.int(0, 2);
  const a = r.nz(-3, 3);
  if (t === 0) { // x do vértice inteiro
    const xv = r.int(-6, 6), b = -2 * a * xv, c = r.int(-10, 10);
    return num(`f(x) = ${poly([[a, 2], [b, 1], [c, 0]])}`, xv, { ask: 'x do vértice = ?', neg: true, explain: `xᵥ = −b/2a` });
  }
  const b = r.int(-9, 9), c = r.int(-12, 12);
  if (t === 1) {
    return num(`${poly([[a, 2], [b, 1], [c, 0]])} = 0`, b * b - 4 * a * c, { ask: 'Δ = ?', neg: true, explain: `Δ = b² − 4ac` });
  }
  const k = r.int(-4, 4);
  return num(`f(x) = ${poly([[a, 2], [b, 1], [c, 0]])}`, a * k * k + b * k + c, { ask: `f(${n(k)}) = ?`, neg: true });
}

// Nível 5 — integrais definidas de polinômios (resultado inteiro)
function integrals(r, d) {
  const I = (lo, hi, body) => `∫${sub(lo)}${sup(hi)} ${body} dx`;
  if (d === 1) {
    if (r.chance(0.5)) { const b = r.int(1, 9); return num(I(0, b, '2x'), b * b, { ask: '= ?', explain: `[x²] de 0 a ${b}` }); }
    const k = r.int(2, 9), lo = r.int(0, 4), hi = lo + r.int(1, 5);
    return num(I(lo, hi, String(k)), k * (hi - lo), { ask: '= ?', explain: `${k}·(${hi} − ${lo})` });
  }
  if (d === 2) {
    const t = r.int(0, 2);
    if (t === 0) { const b = r.int(1, 5); return num(I(0, b, '3x²'), b ** 3, { ask: '= ?', explain: `[x³] de 0 a ${b}` }); }
    if (t === 1) { const lo = r.int(1, 5), hi = lo + r.int(1, 5); return num(I(lo, hi, '2x'), hi * hi - lo * lo, { ask: '= ?', explain: `${hi}² − ${lo}²` }); }
    const b = r.int(1, 6), k = r.nz(-6, 6);
    return num(I(0, b, `(${poly([[2, 1], [k, 0]])})`), b * b + k * b, { ask: '= ?', neg: true, explain: `[x² ${k < 0 ? '−' : '+'} ${Math.abs(k)}x] de 0 a ${b}` });
  }
  const a = r.int(1, 3), c = r.int(-3, 3), k = r.int(-5, 5), b = r.int(1, 3);
  const lo = r.chance(0.3) ? 1 : 0, hi = lo + b;
  const F = (x) => a * x ** 3 + c * x * x + k * x;
  return num(I(lo, hi, `(${poly([[3 * a, 2], [2 * c, 1], [k, 0]])})`), F(hi) - F(lo), {
    ask: '= ?', neg: true, explain: `F(x) = ${poly([[a, 3], [c, 2], [k, 1]])}`,
  });
}

export default {
  id: 'calc',
  levels: [
    { title: 'Soma e subtração', gen: addSub },
    { title: 'Multiplicação e divisão', gen: mulDiv },
    { title: 'Equações de 1º grau', gen: firstDegree },
    { title: 'Equações de 2º grau', gen: secondDegree },
    { title: 'Integrais', gen: integrals },
  ],
};
