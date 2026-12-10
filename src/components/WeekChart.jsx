import { dayKey } from '../rng.js';

const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function lastDays(history, n = 7) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = dayKey(d);
    const correct = history.filter((h) => h.date === k).reduce((a, h) => a + h.correct, 0);
    out.push({ k, label: i === 0 ? 'Hoje' : WD[d.getDay()], correct });
  }
  return out;
}

export default function WeekChart({ history }) {
  const days = lastDays(history);
  const max = Math.max(10, ...days.map((d) => d.correct));
  return (
    <div className="chart-bars">
      {days.map((d) => (
        <div key={d.k}>
          <span className="tnum" style={{ color: 'var(--text2)' }}>{d.correct || ''}</span>
          <i className={d.correct ? '' : 'zero'} style={{ height: `${Math.max(4, (d.correct / max) * 80)}%` }} />
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
