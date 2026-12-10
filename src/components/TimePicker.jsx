import { QTIME_MIN, QTIME_MAX, fmtTime, FREE_COUNT } from '../store.js';
import Icon from '../icons.jsx';

// Barra deslizante (1 s a 2 min por questão) + botão "Tempo livre"
export default function TimePicker({ settings, setSettings, mode }) {
  const { qtime = 10, free } = settings;
  const pct = ((qtime - QTIME_MIN) / (QTIME_MAX - QTIME_MIN)) * 100;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="between">
        <span className="small muted">Tempo por questão</span>
        <span className="tnum" style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3, color: free ? 'var(--text3)' : 'var(--text)' }}>
          {free ? 'Livre' : fmtTime(qtime)}
        </span>
      </div>
      <input type="range" className="slider" min={QTIME_MIN} max={QTIME_MAX} step={1} value={qtime} disabled={free}
        style={{ '--pct': `${pct}%` }}
        onChange={(e) => setSettings({ qtime: Number(e.target.value), free: false })} />
      <div className="between small muted tnum" style={{ marginTop: -6 }}><span>1 s</span><span>1 min</span><span>2 min</span></div>
      <button className={'chip press row' + (free ? ' on' : '')} style={{ justifyContent: 'center', gap: 8 }} onClick={() => setSettings({ free: !free })}>
        <Icon name="timer" size={18} />Tempo livre
      </button>
      <div className="small muted">
        {mode === 'evo'
          ? (free ? 'Sem relógio: vá até onde conseguir e toque em ✕ para encerrar.' : 'Acertou, o tempo renova. Se o tempo acabar, o treino termina.')
          : free ? `Sem relógio: ${FREE_COUNT} questões, no seu ritmo.` : 'Acertou, o tempo renova. Errou, tente de novo enquanto houver tempo. Se o tempo acabar, o treino termina.'}
      </div>
    </div>
  );
}
