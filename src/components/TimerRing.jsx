export default function TimerRing({ fraction, label }) {
  const R = 24, C = 2 * Math.PI * R;
  return (
    <div className="ring" aria-label="Tempo restante">
      <svg viewBox="0 0 54 54" width="54" height="54">
        <circle cx="27" cy="27" r={R} fill="none" stroke="var(--fill2)" strokeWidth="2.5" />
        <circle cx="27" cy="27" r={R} fill="none" stroke={fraction < 0.15 ? 'var(--red)' : 'var(--acc)'} strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - fraction)} style={{ transition: 'stroke .3s' }} />
      </svg>
      <span className="tnum">{label}</span>
    </div>
  );
}
