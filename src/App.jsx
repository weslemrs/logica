import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, syncNow, push, friendlyError } from './sync.js';
import { load, save, applySession } from './store.js';
import { randomSeed } from './rng.js';
import TabBar from './components/TabBar.jsx';
import StartSheet from './components/StartSheet.jsx';
import Home from './screens/Home.jsx';
import Modules from './screens/Modules.jsx';
import Progress from './screens/Progress.jsx';
import Settings from './screens/Settings.jsx';
import LevelMap from './screens/LevelMap.jsx';
import Session from './screens/Session.jsx';
import MemoryGame from './screens/MemoryGame.jsx';
import Result from './screens/Result.jsx';
import Review from './screens/Review.jsx';

const TABS = ['home', 'modules', 'progress', 'settings'];

function useTheme(theme) {
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const t = theme === 'auto' ? (mq.matches ? 'dark' : 'light') : theme;
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'dark' ? '#000000' : '#F5F5F7');
    };
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [theme]);
}

export default function App() {
  const [state, setState] = useState(load);
  const [route, setRoute] = useState({ name: 'home' });
  const [lastTab, setLastTab] = useState('home');
  const [sheet, setSheet] = useState(null);

  useEffect(() => save(state), [state]);

  // ---- sincronização ----
  const [user, setUser] = useState(null);
  const [sync, setSync] = useState({ status: 'idle', at: null, msg: '' });
  const stateRef = useRef(state); stateRef.current = state;
  const busy = useRef(false);
  const doSync = useCallback(async () => {
    if (busy.current || !navigator.onLine) return;
    busy.current = true;
    setSync((x) => ({ ...x, status: 'syncing', msg: '' }));
    try {
      const merged = await syncNow(stateRef.current);
      setState((cur) => ({ ...merged, settings: cur.settings.name ? cur.settings : merged.settings }));
      setSync({ status: 'ok', at: new Date(), msg: '' });
    } catch (e) {
      setSync({ status: 'error', at: null, msg: friendlyError(e) });
    } finally { busy.current = false; }
  }, []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (user) doSync(); }, [user, doSync]);
  useEffect(() => { if (user && state.updatedAt) { const t = setTimeout(doSync, 1500); return () => clearTimeout(t); } }, [state.updatedAt, user, doSync]);
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'visible' && user) doSync(); };
    document.addEventListener('visibilitychange', onVis); window.addEventListener('online', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('online', onVis); };
  }, [user, doSync]);
  useTheme(state.settings.theme);
  useEffect(() => { window.scrollTo(0, 0); }, [route.name]);

  const setSettings = useCallback((patch) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })), []);
  const go = (r) => { if (TABS.includes(r.name)) setLastTab(r.name); setRoute(r); };

  const start = (cfg) => { setSheet(null); setRoute({ name: 'session', cfg }); };
  const finish = (run) => {
    if (!run.answers.length) { setRoute(run.mode === 'level' ? { name: 'map', p: run.p } : { name: lastTab }); return; }
    const { state: next, info } = applySession(state, run);
    setState(next);
    setRoute({ name: 'result', run, info });
  };

  let screen;
  switch (route.name) {
    case 'home': screen = <Home state={state} go={go} openSheet={setSheet} />; break;
    case 'modules': screen = <Modules state={state} go={go} openSheet={setSheet} />; break;
    case 'progress': screen = <Progress state={state} go={go} />; break;
    case 'settings': screen = <Settings state={state} setSettings={setSettings} user={user} sync={sync} doSync={doSync}
      reset={(s) => { const ns = { ...s, updatedAt: Date.now() }; setState(ns); if (user) push(ns).catch(() => {}); }} />; break;
    case 'map': screen = <LevelMap state={state} p={route.p} back={() => go({ name: lastTab })} openSheet={setSheet} start={start} />; break;
    case 'session': if (route.cfg.mode === 'mem') return <MemoryGame key={JSON.stringify(route.cfg)} state={state} cfg={route.cfg} onFinish={finish} />;
      return <Session key={JSON.stringify(route.cfg)} state={state} cfg={route.cfg} onFinish={finish} />;
    case 'result': screen = <Result state={state} run={route.run} info={route.info}
      onContinue={() => go(route.run.mode === 'level' || route.run.mode === 'mem' ? { name: 'map', p: route.run.p } : { name: lastTab })}
      onReview={() => start({ mode: 'review', items: route.run.answers.filter((a) => !a.ok), duration: 0, seed: randomSeed() })}
      onAgain={() => start({ ...route.run.cfg, seed: randomSeed() })} />; break;
    case 'review': screen = <Review state={state} items={route.items} back={() => setRoute(route.from || { name: 'progress' })} start={start} />; break;
    default: screen = null;
  }

  const showTabs = TABS.includes(route.name);
  return (
    <div className="app">
      {screen}
      {showTabs && <TabBar tab={route.name} go={go} />}
      {sheet && <StartSheet state={state} sheet={sheet} close={() => setSheet(null)} setSettings={setSettings} start={start} />}
    </div>
  );
}
