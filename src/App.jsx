import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppCtx, makeHelpers } from './ctx.js';
import { api } from './api.js';
import { go, useRoute } from './router.js';
import { Icon } from './components/ui.jsx';
import Welcome from './screens/Welcome.jsx';
import Auth from './screens/Auth.jsx';
import Pair from './screens/Pair.jsx';
import Tonight from './screens/Tonight.jsx';
import Play from './screens/Play.jsx';
import Reveal from './screens/Reveal.jsx';
import GardenScreen from './screens/GardenScreen.jsx';
import Journey from './screens/Journey.jsx';
import Story from './screens/Story.jsx';
import Gifts from './screens/Gifts.jsx';
import Private, { Muhasabah, Gratitude, Rewrite } from './screens/Private.jsx';
import Support from './screens/Support.jsx';
import Settings from './screens/Settings.jsx';
import Us from './screens/Us.jsx';
import Mirror from './screens/Mirror.jsx';
import RepairRoom from './screens/RepairRoom.jsx';
import { Love, Load, Style, Pulse } from './screens/Insight.jsx';

const LANG_KEY = 'mawadda.lang';
const readLang = () => {
  try { return localStorage.getItem(LANG_KEY) || 'ar'; } catch { return 'ar'; }
};

export default function App() {
  const [me, setMe] = useState(undefined); // undefined = loading, null = signed out
  const [lang, setLangState] = useState(readLang);
  const route = useRoute();

  const refreshMe = useCallback(async () => {
    try {
      const m = await api('/me');
      setMe(m);
      if (m.user.lang) setLangState(m.user.lang);
      return m;
    } catch {
      setMe(null);
      return null;
    }
  }, []);

  useEffect(() => { refreshMe(); }, [refreshMe]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'مودّة' : 'Mawadda';
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  }, [lang]);

  const setLang = useCallback(async (l) => {
    setLangState(l);
    if (me) { try { await api('/me', { method: 'PATCH', body: { lang: l } }); } catch { /* ignore */ } }
  }, [me]);

  const helpers = useMemo(() => makeHelpers(lang, me?.user, me?.partner), [lang, me]);
  const value = useMemo(() => ({ ...helpers, lang, setLang, me, setMe, refreshMe }), [helpers, lang, setLang, me, refreshMe]);

  let screen;
  if (me === undefined) {
    screen = <div className="splash"><div className="splash-moon" /></div>;
  } else if (!me) {
    const [r] = route;
    screen = r === 'signup' || r === 'login' ? <Auth mode={r} /> : <Welcome />;
  } else if (!me.couple) {
    screen = <Pair />;
  } else {
    screen = <Main route={route} />;
  }

  return (
    <AppCtx.Provider value={value}>
      <div className="app-shell">{screen}</div>
    </AppCtx.Provider>
  );
}

function Main({ route }) {
  const [r, a, b] = route;
  let page;
  let nav = true;
  switch (r) {
    case 'play': page = <Play id={Number(a)} />; nav = false; break;
    case 'reveal': page = <Reveal id={Number(a)} />; nav = false; break;
    case 'garden': page = <GardenScreen />; break;
    case 'journey': page = <Journey />; break;
    case 'story': page = <Story />; break;
    case 'gifts': page = <Gifts />; nav = false; break;
    case 'me':
      if (a === 'muhasabah') { page = <Muhasabah />; nav = false; }
      else if (a === 'gratitude') { page = <Gratitude />; nav = false; }
      else if (a === 'rewrite') { page = <Rewrite />; nav = false; }
      else page = <Private />;
      break;
    case 'us':
      nav = !a;
      if (a === 'mirror') page = <Mirror key={b || 'new'} repairId={b ? Number(b) : null} />;
      else if (a === 'repair') page = <RepairRoom id={Number(b)} />;
      else if (a === 'love') page = <Love />;
      else if (a === 'load') page = <Load />;
      else if (a === 'style') page = <Style />;
      else if (a === 'pulse') page = <Pulse />;
      else page = <Us />;
      break;
    case 'support': page = <Support />; nav = false; break;
    case 'settings': page = <Settings />; nav = false; break;
    default: page = <Tonight />;
  }
  return (
    <>
      <main className={`page ${nav ? 'with-nav' : ''}`} key={route.join('/')}>{page}</main>
      {nav && <BottomNav current={r === 'journey' ? 'us' : r || 'tonight'} />}
    </>
  );
}

function BottomNav({ current }) {
  const { t } = React.useContext(AppCtx);
  const items = [
    ['tonight', 'navTonight', Icon.moon],
    ['garden', 'navGarden', Icon.tree],
    ['us', 'navUs', Icon.mirror],
    ['story', 'navStory', Icon.book],
    ['me', 'navMe', Icon.leaf],
  ];
  return (
    <nav className="bottom-nav" aria-label="main">
      {items.map(([id, label, Ico]) => (
        <button key={id} className={`nav-item ${current === id ? 'is-active' : ''}`} onClick={() => go(id)} aria-current={current === id ? 'page' : undefined}>
          <Ico width="23" height="23" />
          <span>{t(label)}</span>
        </button>
      ))}
    </nav>
  );
}
