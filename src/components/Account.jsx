import { useState } from 'react';
import { supabase, friendlyError } from '../sync.js';
import Icon from '../icons.jsx';

const input = {
  width: '100%', height: 48, borderRadius: 12, border: '.5px solid var(--sep)', background: 'var(--fill)',
  color: 'var(--text)', font: 'inherit', fontSize: 16, padding: '0 14px', outline: 'none', WebkitUserSelect: 'text', userSelect: 'text',
};

export default function Account({ user, sync, doSync }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true); setMsg('');
    try { await fn(); } catch (e) { setMsg(friendlyError(e)); } finally { setBusy(false); }
  };
  const signIn = () => run(async () => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    if (error) throw error;
  });
  const signUp = () => run(async () => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: pass, options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
    if (!data.session) setMsg('Conta criada! Abra o e-mail de confirmação, toque no link e depois volte aqui e toque em "Entrar".');
  });

  if (user) {
    const when = sync.at ? sync.at.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;
    const line = sync.status === 'syncing' ? 'Sincronizando…' : sync.status === 'error' ? sync.msg : when ? `Sincronizado às ${when}` : 'Conectado';
    return (
      <div className="list">
        <div className="list-item">
          <Icon name="refresh" size={20} style={{ color: sync.status === 'error' ? 'var(--red)' : 'var(--green)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</span>
            <span className="small muted">{line}</span>
          </div>
        </div>
        <button className="list-item" style={{ color: 'var(--blue)' }} onClick={doSync} disabled={sync.status === 'syncing'}>Sincronizar agora</button>
        <button className="list-item" style={{ color: 'var(--red)' }} onClick={() => supabase.auth.signOut()}>Sair da conta</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16 }}>
      <div className="small muted">Entre para usar o mesmo progresso no iPhone, no computador e em outros aparelhos. Sem conta, tudo continua salvo só neste aparelho.</div>
      <input style={input} type="email" inputMode="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input style={input} type="password" autoComplete="current-password" placeholder="Senha (mín. 6 caracteres)" value={pass} onChange={(e) => setPass(e.target.value)} />
      {msg && <div className="small" style={{ color: msg.startsWith('Conta criada') ? 'var(--green)' : 'var(--red)' }}>{msg}</div>}
      <div className="grid2">
        <button className="btn secondary press" style={{ height: 46, fontSize: 16 }} disabled={busy} onClick={signUp}>Criar conta</button>
        <button className="btn press" style={{ height: 46, fontSize: 16 }} disabled={busy || !email || !pass} onClick={signIn}>{busy ? '…' : 'Entrar'}</button>
      </div>
    </div>
  );
}
