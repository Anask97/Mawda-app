import React, { useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { Button, Sheet } from '../components/ui.jsx';
import { CHAPTER_BY_ID, OPEN_GARDEN } from '../../shared/content.js';

export default function Journey() {
  const { t, c, num } = useApp();
  const [j, setJ] = useState(null);
  const [sel, setSel] = useState(null);
  useEffect(() => { api('/journey').then(setJ).catch(() => {}); }, []);

  const choose = async (id) => {
    setJ(await api('/journey/chapter', { method: 'POST', body: { chapter: id } }));
    setSel(null);
  };

  if (!j) return <div className="loading-page"><div className="splash-moon" /></div>;
  return (
    <div className="journey">
      <header className="page-head">
        <h1 className="display">{t('journeyTitle')}</h1>
        <p className="muted">{t('journeySub')}</p>
      </header>
      <ol className="path">
        {j.chapters.map((ch, i) => {
          const meta = CHAPTER_BY_ID[ch.id];
          const current = j.current === ch.id;
          const state = ch.complete ? 'complete' : current ? 'current' : ch.unlocked ? 'unlocked' : 'upcoming';
          const pct = ch.done / j.size;
          return (
            <li key={ch.id} className={`path-node node-${state} ${i % 2 ? 'alt' : ''}`}>
              <button className="node-btn" onClick={() => setSel(ch)}>
                <span className="node-ring" style={{ '--p': pct }}>
                  <span className="node-icon">{meta.icon}</span>
                </span>
                <span className="node-text">
                  <strong>{c(meta)}</strong>
                  <small>{state === 'complete' ? t('complete') : current ? t('current') : state === 'upcoming' ? t('upcoming') : ''}</small>
                  <small className="muted">{t('progressOf', { done: num(ch.done), size: num(j.size) })}</small>
                </span>
              </button>
            </li>
          );
        })}
        <li className={`path-node node-${j.open ? 'current' : 'upcoming'} open-node`}>
          <button className="node-btn" onClick={() => j.open && choose('open')} disabled={!j.open}>
            <span className="node-ring" style={{ '--p': j.open ? 1 : 0 }}><span className="node-icon">{OPEN_GARDEN.icon}</span></span>
            <span className="node-text"><strong>{c(OPEN_GARDEN)}</strong><small className="muted">{c({ ar: OPEN_GARDEN.subAr, en: OPEN_GARDEN.subEn })}</small></span>
          </button>
        </li>
      </ol>
      {j.open && <p className="soft-note">{t('openGardenUnlocked')}</p>}

      <Sheet open={!!sel} onClose={() => setSel(null)}>
        {sel && (() => {
          const meta = CHAPTER_BY_ID[sel.id];
          const current = j.current === sel.id;
          return (
            <div className="chapter-sheet">
              <div className="chapter-icon">{meta.icon}</div>
              <h2 className="display">{c(meta)}</h2>
              <p className="muted">{c({ ar: meta.subAr, en: meta.subEn })}</p>
              <div className="dots big">{Array.from({ length: j.size }, (_, i) => <i key={i} className={i < sel.done ? 'on' : ''} />)}</div>
              {!current && (
                <>
                  <Button onClick={() => choose(sel.id)}>
                    {sel.complete ? t('revisit') : sel.unlocked ? t('makeCurrent') : t('openEarly')}
                  </Button>
                  <p className="muted small">{t('chapterNote')}</p>
                </>
              )}
              {current && <p className="chip chip-gold">{t('current')}</p>}
            </div>
          );
        })()}
      </Sheet>
    </div>
  );
}
