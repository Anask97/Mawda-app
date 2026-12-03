import React from 'react';
import { useApp } from '../ctx.js';
import { BackBar } from '../components/ui.jsx';

// Calm, static, always available. Never notifies anyone, never "detects" anything,
// and nothing about visiting this page is recorded.
export default function Support() {
  const { t } = useApp();
  const blocks = [
    ['🧑‍⚕️', 'supportCounselorT', 'supportCounselor'],
    ['🤝', 'supportMediatorT', 'supportMediator'],
    ['🕌', 'supportScholarT', 'supportScholar'],
    ['🛟', 'supportSafetyT', 'supportSafety'],
  ];
  return (
    <div className="private-page support">
      <BackBar title={t('supportTitle')} />
      <div className="card calm">
        <p>{t('supportIntro')}</p>
      </div>
      {blocks.map(([e, h, b]) => (
        <div key={h} className="support-block">
          <span className="sb-emoji" aria-hidden="true">{e}</span>
          <div><h3>{t(h)}</h3><p>{t(b)}</p></div>
        </div>
      ))}
      <p className="soft-note">{t('supportClose')}</p>
    </div>
  );
}
