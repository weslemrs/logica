import { PILLARS, ORDER } from '../gen/index.js';
import { streakAlive } from '../store.js';
import Icon from '../icons.jsx';
import WeekChart, { lastDays } from '../components/WeekChart.jsx';
import { accOf } from '../components/StartSheet.jsx';
import { overall } from './Home.jsx';
import { br } from '../format.js';

export default function Progress({ state, go }) {
  const streak = streakAlive(state.streak);
  const week = lastDays(state.history).reduce((a, d) => a + d.correct, 0);
  const all = state.history.reduce((a, h) => ({ c: a.c + h.correct, t: a.t + h.correct + h.wrong }), { c: 0, t: 0 });
  return (
    <main className="screen acc-blue">
      <h1 className="h1">Progresso</h1>
      <section className="stats">
        <div className="card stat"><b className="tnum" style={{ color: 'var(--orange)' }}>{streak}</b><span>dias seguidos</span></div>
        <div className="card stat"><b className="tnum">{br(state.xp)}</b><span>XP total</span></div>
        <div className="card stat"><b className="tnum">{all.t ? Math.round((all.c / all.t) * 100) : 0}%</b><span>precisão geral</span></div>
      </section>

      <section className="card">
        <div className="between" style={{ marginBottom: 14 }}>
          <span style={{ fontWeight: 600 }}>Esta semana</span>
          <span className="small muted tnum">{week} acertos</span>
        </div>
        <WeekChart history={state.history} />
      </section>

      <section>
        <div className="section-label">Módulos</div>
        <div className="list">
          {ORDER.map((p) => {
            const pill = state.pillars[p];
            return (
              <button key={p} className={'list-item press ' + accOf(p)} onClick={() => go({ name: 'map', p })}>
                <div className="icon-dot" style={{ width: 34, height: 34 }}><Icon name={PILLARS[p].icon} size={18} /></div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="between"><span style={{ fontWeight: 500 }}>{PILLARS[p].name}</span><span className="small muted tnum">Nível {pill.level}/5</span></div>
                  <div className="bar"><i style={{ width: `${overall(pill) * 100}%` }} /></div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="section-label">Revisão</div>
        <div className="list">
          <button className="list-item press" onClick={() => go({ name: 'review' })}>
            <Icon name="refresh" size={20} style={{ color: 'var(--red)' }} />
            <span style={{ flex: 1 }}>Erros salvos</span>
            <span className="muted tnum">{state.errors.length}</span>
            <Icon name="chevron" size={16} style={{ color: 'var(--text3)' }} />
          </button>
        </div>
      </section>
    </main>
  );
}
