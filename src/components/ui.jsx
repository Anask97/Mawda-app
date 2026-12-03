import React, { useEffect, useMemo } from 'react';
import { haptic } from '../fx.js';

export function Button({ variant = 'primary', className = '', onClick, children, busy, ...rest }) {
  return (
    <button
      className={`btn btn-${variant} ${busy ? 'is-busy' : ''} ${className}`}
      onClick={(e) => { haptic('tap'); onClick?.(e); }}
      disabled={busy || rest.disabled}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Sheet({ open, onClose, children, dark }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div className={`sheet ${dark ? 'sheet-dark' : ''}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sheet-grip" />
        {children}
      </div>
    </div>
  );
}

// A starry, moonlit backdrop used across the cinematic moments.
export function Sky({ stars = 40, moon = true, className = '', children, seed = 7 }) {
  const dots = useMemo(() => {
    let s = seed;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: stars }, () => ({
      x: r() * 100, y: r() * 70, s: 0.6 + r() * 1.6, d: r() * 6, o: 0.35 + r() * 0.6,
    }));
  }, [stars, seed]);
  return (
    <div className={`sky ${className}`}>
      <div className="sky-stars" aria-hidden="true">
        {dots.map((d, i) => (
          <span key={i} className="star" style={{ insetInlineStart: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s, animationDelay: `${d.d}s`, opacity: d.o }} />
        ))}
      </div>
      {moon && <Moon className="sky-moon" />}
      {children}
    </div>
  );
}

export function Moon({ className = '', size = 64 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f3e3b5" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f3e3b5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moonFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6e7bf" />
          <stop offset="100%" stopColor="#d4b06a" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="url(#moonGlow)" />
      <path d="M38 12a20 20 0 1 0 12 34A16.5 16.5 0 1 1 38 12z" fill="url(#moonFill)" />
    </svg>
  );
}

// Gold petals drifting — used for blooms and celebrations.
export function Petals({ count = 22, gold = true }) {
  const ps = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 100, d: Math.random() * 0.8, dur: 2.4 + Math.random() * 2, r: Math.random() * 360,
    s: 8 + Math.random() * 10, h: i % 3,
  })), [count]);
  return (
    <div className="petals" aria-hidden="true">
      {ps.map((p, i) => (
        <span key={i} className={`petal petal-${gold ? 'g' : 'p'}${p.h}`}
          style={{ insetInlineStart: `${p.x}%`, animationDelay: `${p.d}s`, animationDuration: `${p.dur}s`, width: p.s, height: p.s * 0.7, '--r': `${p.r}deg` }} />
      ))}
    </div>
  );
}

export function GoldBloom({ show }) {
  if (!show) return null;
  return (
    <div className="gold-bloom" aria-hidden="true">
      <span className="gb-ring" />
      <span className="gb-ring gb-ring-2" />
      <span className="gb-core" />
      <Petals count={18} />
    </div>
  );
}

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
export const Icon = {
  moon: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>,
  tree: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M12 21v-7m0 0-3-3m3 3 3-2M7 13a4 4 0 0 1-.6-7.9A5 5 0 0 1 16 5a4 4 0 0 1 1 8H7z" /></svg>,
  path: (p) => <svg viewBox="0 0 24 24" {...p}><circle {...P} cx="6" cy="18" r="2" /><circle {...P} cx="18" cy="6" r="2" /><path {...P} d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5" /></svg>,
  book: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5m0-13c2-1.5 5-2 8-1.5v13c-3-.5-6 0-8 1.5m0-13v13" /></svg>,
  leaf: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M5 19c0-8 5-13 14-14 0 9-5 14-12 14H5zm0 0 7-7" /></svg>,
  gift: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M4 11h16v9H4zM3 7h18v4H3zm9 0v13M12 7c-1.5-3-5-3.5-5-1s3 1 5 1zm0 0c1.5-3 5-3.5 5-1s-3 1-5 1z" /></svg>,
  lock: (p) => <svg viewBox="0 0 24 24" {...p}><rect {...P} x="5" y="11" width="14" height="9" rx="2" /><path {...P} d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>,
  back: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M15 6l-6 6 6 6" /></svg>,
  close: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M6 6l12 12M18 6 6 18" /></svg>,
  gear: (p) => <svg viewBox="0 0 24 24" {...p}><circle {...P} cx="12" cy="12" r="3" /><path {...P} d="M12 2.5v2.2m0 14.6v2.2M4.6 4.6l1.6 1.6m11.6 11.6 1.6 1.6M2.5 12h2.2m14.6 0h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>,
  heart: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>,
  tea: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-4zm12 1h1.5a2.5 2.5 0 0 1 0 5H15M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3" /></svg>,
  pen: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" /></svg>,
  sparkle: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16z" /></svg>,
  hands: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M9 21v-4l-3-4V7.5a1.5 1.5 0 0 1 3 0V12M15 21v-4l3-4V7.5a1.5 1.5 0 0 0-3 0V12M9 12l1.5-6.5a1.2 1.2 0 0 1 2.3.4L12 12m3 0-1.5-6.5" /></svg>,
  mirror: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M7.5 20c-1.4-2-2.5-5-2.5-8.5C5 7 8 3.5 12 3.5s7 3.5 7 8c0 3.5-1.1 6.5-2.5 8.5M9 20h6" /><path {...P} d="M9.5 8.5c.6-1 1.5-1.6 2.6-1.8" /></svg>,
  check: (p) => <svg viewBox="0 0 24 24" {...p}><path {...P} d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
};

export function BackBar({ title, onBack, right, dark }) {
  return (
    <div className={`backbar ${dark ? 'backbar-dark' : ''}`}>
      <button className="icon-btn" onClick={onBack || (() => window.history.back())} aria-label="back">
        <Icon.back className="flip-rtl" width="22" height="22" />
      </button>
      <div className="backbar-title">{title}</div>
      <div className="backbar-right">{right}</div>
    </div>
  );
}
