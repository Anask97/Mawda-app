import React, { useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { BackBar, Button, Field, Moon } from '../components/ui.jsx';
import { makeHelpers } from '../ctx.js';

export default function Auth({ mode }) {
  const { lang, setLang, refreshMe } = useApp();
  const [form, setForm] = useState({ name: '', username: '', password: '', gender: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  // Render strings with the gender being chosen so Arabic reads right immediately.
  const { t } = makeHelpers(lang, { name: form.name, gender: form.gender || 'm' }, null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const signup = mode === 'signup';

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      if (signup) await api('/auth/signup', { method: 'POST', body: { ...form, lang } });
      else await api('/auth/login', { method: 'POST', body: { username: form.username, password: form.password } });
      go('tonight', { replace: true });
      await refreshMe();
    } catch (e2) {
      setErr(t(`errors.${e2.code}`) || t('errors.generic'));
    } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <BackBar onBack={() => go('welcome')} right={<button className="lang-chip lang-chip-dark" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('langToggle')}</button>} />
      <div className="auth-head">
        <Moon size={56} />
        <h1 className="display">{signup ? t('signupTitle') : t('loginTitle')}</h1>
        {signup && <p className="muted">{t('signupSub')}</p>}
      </div>
      <form className="card auth-card" onSubmit={submit}>
        {signup && (
          <>
            <Field label={t('yourName')}>
              <input className="input" value={form.name} onChange={set('name')} placeholder={t('namePh')} maxLength={40} autoComplete="given-name" required />
            </Field>
            <div className="field">
              <span className="field-label">{t('iAm')}</span>
              <div className="seg">
                {[['m', 'husband'], ['f', 'wife']].map(([g, k]) => (
                  <button type="button" key={g} className={`seg-btn ${form.gender === g ? 'is-on' : ''}`} onClick={() => setForm((f) => ({ ...f, gender: g }))}>{t(k)}</button>
                ))}
              </div>
              <span className="field-hint">{t('genderWhy')}</span>
            </div>
          </>
        )}
        <Field label={t('username')} hint={signup ? t('usernameHint') : null}>
          <input className="input ltr" value={form.username} onChange={set('username')} autoCapitalize="none" autoComplete="username" dir="ltr" required />
        </Field>
        <Field label={t('password')} hint={signup ? t('passwordHint') : null}>
          <input className="input ltr" type="password" value={form.password} onChange={set('password')} autoComplete={signup ? 'new-password' : 'current-password'} dir="ltr" required minLength={signup ? 8 : 1} />
        </Field>
        {err && <p className="form-error" role="alert">{err}</p>}
        <Button type="submit" busy={busy} disabled={signup && !form.gender}>{signup ? t('createAccount') : t('login')}</Button>
        <button type="button" className="link" onClick={() => go(signup ? 'login' : 'signup')}>{signup ? t('haveAccount') : t('noAccount')}</button>
      </form>
    </div>
  );
}
