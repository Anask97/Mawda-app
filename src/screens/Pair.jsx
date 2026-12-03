import React, { useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api, tz } from '../api.js';
import { go } from '../router.js';
import { Button, Sky } from '../components/ui.jsx';

export default function Pair() {
  const { t, me, refreshMe } = useApp();
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [code, setCode] = useState('');
  const [entry, setEntry] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // While the invite is out, quietly check whether the spouse has joined.
  useEffect(() => {
    if (mode !== 'create' || !code) return undefined;
    const id = setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      const m = await refreshMe();
      if (m?.couple) go('tonight', { replace: true });
    }, 4000);
    return () => clearInterval(id);
  }, [mode, code, refreshMe]);

  const create = async () => {
    setMode('create');
    setBusy(true);
    try { setCode((await api('/pair/invite', { method: 'POST' })).code); } catch (e) { setErr(t(`errors.${e.code}`)); } finally { setBusy(false); }
  };
  const join = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await api('/pair/join', { method: 'POST', body: { code: entry, tz: tz() } });
      go('tonight', { replace: true });
      await refreshMe();
    } catch (e2) { setErr(t(`errors.${e2.code}`) || t('errors.generic')); } finally { setBusy(false); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  const share = async () => {
    const text = t('shareText', { code });
    if (navigator.share) { try { await navigator.share({ text }); } catch { /* cancelled */ } } else copy();
  };
  const signOut = async () => { await api('/auth/logout', { method: 'POST' }); await refreshMe(); go('welcome', { replace: true }); };

  return (
    <div className="pair">
      <Sky stars={50} className="pair-sky">
        <div className="pair-head">
          <div className="pair-rings" aria-hidden="true"><span /><span /></div>
          <h1 className="display light">{t('pairTitle')}</h1>
          <p className="light-muted">{t('pairSub')}</p>
          <p className="light-muted small">{me.user.name}</p>
        </div>
      </Sky>
      <div className="pair-body">
        {!mode && (
          <div className="pair-choices">
            <button className="choice-card" onClick={create}>
              <span className="choice-emoji">🌱</span>
              <span className="choice-title">{t('pairCreate')}</span>
              <span className="choice-sub">{t('pairCreateSub')}</span>
            </button>
            <button className="choice-card" onClick={() => setMode('join')}>
              <span className="choice-emoji">🗝️</span>
              <span className="choice-title">{t('pairJoin')}</span>
              <span className="choice-sub">{t('pairJoinSub')}</span>
            </button>
          </div>
        )}
        {mode === 'create' && (
          <div className="card center">
            <p className="eyebrow">{t('codeLabel')}</p>
            <div className="invite-code" dir="ltr">{busy ? '······' : code}</div>
            <p className="muted small">{t('codeExpires')}</p>
            <div className="row gap">
              <Button variant="soft" onClick={copy}>{copied ? t('copied') : t('copy')}</Button>
              <Button onClick={share}>{t('share')}</Button>
            </div>
            <p className="pair-waiting"><span className="breathing-dot" /> {t('pairWaiting')}</p>
            <button className="link" onClick={() => setMode(null)}>{t('back')}</button>
          </div>
        )}
        {mode === 'join' && (
          <form className="card center" onSubmit={join}>
            <p className="eyebrow">{t('codeLabel')}</p>
            <input className="input code-input" dir="ltr" value={entry} onChange={(e) => setEntry(e.target.value.toUpperCase())} maxLength={8} autoCapitalize="characters" autoComplete="off" placeholder="ABC123" />
            {err && <p className="form-error" role="alert">{err}</p>}
            <Button type="submit" busy={busy} disabled={entry.trim().length < 6}>{t('join')}</Button>
            <button type="button" className="link" onClick={() => { setMode(null); setErr(''); }}>{t('back')}</button>
          </form>
        )}
        {err && mode === 'create' && <p className="form-error">{err}</p>}
        <button className="link muted-link" onClick={signOut}>{t('signOut')}</button>
      </div>
    </div>
  );
}
