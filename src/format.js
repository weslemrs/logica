export const MINUS = '−';

export function n(v) {
  // número com sinal de menos tipográfico
  return v < 0 ? MINUS + Math.abs(v) : String(v);
}

export function br(v, dec = 0) {
  return v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export function money(reais) {
  const dec = Number.isInteger(reais) ? 0 : 2;
  return 'R$ ' + br(reais, Math.max(dec, 2));
}
export const moneyShort = (reais) => 'R$ ' + br(reais, Number.isInteger(reais) ? 0 : 2);

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '-': '₋' };
export const sup = (v) => String(v).split('').map((c) => SUP[c] ?? c).join('');
export const sub = (v) => String(v).split('').map((c) => SUB[c] ?? c).join('');

// Polinômio a partir de [[coef, potência], ...] em ordem decrescente
export function poly(terms, v = 'x') {
  let out = '';
  for (const [c, p] of terms) {
    if (c === 0) continue;
    const abs = Math.abs(c);
    const coef = p === 0 ? String(abs) : abs === 1 ? '' : String(abs);
    const term = coef + (p === 0 ? '' : v + (p === 1 ? '' : sup(p)));
    if (!out) out = (c < 0 ? MINUS : '') + term;
    else out += (c < 0 ? ` ${MINUS} ` : ' + ') + term;
  }
  return out || '0';
}

export function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

// k·π/m simplificado, ex.: 2π/3
export function radFrac(deg) {
  if (deg === 0) return '0';
  const g = gcd(deg, 180);
  const num = deg / g, den = 180 / g;
  const top = (num === 1 ? '' : num) + 'π';
  return den === 1 ? top : `${top}/${den}`;
}
