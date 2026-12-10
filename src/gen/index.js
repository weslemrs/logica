import calc from './calc.js';
import trig from './trig.js';
import daily from './daily.js';
import logic from './logic.js';
import evo from './evo.js';
import { makeRng } from '../rng.js';

export const PILLARS = {
  calc: { ...calc, name: 'Cálculo Rápido', icon: 'calc', color: 'blue' },
  daily: { ...daily, name: 'Matemática do Dia a Dia', short: 'Dia a Dia', icon: 'bag', color: 'green' },
  trig: { ...trig, name: 'Trigonometria', icon: 'triangle', color: 'orange' },
  logic: { ...logic, name: 'Lógica e Memória', icon: 'puzzle', color: 'purple' },
  evo: { ...evo, name: 'Evolução', icon: 'up', color: 'blue' },
};
export const ORDER = ['calc', 'daily', 'trig', 'logic'];

// Gera a questão de forma determinística: mesma (pilar, nível, dificuldade, seed) => mesma questão
export function generate(p, level, d, seed) {
  const r = makeRng(seed);
  const q = PILLARS[p].levels[level - 1].gen(r, d);
  return { ...q, ref: { p, l: level, d, s: seed } };
}
