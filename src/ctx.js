import { createContext, useContext } from 'react';
import { STR } from './i18n.js';
import { render, pick } from '../shared/render.js';

export const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

// Builds the language helpers for a viewer.
export function makeHelpers(lang, me, partner) {
  const viewer = me ? { name: me.name, gender: me.gender } : { name: '', gender: 'm' };
  const other = partner ? { name: partner.name, gender: partner.gender } : { name: '', gender: me?.gender === 'm' ? 'f' : 'm' };
  const ctx = { viewer, partner: other };
  const swapped = { viewer: other, partner: viewer };
  const dict = STR[lang] || STR.ar;

  const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s);
  const t = (key, vars) => {
    const raw = key.split('.').reduce((o, k) => o?.[k], dict) ?? key.split('.').reduce((o, k) => o?.[k], STR.en) ?? key;
    if (typeof raw !== 'string') return raw;
    return fill(render(raw, ctx), vars);
  };
  // content, rendered for me
  const c = (obj) => render(pick(obj, lang), ctx);
  // content, rendered as my spouse sees it
  const cp = (obj) => render(pick(obj, lang), swapped);
  const fmtDate = (d, opts = { day: 'numeric', month: 'long' }) => {
    const date = typeof d === 'string' ? new Date(`${d}T12:00:00`) : new Date(d);
    try { return new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en-GB', opts).format(date); } catch { return String(d); }
  };
  const num = (n) => (lang === 'ar' ? new Intl.NumberFormat('ar-EG').format(n) : String(n));
  return { t, c, cp, fmtDate, num, dir: lang === 'ar' ? 'rtl' : 'ltr' };
}
