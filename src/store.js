import { dayKey } from './rng.js';
import { ORDER } from './gen/index.js';

const KEY = 'logica:v1';
export const LEVELS = 5;
export const PTS_RIGHT = 4;
export const PTS_WRONG = 1;

// Tempo por questão: 1 s a 2 min, ou livre (sem relógio)
export const QTIME_MIN = 1;
export const QTIME_MAX = 120;
export const effDuration = (st) => (st.free ? 0 : st.qtime || 10);
export function fmtTime(s) {
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60), r = s % 60;
  return r ? `${m} min ${r} s` : `${m} min`;
}
export const FREE_COUNT = 10; // questões no modo sem tempo

export function defaults() {
  const pillars = {};
  for (const p of ORDER) pillars[p] = { level: 1, progress: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
  return {
    settings: { theme: 'auto', sound: false, haptics: true, qtime: 10, free: false, name: 'Wes' },
    pillars,
    xp: 0,
    streak: { count: 0, last: null },
    history: [],   // {date, p, correct, wrong, dur, avgMs}
    errors: [],    // {ref:{p,l,d,s}, given, date}
    best: {},      // "p:dur" -> acertos
    dailyDone: null,
    updatedAt: 0,
    evoBest: 0,
  };
}

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw) return defaults();
    const d = defaults();
    return { ...d, ...raw, settings: { ...d.settings, ...raw.settings }, pillars: { ...d.pillars, ...raw.pillars } };
  } catch { return defaults(); }
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* cheio */ } }

export const difficultyFor = (pill, level) => {
  if (level < pill.level) return 3;
  const pr = pill.progress[level] || 0;
  return pr < 34 ? 1 : pr < 67 ? 2 : 3;
};

export function streakAlive(streak) {
  if (!streak.last) return 0;
  const today = dayKey(), y = new Date(); y.setDate(y.getDate() - 1);
  return streak.last === today || streak.last === dayKey(y) ? streak.count : 0;
}

// Aplica o resultado de uma sessão ao progresso. Retorna {state, info}
export function applySession(state, run) {
  const s = structuredClone(state);
  const today = dayKey();
  const unlocked = [];
  // pontos por (pilar, nível)
  for (const a of run.answers) {
    if (run.mode === 'review') continue;
    const pill = s.pillars[a.ref.p];
    if (!pill) continue; // Evolução não mexe nos níveis
    const l = a.ref.l;
    const before = pill.progress[l] || 0;
    const after = Math.max(0, Math.min(100, before + (a.ok ? PTS_RIGHT : -PTS_WRONG)));
    pill.progress[l] = after;
    if (after >= 100 && l === pill.level && pill.level < LEVELS) {
      pill.level += 1;
      unlocked.push({ p: a.ref.p, level: pill.level });
    }
  }
  const correct = run.answers.filter((a) => a.ok).length;
  const wrong = run.answers.length - correct;
  const xp = correct * 10 + (run.mode === 'daily' ? 20 : 0);
  s.xp += xp;

  // erros para revisão (sem duplicar), acertos na revisão saem da lista
  const keyOf = (r) => `${r.p}-${r.l}-${r.d}-${r.s}`;
  if (run.mode === 'review') {
    const fixed = new Set(run.answers.filter((a) => a.ok).map((a) => keyOf(a.ref)));
    s.errors = s.errors.filter((e) => !fixed.has(keyOf(e.ref)));
  } else if (run.mode !== 'mem') {
    const have = new Set(s.errors.map((e) => keyOf(e.ref)));
    for (const a of run.answers) if (!a.ok && !have.has(keyOf(a.ref))) s.errors.unshift({ ref: a.ref, given: a.given, date: today });
    s.errors = s.errors.slice(0, 150);
  }

  // sequência de dias
  if (run.answers.length > 0) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (s.streak.last === today) { /* já contou hoje */ }
    else if (s.streak.last === dayKey(y)) s.streak = { count: s.streak.count + 1, last: today };
    else s.streak = { count: 1, last: today };
  }
  if (run.mode === 'daily') s.dailyDone = today;
  if (run.evo) s.evoBest = Math.max(s.evoBest || 0, run.evo.max);

  // recorde
  const bestKey = run.mem ? `mem-${run.mem.variant}` : `${run.mode === 'daily' ? 'daily' : run.mode === 'evo' ? 'evo' : run.p}:${run.duration}`;
  const score = run.mem ? run.mem.max : run.evo ? run.evo.max : correct;
  const record = run.mode !== 'review' && score > (run.evo ? 1 : 0) && score > (s.best[bestKey] || 0);
  if (record) s.best[bestKey] = score;

  const times = run.answers.map((a) => a.ms);
  const avgMs = times.length ? times.reduce((x, y) => x + y, 0) / times.length : 0;
  s.updatedAt = Date.now();
  s.history.push({ id: Math.random().toString(36).slice(2, 10), date: today, p: run.mode === 'daily' ? 'mix' : run.mode === 'evo' ? 'evo' : run.p, correct, wrong, dur: run.duration, avgMs: Math.round(avgMs) });
  s.history = s.history.slice(-400);

  return { state: s, info: { correct, wrong, xp, record, avgMs, unlocked } };
}
