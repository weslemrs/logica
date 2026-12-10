import Icon from '../icons.jsx';

const ITEMS = [['home', 'home', 'Início'], ['modules', 'grid', 'Módulos'], ['progress', 'chart', 'Progresso'], ['settings', 'gear', 'Ajustes']];

export default function TabBar({ tab, go }) {
  return (
    <nav className="tabbar" aria-label="Navegação principal">
      {ITEMS.map(([id, icon, label]) => (
        <button key={id} className={'tab press' + (tab === id ? ' on' : '')} onClick={() => go({ name: id })}>
          <Icon name={icon} size={25} fill={tab === id && id === 'home'} stroke={tab === id ? 2 : 1.7} />
          {label}
        </button>
      ))}
    </nav>
  );
}
