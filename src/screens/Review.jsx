import { PILLARS, generate } from '../gen/index.js';
import Icon from '../icons.jsx';
import { accOf } from '../components/StartSheet.jsx';
import { showAnswer } from './Session.jsx';
import { randomSeed } from '../rng.js';

export default function Review({ state, items, back, start }) {
  const list = items || state.errors;
  const fromSaved = !items;
  return (
    <main className="screen" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)' }}>
      <header className="row">
        <button className="round-btn press" onClick={back} aria-label="Voltar"><Icon name="back" size={18} /></button>
        <div>
          <h1 className="h2">{fromSaved ? 'Erros salvos' : 'Revisar erros'}</h1>
          <div className="small muted">{list.length} {list.length === 1 ? 'questão' : 'questões'}</div>
        </div>
      </header>

      {list.length === 0 ? <div className="empty-state">Nenhum erro para revisar. 🎯</div> : (
        <>
          <button className="btn press" onClick={() => start({ mode: 'review', items: list.slice(0, 30), duration: 0, seed: randomSeed() })}>
            <Icon name="refresh" size={18} />Refazer {Math.min(list.length, 30)} {list.length === 1 ? 'questão' : 'questões'}
          </button>
          <div className="small muted" style={{ marginTop: -14 }}>Acertou na revisão? A questão sai da lista.</div>
          <ErrorList list={list} />
        </>
      )}
    </main>
  );
}

export function ErrorList({ list }) {
  return (
    <div className="list">
            {list.map((e, i) => {
              const q = generate(e.ref.p, e.ref.l, e.ref.d, e.ref.s);
              return (
                <div key={i} className={'err-item ' + accOf(e.ref.p)}>
                  <span className="tag">{PILLARS[e.ref.p].name} · {e.ref.p === 'evo' ? 'Fase' : 'Nível'} {e.ref.l}</span>
                  <div className="err-q tnum">{q.kind === 'memory' ? `Memória: ${q.prompt}` : q.prompt}{q.ask && q.ask !== '= ?' && q.kind !== 'memory' ? `   (${q.ask})` : ''}</div>
                  <div className="small">
                    <span style={{ color: 'var(--red)' }}>Você: {e.given === '⏱' ? 'tempo esgotado' : e.given}</span>
                    <span className="muted"> · </span>
                    <span style={{ color: 'var(--green)', fontWeight: 600 }}>Certo: {q.kind === 'choice' ? q.answer : showAnswer(q)}</span>
                  </div>
                  {q.explain && <div className="small muted">{q.explain}</div>}
                </div>
              );
            })}
    </div>
  );
}
