import { num, choice } from './util.js';
import { radFrac, MINUS } from '../format.js';

// valores em 0°, 30°, 45°, 60°, 90°
const BASE = [0, 30, 45, 60, 90];
const SIN = ['0', '1/2', '√2/2', '√3/2', '1'];
const COS = ['1', '√3/2', '√2/2', '1/2', '0'];
const TAN = ['0', '√3/3', '1', '√3', '∄'];
const POS = ['0', '1/2', '√2/2', '√3/2', '1', '√3/3', '√3'];
const neg = (v) => (v === '0' || v === '∄' ? v : v.startsWith(MINUS) ? v.slice(1) : MINUS + v);
const FN = { sen: SIN, cos: COS, tg: TAN };

// valor exato de sen/cos/tg para qualquer ângulo múltiplo de 30° ou 45°
function exact(fn, deg) {
  deg = ((deg % 360) + 360) % 360;
  const q = Math.floor(deg / 90);
  let ref = deg % 180; if (ref > 90) ref = 180 - ref;
  const v = FN[fn][BASE.indexOf(ref)];
  const s = Math.sin((deg * Math.PI) / 180), c = Math.cos((deg * Math.PI) / 180);
  const sign = fn === 'sen' ? s : fn === 'cos' ? c : s * c;
  if (fn === 'tg' && Math.abs(c) < 1e-9) return '∄';
  void q;
  return sign < -1e-9 ? neg(v) : v;
}

function distract(r, ans, signed) {
  const pool = signed ? [...POS, ...POS.map(neg), '−1'] : [...POS, '∄'];
  return r.shuffle([neg(ans), ...r.shuffle(pool)]);
}

// Nível 1 — valores notáveis
function notable(r, d) {
  if (d === 3 && r.chance(0.5)) {
    const fn = r.pick(['sen', 'cos']), i = r.int(1, 3);
    const ans = BASE[i] + '°';
    return choice(`${fn} θ = ${FN[fn][i]}`, ans, r.shuffle(['0°', '30°', '45°', '60°', '90°']), r, { ask: 'Ângulo θ (entre 0° e 90°)', style: 'expr' });
  }
  const fn = d === 1 ? r.pick(['sen', 'cos']) : r.pick(['sen', 'cos', 'tg']);
  const i = r.int(d === 1 ? 1 : 0, d === 1 ? 3 : 4);
  const ans = FN[fn][i];
  return choice(`${fn} ${BASE[i]}°`, ans, r.shuffle([...POS, '∄']), r, { ask: 'Valor exato', style: 'expr' });
}

// Nível 2 — graus e radianos
function degRad(r, d) {
  const set = d === 1 ? [30, 45, 60, 90, 180] : d === 2 ? [30, 45, 60, 90, 120, 135, 150, 180, 270, 360] : [210, 225, 240, 300, 315, 330, 120, 135, 150, 270];
  const deg = r.pick(set);
  if (r.chance(0.5)) {
    const others = r.shuffle(set.concat([30, 60, 120, 240, 300])).map(radFrac);
    return choice(`${deg}°`, radFrac(deg), others, r, { ask: 'Em radianos', style: 'expr' });
  }
  return num(radFrac(deg), deg, { ask: 'Em graus = ?', unit: '°' });
}

// Nível 3 — círculo trigonométrico (sinais e redução ao 1º quadrante)
function circle(r, d) {
  const angles = [120, 135, 150, 210, 225, 240, 300, 315, 330, 180, 270];
  const deg = r.pick(d === 1 ? [120, 135, 150, 180] : angles);
  const fn = d === 3 ? r.pick(['sen', 'cos', 'tg']) : r.pick(['sen', 'cos']);
  const ans = exact(fn, deg);
  return choice(`${fn} ${deg}°`, ans, distract(r, ans, true), r, { ask: 'Valor exato', style: 'expr' });
}

// Nível 4 — triângulo retângulo
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
function rightTri(r, d) {
  const t = d === 3 ? r.int(0, 3) : r.int(0, 1);
  const [a0, b0, c0] = r.pick(d === 1 ? [TRIPLES[0], TRIPLES[1]] : TRIPLES);
  const k = d === 1 ? r.int(1, 2) : r.int(1, 4);
  const a = a0 * k, b = b0 * k, c = c0 * k;
  if (t === 0) return num(`Num triângulo retângulo, os catetos medem ${a} e ${b}. Quanto mede a hipotenusa?`, c, { style: 'text', explain: `${a}² + ${b}² = ${c}²` });
  if (t === 1) return num(`A hipotenusa mede ${c} e um cateto mede ${a}. Quanto mede o outro cateto?`, b, { style: 'text', explain: `${c}² − ${a}² = ${b}²` });
  if (t === 2) {
    const h = 2 * r.int(2, 12);
    return num(`Hipotenusa ${h}, ângulo de 30°. Quanto mede o cateto oposto a esse ângulo?`, h / 2, { style: 'text', explain: `sen 30° = 1/2` });
  }
  const ans = `${b0}/${c0}`;
  return choice(`Catetos ${a0} e ${b0}, hipotenusa ${c0}. Se θ é oposto ao cateto ${a0}, quanto vale cos θ?`, ans,
    [`${a0}/${c0}`, `${a0}/${b0}`, `${b0}/${a0}`, `${c0}/${b0}`], r, { style: 'text' });
}

// Nível 5 — triângulos quaisquer (soma dos ângulos, lei dos cossenos)
const LAW = { 60: [], 120: [] };
for (let a = 1; a <= 20; a++) for (let b = a + 1; b <= 20; b++) {
  for (const ang of [60, 120]) {
    const c2 = a * a + b * b + (ang === 60 ? -a * b : a * b);
    const c = Math.round(Math.sqrt(c2));
    if (c * c === c2) LAW[ang].push([a, b, c]);
  }
}
function anyTri(r, d) {
  if (d === 1) {
    const A = r.int(20, 100), B = r.int(20, 150 - A);
    return num(`Um triângulo tem ângulos de ${A}° e ${B}°. Quanto mede o terceiro ângulo?`, 180 - A - B, { style: 'text', unit: '°' });
  }
  const ang = d === 2 ? 60 : r.pick([60, 120]);
  const [a, b, c] = r.pick(LAW[ang]);
  return num(`Dois lados medem ${a} e ${b}, e o ângulo entre eles é ${ang}°. Quanto mede o terceiro lado?`, c, {
    style: 'text', explain: `c² = ${a}² + ${b}² − 2·${a}·${b}·cos ${ang}°`,
  });
}

export default {
  id: 'trig',
  levels: [
    { title: 'Valores notáveis', gen: notable },
    { title: 'Graus e radianos', gen: degRad },
    { title: 'Círculo trigonométrico', gen: circle },
    { title: 'Triângulo retângulo', gen: rightTri },
    { title: 'Triângulos quaisquer', gen: anyTri },
  ],
};
