import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { BackBar, Button, Icon, Petals } from '../components/ui.jsx';
import {
  EFFORT_NOTE, FEELING_BY_ID, FLOODING_NOTE, NEED_BY_ID, REPAIR_GUIDE, SHARE_SECTIONS, TOPIC_BY_ID,
} from '../../shared/depth.js';
import { usePoll } from '../usePoll.js';
import { chime } from '../fx.js';

// A shared conversation about one hard moment. Words appear only once both have shared.
export default function RepairRoom({ id }) {
  const { t, c } = useApp();
  const [r, setR] = useState(null);
  const [justClosed, setJustClosed] = useState(false);
  const [withdrawn, setWithdrawn] = useState(false);

  const load = useCallback(() => api(`/repairs/${id}`).then(setR).catch(() => go('us', { replace: true })), [id]);
  useEffect(() => { load(); }, [load]);
  usePoll(load, 8000, r?.status === 'sealed');

  if (withdrawn) {
    return <div className="private-page"><BackBar title={t('us.roomTitle')} onBack={() => go('us')} /><p className="soft-note">{t('us.withdrawn')}</p></div>;
  }
  if (!r) return <div className="loading-page"><div className="splash-moon" /></div>;
  const topic = TOPIC_BY_ID[r.topic];

  const close = async () => { setR(await api(`/repairs/${id}/close`, { method: 'POST' })); chime('bloom'); setJustClosed(true); };
  const withdraw = async () => { await api(`/repairs/${id}`, { method: 'DELETE' }); setWithdrawn(true); };

  return (
    <div className="private-page repair-room">
      <BackBar title={t('us.roomTitle')} onBack={() => go('us')} />
      <p className="mirror-topic-line">{topic?.icon} {c(topic)}</p>

      {r.status === 'open' && (
        <div className="card center invite-card">
          <div className="envelope-mini" aria-hidden="true"><span /></div>
          <h2 className="display small-display">{t('us.invitedTitle')}</h2>
          <p>{t('us.invitedBody', { topic: c(topic) })}</p>
          <Button className="cta-glow" onClick={() => go(`us/mirror/${id}`)}>{t('us.startMyMirror')}</Button>
          <p className="muted small">{t('us.invitedNote')}</p>
        </div>
      )}

      {r.status === 'sealed' && (
        <>
          <div className="sealed-box card">
            <div className="wax-seal small" aria-hidden="true">م</div>
            <div><strong>{t('us.sealedTitle')}</strong><p className="muted small">{t('us.sealedBody')}</p></div>
          </div>
          <SharedSide who={t('us.you')} data={r.mine} mine />
          {r.openedByMe && <button className="link small center-link" onClick={withdraw}>{t('us.withdraw')}</button>}
        </>
      )}

      {r.status === 'revealed' && (
        <>
          <div className="reveal-banner">
            {justClosed && <Petals count={22} />}
            <span className="eyebrow">✨ {r.closed ? t('us.closedTitle') : t('us.revealTitle')}</span>
            <p>{r.closed ? t('us.closedBody') : t('us.revealSub')}</p>
          </div>
          {SHARE_SECTIONS.map((s) => {
            const has = (d) => (s === 'feelings' ? (d?.feelings?.length || d?.needs?.length) : d?.[s]);
            if (!has(r.mine) && !has(r.theirs)) return null;
            return (
              <section key={s} className="both-section">
                <h3 className="mini-title">{t(`us.rv_${s}`)}</h3>
                <div className="both-cards">
                  <SectionCard who={t('us.you')} section={s} data={r.mine} mine />
                  <SectionCard who={t('us.theySay')} section={s} data={r.theirs} />
                </div>
              </section>
            );
          })}

          {!r.closed && (
            <div className="card guide-card">
              <h3 className="card-title">🕊️ {t('us.guideTitle')}</h3>
              <ol className="guide-steps">
                {REPAIR_GUIDE.map((g, i) => <li key={i}><span aria-hidden="true">{g.icon}</span><p>{c(g)}</p></li>)}
              </ol>
              <p className="guidance"><Icon.sparkle width="15" height="15" /> {c(FLOODING_NOTE)}</p>
              <p className="muted small">{c(EFFORT_NOTE)}</p>
              <Button onClick={close}>{t('us.weTalked')}</Button>
            </div>
          )}
          {r.closed && <button className="support-link" onClick={() => go('me/muhasabah')}>{t('us.muhasabahLink')}</button>}
        </>
      )}
      <button className="support-link" onClick={() => go('support')}>{t('needSupport')}</button>
    </div>
  );
}

function SectionCard({ who, section, data, mine }) {
  const { c } = useApp();
  let body = null;
  if (section === 'feelings') {
    if (data?.feelings?.length || data?.needs?.length) {
      body = (
        <div className="chips">
          {(data.feelings || []).map((f) => <span key={f} className="chip chip-feel">{c(FEELING_BY_ID[f])}</span>)}
          {(data.needs || []).map((n) => <span key={n} className="chip chip-need">{c(NEED_BY_ID[n])}</span>)}
        </div>
      );
    }
  } else if (data?.[section]) body = <p className="letter-text">{data[section]}</p>;
  return (
    <div className={`side-card ${mine ? 'mine' : 'theirs'} ${body ? '' : 'empty'}`}>
      <span className="side-who">{who}</span>
      {body || <span className="muted small">—</span>}
    </div>
  );
}

function SharedSide({ who, data, mine }) {
  const { t } = useApp();
  if (!data) return null;
  return (
    <div className="card">
      {SHARE_SECTIONS.filter((s) => (s === 'feelings' ? data.feelings?.length || data.needs?.length : data[s])).map((s) => (
        <div key={s} className="shared-row">
          <h4 className="mini-title">{t(`us.sec_${s}`)}</h4>
          <SectionCard who={who} section={s} data={data} mine={mine} />
        </div>
      ))}
    </div>
  );
}
