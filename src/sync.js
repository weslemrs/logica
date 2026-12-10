// Sincronização do progresso com o Supabase (login por e-mail e senha).
import { createClient } from '@supabase/supabase-js';
import { dayKey } from './rng.js';

const URL = 'https://wricqxvxemoaqjqxleak.supabase.co';
const KEY = 'sb_publishable_HCXP7uTJh4HTkIe7QEzZ6g_zQQWHFzU'; // chave pública (segura no app; o banco é protegido por RLS)

export const supabase = createClient(URL, KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'logica:auth' },
});

// O que vai para a nuvem: tudo menos ajustes do aparelho (tema, som, tempo...)
const toCloud = (s) => { const { settings, ...rest } = s; return { ...rest, name: settings?.name || '' }; };

const histKey = (h) => h.id || `${h.date}|${h.p}|${h.correct}|${h.wrong}|${h.dur}|${h.avgMs}`;
const errKey = (e) => `${e.ref.p}-${e.ref.l}-${e.ref.d}-${e.ref.s}`;

// Junta o progresso de dois aparelhos sem perder nada
export function merge(local, remote) {
  if (!remote) return local;
  const out = { ...local };
  const pillars = {};
  for (const p of new Set([...Object.keys(local.pillars || {}), ...Object.keys(remote.pillars || {})])) {
    const a = local.pillars?.[p] || { level: 1, progress: {} }, b = remote.pillars?.[p] || { level: 1, progress: {} };
    const progress = {};
    for (const l of new Set([...Object.keys(a.progress), ...Object.keys(b.progress)])) progress[l] = Math.max(a.progress[l] || 0, b.progress[l] || 0);
    pillars[p] = { level: Math.max(a.level, b.level), progress };
  }
  out.pillars = pillars;
  out.xp = Math.max(local.xp || 0, remote.xp || 0);

  const hist = new Map();
  for (const h of [...(remote.history || []), ...(local.history || [])]) hist.set(histKey(h), h);
  out.history = [...hist.values()].sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)).slice(-400);

  // sequência de dias recalculada a partir do histórico juntado
  const days = new Set(out.history.map((h) => h.date));
  const last = [...days].sort().at(-1);
  if (last) {
    let count = 0; const d = new Date(last + 'T12:00:00');
    while (days.has(dayKey(d))) { count++; d.setDate(d.getDate() - 1); }
    const sa = local.streak || {}, sb = remote.streak || {};
    const recorded = Math.max(sa.last === last ? sa.count || 0 : 0, sb.last === last ? sb.count || 0 : 0);
    out.streak = { last, count: Math.max(count, recorded) };
  }

  // erros: vale a lista do aparelho que mexeu por último (para revisões feitas não voltarem)
  const newer = (remote.updatedAt || 0) > (local.updatedAt || 0) ? remote : local;
  const seen = new Set();
  out.errors = (newer.errors || []).filter((e) => { const k = errKey(e); if (seen.has(k)) return false; seen.add(k); return true; });

  out.best = { ...(remote.best || {}) };
  for (const [k, v] of Object.entries(local.best || {})) out.best[k] = Math.max(v, out.best[k] || 0);
  out.dailyDone = (local.dailyDone || '') > (remote.dailyDone || '') ? local.dailyDone : remote.dailyDone || local.dailyDone;
  out.evoBest = Math.max(local.evoBest || 0, remote.evoBest || 0);
  out.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
  out.settings = { ...local.settings, name: local.settings?.name || remote.name || '' };
  return out;
}

async function pull() {
  const { data, error } = await supabase.from('progress').select('data').maybeSingle();
  if (error) throw error;
  return data?.data || null;
}

export async function push(state) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from('progress').upsert({ user_id: user.id, data: toCloud(state), updated_at: new Date().toISOString() });
  if (error) throw error;
}

// Baixa, junta e sobe. Retorna o estado juntado.
export async function syncNow(local) {
  const remote = await pull();
  const merged = merge(local, remote);
  await push(merged);
  return merged;
}

export function friendlyError(e) {
  const m = (e?.message || String(e)).toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou senha incorretos.';
  if (m.includes('email not confirmed')) return 'Confirme seu e-mail (veja a caixa de entrada) e tente de novo.';
  if (m.includes('already registered')) return 'Esse e-mail já tem conta. Use "Entrar".';
  if (m.includes('password should be')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (m.includes('fetch') || m.includes('network')) return 'Sem internet. Seu progresso continua salvo no aparelho.';
  if (m.includes('rate limit')) return 'Muitas tentativas. Espere um pouco e tente de novo.';
  return e?.message || 'Erro desconhecido.';
}
