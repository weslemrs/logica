// Construtores de questões
export function num(prompt, answer, opts = {}) {
  return {
    kind: 'numeric',
    prompt,
    answer,
    style: opts.style || 'expr', // 'expr' = expressão grande; 'text' = enunciado
    ask: opts.ask || null,       // texto pequeno acima (ex.: "x = ?")
    allowNeg: opts.neg ?? answer < 0,
    allowDec: opts.dec ?? !Number.isInteger(answer),
    unit: opts.unit || '',
    explain: opts.explain || '',
  };
}

export function choice(prompt, answer, distractors, r, opts = {}) {
  const seen = new Set([answer]);
  const opt = [answer];
  for (const d of distractors) {
    if (opt.length >= 4) break;
    if (d == null || seen.has(d)) continue;
    seen.add(d); opt.push(d);
  }
  return {
    kind: 'choice',
    prompt,
    answer,
    choices: r.shuffle(opt),
    style: opts.style || 'text',
    ask: opts.ask || null,
    explain: opts.explain || '',
  };
}
