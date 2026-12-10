import { num, choice } from './util.js';
import { money, br } from '../format.js';

const NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Lia', 'Marcos', 'Júlia', 'Rafa', 'Bia', 'Pedro'];
const ITEMS = [
  ['uma camiseta', 40, 120], ['um tênis', 150, 500], ['uma mochila', 80, 300], ['um fone', 60, 400],
  ['uma cadeira', 120, 600], ['uma bicicleta', 600, 2000], ['um celular', 800, 3000], ['uma TV', 1500, 4000],
  ['um livro', 30, 90], ['uma panela', 60, 250],
];
const round = (v, m) => Math.max(m, Math.round(v / m) * m);
const item = (r, mult = 10) => { const [name, lo, hi] = r.pick(ITEMS); return [name, round(r.int(lo, hi), mult)]; };
const cents = (v) => Math.round(v * 100) / 100;
const moneyOpts = (r, ans, cands) => cands.map(cents).filter((v) => v > 0 && v !== ans).map(money);

// Nível 1 — porcentagem
function percent(r, d) {
  if (d === 3 && r.chance(0.5)) {
    const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), base = 20 * r.int(2, 30);
    return num(`${br(base * p / 100)} é quantos por cento de ${br(base)}?`, p, { style: 'text', unit: '%' });
  }
  const P = d === 1 ? [10, 20, 25, 50] : d === 2 ? [5, 15, 30, 40, 75] : [12, 35, 45, 8, 6, 120];
  const p = r.pick(P);
  const step = 100 / gcd(p, 100);
  const base = step * r.int(d === 1 ? 1 : 2, Math.max(3, Math.floor(600 / step)));
  return num(`${p}% de ${br(base)}`, (p * base) / 100, { ask: '= ?' });
}
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }

// Nível 2 — descontos e acréscimos
function discount(r, d) {
  const who = r.pick(NAMES);
  if (d === 3 && r.chance(0.5)) {
    const p1 = r.pick([10, 20, 30]), p2 = r.pick([10, 20, 50]);
    const single = 100 - (100 - p1) * (100 - p2) / 100;
    return num(`Uma loja dá ${p1}% de desconto e, no caixa, mais ${p2}% sobre o novo preço. Qual o desconto total equivalente?`, single, { style: 'text', unit: '%', explain: `${100 - p1}% × ${100 - p2}% = ${100 - single}%` });
  }
  const [name, price] = item(r, d === 1 ? 10 : 5);
  const p = r.pick(d === 1 ? [10, 20, 25, 50] : [5, 15, 25, 30, 35, 40]);
  if (d >= 2 && r.chance(0.35)) {
    const ans = cents(price * (100 + p) / 100);
    return choice(`${name[0].toUpperCase() + name.slice(1)} custava ${money(price)} e teve aumento de ${p}%. Qual o novo preço?`,
      money(ans), moneyOpts(r, ans, [price * (100 - p) / 100, price * p / 100, price + p, price * (110 + p) / 100, ans + 10]), r);
  }
  const ans = cents(price * (100 - p) / 100);
  return choice(`${who} viu ${name} de ${money(price)} com ${p}% de desconto. Quanto vai pagar?`,
    money(ans), moneyOpts(r, ans, [price * p / 100, price - p, ans - 5, ans + 5, price * (95 - p) / 100]), r,
    { explain: `${money(price)} × ${100 - p}%` });
}

// Nível 3 — compra e venda
function trade(r, d) {
  const who = r.pick(NAMES);
  const [name, cost] = item(r, 20);
  const p = r.pick(d === 1 ? [10, 20, 25, 50] : [5, 15, 30, 40, 60]);
  const t = d === 3 ? r.int(0, 2) : r.int(0, 1);
  if (t === 0) {
    return num(`${who} comprou ${name} por ${money(cost)} e vendeu por ${money(cents(cost * (100 + p) / 100))}. Qual foi o lucro em %?`, p, { style: 'text', unit: '%' });
  }
  if (t === 1) {
    const ans = cents(cost * (100 + p) / 100);
    return choice(`${who} pagou ${money(cost)} em ${name} e quer revender com ${p}% de lucro. Por quanto deve vender?`,
      money(ans), moneyOpts(r, ans, [cost + p, cost * p / 100, ans + 10, ans - 10, cost * (100 + p + 10) / 100]), r);
  }
  const unit = r.int(5, 30), sale = unit + r.int(3, 20), qty = 10 * r.int(2, 15), fixed = 50 * r.int(1, 8);
  return num(`${who} faz brigadeiros: custo de R$ ${unit} por caixa, vende a R$ ${sale}. Vendeu ${qty} caixas e gastou R$ ${fixed} com embalagens extras. Qual o lucro (R$)?`,
    (sale - unit) * qty - fixed, { style: 'text', explain: `(${sale} − ${unit}) × ${qty} − ${fixed}` });
}

