import { PILLARS } from '../gen/index.js';
import Icon from '../icons.jsx';
import { accOf } from '../components/StartSheet.jsx';

export default function LevelMap({ state, p, back, openSheet, start }) {
  const P = PILLARS[p], pill = state.pillars[p];
  return (
    <main className={'screen ' + accOf(p)}>
      <header className="row">
        <button className="round-btn press" onClick={back} aria-label="Voltar"><Icon name="back" size={18} /></button>
        <div>
          <h1 className="h2">{P.name}</h1>
          <div className="small muted">Todos os níveis liberados · escolha qualquer um</div>
        </div>
      </header>
      {p === 'calc' && (<section key="evo" className="card acc-blue row press" role="button" onClick={() => openSheet({ mode: 'evo' })} style={{ cursor: 'pointer' }}>
        <div className="icon-dot"><Icon name="up" /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 17 }}>Evolução</div>
          <div className="small muted">Da soma às integrais, sem trocar de modo{state.evoBest ? ` · recorde: fase ${state.evoBest}` : ''}</div>
        </div>
        <Icon name="play" size={18} fill style={{ color: 'var(--blue)' }} />
      </section>)}
      {p === 'logic' && (
        <section className="card acc-purple" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="row">
            <div className="icon-dot"><Icon name="puzzle" /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 17 }}>Sequência</div>
              <div className="small muted">Acertou: +1 item · errou: repete · errou de novo: −1</div>
            </div>
          </div>
          <div className="grid2">
            <button className="btn press" style={{ height: 46, fontSize: 16 }} onClick={() => start({ mode: 'mem', variant: 'num', p: 'logic', duration: 0 })}>
              Números{state.best['mem-num'] ? ` · ${state.best['mem-num']}` : ''}
            </button>
            <button className="btn press" style={{ height: 46, fontSize: 16 }} onClick={() => start({ mode: 'mem', variant: 'color', p: 'logic', duration: 0 })}>
              Cores{state.best['mem-color'] ? ` · ${state.best['mem-color']}` : ''}
            </button>
          </div>
        </section>
      )}
      <div className="path">
        {P.levels.map((lv, i) => {
          const n = i + 1;
          const pr = pill.progress[n] || 0;
          const st = pr >= 100 ? 'done' : n === pill.level ? 'cur' : 'open';
          const label = st === 'done' ? 'Concluído · 100%' : pr > 0 ? `Em andamento · ${pr}%` : 'Livre · toque para treinar';
          return (
            <button key={n} className={'node press ' + st}
              onClick={() => openSheet({ mode: 'level', p, level: n })}>
              <div className="dot">
                {st === 'done' ? <Icon name="check" size={22} stroke={2.4} /> : <Icon name="play" size={st === 'cur' ? 20 : 16} fill />}
              </div>
              <div className="card">
                <div className="between">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{lv.title}</div>
                    <div className="small muted" style={{ marginTop: 2 }}>{label}</div>
                  </div>
                  <span className="small muted tnum">Nível {n}</span>
                </div>
                {st !== 'done' && pr > 0 && <div className="bar" style={{ marginTop: 10 }}><i style={{ width: `${pr}%` }} /></div>}
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
}
