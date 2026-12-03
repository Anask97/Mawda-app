import React, { useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { Sheet, Sky } from '../components/ui.jsx';
import Garden from '../components/Garden.jsx';
import { ROUND_TYPES } from '../../shared/content.js';
import { RoundReplay } from './Reveal.jsx';

export default function GardenScreen() {
  const { t, c, me, num, fmtDate } = useApp();
  const [g, setG] = useState(null);
  const [open, setOpen] = useState(null);
  const [round, setRound] = useState(null);

  useEffect(() => { api('/garden').then(setG).catch(() => {}); }, []);
  useEffect(() => {
    if (!open) { setRound(null); return; }
    api(`/rounds/${open.id}`).then(setRound).catch(() => setOpen(null));
  }, [open]);

  if (!g) return <div className="loading-page dark"><div className="splash-moon" /></div>;
  const newest = g.blooms.at(-1);

  return (
    <div className="garden-page">
      <Sky stars={0} moon={false} className="garden-sky">
        <header className="garden-head">
          <h1 className="display light">{t('gardenTitle')}</h1>
          <div className="evenings">
            <span className="evenings-n">{num(g.total)}</span>
            <span className="evenings-l">{t('eveningsTogether')}</span>
          </div>
          <p className="light-muted small">{t('gardenSince', { date: fmtDate(g.since, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
        </header>
        <Garden
          blooms={g.blooms}
          state={g.state}
          names={[me.user.name, me.partner?.name]}
          onBloomTap={setOpen}
          newestId={newest?.id}
          labelFor={(b) => `${c(ROUND_TYPES[b.type])} · ${fmtDate(b.dayKey)}`}
        />
        <p className={`garden-caption ${g.state}`}>
          {g.state === 'resting' ? t('gardenResting') : g.state === 'seedling' ? t('gardenSeedling') : t('gardenGrowing')}
        </p>
        <div className="legend">
          {Object.entries(ROUND_TYPES).map(([k, v]) => (
            <span key={k} className={`legend-item lg-${k}`}><i />{c(v)}</span>
          ))}
        </div>
      </Sky>

      <Sheet open={!!open} onClose={() => setOpen(null)} dark>
        {open && (
          <div className="keepsake">
            <p className="eyebrow light">{t('keepsake', { date: fmtDate(open.dayKey, { weekday: 'long', day: 'numeric', month: 'long' }) })}</p>
            {round ? <RoundReplay round={round} keepsake /> : <p className="light-muted">{t('keepsakeEmpty')}</p>}
          </div>
        )}
      </Sheet>
    </div>
  );
}
