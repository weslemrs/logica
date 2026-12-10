import { useEffect, useRef, useState, useCallback } from 'react';
import { PILLARS, ORDER, generate } from '../gen/index.js';
import { STAGES, STEP_UP } from '../gen/evo.js';
import { FREE_COUNT } from '../store.js';
import { mixSeed } from '../rng.js';
import { feedback } from '../feedback.js';
import { MINUS } from '../format.js';
import Icon from '../icons.jsx';
import TimerRing from '../components/TimerRing.jsx';
import { accOf } from '../components/StartSheet.jsx';

export const showNum = (v) => (typeof v === 'number' ? (v < 0 ? MINUS : '') + String(Math.abs(v)).replace('.', ',') : String(v));
export const showAnswer = (q) => showNum(q.answer) + (q.unit || '');
const showInput = (s) => s.replace('-', MINUS);

function matches(q, input) {
  if (q.kind === 'memory') return input === q.answer;
  if (input === '' || input === '-' ) return false;
  const v = Number(input.replace(',', '.'));
  return Number.isFinite(v) && Math.abs(v - q.answer) < 1e-9;
}

export default function Session({ state, cfg, onFinish }) {
  const { settings } = state;
  const timed = cfg.duration > 0;
  const evo = cfg.mode === 'evo';
  const total = cfg.mode === 'review' ? cfg.items.length : timed || evo ? Infinity : FREE_COUNT;
  // Evolução: fase atual (1..N), acertos seguidos e fase máxima
  const stage = useRef(1), streak = useRef(0), maxStage = useRef(1);
  const [evoUi, setEvoUi] = useState({ stage: 1, streak: 0, toast: null });
  const pendingUi = useRef(null);

  const delta = useRef({});
  const diff = useCallback((p, l) => {
    const pill = state.pillars[p];
    if (l < pill.level) return 3;
    const pr = (pill.progress[l] || 0) + (delta.current[`${p}-${l}`] || 0);
    return pr < 34 ? 1 : pr < 67 ? 2 : 3;
  }, [state.pillars]);

  const makeQ = useCallback((i) => {
    if (cfg.mode === 'review') { const r = cfg.items[i].ref; return generate(r.p, r.l, r.d, r.s); }
    if (cfg.mode === 'evo') return generate('evo', stage.current, 1, mixSeed(cfg.seed, i));
    const p = cfg.mode === 'daily' ? ORDER[i % ORDER.length] : cfg.p;
    const l = cfg.mode === 'daily' ? state.pillars[p].level : cfg.level;
    return generate(p, l, diff(p, l), mixSeed(cfg.seed, i));
  }, [cfg, diff, state.pillars]);

  const [idx, setIdx] = useState(0);
  const [q, setQ] = useState(() => makeQ(0));
  const [input, setInput] = useState('');
  const [status, setStatus] = useState(null);
  const [picked, setPicked] = useState(null);
  const [memShow, setMemShow] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [gone, setGone] = useState([]);        // alternativas já erradas nesta questão
  const [timeUp, setTimeUp] = useState(false);
  const timeUpRef = useRef(false);
  const mistake = useRef(null);               // errou ao menos uma vez nesta questão
  const qTimer = useRef(performance.now());    // início do relógio da questão
  const answers = useRef([]);
  const t0 = useRef(performance.now());
  const qStart = useRef(performance.now());
  const [now, setNow] = useState(performance.now());
  const done = useRef(false);
  const idxRef = useRef(0);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    if (answers.current.length) feedback('finish', { ...settings, haptics: false });
    onFinish({ mode: cfg.mode, p: cfg.p, level: cfg.level, duration: cfg.duration, cfg, answers: answers.current, timeUp: timeUpRef.current, evo: evo ? { max: maxStage.current, final: stage.current } : null, elapsed: performance.now() - t0.current });
  }, [cfg, onFinish, settings]);

  // relógio
  useEffect(() => {
    let raf;
    const tick = () => { setNow(performance.now()); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  // relógio por questão: pausa durante a memorização e enquanto mostra o acerto
  const frozen = memShow || status === 'ok' || (evo && status === 'bad' && !timeUp);
  const remaining = timed ? (frozen ? cfg.duration * 1000 : Math.max(0, cfg.duration * 1000 - (now - qTimer.current))) : 0;

  // fase de memorização
  useEffect(() => {
    if (q.kind !== 'memory') return;
    setMemShow(true);
    const t = setTimeout(() => { setMemShow(false); qStart.current = performance.now(); qTimer.current = performance.now(); }, q.showMs);
    return () => clearTimeout(t);
  }, [q]);

  const next = useCallback(() => {
    if (done.current) return;
    const i = idxRef.current + 1;
    if (i >= total) { finish(); return; }
    idxRef.current = i;
    if (pendingUi.current) { setEvoUi(pendingUi.current); pendingUi.current = null; }
    setIdx(i);
    setQ(makeQ(i));
    setInput(''); setStatus(null); setPicked(null); setGone([]);
    mistake.current = null;
    qStart.current = performance.now();
    qTimer.current = performance.now();
  }, [total, finish, makeQ]);

  // tempo esgotado: registra como erro, mostra a resposta e encerra
  useEffect(() => {
    if (!timed || frozen || timeUp || done.current || remaining > 0) return;
    setTimeUp(true); timeUpRef.current = true;
    answers.current.push({ ref: q.ref, ok: false, given: input ? showInput(input) : '⏱', ms: Math.round(performance.now() - qStart.current) });
    feedback('error', settings);
    setStatus('bad');
    setTimeout(finish, 1600); // sem cleanup: o efeito re-roda a cada quadro
  }, [timed, frozen, timeUp, remaining, q, input, settings, finish]);

  // modo com tempo: errar não pula a questão; tenta de novo enquanto houver tempo
  const miss = (given) => {
    if (!mistake.current) mistake.current = given || '—';
    feedback('error', settings);
    setStatus('miss');
    setTimeout(() => { if (!done.current) { setStatus((st) => (st === 'miss' ? null : st)); setInput(''); } }, 450);
  };

  const record = (ok, given) => {
    if (timed && !ok && !evo) { miss(given); return; }
    if (evo) {
      const before = stage.current;
      if (ok) { streak.current += 1; if (streak.current >= STEP_UP) { streak.current = 0; stage.current = Math.min(STAGES.length, stage.current + 1); } }
      else { streak.current = 0; stage.current = Math.max(1, stage.current - 1); }
      maxStage.current = Math.max(maxStage.current, stage.current);
      const changed = stage.current !== before;
      const ui = { stage: stage.current, streak: streak.current, toast: changed ? (stage.current > before ? 'up' : 'down') : null };
      if (ok) setEvoUi((u) => ({ ...u, streak: changed ? STEP_UP : ui.streak })); // pontinhos na hora do acerto
      pendingUi.current = ui;
    }
    if (timed && !evo && mistake.current) { ok = false; given = mistake.current; } // acertou depois de errar: vai para revisão
    answers.current.push({ ref: q.ref, ok, given, ms: Math.round(performance.now() - qStart.current) });
    const k = `${q.ref.p}-${q.ref.l}`;
    delta.current[k] = (delta.current[k] || 0) + (ok ? 4 : -1);
    const solved = ok || (timed && !evo);
    if (solved) setCorrect((c) => c + 1);
    feedback(solved ? 'success' : 'error', settings);
    setStatus(solved ? 'ok' : 'bad');
    setTimeout(next, solved ? 280 : 1400);
  };

  const press = (k) => {
    if ((status && status !== 'miss') || memShow || done.current || timeUp) return;
    if (status === 'miss' && k !== 'del') { setStatus(null); }
    if (k === 'ok') { if (input === '' || input === '-') record(false, '—'); else record(matches(q, input), showInput(input)); return; }
    let v = status === 'miss' ? '' : input;
    if (k === 'del') v = v.slice(0, -1);
    else if (k === '-') v = v.startsWith('-') ? v.slice(1) : '-' + v;
    else if (k === ',') { if (!v.includes(',')) v = (v === '' || v === '-' ? v + '0' : v) + ','; }
    else if (v.replace(/[-,]/g, '').length < 12) v += k;
    setInput(v);
    if (matches(q, v)) record(true, showInput(v));
    else if (q.kind === 'memory' && v.length >= q.answer.length) record(false, v);
  };

  const pick = (c) => {
    if ((status && status !== 'miss') || done.current || timeUp || gone.includes(c)) return;
    setPicked(c);
    if (timed && c !== q.answer) { setGone((g) => [...g, c]); }
    record(c === q.answer, c);
  };

  // teclado físico (útil no computador)
  useEffect(() => {
    const onKey = (e) => {
      if (q.kind === 'choice') {
        const i = '1234'.indexOf(e.key);
        if (i >= 0 && q.choices[i]) pick(q.choices[i]);
        return;
      }
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter') press('ok');
      else if (e.key === '-' && q.allowNeg) press('-');
      else if ((e.key === ',' || e.key === '.') && q.allowDec) press(',');
      else if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const P = PILLARS[q.ref.p];
  const acc = accOf(q.ref.p);
  const secs = Math.ceil(remaining / 1000);
  const ringLabel = secs >= 60 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : `${secs}s`;
  const shownStatus = status === 'miss' ? 'bad' : status;
  const isChoice = q.kind === 'choice';

  let prompt;
  if (q.kind === 'memory') prompt = <div className="memory-box tnum">{memShow ? q.prompt : q.prompt.replace(/\d/g, '•')}</div>;
  else if (q.style === 'text') prompt = <div className="card word">{q.prompt}</div>;
  else if (q.style === 'lines') prompt = <div className="lines tnum">{q.prompt}</div>;
  else if (q.style === 'stroop') prompt = <div className="stroop-word" style={{ color: q.ink }}>{q.prompt}</div>;
  else prompt = <div className={'expr tnum' + (q.prompt.length > 13 ? ' long' : '')}>{q.prompt}</div>;

  return (
    <div className={'ex ' + acc}>
      <header className="ex-head">
        <div className="row" style={{ gap: 10 }}>
          <button className="round-btn press" onClick={finish} aria-label="Encerrar"><Icon name="close" size={18} /></button>
          <span className="small muted tnum" style={{ fontWeight: 600 }}>Acertos {correct}</span>
        </div>
        {timed ? <TimerRing fraction={remaining / (cfg.duration * 1000)} label={ringLabel} />
          : <span className="small tnum" style={{ fontWeight: 600 }}>{Math.min(idx + 1, total)} / {total}</span>}
        <span className="small muted right tnum" style={{ fontWeight: 600 }}>{cfg.mode === 'daily' ? (P.short || P.name.split(' ')[0]) : evo ? `Fase ${evoUi.stage}/${STAGES.length}` : `Nível ${q.ref.l}`}</span>
      </header>

      <main className="ex-main" key={idx}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%', animation: 'fadeUp .3s cubic-bezier(.2,0,0,1)' }}>
          {evo ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <span className="ex-label">{STAGES[evoUi.stage - 1].title} · {STAGES[evoUi.stage - 1].sub}</span>
              <div className="evo-dots">{Array.from({ length: STEP_UP }, (_, i) => <i key={i} className={i < evoUi.streak ? 'on' : ''} />)}</div>
              {evoUi.toast && <span key={idx} className={'evo-toast ' + evoUi.toast}>{evoUi.toast === 'up' ? `Subiu para a fase ${evoUi.stage}` : `Voltou para a fase ${evoUi.stage}`}</span>}
            </div>
          ) : <span className="ex-label">{P.name}</span>}
          {prompt}
          {q.ask && <span className="ask">{memShow ? 'Memorize…' : q.ask}</span>}
        </div>

        {isChoice ? (
          <div className="opts">
            {q.choices.map((c) => {
              const final = status === 'ok' || status === 'bad';
              const cls = final ? (c === q.answer ? ' ok' : c === picked ? ' bad' : ' dim')
                : gone.includes(c) ? ' gone' + (status === 'miss' && c === picked ? ' bad' : '') : '';
              return <button key={c} className={'opt tnum' + cls} onClick={() => pick(c)}>{c}</button>;
            })}
          </div>
        ) : (
          <div className={'answer tnum' + (input === '' ? ' empty' : '') + (shownStatus ? ' ' + shownStatus : '')}>
            {input === '' ? '?' : showInput(input)}{input !== '' && q.unit ? q.unit : ''}
          </div>
        )}
        <div className="reveal">
          {status === 'bad' && timeUp && <span style={{ display: 'block', color: 'var(--red)', fontWeight: 600, marginBottom: 4 }}>Tempo esgotado</span>}
          {status === 'bad' && <>Resposta: <b>{isChoice ? q.answer : showAnswer(q)}</b>{q.explain ? ` · ${q.explain}` : ''}</>}
        </div>
      </main>

      {!isChoice && (
        <section aria-label="Teclado numérico">
          {(q.allowNeg || q.allowDec) && (
            <div className="extra">
              {q.allowNeg && <button className="key" onClick={() => press('-')}>±</button>}
              {q.allowDec && <button className="key" onClick={() => press(',')}>,</button>}
            </div>
          )}
          <div className="keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => <button key={k} className="key tnum" onClick={() => press(k)}>{k}</button>)}
            <button className="key fn" onClick={() => press('del')} aria-label="Apagar"><Icon name="backspace" size={26} /></button>
            <button className="key tnum" onClick={() => press('0')}>0</button>
            <button className="key ok" onClick={() => press('ok')} aria-label="Confirmar"><Icon name="check" size={26} stroke={2.4} /></button>
          </div>
        </section>
      )}
      {isChoice && <div className="ex-foot">{evo ? `${STEP_UP} acertos seguidos sobem de fase · 1 erro desce` : timed ? `${correct} ${correct === 1 ? 'acerto' : 'acertos'} seguidos` : `Questão ${Math.min(idx + 1, total)} de ${total}`}</div>}
    </div>
  );
}
