import { PILLARS, ORDER } from '../gen/index.js';
import Icon from '../icons.jsx';
import { accOf } from '../components/StartSheet.jsx';

export default function Modules({ state, go, openSheet }) {
  return (
    <main className="screen">
      <h1 className="h1">Módulos</h1>
      {ORDER.map((p) => {
        const P = PILLARS[p], pill = state.pillars[p];
        const pr = pill.progress[pill.level] || 0;
        return (
          <section key={p} className={'card ' + accOf(p)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <button className="row press" style={{ textAlign: 'left' }} onClick={() => go({ name: 'map', p })}>
              <div className="icon-dot"><Icon name={P.icon} /></div>
              <div style={{ flex: 1 }}>
                <div className="h3">{P.name}</div>
                <div className="small muted">Nível {pill.level} · {P.levels[pill.level - 1].title}</div>
              </div>
              <Icon name="chevron" size={18} style={{ color: 'var(--text3)' }} />
            </button>
            <div className="bar"><i style={{ width: `${pr}%` }} /></div>
            <button className="btn press" style={{ height: 46, fontSize: 16 }} onClick={() => openSheet({ mode: 'level', p, level: pill.level })}>
              <Icon name="play" fill size={16} />Continuar nível {pill.level}
            </button>
          </section>
        );
      })}
    </main>
  );
}
