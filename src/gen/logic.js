import { num, choice } from './util.js';
import { n } from '../format.js';

const seqText = (arr) => arr.map(n).join(',  ') + ',  ?';

// Nível 1 — sequências simples
function sequences(r, d) {
  const t = d === 1 ? 0 : r.int(0, 2);
  let s = [];
  if (t === 0) { const a = r.int(1, 20), k = d === 1 ? r.int(2, 9) : r.nz(-12, 12); for (let i = 0; i < 5; i++) s.push(a + k * i); }
  else if (t === 1) { const a = r.int(1, 5), k = r.int(2, 3); for (let i = 0; i < 5; i++) s.push(a * k ** i); }
  else { const a = r.int(1, 9), b = r.int(20, 40), k1 = r.int(2, 5), k2 = -r.int(1, 4); for (let i = 0; i < 6; i++) s.push(i % 2 ? b + k2 * ((i - 1) / 2) : a + k1 * (i / 2)); }
  const ans = s.pop();
  return num(seqText(s), ans, { ask: 'Próximo número' });
}

// Nível 2 — padrões avançados
function patterns(r, d) {
  const t = r.int(0, d === 1 ? 2 : 4);
  let s = [];
  if (t === 0) { const o = r.int(1, 6); for (let i = 0; i < 5; i++) s.push((o + i) ** 2); }
  else if (t === 1) { let a = r.int(1, 5), b = r.int(1, 5); s = [a, b]; while (s.length < 7) s.push(s.at(-1) + s.at(-2)); }
  else if (t === 2) { let v = r.int(1, 10), inc = r.int(1, 3); for (let i = 0; i < 6; i++) { s.push(v); v += inc + i; } }
  else if (t === 3) { let v = r.int(1, 5); const add = r.int(1, 4), mul = 2; for (let i = 0; i < 6; i++) { s.push(v); v = i % 2 ? v * mul : v + add; } }
  else { const o = r.int(1, 4); for (let i = 0; i < 5; i++) s.push((o + i) ** 3); }
  const ans = s.pop();
  return num(seqText(s), ans, { ask: 'Próximo número' });
}

// Nível 3 — memória de sequência
function memory(r, d) {
  const len = 3 + d + (r.chance(0.4) ? 1 : 0);
  let digits = '';
  for (let i = 0; i < len; i++) { let c; do { c = r.int(0, 9); } while (digits.at(-1) === String(c)); digits += c; }
  if (digits[0] === '0') digits = String(r.int(1, 9)) + digits.slice(1);
  const reverse = d === 3 && r.chance(0.5);
  const answer = reverse ? digits.split('').reverse().join('') : digits;
  return {
    kind: 'memory',
    prompt: digits.split('').join(' '),
    showMs: 500 + 450 * len,
    ask: reverse ? 'Digite de trás para frente' : 'Digite a sequência',
    answer,
    allowNeg: false,
    allowDec: false,
    explain: reverse ? `Sequência: ${digits}` : '',
  };
}

// Nível 4 — Stroop (atenção)
const COLORS = [
  { name: 'Vermelho', css: '#FF3B30' }, { name: 'Azul', css: '#0A84FF' }, { name: 'Verde', css: '#30D158' },
  { name: 'Amarelo', css: '#FFCC00' }, { name: 'Roxo', css: '#BF5AF2' }, { name: 'Laranja', css: '#FF9500' },
];
function stroop(r, d) {
  const pool = COLORS.slice(0, d === 1 ? 4 : 6);
  const word = r.pick(pool);
  let ink; do { ink = r.pick(pool); } while (ink === word && r.chance(d === 1 ? 0.6 : 0.9));
  const askWord = d === 3 && r.chance(0.35);
  const ans = askWord ? word.name : ink.name;
  const others = r.shuffle(pool.map((c) => c.name));
  const q = choice(word.name.toUpperCase(), ans, [askWord ? ink.name : word.name, ...others], r, {
    ask: askWord ? 'O que está ESCRITO?' : 'Qual é a COR da palavra?', style: 'stroop',
  });
  q.ink = ink.css;
  return q;
}

// Nível 5 — operador misterioso
const RULES = [
  [(a, b) => a + b + 1, 'a + b + 1'], [(a, b) => a * b + a, 'a·b + a'], [(a, b) => 2 * a + b, '2a + b'],
  [(a, b) => a * a - b, 'a² − b'], [(a, b) => (a + b) * 2, '2(a + b)'], [(a, b) => a * b - b, 'a·b − b'],
  [(a, b) => a * 10 + b, 'a e b lado a lado'], [(a, b) => a * a + b * b, 'a² + b²'], [(a, b) => (a - b) * (a + b), 'a² − b²'],
];
function mystery(r, d) {
  const [f, desc] = r.pick(d === 1 ? RULES.slice(0, 3) : d === 2 ? RULES.slice(0, 6) : RULES);
  const pairs = [];
  while (pairs.length < 4) { const a = r.int(2, 9), b = r.int(1, a); if (!pairs.some((p) => p[0] === a && p[1] === b)) pairs.push([a, b]); }
  const lines = pairs.slice(0, 3).map(([a, b]) => `${a} ⊕ ${b} = ${n(f(a, b))}`);
  const [a, b] = pairs[3];
  return num(`${lines.join('\n')}\n${a} ⊕ ${b} = ?`, f(a, b), { ask: 'Descubra a regra', style: 'lines', explain: `Regra: ${desc}` });
}

export default {
  id: 'logic',
  levels: [
    { title: 'Sequências', gen: sequences },
    { title: 'Padrões avançados', gen: patterns },
    { title: 'Memória de sequência', gen: memory },
    { title: 'Stroop (atenção)', gen: stroop },
    { title: 'Operador misterioso', gen: mystery },
  ],
};
