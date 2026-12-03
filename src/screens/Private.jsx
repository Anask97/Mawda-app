import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { BackBar, Button, Icon, Sheet } from '../components/ui.jsx';
import { MUHASABAH, REWRITE_EXAMPLES, REWRITE_TEMPLATES } from '../../shared/content.js';
import { chime } from '../fx.js';

export default function Private() {
  const { t } = useApp();
  return (
    <div className="private">
      <header className="page-head">
        <h1 className="display">{t('meTitle')}</h1>
        <p className="muted">{t('meSub')}</p>
      </header>
      <div className="private-list">
        <button className="private-card" onClick={() => go('me/muhasabah')}>
          <span className="pc-emoji">⏳</span>
          <span><strong>{t('muhasabahTitle')}</strong><small>{t('muhasabahSub')}</small></span>
        </button>
        <button className="private-card" onClick={() => go('me/gratitude')}>
          <span className="pc-emoji">🤍</span>
          <span><strong>{t('gratitudeTitle')}</strong><small>{t('gratitudeSub')}</small></span>
        </button>
        <button className="private-card" onClick={() => go('me/rewrite')}>
          <span className="pc-emoji">✍️</span>
          <span><strong>{t('rewriteTitle')}</strong><small>{t('rewriteSub')}</small></span>
        </button>
        <button className="private-card" onClick={() => go('gifts')}>
          <span className="pc-emoji">🎁</span>
          <span><strong>{t('giftsTitle')}</strong><small>{t('giftsSub')}</small></span>
        </button>
      </div>
      <p className="only-you"><Icon.lock width="14" height="14" /> {t('onlyYou')}</p>
      <div className="private-footer">
        <button className="support-link" onClick={() => go('support')}>{t('support')}</button>
        <button className="link" onClick={() => go('settings')}><Icon.gear width="16" height="16" /> {t('settings')}</button>
      </div>
    </div>
  );
}

// ───────────────────────── Muhasabah: 60 seconds, owner-only ─────────────────────────

