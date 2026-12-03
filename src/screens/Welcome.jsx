import React, { useState } from 'react';
import { useApp } from '../ctx.js';
import { api, tz } from '../api.js';
import { go } from '../router.js';
import { Button, Sky } from '../components/ui.jsx';
import Garden from '../components/Garden.jsx';

const PREVIEW = Array.from({ length: 14 }, (_, i) => ({
  id: i, type: ['guess', 'quickfire', 'memory', 'appreciation', 'scenario', 'dua'][i % 6], dayKey: '',
}));

export default function Welcome() {
  const { t, lang, setLang, refreshMe } = useApp();
  const [busy, setBusy] = useState(false);

  const demo = async () => {
    setBusy(true);
    try {
      await api('/demo', { method: 'POST', body: { lang, tz: tz() } });
      go('tonight', { replace: true });
      await refreshMe();
    } finally { setBusy(false); }
  };

  return (
    <div className="welcome">
      <Sky stars={60} className="welcome-sky">
        <button className="lang-chip" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('langToggle')}</button>
        <div className="welcome-garden">
          <Garden blooms={PREVIEW} state="growing" compact />
        </div>
        <div className="welcome-copy">
          <h1 className="wordmark">{lang === 'ar' ? 'مودّة' : 'Mawadda'}</h1>
          <p className="wordmark-sub">{lang === 'ar' ? 'Mawadda' : 'مودّة'}</p>
          <p className="welcome-tagline">{t('tagline')}</p>
          <p className="welcome-long">{t('taglineLong')}</p>
        </div>
        <div className="welcome-actions">
          <Button onClick={() => go('signup')}>{t('begin')}</Button>
          <Button variant="ghost-light" onClick={() => go('login')}>{t('haveAccount')}</Button>
          <button className="link-light" onClick={demo} disabled={busy}>{busy ? '…' : t('tryDemo')}</button>
          <p className="fineprint-light">{t('notTherapy')}</p>
        </div>
      </Sky>
    </div>
  );
}
