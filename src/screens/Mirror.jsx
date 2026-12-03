import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { Button, Icon } from '../components/ui.jsx';
import {
  EFFORT_NOTE, FEELINGS, FEELING_BY_ID, HORSEMEN, HORSEMAN_BY_ID, NEEDS, NEED_BY_ID, PATTERNS, PATTERN_BY_ID,
  SAFETY_QS, TEXT_MAX, TOPICS, TOPIC_BY_ID, matchCases,
} from '../../shared/depth.js';
import { deviceGet, deviceSet } from '../device.js';
import { chime, haptic } from '../fx.js';

// The mirror: a private, structured reflection on one hard moment — muhasabah before judgement.
// Nothing here is sent anywhere unless its author ticks a section to share.
// Safety answers live only in memory; the four-horsemen self-check is never shared.

const EMPTY = { topic: null, facts: '', feelings: [], needs: [], story: '', horsemen: {}, pattern: null, part: '', ask: '' };

export default function Mirror({ repairId }) {
  const { t, c, me } = useApp();
  const uid = me.user.id;
  const draftKey = `mirrorDraft.${repairId || 'new'}`;
  const [m, setM] = useState(() => ({ ...EMPTY, ...deviceGet(uid, draftKey, {}) }));
  const [stage, setStage] = useState('safety');
  const [safety, setSafety] = useState([null, null, null]);
  const [repair, setRepair] = useState(null);
  const [caseIdx, setCaseIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!repairId) return;
    api(`/repairs/${repairId}`).then((r) => {
      setRepair(r);
      setM((x) => ({ ...x, topic: r.topic }));
      if (r.status !== 'open') go(`us/repair/${repairId}`, { replace: true });
    }).catch(() => go('us', { replace: true }));
  }, [repairId]);

  // Draft survives a closed tab — on this device only, never the safety answers.
  useEffect(() => { if (stage !== 'safety') deviceSet(uid, draftKey, m); }, [m, stage, uid, draftKey]);

  const set = (patch) => setM((x) => ({ ...x, ...patch }));
  const toggle = (key, id, max = 4) => setM((x) => {
    const cur = x[key];
    return { ...x, [key]: cur.includes(id) ? cur.filter((v) => v !== id) : cur.length >= max ? cur : [...cur, id] };
  });

  const flow = repairId ? ['facts', 'feel', 'story', 'horse', 'part'] : ['topic', 'facts', 'feel', 'story', 'horse', 'part'];
  const idx = flow.indexOf(stage);

  const quickExit = () => { deviceSet(uid, draftKey, null); go('tonight', { replace: true }); };
  const nextFromSafety = () => {
    if (safety.includes('yes')) setStage('stop');
    else if (safety.includes('unsure')) setStage('unsure');
    else setStage(flow[0]);
  };
  const canNext = {
    topic: !!m.topic, facts: m.facts.trim().length > 0, feel: m.feelings.length > 0 || m.needs.length > 0,
    story: true, horse: !!m.pattern, part: m.part.trim().length > 0 || m.ask.trim().length > 0,
  }[stage];
  const next = () => {
    haptic('tap');
    if (idx === flow.length - 1) { chime('soft'); setStage('result'); window.scrollTo(0, 0); return; }
    setStage(flow[idx + 1]);
    window.scrollTo(0, 0);
  };
  const back = () => (idx > 0 ? setStage(flow[idx - 1]) : setStage('safety'));

  const marked = HORSEMEN.filter((h) => m.horsemen[h.id] && m.horsemen[h.id] !== 'no').map((h) => h.id);
  const matches = useMemo(() => matchCases({ topic: m.topic, horsemen: marked, pattern: m.pattern }), [m.topic, m.pattern, marked.join()]);

  const record = () => ({ id: `${Date.now()}`, at: Date.now(), topic: m.topic, facts: m.facts.trim(), feelings: m.feelings, needs: m.needs, story: m.story.trim(), horsemen: m.horsemen, pattern: m.pattern, part: m.part.trim(), ask: m.ask.trim(), repairId: repairId || null });
  const keepPrivate = () => {
    deviceSet(uid, 'mirrors', [...deviceGet(uid, 'mirrors', []), record()].slice(-40));
    deviceSet(uid, draftKey, null);
    setSaved(true);
    setTimeout(() => go('us', { replace: true }), 900);
  };

  const sections = [
    ['facts', !!m.facts.trim()], ['feelings', m.feelings.length + m.needs.length > 0], ['story', !!m.story.trim()],
    ['part', !!m.part.trim()], ['ask', !!m.ask.trim()],
  ].filter(([, has]) => has).map(([k]) => k);
  const openShare = () => { setChosen(new Set(sections.filter((s) => s !== 'story'))); setStage('share'); window.scrollTo(0, 0); };
  const send = async () => {
    if (!chosen?.size) { setErr(t('us.nothingChosen')); return; }
    setBusy(true); setErr('');
    const share = {};
    if (chosen.has('facts')) share.facts = m.facts;
    if (chosen.has('feelings')) { share.feelings = m.feelings; share.needs = m.needs; }
    if (chosen.has('story')) share.story = m.story;
    if (chosen.has('part')) share.part = m.part;
    if (chosen.has('ask')) share.ask = m.ask;
    try {
      const r = repairId
        ? await api(`/repairs/${repairId}/share`, { method: 'POST', body: share })
        : await api('/repairs', { method: 'POST', body: { topic: m.topic, share } });
      deviceSet(uid, 'mirrors', [...deviceGet(uid, 'mirrors', []), { ...record(), repairId: r.id }].slice(-40));
      deviceSet(uid, draftKey, null);
      chime('gift');
      go(`us/repair/${r.id}`, { replace: true });
    } catch (e) {
      setErr(e.code === 'too_many' ? t('us.tooMany') : t('errors.generic'));
      setBusy(false);
    }
  };

  // ───────── render ─────────
  const head = (
    <div className="mirror-top">
      <button className="quick-exit" onClick={quickExit}><Icon.close width="16" height="16" /> {t('us.quickExit')}</button>
      {idx >= 0 && <span className="mirror-step">{t('us.step', { n: idx + 1, total: flow.length })}</span>}
      {idx >= 0 && <div className="mirror-progress"><i style={{ width: `${((idx + 1) / flow.length) * 100}%` }} /></div>}
    </div>
  );

  if (stage === 'safety') {
    return (
      <div className="mirror-page">
        {head}
        <div className="card mirror-card">
          <span className="eyebrow">🛟 {t('us.safetyTitle')}</span>
          <p className="muted">{t('us.safetyIntro')}</p>
          {SAFETY_QS.map((q, i) => (
            <div key={i} className="safety-q">
              <p>{c(q)}</p>
              <div className="seg seg-wide">
                {['no', 'yes', 'unsure'].map((v) => (
                  <button key={v} className={`seg-btn ${safety[i] === v ? 'is-on' : ''}`} onClick={() => setSafety((s) => s.map((x, j) => (j === i ? v : x)))}>{t(`us.${v}`)}</button>
                ))}
              </div>
            </div>
          ))}
          <Button onClick={nextFromSafety} disabled={safety.includes(null)}>{t('us.next')}</Button>
        </div>
      </div>
    );
  }

  if (stage === 'stop' || stage === 'unsure') {
    return (
      <div className="mirror-page">
        {head}
        <div className="card calm safety-stop">
          <div className="safety-icon" aria-hidden="true">🛟</div>
          <h2 className="display">{t('us.safeStopTitle')}</h2>
          {stage === 'stop' ? (<><p>{t('us.safeStopBody')}</p><p>{t('us.safeStopBody2')}</p></>) : <p>{t('us.safeUnsureBody')}</p>}
          <Button onClick={() => go('support', { replace: true })}>{t('us.safeSupport')}</Button>
          {stage === 'unsure' && <Button variant="soft" onClick={() => setStage(flow[0])}>{t('us.safeContinue')}</Button>}
          <button className="link" onClick={() => go('tonight', { replace: true })}>{t('us.safeHome')}</button>
        </div>
      </div>
    );
  }

  if (stage === 'result') {
    const pattern = PATTERN_BY_ID[m.pattern];
    const hit = matches[caseIdx];
    return (
      <div className="mirror-page result">
        {head}
        <header className="mirror-result-head">
          <div className="mirror-glass big" aria-hidden="true"><span /></div>
          <h1 className="display">{t('us.resultTitle')}</h1>
          <p className="muted">{t('us.resultSub')}</p>
        </header>

        <div className="card">
          <div className="mirror-summary">
            <span className="chip chip-gold">{TOPIC_BY_ID[m.topic]?.icon} {c(TOPIC_BY_ID[m.topic])}</span>
            {m.facts && <p className="ms-facts">{m.facts}</p>}
            {(m.feelings.length > 0 || m.needs.length > 0) && (
              <div className="chips">
                {m.feelings.map((f) => <span key={f} className="chip chip-feel">{c(FEELING_BY_ID[f])}</span>)}
                {m.needs.map((n) => <span key={n} className="chip chip-need">{c(NEED_BY_ID[n])}</span>)}
              </div>
            )}
            {m.part && <p className="ms-part">🪞 {m.part}</p>}
            {m.ask && <p className="ms-ask">🤲 {m.ask}</p>}
          </div>
        </div>

        {pattern && (
          <div className="card cycle-card">
            <h3 className="card-title">↻ {t('us.yourCycle')}</h3>
            <p className="cycle-text">{c(pattern.cycle)}</p>
            <p className="muted small">{t('us.yourCycleNote')}</p>
            <h4 className="mini-title">{t('us.whatBreaks')}</h4>
            <p className="guidance"><Icon.sparkle width="15" height="15" /> {c(pattern.breaker)}</p>
          </div>
        )}

        <div className="card">
          <h3 className="card-title">{t('us.antidotes')}</h3>
          {marked.length === 0 && <p className="muted">{t('us.noHorse')}</p>}
          {marked.map((id) => {
            const h = HORSEMAN_BY_ID[id];
            return (
              <div key={id} className="antidote">
                <div className="antidote-from"><span aria-hidden="true">{h.icon}</span> <s>{c(h)}</s></div>
                <div className="antidote-arrow" aria-hidden="true">↓</div>
                <div className="antidote-to"><strong>{c(h.antidote)}</strong><p>{c(h.antidoteHow)}</p></div>
                <p className="reflection-line">{c(h.reflection)}</p>
              </div>
            );
          })}
        </div>

        {hit && <CaseCard hit={hit} onAnother={matches.length > 1 ? () => setCaseIdx((i) => (i + 1) % matches.length) : null} />}

        <div className="card calm">
          <h3 className="card-title">{t('us.effortTitle')}</h3>
          <p>{c(EFFORT_NOTE)}</p>
        </div>

        <div className="mirror-actions">
          {repairId ? (
            <Button className="cta-glow" onClick={openShare}>{t('us.shareBack')}</Button>
          ) : (
            <>
              <Button className="cta-glow" onClick={openShare}>{t('us.invite')}</Button>
              <Button variant="soft" onClick={keepPrivate}>{saved ? t('us.savedPrivate') : `🔒 ${t('us.keepPrivate')}`}</Button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (stage === 'share') {
    const preview = {
      facts: m.facts, story: m.story, part: m.part, ask: m.ask,
      feelings: [...m.feelings.map((f) => c(FEELING_BY_ID[f])), ...m.needs.map((n) => c(NEED_BY_ID[n]))].join(' · '),
    };
    return (
      <div className="mirror-page">
        {head}
        <div className="card mirror-card">
          <h2 className="display small-display">{t('us.shareTitle')}</h2>
          <p className="muted">{t('us.shareIntro')}</p>
          <div className="share-list">
            {sections.map((s) => (
              <label key={s} className={`share-opt ${chosen.has(s) ? 'is-on' : ''}`}>
                <input type="checkbox" checked={chosen.has(s)} onChange={() => setChosen((cur) => { const n = new Set(cur); if (n.has(s)) n.delete(s); else n.add(s); return n; })} />
                <span className="share-check" aria-hidden="true"><Icon.check width="14" height="14" /></span>
                <span><strong>{t(`us.sec_${s}`)}</strong><small>{preview[s]}</small></span>
              </label>
            ))}
          </div>
          <p className="only-you"><Icon.lock width="14" height="14" /> {t('us.shareWait')}</p>
          {err && <p className="form-error">{err}</p>}
          <div className="row gap">
            <Button variant="soft" onClick={() => setStage('result')}>{t('us.back')}</Button>
            <Button onClick={send} busy={busy}>{repairId ? t('us.sendShare') : t('us.sendInvite')}</Button>
          </div>
        </div>
      </div>
    );
  }

  // ───────── the guided steps ─────────
  return (
    <div className="mirror-page">
      {head}
      {repair && <p className="mirror-topic-line">{TOPIC_BY_ID[repair.topic]?.icon} {c(TOPIC_BY_ID[repair.topic])}</p>}
      <div className="card mirror-card step-in" key={stage}>
        {stage === 'topic' && (
          <>
            <h2 className="step-q">{t('us.topicQ')}</h2>
            <div className="topic-grid">
              {TOPICS.map((tp) => (
                <button key={tp.id} className={`topic-btn ${m.topic === tp.id ? 'is-on' : ''}`} onClick={() => set({ topic: tp.id })}>
                  <span aria-hidden="true">{tp.icon}</span>{c(tp)}
                </button>
              ))}
            </div>
          </>
        )}
        {stage === 'facts' && (
          <>
            <h2 className="step-q">{t('us.factsQ')}</h2>
            <p className="guidance"><Icon.sparkle width="15" height="15" /> {t('us.factsHint')}</p>
            <textarea className="input textarea" rows={5} maxLength={TEXT_MAX} value={m.facts} onChange={(e) => set({ facts: e.target.value })} placeholder={t('us.factsPh')} autoComplete="off" />
          </>
        )}
        {stage === 'feel' && (
          <>
            <h2 className="step-q">{t('us.feelQ')}</h2>
            <div className="chips">
              {FEELINGS.map((f) => <button key={f.id} className={`chip chip-pick ${m.feelings.includes(f.id) ? 'is-on' : ''}`} onClick={() => toggle('feelings', f.id)}>{c(f)}</button>)}
            </div>
            <h2 className="step-q">{t('us.needQ')}</h2>
            <div className="chips">
              {NEEDS.map((n) => <button key={n.id} className={`chip chip-pick need ${m.needs.includes(n.id) ? 'is-on' : ''}`} onClick={() => toggle('needs', n.id, 3)}>{c(n)}</button>)}
            </div>
          </>
        )}
        {stage === 'story' && (
          <>
            <h2 className="step-q">{t('us.storyQ')}</h2>
            <p className="guidance"><Icon.sparkle width="15" height="15" /> {t('us.storyHint')}</p>
            <textarea className="input textarea" rows={4} maxLength={TEXT_MAX} value={m.story} onChange={(e) => set({ story: e.target.value })} placeholder={t('us.storyPh')} autoComplete="off" />
            <p className="muted small">{c(EFFORT_NOTE)}</p>
          </>
        )}
        {stage === 'horse' && (
          <>
            <h2 className="step-q">{t('us.horseQ')}</h2>
            <p className="muted">{t('us.horseIntro')}</p>
            {HORSEMEN.map((h) => (
              <div key={h.id} className="horse-row">
                <div className="horse-head"><span className="horse-icon" aria-hidden="true">{h.icon}</span><strong>{c(h)}</strong></div>
                <p className="horse-signs">{c(h.signs)}</p>
                <div className="seg seg-wide">
                  {['no', 'little', 'yes'].map((v) => (
                    <button key={v} className={`seg-btn ${m.horsemen[h.id] === v ? 'is-on' : ''}`} onClick={() => set({ horsemen: { ...m.horsemen, [h.id]: v } })}>
                      {t(`us.h${v[0].toUpperCase()}${v.slice(1)}`)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <h2 className="step-q">{t('us.patternQ')}</h2>
            <div className="pattern-list">
              {PATTERNS.map((p) => (
                <button key={p.id} className={`pattern-btn ${m.pattern === p.id ? 'is-on' : ''}`} onClick={() => set({ pattern: p.id })}>{c(p)}</button>
              ))}
            </div>
          </>
        )}
        {stage === 'part' && (
          <>
            <h2 className="step-q">{t('us.partQ')}</h2>
            <p className="guidance"><Icon.sparkle width="15" height="15" /> {t('us.partHint')}</p>
            <textarea className="input textarea parchment" rows={3} maxLength={TEXT_MAX} value={m.part} onChange={(e) => set({ part: e.target.value })} placeholder={t('us.partPh')} autoComplete="off" />
            <h2 className="step-q">{t('us.askQ')}</h2>
            <p className="guidance"><Icon.sparkle width="15" height="15" /> {t('us.askHint')}</p>
            <textarea className="input textarea" rows={3} maxLength={TEXT_MAX} value={m.ask} onChange={(e) => set({ ask: e.target.value })} placeholder={t('us.askPh')} autoComplete="off" />
          </>
        )}
        <div className="row gap step-nav">
          <Button variant="soft" onClick={back}>{t('us.back')}</Button>
          <Button onClick={next} disabled={!canNext}>{idx === flow.length - 1 ? t('us.finish') : t('us.next')}</Button>
        </div>
      </div>
    </div>
  );
}

// "A case like yours" — shared with the repair room.
export function CaseCard({ hit, onAnother }) {
  const { t, c } = useApp();
  const k = hit.case;
  return (
    <article className="case-card">
      <div className="case-head">
        <span className="eyebrow light">📖 {t('us.caseTitle')}</span>
        <div className="chips why-chips">
          {hit.why.map((w) => <span key={w} className="chip chip-why">{t(`us.why${w[0].toUpperCase()}${w.slice(1)}`)}</span>)}
        </div>
      </div>
      <h3 className="case-title">{c(k.title)}</h3>
      <p className="case-names">{c(k.names)}</p>
      <p className="case-story">{c(k.story)}</p>
      <h4 className="mini-title light">{t('us.theirCycle')}</h4>
      <div className="cycle-ring" role="list">
        {k.cycle.map((s, i) => <div key={i} className={`cycle-node n${i}`} role="listitem"><span className="cn-num">{i + 1}</span>{c(s)}</div>)}
        <div className="cycle-center" aria-hidden="true">↻</div>
      </div>
      <h4 className="mini-title light">{t('us.whatHelped')}</h4>
      <ul className="helped">{k.helped.map((h, i) => <li key={i}><Icon.check width="16" height="16" /> {c(h)}</li>)}</ul>
      <p className="case-reflection">{c(k.reflection)}</p>
      <p className="case-note">{t('us.caseNote')}</p>
      {onAnother && <button className="link-light" onClick={onAnother}>{t('us.anotherCase')} ↻</button>}
    </article>
  );
}
