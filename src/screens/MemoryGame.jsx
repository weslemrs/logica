import { useEffect, useRef, useState, useCallback } from 'react';
import { feedback } from '../feedback.js';
import Icon from '../icons.jsx';

// Sequência adaptativa: acertou => +1 item; errou => repete o tamanho; errou de novo => −1.
export const MEM_COLORS = [
  { name: 'Vermelho', css: '#FF3B30' }, { name: 'Laranja', css: '#FF9500' }, { name: 'Amarelo', css: '#FFD60A' },
  { name: 'Verde', css: '#30D158' }, { name: 'Ciano', css: '#64D2FF' }, { name: 'Azul', css: '#0A6CFF' },
  { name: 'Roxo', css: '#BF5AF2' }, { name: 'Rosa', css: '#FF2D92' }, { name: 'Marrom', css: '#A2845E' },
];
const START = 3, MIN = 2;
const ON = 650, OFF = 250;

function makeSeq(len, variant) {
  const out = [];
  for (let i = 0; i < len; i++) {
    let v;
    do { v = Math.floor(Math.random() * (variant === 'color' ? MEM_COLORS.length : 10)); }
    while (variant === 'num' && out.length && out[out.length - 1] === v); // evita repetir o mesmo dígito em seguida
    out.push(v);
  }
  return out;
}

export default function MemoryGame({ state, cfg, onFinish }) {
  const { settings } = state;
  const variant = cfg.variant;
  const [len, setLen] = useState(START);
  const [misses, setMisses] = useState(0);
  const [seq, setSeq] = useState(() => makeSeq(START, variant));
  const [phase, setPhase] = useState('ready');   // ready | show | input | ok | bad
  const [lit, setLit] = useState(-1);             // índice mostrado agora
  const [flash, setFlash] = useState(-1);         // bloco tocado agora
  const [input, setInput] = useState([]);
  const [correct, setCorrect] = useState(0);
  const [msg, setMsg] = useState('');
  const maxLen = useRef(0);
  const answers = useRef([]);
  const tStart = useRef(0);
  const timers = useRef([]);
  const done = useRef(false);

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // mostra a sequência item a item
  useEffect(() => {
    if (phase !== 'ready') return;
    later(() => setPhase('show'), 600);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'show') return;
    seq.forEach((_, i) => {
      later(() => setLit(i), i * (ON + OFF));
      later(() => setLit(-1), i * (ON + OFF) + ON);
    });
    later(() => { setPhase('input'); tStart.current = performance.now(); }, seq.length * (ON + OFF));
  }, [phase, seq]);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    timers.current.forEach(clearTimeout);
    onFinish({ mode: 'mem', p: 'logic', variant, duration: 0, cfg, answers: answers.current, mem: { max: maxLen.current, variant } });
  }, [cfg, onFinish, variant]);

  const nextRound = (newLen) => {
    setLen(newLen); setSeq(makeSeq(newLen, variant)); setInput([]); setMsg(''); setPhase('ready');
  };

  const judge = (given) => {
    const ok = given.every((v, i) => v === seq[i]) && given.length === seq.length;
    answers.current.push({ ref: { p: 'mem', l: len, d: 1, s: 0 }, ok, given: given.join(''), ms: Math.round(performance.now() - tStart.current) });
    feedback(ok ? 'success' : 'error', settings);
    if (ok) {
      maxLen.current = Math.max(maxLen.current, len);
      setCorrect((c) => c + 1);
      setPhase('ok'); setMsg(`Boa! Próxima: ${len + 1}`);
      setMisses(0);
      later(() => nextRound(len + 1), 800);
    } else {
      setPhase('bad');
      if (misses >= 1) { const nl = Math.max(MIN, len - 1); setMisses(0); setMsg(nl < len ? `Errou de novo. Voltando para ${nl}` : 'Errou de novo. Tente outra vez'); later(() => nextRound(nl), 1800); }
      else { setMisses(1); setMsg(`Errou. Mais uma chance com ${len}`); later(() => nextRound(len), 1800); }
    }
  };

  const tapColor = (i) => {
    if (phase !== 'input') return;
    setFlash(i); later(() => setFlash(-1), 180);
    const g = [...input, i];
    setInput(g);
    if (g[g.length - 1] !== seq[g.length - 1] || g.length === seq.length) judge(g);
  };
  const tapNum = (k) => {
    if (phase !== 'input') return;
    if (k === 'del') { setInput((x) => x.slice(0, -1)); return; }
    const g = [...input, k];
    setInput(g);
    if (g.length === seq.length) judge(g);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (variant === 'num' && /^[0-9]$/.test(e.key)) tapNum(Number(e.key));
      else if (variant === 'num' && e.key === 'Backspace') tapNum('del');
      else if (variant === 'color' && /^[1-9]$/.test(e.key)) tapColor(Number(e.key) - 1);
      else if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const status = phase === 'show' || phase === 'ready' ? 'Observe…' : phase === 'input' ? 'Sua vez' : msg;
  const showAnswer = phase === 'bad';

  return (
    <div className="ex acc-purple">
      <header className="ex-head">
        <div className="row" style={{ gap: 10 }}>
          <button className="round-btn press" onClick={finish} aria-label="Encerrar"><Icon name="close" size={18} /></button>
          <span className="small muted tnum" style={{ fontWeight: 600 }}>Acertos {correct}</span>
        </div>
        <span className="small tnum" style={{ fontWeight: 600 }}>Sequência de {len}</span>
        <span className="small muted right" style={{ fontWeight: 600 }}>{variant === 'color' ? 'Cores' : 'Números'}</span>
      </header>

      <main className="ex-main">
        <span className="ex-label">Lógica e Memória · Sequência</span>
        <div className="mem-progress">
          {seq.map((_, i) => <i key={i} className={(phase === 'show' && i <= lit) || (phase !== 'show' && i < input.length) ? 'on' : ''} />)}
        </div>

        {variant === 'num' && (
          <div className={'memory-box tnum mem-digit' + (phase === 'ok' ? ' good' : phase === 'bad' ? ' badc' : '')}>
            {phase === 'show' ? (lit >= 0 ? <span key={lit} className="pop-in">{seq[lit]}</span> : ' ')
              : phase === 'input' || phase === 'ok' || phase === 'bad' ? (input.join(' ') || '?') : ' '}
          </div>
        )}

        <span className={'ask' + (phase === 'ok' ? ' good' : phase === 'bad' ? ' badc' : '')} style={{ fontWeight: 600 }}>{status}</span>
        <div className="reveal">
          {showAnswer && <>Sequência: <b>{variant === 'color' ? seq.map((c) => MEM_COLORS[c].name).join(', ') : seq.join(' ')}</b></>}
        </div>

        {variant === 'color' && (
          <div className="pads">
            {MEM_COLORS.map((c, i) => (
              <button key={i} className={'pad' + ((phase === 'show' && seq[lit] === i) || flash === i ? ' lit' : '')}
                style={{ '--c': c.css }} onClick={() => tapColor(i)} aria-label={c.name} />
            ))}
          </div>
        )}
      </main>

      {variant === 'num' && (
        <div className="keypad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <button key={k} className="key tnum" onClick={() => tapNum(k)}>{k}</button>)}
          <button className="key fn" onClick={() => tapNum('del')} aria-label="Apagar"><Icon name="backspace" size={26} /></button>
          <button className="key tnum" onClick={() => tapNum(0)}>0</button>
          <span />
        </div>
      )}
      {variant === 'color' && <div className="ex-foot">Acertou: +1 · errou: repete · errou de novo: −1</div>}
    </div>
  );
}