// Nível 4 — juros simples e compostos
function interest(r, d) {
  const C = 100 * r.int(5, 50), i = r.pick([2, 5, 10]), t = r.int(2, d === 1 ? 6 : 3);
  if (d === 1) {
    return num(`Capital de ${money(C)} a ${i}% ao mês em juros simples. Quanto de juros em ${t} meses (R$)?`, C * i * t / 100, { style: 'text', explain: `${br(C)} × ${i}% × ${t}` });
  }
  const C2 = d === 3 ? 1000 * r.int(1, 10) : C;
  const t2 = d === 3 ? r.pick([2, 3]) : 2;
  const comp = cents(C2 * (1 + i / 100) ** t2), simp = cents(C2 * (1 + i * t2 / 100));
  if (d === 3 && r.chance(0.4)) {
    return num(`${money(C2)} a ${i}% ao mês por ${t2} meses. Quanto os juros compostos rendem a mais que os simples (R$)?`, cents(comp - simp), { style: 'text', dec: true });
  }
  return choice(`${money(C2)} aplicados a ${i}% ao mês, juros compostos, por ${t2} meses. Qual o montante?`,
    money(comp), moneyOpts(r, comp, [simp, comp + C2 * 0.01, C2 * i * t2 / 100, comp - C2 * 0.01]), r,
    { explain: `${br(C2)} × (1,${String(i).padStart(2, '0')})${t2 === 2 ? '²' : '³'}` });
}

// Nível 5 — investimentos, parcelado x à vista
function invest(r, d) {
  const t = r.int(0, d === 1 ? 1 : 3);
  if (t === 0) {
    const n = r.pick([3, 5, 6, 10, 12]), parcel = 10 * r.int(5, 40), total = n * parcel;
    const p = r.pick([5, 10, 15]);
    const vista = total * (100 - p) / 100;
    return num(`${n}x de ${money(parcel)} sem juros, ou à vista com ${p}% de desconto. Quanto você economiza à vista (R$)?`, total - vista, { style: 'text', dec: !Number.isInteger(total - vista) });
  }
  if (t === 1) {
    const vista = 100 * r.int(5, 40), p = r.pick([10, 20, 25, 30]), n = r.pick([10, 12]);
    const total = vista * (100 + p) / 100;
    return num(`À vista: ${money(vista)}. Parcelado: ${n}x de ${money(cents(total / n))}. Quanto de juros você paga no parcelado (em %)?`, p, { style: 'text', unit: '%' });
  }
  if (t === 2) {
    const taxa = r.pick([4, 6, 8, 9, 12]);
    return num(`Pela regra do 72: um investimento que rende ${taxa}% ao ano dobra em aproximadamente quantos anos?`, 72 / taxa, { style: 'text', explain: `72 ÷ ${taxa}` });
  }
  const C = 10000 * r.int(1, 5);
  const ans = cents(C * 1.01 * 1.01);
  return choice(`Você investe ${money(C)} a 1% ao mês (juros compostos). Quanto terá após 2 meses?`,
    money(ans), moneyOpts(r, ans, [C * 1.02, C * 1.021, C * 1.0201 + 100, C * 1.012]), r);
}

export default {
  id: 'daily',
  levels: [
    { title: 'Porcentagem', gen: percent },
    { title: 'Descontos e acréscimos', gen: discount },
    { title: 'Compra e venda', gen: trade },
    { title: 'Juros simples e compostos', gen: interest },
    { title: 'Investimentos e parcelamento', gen: invest },
  ],
};
