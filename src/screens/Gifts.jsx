import React, { useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { BackBar, Button, Petals, Sheet, Sky } from '../components/ui.jsx';
import { chime, haptic } from '../fx.js';

export default function Gifts() {
  const { t, fmtDate } = useApp();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('received');
  const [opening, setOpening] = useState(null); // { id, stage: 'shake'|'open', gift }

  const load = () => api('/gifts').then(setData).catch(() => {});
  useEffect(() => { load(); }, []);

  const unwrap = async (g) => {
    setOpening({ id: g.id, stage: 'shake', gift: g });
    haptic('gift');
    const [opened] = await Promise.all([
      api(`/gifts/${g.id}/open`, { method: 'POST' }),
      new Promise((r) => setTimeout(r, 900)),
    ]);
    chime('gift');
    setOpening({ id: g.id, stage: 'open', gift: opened });
  };
  const close = () => { setOpening(null); load(); };

  if (!data) return <div className="loading-page dark"><div className="splash-moon" /></div>;
  const wrapped = data.received.filter((g) => !g.openedAt);
  const opened = data.received.filter((g) => g.openedAt);

  return (
    <div className="gifts-page">
      <Sky stars={40} moon={false} className="gifts-sky">
        <BackBar title={t('giftsTitle')} dark />
        <p className="light-muted center">{t('giftsSub')}</p>
        {wrapped.length > 0 && (
          <div className="gift-shelf">
            {wrapped.map((g, i) => (
              <button key={g.id} className="gift-unopened" style={{ animationDelay: `${i * 0.3}s` }} onClick={() => unwrap(g)}>
                <span className={`gift-big closed kind-${g.kind}`}><span className="ribbon" /><span className="bow" /></span>
                <span className="gift-label">{t(`kind_${g.kind}`)}</span>
                <span className="gift-hint">{t('tapToUnwrap')}</span>
              </button>
            ))}
          </div>
        )}
      </Sky>
      <div className="gifts-body">
        <div className="seg seg-wide">
          <button className={`seg-btn ${tab === 'received' ? 'is-on' : ''}`} onClick={() => setTab('received')}>{t('received')}</button>
          <button className={`seg-btn ${tab === 'sent' ? 'is-on' : ''}`} onClick={() => setTab('sent')}>{t('sent')}</button>
        </div>
        {tab === 'received' && (opened.length ? opened.map((g) => (
          <div key={g.id} className={`letter kind-${g.kind}`}>
            <div className="letter-head"><span>{t(`kind_${g.kind}`)} · {t('fromThem')}</span><span>{fmtDate(g.deliverAt)}</span></div>
            <p className="letter-text">{g.text}</p>
          </div>
        )) : <p className="soft-note">{wrapped.length ? '' : t('noGifts')}</p>)}
        {tab === 'sent' && data.sent.map((g) => (
          <div key={g.id} className={`letter sent kind-${g.kind}`}>
            <div className="letter-head"><span>{t(`kind_${g.kind}`)}</span><span>{g.deliverAt > data.now ? t('arrivesEvening') : fmtDate(g.deliverAt)}</span></div>
            <p className="letter-text">{g.text}</p>
          </div>
        ))}
      </div>

      <Sheet open={!!opening} onClose={opening?.stage === 'open' ? close : undefined} dark>
        {opening && (
          <div className="unwrap">
            {opening.stage === 'shake' ? (
              <div className={`gift-big closed shaking kind-${opening.gift.kind}`}><span className="ribbon" /><span className="bow" /></div>
            ) : (
              <>
                <Petals count={26} />
                <div className={`gift-big opened kind-${opening.gift.kind}`}><span className="lid" /><span className="ribbon" /></div>
                <div className="gift-letter rise">
                  <span className="eyebrow">{t(`kind_${opening.gift.kind}`)} · {t('fromThem')}</span>
                  <p>{opening.gift.text}</p>
                </div>
                <Button onClick={close}>{opening.gift.kind === 'dua' ? t('ameen') : t('thankYou')}</Button>
              </>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
