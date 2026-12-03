import React, { useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { CHAPTER_BY_ID, ITEMS } from '../../shared/content.js';

export default function Story() {
  const { t, c, me, fmtDate, num } = useApp();
  const [s, setS] = useState(null);
  useEffect(() => { api('/story').then(setS).catch(() => {}); }, []);
  if (!s) return <div className="loading-page"><div className="splash-moon" /></div>;

  // Merge memories + milestones into one timeline, newest first.
  const entries = [
    ...s.memories.map((m) => ({ kind: 'memory', dayKey: m.dayKey, m })),
    ...s.milestones.map((m) => ({ kind: 'milestone', dayKey: m.dayKey, m })),
  ].sort((a, b) => b.dayKey.localeCompare(a.dayKey));

  const milestoneText = (m) => {
    if (m.kind === 'chapter') return t('mChapter', { name: c(CHAPTER_BY_ID[m.ref]) });
    if (m.ref === '1') return t('mBloom1');
    return t('mBlooms', { n: num(Number(m.ref)) });
  };

  return (
    <div className="story">
      <header className="page-head">
        <h1 className="display">{t('storyTitle')}</h1>
        <p className="muted">{t('storySub')}</p>
      </header>
      <ol className="timeline">
        {entries.map((e, i) => (
          <li key={i} className={`tl-item tl-${e.kind}`}>
            <span className="tl-dot" />
            <span className="tl-date">{fmtDate(e.dayKey, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            {e.kind === 'milestone' ? (
              <div className="tl-milestone">{milestoneText(e.m)}</div>
            ) : (
              <div className="tl-memory card">
                <p className="prompt prompt-sm">{c(ITEMS[e.m.item])}</p>
                <div className="notes compact">
                  {e.m.mine && <div className="note-paper n1"><span className="note-who">{me.user.name}</span><p>{e.m.mine}</p></div>}
                  {e.m.theirs && <div className="note-paper n2"><span className="note-who">{me.partner.name}</span><p>{e.m.theirs}</p></div>}
                </div>
              </div>
            )}
          </li>
        ))}
        <li className="tl-item tl-milestone tl-start">
          <span className="tl-dot" />
          <span className="tl-date">{fmtDate(s.pairedOn, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <div className="tl-milestone">{t('mPaired')}</div>
        </li>
      </ol>
      {s.memories.length === 0 && <p className="soft-note">{t('storyEmpty')}</p>}
    </div>
  );
}
