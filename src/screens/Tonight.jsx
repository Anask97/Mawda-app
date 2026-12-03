import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { Button, Icon, Petals, Sheet, Sky } from '../components/ui.jsx';
import Garden from '../components/Garden.jsx';
import { CHAPTER_BY_ID, CHAPTERS, GUIDANCE_BY_ID, ITEMS, ROUND_TYPES } from '../../shared/content.js';
import { usePoll } from '../usePoll.js';
import { TOPIC_BY_ID } from '../../shared/depth.js';

export function promptText(round, c) {
  const item = ITEMS[round.items[0]];
  return c(item);
}

export function ChapterChip({ id }) {
  const { c } = useApp();
  const ch = CHAPTER_BY_ID[id];
  if (!ch) return null;
  return <span className="chip chip-gold">{ch.icon} {c(ch)}</span>;
}

export default function Tonight() {
  const { t, c, me, num } = useApp();
  const [data, setData] = useState(null);
  const [celebrate, setCelebrate] = useState(null);
  const prevStatus = useRef(null);
  const [justRevealed, setJustRevealed] = useState(false);
  const [repairs, setRepairs] = useState([]);

  const load = useCallback(async () => {
    try {
      const d = await api('/today');
      if (prevStatus.current === 'sealed' && d.round.status === 'revealed') setJustRevealed(true);
      prevStatus.current = d.round.status;
      setData(d);
      if (d.celebrations?.length) setCelebrate((cur) => cur || d.celebrations[0]);
    } catch { /* offline: keep last view */ }
    api('/repairs').then(setRepairs).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);
  usePoll(load, 8000);

  const closeCelebration = async () => {
    const m = celebrate;
    setCelebrate(null);
    await api('/seen', { method: 'POST', body: { key: `m:${m.kind}:${m.ref}` } });
    load();
  };

  const hour = new Date().getHours();
  const greet = hour >= 17 || hour < 4 ? 'goodEvening' : hour < 12 ? 'goodMorning' : 'goodAfternoon';

  if (!data) return <div className="loading-page"><div className="splash-moon" /></div>;
  const { round, garden } = data;
  const type = ROUND_TYPES[round.type];
  const tip = GUIDANCE_BY_ID[round.tip];

  return (
    <div className="tonight">
      <Sky stars={45} className="tonight-sky">
        <div className="topbar">
          <span className="couple-names">{me.user.name} <span className="heart">♡</span> {me.partner?.name}</span>
          <button className="icon-btn light" onClick={() => go('settings')} aria-label={t('settings')}><Icon.gear width="21" height="21" /></button>
        </div>
        <h1 className="greeting">{t(greet)}</h1>
        {data.welcomeBack && <p className="welcome-back">{t('welcomeBackMe')}</p>}
        <button className="mini-garden" onClick={() => go('garden')}>
          <Garden blooms={garden.blooms} state={garden.state} compact />
          <span className="mini-garden-line">
            {garden.state === 'growing' ? t('gardenLine.growing', { n: num(garden.total) }) : t(`gardenLine.${garden.state}`)}
          </span>
        </button>
      </Sky>

      <section className="tonight-body">
        {/* Tonight's card */}
        <article className={`ritual-card status-${round.status} ${justRevealed ? 'just-revealed' : ''}`}>
          <div className="ritual-card-head">
            <span className="eyebrow">{t('tonightsCard')}</span>
            <ChapterChip id={round.chapter} />
          </div>
          <div className="type-line"><span className="type-icon">{type.icon}</span> {c(type)}</div>
          {round.type === 'quickfire' ? (
            <p className="prompt prompt-sm">{c(ITEMS[round.items[0]])} <span className="muted">+{num(round.items.length - 1)}</span></p>
          ) : (
            <p className="prompt">{promptText(round, c)}</p>
          )}
          {tip && <p className="guidance"><Icon.sparkle width="15" height="15" /> {c(tip)}</p>}

          {round.status === 'open' && (
            <Button className="cta-glow" onClick={() => go(`play/${round.id}`)}>{t('play')}</Button>
          )}
          {round.status === 'sealed' && (
            <div className="sealed-box">
              <div className="wax-seal small" aria-hidden="true">م</div>
              <div>
                <strong>{t('sealedTitle')}</strong>
                <p className="muted small">{t('sealedBody')}</p>
              </div>
            </div>
          )}
          {round.status === 'revealed' && (
            <div className="revealed-box">
              {justRevealed && <Petals count={14} />}
              <strong className="gold-text">{t('revealReady')}</strong>
              <Button onClick={() => go(`reveal/${round.id}`)}>{t('openReveal')}</Button>
            </div>
          )}
        </article>

        {/* A gentle invitation the other spouse chose to send — never a report about anyone. */}
        {repairs.filter((r) => r.status === 'open').slice(0, 1).map((r) => (
          <button key={r.id} className="invite-banner" onClick={() => go(`us/repair/${r.id}`)}>
            <span className="envelope-mini small" aria-hidden="true"><span /></span>
            <span><strong>{t('us.invitedTitle')}</strong><small>{t('us.invitedSub', { topic: c(TOPIC_BY_ID[r.topic]) })}</small></span>
          </button>
        ))}
        {repairs.filter((r) => r.status === 'revealed' && !r.closed).slice(0, 1).map((r) => (
          <button key={r.id} className="soft-banner gold" onClick={() => go(`us/repair/${r.id}`)}>
            <Icon.sparkle width="18" height="18" /> {c(TOPIC_BY_ID[r.topic])} · {t('us.revealedLine')}
          </button>
        ))}

        {/* Gifts */}
        {data.giftsWaiting > 0 && (
          <button className="gift-banner" onClick={() => go('gifts')}>
            <span className="gift-box-mini" aria-hidden="true"><span className="ribbon" /></span>
            <span>
              <strong>{data.giftsWaiting === 1 ? t('giftWaiting') : t('giftsWaiting', { n: num(data.giftsWaiting) })}</strong>
              <small>{t('giftWaitingSub')}</small>
            </span>
          </button>
        )}

        {/* Earlier reveals and optional catch-ups */}
        {data.recentReveals.map((id) => (
          <button key={id} className="soft-banner gold" onClick={() => go(`reveal/${id}`)}>
            <Icon.sparkle width="18" height="18" /> {t('earlierReveal')}
          </button>
        ))}
        {data.catchUp.map((r) => (
          <button key={r.id} className="soft-banner" onClick={() => go(`play/${r.id}`)}>
            <span className="type-icon">{ROUND_TYPES[r.type].icon}</span>
            <span><strong>{t('catchUpTitle')}</strong><small>{t('catchUpSub')}</small></span>
          </button>
        ))}

        {/* Journey progress */}
        <button className="journey-strip" onClick={() => go('journey')}>
          <span>{t('chapterOf', { name: c(CHAPTER_BY_ID[data.chapter.id]) })}</span>
          {data.chapter.id !== 'open' && (
            <span className="dots" aria-label={t('progressOf', { done: num(data.chapter.done), size: num(data.chapter.size) })}>
              {Array.from({ length: data.chapter.size }, (_, i) => <i key={i} className={i < data.chapter.done ? 'on' : ''} />)}
            </span>
          )}
        </button>

        {/* Private corner — worth opening alone */}
        <div className="section-head">
          <h2>{t('privateCorner')}</h2>
          <p className="muted small"><Icon.lock width="13" height="13" /> {t('privateCornerSub')}</p>
        </div>
        <div className="tiles">
          <button className="tile" onClick={() => go('me/muhasabah')}><span className="tile-emoji">⏳</span><strong>{t('muhasabah')}</strong><small>{t('muhasabahSub')}</small></button>
          <button className="tile" onClick={() => go('me/gratitude')}><span className="tile-emoji">🤍</span><strong>{t('gratitude')}</strong><small>{t('gratitudeSub')}</small></button>
          <button className="tile" onClick={() => go('me/rewrite')}><span className="tile-emoji">✍️</span><strong>{t('rewrite')}</strong><small>{t('rewriteSub')}</small></button>
        </div>

        <button className="mirror-link" onClick={() => go('us/mirror')}>
          <Icon.mirror width="20" height="20" /> <span>{t('us.tonightLink')}</span>
        </button>
        <button className="support-link" onClick={() => go('support')}>{t('needSupport')}</button>
      </section>

      <Sheet open={!!celebrate} onClose={closeCelebration} dark>
        {celebrate && <Celebration m={celebrate} onClose={closeCelebration} />}
      </Sheet>
    </div>
  );
}

function Celebration({ m, onClose }) {
  const { t, c } = useApp();
  const idx = CHAPTERS.findIndex((x) => x.id === m.ref);
  const ch = CHAPTERS[idx];
  const next = CHAPTERS[idx + 1];
  return (
    <div className="celebration">
      <Petals count={30} />
      <div className="celebration-icon">{ch?.icon}</div>
      <h2 className="display light">{t('celebrateTitle', { name: c(ch) })}</h2>
      <p className="light-muted">{next ? t('celebrateBody', { next: c(next) }) : t('celebrateLast')}</p>
      <Button onClick={onClose}>{t('lovely')}</Button>
    </div>
  );
}