export function Muhasabah() {
  const { t, c, fmtDate } = useApp();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ didWell: '', repair: '' });
  const [left, setLeft] = useState(null);
  const [saved, setSaved] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    api('/private/reflection').then((d) => { setData(d); if (d.today) setForm(d.today); }).catch(() => {});
    return () => clearInterval(timer.current);
  }, []);

  const start = () => {
    setLeft(60);
    clearInterval(timer.current);
    timer.current = setInterval(() => setLeft((s) => {
      if (s <= 1) { clearInterval(timer.current); chime('soft'); return 0; }
      return s - 1;
    }), 1000);
  };
  const save = async () => {
    await api('/private/reflection', { method: 'PUT', body: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="private-page">
      <BackBar title={t('muhasabahTitle')} />
      <div className="card">
        <p className="only-you"><Icon.lock width="14" height="14" /> {t('onlyYou')}</p>
        <p className="muted">{t('muhasabahIntro')}</p>
        <div className="timer-wrap">
          <div className="timer" style={{ '--p': left === null ? 1 : left / 60 }}>
            <span>{left === null ? '60' : left}</span>
          </div>
          {left === null || left === 0 ? <Button variant="soft" onClick={start}>{t('startTimer')}</Button> : null}
        </div>
        <label className="field">
          <span className="field-label prompt-sm">{c(MUHASABAH.q1)}</span>
          <textarea className="input textarea" rows={3} maxLength={500} value={form.didWell} onChange={(e) => setForm({ ...form, didWell: e.target.value })} />
        </label>
        <label className="field">
          <span className="field-label prompt-sm">{c(MUHASABAH.q2)}</span>
          <textarea className="input textarea" rows={3} maxLength={500} value={form.repair} onChange={(e) => setForm({ ...form, repair: e.target.value })} />
        </label>
        <Button onClick={save} disabled={!form.didWell.trim() && !form.repair.trim()}>{saved ? t('saved') : t('save')}</Button>
      </div>
      {data?.history?.length > 0 && (
        <details className="history">
          <summary>{t('pastReflections')}</summary>
          {data.history.map((h) => (
            <div key={h.dayKey} className="history-item">
              <span className="tl-date">{fmtDate(h.dayKey)}</span>
              {h.didWell && <p>🌿 {h.didWell}</p>}
              {h.repair && <p>🛠️ {h.repair}</p>}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}

// ───────────────────────── Gratitude notes: private, optionally gifted ─────────────────────────

export function Gratitude() {
  const { t, fmtDate } = useApp();
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [confirm, setConfirm] = useState(null);
  const load = () => api('/private/gratitude').then(setNotes).catch(() => {});
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!text.trim()) return;
    await api('/private/gratitude', { method: 'POST', body: { text } });
    setText('');
    load();
  };
  const share = async () => {
    await api(`/private/gratitude/${confirm.id}/share`, { method: 'POST' });
    chime('gift');
    setConfirm(null);
    load();
  };
  const del = async (id) => { await api(`/private/gratitude/${id}`, { method: 'DELETE' }); load(); };

  return (
    <div className="private-page">
      <BackBar title={t('gratitudeTitle')} />
      <div className="card">
        <p className="only-you"><Icon.lock width="14" height="14" /> {t('onlyYou')}</p>
        <p className="muted">{t('gratitudeIntro')}</p>
        <textarea className="input textarea parchment" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('gratitudePh')} />
        <Button onClick={add} disabled={!text.trim()}>{t('addNote')}</Button>
      </div>
      <div className="notes-list">
        {notes.map((n) => (
          <div key={n.id} className="letter">
            <div className="letter-head"><span>{fmtDate(n.createdAt)}</span>{n.sharedAt && <span className="gold-text">{t('sharedOn')}</span>}</div>
            <p className="letter-text">{n.text}</p>
            <div className="row gap end">
              <button className="link small" onClick={() => del(n.id)}>{t('delete')}</button>
              {!n.sharedAt && <Button variant="soft" onClick={() => setConfirm(n)}>🎁 {t('shareNote')}</Button>}
            </div>
          </div>
        ))}
      </div>
      <Sheet open={!!confirm} onClose={() => setConfirm(null)}>
        <div className="chapter-sheet">
          <div className="chapter-icon">🎁</div>
          <p>{t('shareConfirm')}</p>
          <div className="row gap">
            <Button variant="soft" onClick={() => setConfirm(null)}>{t('cancel')}</Button>
            <Button onClick={share}>{t('yesShare')}</Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

// ───────────────────────── Rewrite It: a private skill drill. Nothing saved, nothing sent, no AI. ─────────────────────────

export function Rewrite() {
  const { t, c } = useApp();
  const [raw, setRaw] = useState('');
  const [draft, setDraft] = useState('');
  return (
    <div className="private-page">
      <BackBar title={t('rewriteTitle')} />
      <div className="card">
        <p className="only-you"><Icon.lock width="14" height="14" /> {t('nothingSaved')}</p>
        <p className="muted">{t('rewriteIntro')}</p>
        <textarea className="input textarea" rows={3} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={t('rewritePh')} autoComplete="off" />
      </div>

      <h3 className="section-title">{t('rewriteExamples')}</h3>
      <div className="examples">
        {REWRITE_EXAMPLES.map((ex, i) => (
          <div key={i} className="example">
            <p className="ex-from">“{c(ex.from)}”</p>
            <span className="ex-arrow" aria-hidden="true">↓</span>
            <p className="ex-to">“{c(ex.to)}”</p>
          </div>
        ))}
      </div>

      <div className="card">
        <p className="field-hint">{t('rewriteTemplates')}</p>
        <div className="chips">
          {REWRITE_TEMPLATES.map((tp, i) => (
            <button key={i} className="chip chip-soft" onClick={() => setDraft(c(tp))}>{c(tp)}</button>
          ))}
        </div>
        <label className="field">
          <span className="field-label">{t('rewriteDraft')}</span>
          <textarea className="input textarea parchment" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('rewriteDraftPh')} autoComplete="off" />
        </label>
        <p className="guidance"><Icon.sparkle width="15" height="15" /> {t('rewriteTip')}</p>
        <button className="link small" onClick={() => { setRaw(''); setDraft(''); }}>{t('rewriteClear')}</button>
      </div>
    </div>
  );
}
