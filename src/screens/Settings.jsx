import { useState } from 'react';
import { DURATIONS, defaults } from '../store.js';
import Icon from '../icons.jsx';
import { haptic } from '../feedback.js';
import Account from '../components/Account.jsx';

const THEMES = [
  ['light', 'Claro', ['#F5F5F7', '#fff', '#E5E5EA']],
  ['dark', 'Escuro', ['#000', '#1C1C1E', '#2C2C2E']],
  ['auto', 'Automático', null],
];

function Preview({ colors }) {
  if (!colors) {
    return (
      <div className="theme-prev" style={{ padding: 0, flexDirection: 'row', gap: 0 }}>
        <div style={{ flex: 1, background: '#F5F5F7', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}><i style={{ background: '#fff', height: 22 }} /><i style={{ background: '#E5E5EA' }} /></div>
        <div style={{ flex: 1, background: '#000', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}><i style={{ background: '#1C1C1E', height: 22 }} /><i style={{ background: '#2C2C2E' }} /></div>
      </div>
    );
  }
  const [bg, card, line] = colors;
  return (
    <div className="theme-prev" style={{ background: bg, boxShadow: 'inset 0 0 0 .5px var(--sep)' }}>
      <i style={{ background: card, height: 22 }} /><i style={{ background: line, width: '70%' }} /><i style={{ background: line, width: '50%' }} />
    </div>
  );
}

export default function Settings({ state, setSettings, reset, user, sync, doSync }) {
  const s = state.settings;
  const [confirm, setConfirm] = useState(false);
  const Toggle = ({ k, icon, label, sub }) => (
    <button className="list-item" onClick={() => { setSettings({ [k]: !s[k] }); if (k === 'haptics' && !s[k]) haptic('success'); }} role="switch" aria-checked={!!s[k]}>
      <Icon name={icon} size={20} style={{ color: 'var(--text2)' }} />
      <div style={{ display: 'flex', flexDirection: 'column' }}><span>{label}</span>{sub && <span className="small muted">{sub}</span>}</div>
      <span className={'switch' + (s[k] ? ' on' : '')} />
    </button>
  );
  return (
    <main className="screen">
      <h1 className="h1">Ajustes</h1>

      <section>
        <div className="section-label">Conta e sincronização</div>
        <Account user={user} sync={sync} doSync={doSync} />
      </section>

      <section>
        <div className="section-label">Aparência</div>
        <div className="themes">
          {THEMES.map(([id, label, colors]) => (
            <button key={id} className={'theme-opt press' + (s.theme === id ? ' on' : '')} onClick={() => setSettings({ theme: id })}>
              <Preview colors={colors} />
              <span>{label}</span>
              <span className="radio">{s.theme === id && <Icon name="check" size={14} stroke={3} />}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="section-label">Duração padrão do treino</div>
        <div className="card" style={{ padding: 16 }}>
          <div className="chips">
            {DURATIONS.map((d) => (
              <button key={d.s} className={'chip press tnum' + (s.duration === d.s ? ' on' : '')} onClick={() => setSettings({ duration: d.s })}>{d.label}</button>
            ))}
          </div>
          <div className="small muted" style={{ marginTop: 10 }}>Você também pode trocar antes de cada treino.</div>
        </div>
      </section>

      <section>
        <div className="section-label">Preferências</div>
        <div className="list">
          <Toggle k="haptics" icon="bolt" label="Resposta tátil" sub="Vibração leve ao acertar/errar (iOS 18+)" />
          <Toggle k="sound" icon="timer" label="Efeitos sonoros" />
          <label className="list-item">
            <Icon name="home" size={20} style={{ color: 'var(--text2)' }} />
            <span>Seu nome</span>
            <input value={s.name} onChange={(e) => setSettings({ name: e.target.value })} placeholder="Opcional"
              style={{ marginLeft: 'auto', textAlign: 'right', border: 0, background: 'transparent', color: 'var(--text2)', font: 'inherit', width: '50%', outline: 'none' }} />
          </label>
        </div>
      </section>

      <section>
        <div className="section-label">Dados</div>
        <div className="list">
          <button className="list-item" style={{ color: 'var(--red)' }} onClick={() => {
            if (!confirm) { setConfirm(true); setTimeout(() => setConfirm(false), 4000); return; }
            reset({ ...defaults(), settings: s }); setConfirm(false);
          }}>
            {confirm ? 'Toque de novo para apagar tudo' : 'Zerar progresso'}
          </button>
        </div>
        <p className="small muted" style={{ margin: '8px 4px 0' }}>{user ? 'Zerar apaga também o progresso da nuvem.' : 'Sem conta, o progresso fica salvo só neste aparelho.'} Lógica v1.1</p>
      </section>
    </main>
  );
}
