import React, { useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { BackBar, Button, Sheet } from '../components/ui.jsx';
import { getPrefs, setPrefs } from '../fx.js';

export default function Settings() {
  const { t, lang, setLang, me, refreshMe } = useApp();
  const [prefs, setP] = useState(getPrefs);
  const [del, setDel] = useState(false);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const toggle = (k) => { const n = { ...prefs, [k]: !prefs[k] }; setP(n); setPrefs(n); };

  const signOut = async () => { await api('/auth/logout', { method: 'POST' }); go('welcome', { replace: true }); await refreshMe(); };
  const switchSide = async () => { await api('/demo/switch', { method: 'POST' }); go('tonight', { replace: true }); await refreshMe(); };
  const destroy = async () => {
    setErr('');
    try {
      await api('/account', { method: 'DELETE', body: { password: pw } });
      go('welcome', { replace: true });
      await refreshMe();
    } catch (e) { setErr(t(`errors.${e.code}`) || t('errors.generic')); }
  };

  return (
    <div className="private-page settings">
      <BackBar title={t('settingsTitle')} />
      <div className="card">
        <p className="muted small">{t('youAre')} · {t('pairedWith')}</p>
        <div className="setting-row">
          <span>{t('language')}</span>
          <div className="seg">
            <button className={`seg-btn ${lang === 'ar' ? 'is-on' : ''}`} onClick={() => setLang('ar')}>العربية</button>
            <button className={`seg-btn ${lang === 'en' ? 'is-on' : ''}`} onClick={() => setLang('en')}>English</button>
          </div>
        </div>
        <label className="toggle-row">
          <input type="checkbox" checked={prefs.sound} onChange={() => toggle('sound')} /><span className="toggle" aria-hidden="true" /><span>{t('sound')}</span>
        </label>
        <label className="toggle-row">
          <input type="checkbox" checked={prefs.haptics} onChange={() => toggle('haptics')} /><span className="toggle" aria-hidden="true" /><span>{t('haptics')}</span>
        </label>
      </div>

      {me.user.isDemo && (
        <div className="card demo-card">
          <p className="muted small">{t('demoNote')}</p>
          <Button variant="soft" onClick={switchSide}>{t('demoSwitch')}</Button>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">{t('privacyTitle')}</h3>
        <p className="muted">{t('privacyBody')}</p>
        <h3 className="card-title">{t('about')}</h3>
        <p className="muted">{t('aboutBody')}</p>
        <button className="support-link" onClick={() => go('support')}>{t('needSupport')}</button>
      </div>

      <div className="card">
        <h3 className="card-title">{t('account')}</h3>
        <Button variant="soft" onClick={signOut}>{t('signOut')}</Button>
        <button className="link danger" onClick={() => setDel(true)}>{t('deleteAccount')}</button>
      </div>

      <Sheet open={del} onClose={() => setDel(false)}>
        <div className="chapter-sheet">
          <p>{t('deleteConfirm')}</p>
          {!me.user.isDemo && <input className="input ltr" type="password" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={t('password')} />}
          {err && <p className="form-error">{err}</p>}
          <div className="row gap">
            <Button variant="soft" onClick={() => setDel(false)}>{t('cancel')}</Button>
            <Button variant="danger" onClick={destroy} disabled={!me.user.isDemo && !pw}>{t('deleteGo')}</Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
