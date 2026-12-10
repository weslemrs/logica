// Modo Evolução: fases em sequência. 3 acertos seguidos sobem, 1 erro desce.
import { num } from './util.js';
import { MINUS } from '../format.js';
import calc from './calc.js';

const lo = (k) => (k === 1 ? 1 : 10 ** (k - 1));
const hi = (k) => 10 ** k - 1;

const addSub = (k) => (r) => {
  const a = r.int(lo(k), hi(k)), b = r.int(lo(k), hi(k));
  if (r.chance(0.5)) return num(`${a} + ${b}`, a + b);
  const [x, y] = a >= b ? [a, b] : [b, a];
  return num(`${x} ${MINUS} ${y}`, x - y);
};

const mulDiv = (k) => (r) => {
  let a, b;
  if (k === 1) { a = r.int(2, 9); b = r.int(2, 9); }
  else if (k === 4) { a = r.int(11, 99); b = r.int(11, 99); }
  else { a = r.int(lo(k), hi(k)); b = r.int(2, 9); }
  if (r.chance(0.5)) return num(`${a} × ${b}`, a * b);
  return num(`${a * b} ÷ ${b}`, a);
};

const ALG = ['1 algarismo', '2 algarismos', '3 algarismos', '4 algarismos'];
const MULT = ['1 algarismo', '2 algarismos × 1', '3 algarismos × 1', '2 algarismos × 2'];
const D = ['fácil', 'médio', 'difícil'];

export const STAGES = [
  ...ALG.map((sub, i) => ({ title: 'Soma e subtração', sub, gen: addSub(i + 1) })),
  ...MULT.map((sub, i) => ({ title: 'Vezes e dividir', sub, gen: mulDiv(i + 1) })),
  ...[3, 4, 5].flatMap((l) => D.map((sub, i) => ({ title: calc.levels[l - 1].title, sub, gen: (r) => calc.levels[l - 1].gen(r, i + 1) }))),
];
export const STEP_UP = 3; // acertos seguidos para subir

export default {
  id: 'evo',
  levels: STAGES.map((s) => ({ title: `${s.title} · ${s.sub}`, gen: (r) => s.gen(r) })),
};
