import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { Icon, Sky } from '../components/ui.jsx';
import { TOPIC_BY_ID } from '../../shared/depth.js';
import { deviceGet, deviceSet } from '../device.js';
import { usePoll } from '../usePoll.js';

// "Between us": the hard moments, and understanding each other more deeply.
export default function Us() {
  const { t, c, me, fmtDate } = useApp();
  const [repairs, setRepairs] = useState(null);
  const [insight, setInsight] = useState({});
  const [mirrors, setMirrors] = useState(() => deviceGet(me.user.id, 'mirrors', []));

  const load = useCallback(() => {
    api('/repairs').then(setRepairs).catch(() => setRepairs([]));
    api('/insight').then(setInsight).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);
  usePoll(load, 15000);

  const removeMirror = (id) => {
    const next = mirrors.filter((m) => m.id !== id);
    setMirrors(next);
    deviceSet(me.user.id, 'mirrors', next);
  };

  const styleSaved = deviceGet(me.user.id, 'style', null);
  const pulse = deviceGet(me.user.id, 'pulse', []);

  return (
    <div className="us">
      <Sky stars={36} moon={false} className="us-sky">
        <header className="page-head light-head">
          <h1 className="display light">{t('us.title')}</h1>
          <p className="light-muted">{t('us.sub')}</p>
        </header>
        <div className="mirror-hero">
          <div className="mirror-glass" aria-hidden="true"><span /></div>
          <h2>{t('us.heroTitle')}</h2>
          <p>{t('us.heroBody')}</p>
          <button className="btn btn-primary cta-glow" onClick={() => go('us/mirror')}>{t('us.heroCta')}</button>
        </div>
      </Sky>

      <section className="us-body">
        {repairs?.length > 0 && (
          <>
            <h3 className="section-title">{t('us.conversations')}</h3>
            <div className="repair-list">
              {repairs.map((r) => {
                const topic = TOPIC_BY_ID[r.topic];
                const invited = r.status === 'open';
                return (
                  <button key={r.id} className={`repair-item st-${r.closed ? 'closed' : r.status}`} onClick={() => go(`us/repair/${r.id}`)}>
                    <span className="ri-icon" aria-hidden="true">{topic?.icon}</span>
                    <span className="ri-text">
                      <strong>{invited ? t('us.invitedTitle') : c(topic)}</strong>
                      <small>
                        {invited ? t('us.invitedSub', { topic: c(topic) })
                          : r.closed ? t('us.closedLine')
                            : r.status === 'revealed' ? t('us.revealedLine') : t('us.sealedLine')}
                      </small>
                    </span>
                    <span className="ri-date">{fmtDate(r.createdAt, { day: 'numeric', month: 'short' })}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <h3 className="section-title">{t('us.understand')}</h3>
        <p className="muted small us-note">{t('us.understandSub')}</p>
        <div className="insight-grid">
          <InsightCard icon="🍽️" title={t('us.loveT')} sub={t('us.loveS')} chip={t(`us.st_${insight.love || 'new'}`)} hot={insight.love === 'revealed'} onClick={() => go('us/love')} />
          <InsightCard icon="⚖️" title={t('us.loadT')} sub={t('us.loadS')} chip={t(`us.st_${insight.load || 'new'}`)} hot={insight.load === 'revealed'} onClick={() => go('us/load')} />
          <InsightCard icon="🐎" title={t('us.styleT')} sub={t('us.styleS')} chip={styleSaved ? `🔒 ${fmtDate(styleSaved.at, { day: 'numeric', month: 'short' })}` : `🔒 ${t('us.onlyYouChip')}`} onClick={() => go('us/style')} />
          <InsightCard icon="💓" title={t('us.pulseT')} sub={t('us.pulseS')} chip={pulse.length ? `🔒 ${fmtDate(pulse[pulse.length - 1].at, { day: 'numeric', month: 'short' })}` : `🔒 ${t('us.onlyYouChip')}`} onClick={() => go('us/pulse')} />
        </div>
        <button className="journey-strip" onClick={() => go('journey')}>
          <span>🧭 {t('us.journeyT')} · <small className="muted">{t('us.journeyS')}</small></span>
          <span aria-hidden="true" className="strip-arrow">←</span>
        </button>

        {mirrors.length > 0 && (
          <details className="history">
            <summary>{t('us.myMirrors')} <small className="muted">· {t('us.myMirrorsSub')}</small></summary>
            {mirrors.slice().reverse().map((m) => (
              <div key={m.id} className="history-item">
                <span className="tl-date">{TOPIC_BY_ID[m.topic]?.icon} {c(TOPIC_BY_ID[m.topic])} · {fmtDate(m.at)}</span>
                {m.facts && <p>{m.facts}</p>}
                {m.part && <p>🪞 {m.part}</p>}
                {m.ask && <p>🤲 {m.ask}</p>}
                <button className="link small" onClick={() => removeMirror(m.id)}>{t('us.deleteMirror')}</button>
              </div>
            ))}
          </details>
        )}

        <p className="research-note"><Icon.sparkle width="14" height="14" /> {t('us.researchNote')}</p>
        <button className="support-link" onClick={() => go('support')}>{t('needSupport')}</button>
      </section>
    </div>
  );
}

function InsightCard({ icon, title, sub, chip, hot, onClick }) {
  return (
    <button className={`insight-card ${hot ? 'is-hot' : ''}`} onClick={onClick}>
      <span className="ic-icon" aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <small>{sub}</small>
      <span className="ic-chip">{chip}</span>
    </button>
  );
}
