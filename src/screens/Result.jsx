import { PILLARS } from '../gen/index.js';
import Icon from '../icons.jsx';
import WeekChart from '../components/WeekChart.jsx';
import { accOf } from '../components/StartSheet.jsx';
import { br } from '../format.js';
import { ErrorList } from './Review.jsx';
import { STAGES } from '../gen/evo.js';

export default function Result({ state, run, info, onContinue, onReview, onAgain }) {
  const total = info.correct + info.wrong;
  const pct = total ? Math.round((info.correct / total) * 100) : 0;
  const timed = run.duration > 0;
  const solved = total - (run.timeUp ? 1 : 0);
  const title = run.mem ? (run.mem.max >= 9 ? 'Memória afiada!' : run.mem.max >= 6 ? 'Muito bem' : run.mem.max >= 4 ? 'Bom treino' : 'Continue praticando') : run.evo ? (run.evo.max >= 12 ? 'Excelente!' : run.evo.max >= 7 ? 'Muito bem' : run.evo.max >= 3 ? 'Bom treino' : 'Continue praticando') : timed ? (solved >= 20 ? 'Excelente!' : solved >= 10 ? 'Muito bem' : solved >= 4 ? 'Bom treino' : 'Continue praticando') : pct >= 90 ? 'Excelente!' : pct >= 70 ? 'Muito bem' : pct >= 40 ? 'Bom treino' : 'Continue praticando';
  const sub = run.mem ? `Sequência de ${run.mem.variant === 'color' ? 'cores' : 'números'}` : run.mode === 'daily' ? 'Treino do dia' : run.mode === 'review' ? 'Revisão de erros' : run.mode === 'evo' ? 'Evolução' : `${PILLARS[run.p].name} · Nível ${run.level}`;
  return (
    <main className={'screen ' + accOf(run.mode === 'level' ? run.p : null)} style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)' }}>
      <header style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', paddingTop: 12 }}>
        <div className="big-check" style={pct < 60 ? { background: 'var(--acc-bg)', color: 'var(--acc)' } : null}>
          <Icon name={pct < 60 ? 'up' : 'check'} size={40} stroke={2.4} />
        </div>
        {info.record && <span className="badge"><Icon name="trophy" size={16} />Novo recorde</span>}
        <h1 className="h1">{title}</h1>
        <div className="small muted">{sub}{timed ? ` · ${run.duration} s por questão` : ''}{run.timeUp ? ' · tempo esgotado' : ''}</div>
      </header>

      <section className="stats">
        {run.mem
          ? <div className="card stat"><b className="tnum">{run.mem.max || '—'}</b><span>maior sequência</span></div>
          : run.evo
          ? <div className="card stat"><b className="tnum">{run.evo.max}<span style={{ fontSize: 14, color: 'var(--text3)' }}>/{STAGES.length}</span></b><span>fase máxima</span></div>
          : timed
          ? <div className="card stat"><b className="tnum">{solved}</b><span>resolvidas ({info.correct} de primeira)</span></div>
          : <div className="card stat"><b className="tnum">{pct}%</b><span>acertos ({info.correct}/{total})</span></div>}
        {run.mem
          ? <div className="card stat"><b className="tnum">{info.correct}/{total}</b><span>rodadas certas</span></div>
          : <div className="card stat"><b className="tnum">{br(info.avgMs / 1000, 1)} s</b><span>por questão</span></div>}
        <div className="card stat"><b className="tnum" style={{ color: 'var(--acc)' }}>+{info.xp}</b><span>XP</span></div>
      </section>

      {run.evo && (
        <div className="card row acc-blue">
          <div className="icon-dot"><Icon name="up" /></div>
          <div><div style={{ fontWeight: 600 }}>Chegou até: {STAGES[run.evo.max - 1].title}</div>
            <div className="small muted">{STAGES[run.evo.max - 1].sub} · seu recorde: fase {Math.max(state.evoBest || 0, run.evo.max)}</div></div>
        </div>
      )}

      {info.unlocked.map((u) => (
        <div key={u.p} className={'card row ' + accOf(u.p)}>
          <div className="icon-dot"><Icon name="up" /></div>
          <div><div style={{ fontWeight: 600 }}>Nível {u.level - 1} concluído!</div>
            <div className="small muted">{PILLARS[u.p].name} · próximo sugerido: {PILLARS[u.p].levels[u.level - 1].title}</div></div>
        </div>
      ))}

      {info.wrong > 0 && !run.mem && (
        <section>
          <div className="section-label">Respostas que você errou ({info.wrong})</div>
          <ErrorList list={run.answers.filter((a) => !a.ok)} />
        </section>
      )}

      <section className="card">
        <div className="between" style={{ marginBottom: 14 }}>
          <span style={{ fontWeight: 600 }}>Acertos nos últimos 7 dias</span>
        </div>
        <WeekChart history={state.history} />
      </section>

      <footer style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn press" onClick={onContinue}>Continuar</button>
        <div className="grid2">
          <button className="btn secondary press" onClick={onAgain}><Icon name="refresh" size={18} />De novo</button>
          <button className="btn secondary press" onClick={onReview} disabled={!info.wrong || !!run.mem} style={{ opacity: info.wrong && !run.mem ? 1 : .4 }}>
            <Icon name="bolt" size={18} />Refazer erros
          </button>
        </div>
      </footer>
    </main>
  );
}
