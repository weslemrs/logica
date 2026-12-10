import { PILLARS, ORDER } from '../gen/index.js';
import { streakAlive, effDuration, fmtTime } from '../store.js';
import { dayKey } from '../rng.js';
import Icon from '../icons.jsx';
import { accOf } from '../components/StartSheet.jsx';

export const overall = (pill) => {
  const done = (pill.level - 1) * 100 + (pill.progress[pill.level] || 0);
  return Math.min(1, done / 500);
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export default function Home({ state, go, openSheet }) {
  const wd = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const weekday = wd.charAt(0).toUpperCase() + wd.slice(1);
  const streak = streakAlive(state.streak);
  const doneToday = state.dailyDone === dayKey();
  const d = effDuration(state.settings);
  const dur = d ? `${fmtTime(d)} por questão` : 'tempo livre';
  const name = state.settings.name?.trim();

  return (
    <main className="screen">
      <header className="between">
        <div>
          <div className="eyebrow">{weekday}</div>
          <h1 className="h1">{greeting()}{name ? `, ${name}` : ''}</h1>
        </div>
        <div className="pill tnum" style={{ color: streak ? 'var(--orange)' : 'var(--text3)' }}>
          <Icon name="flame" size={18} fill={!!streak} />
          <span style={{ color: 'var(--text)' }}>{streak} {streak === 1 ? 'dia' : 'dias'}</span>
        </div>
      </header>

      <section className="card acc-blue" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div className="small" style={{ color: 'var(--blue)', fontWeight: 600 }}>{doneToday ? 'Feito hoje ✓' : 'Desafio do dia'} · {dur}</div>
          <h2 className="h2" style={{ marginTop: 4 }}>Treino do dia</h2>
          <p className="body muted" style={{ margin: '6px 0 0' }}>
            Cálculo, dia a dia, trigonometria e lógica no seu nível. As questões são as mesmas o dia todo.
          </p>
        </div>
        <button className="btn press" onClick={() => openSheet({ mode: 'daily' })}>
          <Icon name="play" fill size={18} />{doneToday ? 'Treinar de novo' : 'Começar'}
        </button>
      </section>

      <section className="card acc-blue row press" role="button" onClick={() => openSheet({ mode: 'evo' })} style={{ cursor: 'pointer' }}>
        <div className="icon-dot"><Icon name="up" /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 17 }}>Evolução</div>
          <div className="small muted">Da soma às integrais, sem trocar de modo{state.evoBest ? ` · recorde: fase ${state.evoBest}` : ''}</div>
        </div>
        <Icon name="play" size={18} fill style={{ color: 'var(--blue)' }} />
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 className="h3">Módulos</h2>
        <div className="grid2">
          {ORDER.map((p) => {
            const pill = state.pillars[p];
            return (
              <button key={p} className={'card module press ' + accOf(p)} onClick={() => go({ name: 'map', p })}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="icon-dot"><Icon name={PILLARS[p].icon} /></div>
                  <div>
                    <div className="title">{PILLARS[p].name}</div>
                    <div className="small muted tnum" style={{ marginTop: 2 }}>Nível {pill.level}</div>
                  </div>
                </div>
                <div className="bar"><i style={{ width: `${overall(pill) * 100}%` }} /></div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
