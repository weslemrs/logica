import { PILLARS } from '../gen/index.js';
import { effDuration } from '../store.js';
import TimePicker from './TimePicker.jsx';
import { randomSeed, dateSeed } from '../rng.js';
import Icon from '../icons.jsx';

const ACC = { blue: 'acc-blue', green: 'acc-green', orange: 'acc-orange', purple: 'acc-purple' };
export const accOf = (p) => (p === 'mix' || !p ? 'acc-blue' : ACC[PILLARS[p].color]);

export default function StartSheet({ state, sheet, close, setSettings, start }) {
  const isDaily = sheet.mode === 'daily';
  const pill = !isDaily && PILLARS[sheet.p];
  const title = isDaily ? 'Treino do dia' : pill.name;
  const subtitle = isDaily ? 'Mistura dos 4 módulos, no seu nível atual' : `Nível ${sheet.level} · ${pill.levels[sheet.level - 1].title}`;

  const go = () => start({
    mode: sheet.mode, p: sheet.p, level: sheet.level, duration: effDuration(state.settings),
    seed: isDaily ? dateSeed() : randomSeed(),
  });

  return (
    <>
      <div className="backdrop" onClick={close} />
      <div className={'sheet ' + accOf(sheet.p)} role="dialog" aria-label={title}>
        <div className="grabber" />
        <div className="row">
          <div className="icon-dot"><Icon name={isDaily ? 'bolt' : pill.icon} /></div>
          <div style={{ flex: 1 }}>
            <h2 className="h3">{title}</h2>
            <div className="small muted">{subtitle}</div>
          </div>
          <button className="round-btn press" onClick={close} aria-label="Fechar"><Icon name="close" size={18} /></button>
        </div>
        <TimePicker settings={state.settings} setSettings={setSettings} />
        <button className="btn press" onClick={go}><Icon name="play" fill size={18} />Começar</button>
      </div>
    </>
  );
}
