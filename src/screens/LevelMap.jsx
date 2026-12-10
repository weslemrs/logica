import { PILLARS } from '../gen/index.js';
import Icon from '../icons.jsx';
import { accOf } from '../components/StartSheet.jsx';

export default function LevelMap({ state, p, back, openSheet }) {
  const P = PILLARS[p], pill = state.pillars[p];
  return (
    <main className={'screen ' + accOf(p)}>
      <header className="row">
        <button className="round-btn press" onClick={back} aria-label="Voltar"><Icon name="back" size={18} /></button>
        <div>
          <h1 className="h2">{P.name}</h1>
          <div className="small muted">Trilha de níveis · 100 pontos liberam o próximo</div>
        </div>
      </header>
      <div className="path">
        {P.levels.map((lv, i) => {
          const n = i + 1;
          const st = n < pill.level ? 'done' : n === pill.level ? 'cur' : 'locked';
          const pr = pill.progress[n] || 0;
          const label = st === 'done' ? 'Concluído · toque para revisar' : st === 'cur' ? `Em andamento · ${pr}%` : 'Bloqueado';
          return (
            <button key={n} className={'node press ' + st} disabled={st === 'locked'}
              onClick={() => openSheet({ mode: 'level', p, level: n })}>
              <div className="dot">
                {st === 'done' ? <Icon name="check" size={22} stroke={2.4} /> : st === 'cur' ? <Icon name="play" size={20} fill /> : <Icon name="lock" size={18} />}
              </div>
              <div className="card">
                <div className="between">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{lv.title}</div>
                    <div className="small muted" style={{ marginTop: 2 }}>{label}</div>
                  </div>
                  <span className="small muted tnum">Nível {n}</span>
                </div>
                {st === 'cur' && <div className="bar" style={{ marginTop: 10 }}><i style={{ width: `${pr}%` }} /></div>}
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
}
