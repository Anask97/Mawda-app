import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { BackBar, Button, GoldBloom, Icon } from '../components/ui.jsx';
import {
  EFFORT_NOTE, HORSEMEN, LOAD_ITEMS, LOVE_BY_ID, LOVE_MENU, PATTERN_BY_ID, PULSE_ENDS, PULSE_ITEMS,
  STYLE_ITEMS, STYLE_SCALE, flipWho,
} from '../../shared/depth.js';
import { deviceGet, deviceSet } from '../device.js';
import { usePoll } from '../usePoll.js';
import { chime, haptic } from '../fx.js';

// Two-sided exercises: answer privately, sealed until both have answered.
function useExercise(kind) {
  const [ex, setEx] = useState(null);
  const load = useCallback(() => api(`/insight/${kind}`).then(setEx).catch(() => {}), [kind]);
  useEffect(() => { load(); }, [load]);
  usePoll(load, 10000, ex?.status === 'sealed');
  const submit = async (body) => { const r = await api(`/insight/${kind}`, { method: 'POST', body }); setEx(r); return r; };
  return [ex, submit];
}

function Sealed({ last, children }) {
  const { t } = useApp();
  return (
    <>
      <div className="sealed-box card">
        <div className="wax-seal small" aria-hidden="true">م</div>
        <div><strong>{t('us.sealedEx')}</strong><p className="muted small">{t('us.sealedExBody')}</p></div>
      </div>
      {last && (<><h3 className="section-title">{t('us.lastReveal')}</h3>{children}</>)}
    </>
  );
}

// ───────────────────────── The love menu ─────────────────────────

const top2 = (ratings) => LOVE_MENU.map((l, i) => [l.id, ratings[l.id], i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 2).map((x) => x[0]);

export function Love() {
  const { t, c } = useApp();
  const [ex, submit] = useExercise('love');
  const [mine, setMine] = useState({});
  const [guess, setGuess] = useState([]);
  const [retake, setRetake] = useState(false);
  const [bloom, setBloom] = useState(false);
  if (!ex) return <div className="loading-page"><div className="splash-moon" /></div>;

  const send = async () => {
    const r = await submit({ mine, guess });
    if (r.status === 'revealed') { chime('bloom'); setBloom(true); } else chime('seal');
    setRetake(false);
  };
  const form = ex.status === 'new' || retake;
  const done = LOVE_MENU.every((l) => mine[l.id]) && guess.length === 2;

  return (
    <div className="private-page insight-page">
      <BackBar title={t('us.loveT')} />
      <GoldBloom show={bloom} />
      <p className="muted center">{t('us.loveIntro')}</p>
      {form ? (
        <div className="card">
          <h3 className="card-title">{t('us.loveRate')}</h3>
          {LOVE_MENU.map((l) => (
            <div key={l.id} className="love-row">
              <div className="love-label"><span aria-hidden="true">{l.icon}</span> {c(l)}</div>
              <div className="hearts" role="radiogroup" aria-label={c(l)}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <button key={v} role="radio" aria-checked={mine[l.id] === v} className={`heart-dot ${mine[l.id] >= v ? 'on' : ''}`} onClick={() => { haptic('tap'); setMine({ ...mine, [l.id]: v }); }}>
                    <Icon.heart width="22" height="22" />
                  </button>
                ))}
              </div>
            </div>
          ))}
          <h3 className="card-title">{t('us.loveGuess')}</h3>
          <p className="field-hint">{t('us.loveGuessHint')}</p>
          <div className="chips">
            {LOVE_MENU.map((l) => (
              <button key={l.id} className={`chip chip-pick ${guess.includes(l.id) ? 'is-on' : ''}`}
                onClick={() => setGuess((g) => (g.includes(l.id) ? g.filter((x) => x !== l.id) : g.length >= 2 ? [g[1], l.id] : [...g, l.id]))}>
                {l.icon} {c(l)}
              </button>
            ))}
          </div>
          <Button onClick={send} disabled={!done}>{t('us.submit')}</Button>
        </div>
      ) : ex.status === 'sealed' ? (
        <Sealed last={ex.last}>{ex.last && <LoveReveal mine={ex.last.mine} theirs={ex.last.theirs} />}</Sealed>
      ) : (
        <>
          <LoveReveal mine={ex.mine} theirs={ex.theirs} />
          <button className="link center-link" onClick={() => { setMine({}); setGuess([]); setRetake(true); }}>{t('us.retake')}</button>
        </>
      )}
      <p className="research-note"><Icon.sparkle width="14" height="14" /> {t('us.loveResearch')}</p>
    </div>
  );
}

function LoveReveal({ mine, theirs }) {
  const { t, c } = useApp();
  if (!mine || !theirs) return null;
  const myTop = top2(mine.mine);
  const theirTop = top2(theirs.mine);
  const iKnew = mine.guess.filter((g) => theirTop.includes(g)).length;
  const theyKnew = theirs.guess.filter((g) => myTop.includes(g)).length;
  const focus = LOVE_BY_ID[theirTop[0]];
  return (
    <>
      <div className="card">
        <h3 className="card-title">{t('us.revealedLove')}</h3>
        <div className="legend"><span className="lg-me">{t('us.you')}</span><span className="lg-them">{t('us.theySay')}</span></div>
        {LOVE_MENU.map((l) => (
          <div key={l.id} className="bar-row">
            <span className="bar-label">{l.icon} {c(l)}</span>
            <div className="bars">
              <i className="bar me" style={{ '--w': `${mine.mine[l.id] * 20}%` }} />
              <i className="bar them" style={{ '--w': `${theirs.mine[l.id] * 20}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="card knew-card">
        <p className={iKnew ? 'gold-text' : ''}>{iKnew ? t('us.youKnew') : t('us.newToLearn')}</p>
        <p className="muted">{theyKnew ? t('us.theyKnew') : t('us.theyLearn')}</p>
      </div>
      {focus && (
        <div className="card calm">
          <span className="eyebrow">{t('us.thisWeek')}</span>
          <h3 className="card-title">{focus.icon} {c(focus)}</h3>
          <p>{c(focus.tryIt)}</p>
          <p className="reflection-line">{c(focus.example)}</p>
        </div>
      )}
    </>
  );
}

// ───────────────────────── Load & roles ─────────────────────────

export function Load() {
  const { t, c } = useApp();
  const [ex, submit] = useExercise('load');
  const [now, setNow] = useState({});
  const [ideal, setIdeal] = useState({});
  const [retake, setRetake] = useState(false);
  if (!ex) return <div className="loading-page"><div className="splash-moon" /></div>;
  const form = ex.status === 'new' || retake;
  const done = LOAD_ITEMS.every((it) => now[it.id] && (now[it.id] === 'na' || ideal[it.id]));
  const send = async () => { const r = await submit({ now, ideal }); chime(r.status === 'revealed' ? 'bloom' : 'seal'); setRetake(false); };
  const W = (w) => t(`us.w_${w}`);

  return (
    <div className="private-page insight-page">
      <BackBar title={t('us.loadT')} />
      {form ? (
        <>
          <p className="muted center">{t('us.loadIntro')}</p>
          {['visible', 'invisible'].map((kind) => (
            <div key={kind} className="card">
              <h3 className="card-title">{t(`us.${kind}`)}</h3>
              {LOAD_ITEMS.filter((it) => it.kind === kind).map((it) => (
                <div key={it.id} className="load-row">
                  <p className="load-label">{c(it)}</p>
                  <div className="load-line"><span className="load-q">{t('us.nowQ')}</span>
                    <div className="seg seg-tight">
                      {['me', 'both', 'them', 'na'].map((w) => (
                        <button key={w} className={`seg-btn ${now[it.id] === w ? 'is-on' : ''}`} onClick={() => setNow({ ...now, [it.id]: w })}>{W(w)}</button>
                      ))}
                    </div>
                  </div>
                  {now[it.id] && now[it.id] !== 'na' && (
                    <div className="load-line"><span className="load-q">{t('us.idealQ')}</span>
                      <div className="seg seg-tight">
                        {['me', 'both', 'them'].map((w) => (
                          <button key={w} className={`seg-btn ${ideal[it.id] === w ? 'is-on' : ''}`} onClick={() => setIdeal({ ...ideal, [it.id]: w })}>{W(w)}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
          <Button onClick={send} disabled={!done}>{t('us.submit')}</Button>
        </>
      ) : ex.status === 'sealed' ? (
        <Sealed last={ex.last}>{ex.last && <LoadReveal mine={ex.last.mine} theirs={ex.last.theirs} />}</Sealed>
      ) : (
        <>
          <LoadReveal mine={ex.mine} theirs={ex.theirs} />
          <button className="link center-link" onClick={() => { setNow({}); setIdeal({}); setRetake(true); }}>{t('us.retake')}</button>
        </>
      )}
    </div>
  );
}

function shareOf(now) {
  const vals = Object.values(now).filter((w) => w !== 'na');
  if (!vals.length) return 0;
  return Math.round((vals.reduce((s, w) => s + (w === 'me' ? 1 : w === 'both' ? 0.5 : 0), 0) / vals.length) * 100);
}

function LoadReveal({ mine, theirs }) {
  const { t, c, num, me } = useApp();
  if (!mine || !theirs) return null;
  // Names, not pronouns: "me" from two people means two different people.
  const W = (w) => (w === 'me' ? me.user.name : w === 'them' ? me.partner?.name : t('us.bothOfYou'));
  const my = shareOf(mine.now);
  const th = shareOf(theirs.now);
  const both = LOAD_ITEMS.filter((it) => mine.now[it.id] !== 'na' && theirs.now[it.id] !== 'na');
  const diff = both.filter((it) => mine.now[it.id] !== flipWho(theirs.now[it.id]));
  const ideals = both.filter((it) => mine.ideal[it.id] && theirs.ideal[it.id]);
  const shura = ideals.filter((it) => mine.ideal[it.id] !== flipWho(theirs.ideal[it.id]));
  return (
    <>
      <div className="card">
        <h3 className="card-title">{t('us.revealedLoad')}</h3>
        <div className="share-meter">
          <div className="sm-row"><span>{t('us.shareYou', { n: num(my) })}</span><i className="bar me" style={{ '--w': `${my}%` }} /></div>
          <div className="sm-row"><span>{t('us.shareThem', { n: num(th) })}</span><i className="bar them" style={{ '--w': `${th}%` }} /></div>
        </div>
        {my + th > 100 && <p className="gold-text sum-line">{t('us.sumLine', { n: num(my + th) })}</p>}
        <p className="muted small">{c(EFFORT_NOTE)}</p>
      </div>
      <div className="card">
        <h3 className="card-title">{t('us.seenDiff')}</h3>
        {diff.length === 0 && <p className="muted">{t('us.seenDiffNone')}</p>}
        {diff.map((it) => (
          <div key={it.id} className="diff-row">
            <p className="load-label">{it.kind === 'invisible' ? '🫥 ' : ''}{c(it)}</p>
            <div className="diff-pair">
              <span className="pill me">{t('us.youSee', { w: W(mine.now[it.id]) })}</span>
              <span className="pill them">{t('us.theySee', { w: W(flipWho(theirs.now[it.id])) })}</span>
            </div>
          </div>
        ))}
        {diff.length > 0 && <p className="guidance"><Icon.sparkle width="15" height="15" /> {t('us.thankUnseen')}</p>}
      </div>
      <div className="card">
        <h3 className="card-title">🤝 {t('us.shuraTopics')}</h3>
        <p className="muted small">{t('us.agreed', { n: num(ideals.length - shura.length), total: num(ideals.length) })}</p>
        {shura.length === 0 && <p className="muted">{t('us.shuraNone')}</p>}
        {shura.map((it) => (
          <div key={it.id} className="diff-row">
            <p className="load-label">{c(it)}</p>
            <div className="diff-pair">
              <span className="pill me">{t('us.wishYou', { w: W(mine.ideal[it.id]) })}</span>
              <span className="pill them">{t('us.wishThem', { w: W(flipWho(theirs.ideal[it.id])) })}</span>
            </div>
          </div>
        ))}
        <p className="reflection-line">{t('us.shuraNote')}</p>
      </div>
    </>
  );
}

// ───────────────────────── My conflict style (private, this device only) ─────────────────────────

export function Style() {
  const { t, c, me, fmtDate } = useApp();
  const saved = deviceGet(me.user.id, 'style', null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(saved);
  const done = STYLE_ITEMS.every((it) => answers[it.id] !== undefined);
  const finish = () => { const r = { at: Date.now(), answers }; deviceSet(me.user.id, 'style', r); setResult(r); chime('soft'); window.scrollTo(0, 0); };

  return (
    <div className="private-page insight-page">
      <BackBar title={t('us.styleT')} />
      <p className="only-you"><Icon.lock width="14" height="14" /> {t('us.styleIntro')}</p>
      {result ? (
        <>
          <StyleResult answers={result.answers} />
          <p className="muted small center">{t('us.styleSaved', { date: fmtDate(result.at) })}</p>
          <button className="link center-link" onClick={() => { setAnswers({}); setResult(null); }}>{t('us.retake')}</button>
        </>
      ) : (
        <div className="card">
          {STYLE_ITEMS.map((it) => (
            <div key={it.id} className="style-row">
              <p>{c(it)}</p>
              <div className="seg seg-tight seg-wide">
                {STYLE_SCALE.map((s, v) => (
                  <button key={v} className={`seg-btn ${answers[it.id] === v ? 'is-on' : ''}`} onClick={() => setAnswers({ ...answers, [it.id]: v })}>{c(s)}</button>
                ))}
              </div>
            </div>
          ))}
          <Button onClick={finish} disabled={!done}>{t('us.styleDone')}</Button>
        </div>
      )}
    </div>
  );
}

function StyleResult({ answers }) {
  const { t, c } = useApp();
  const scores = HORSEMEN.map((h) => ({ h, s: STYLE_ITEMS.filter((it) => it.h === h.id).reduce((a, it) => a + (answers[it.id] || 0), 0) }));
  const level = (s) => (s <= 2 ? 'styleLow' : s <= 5 ? 'styleSome' : 'styleHigh');
  const focus = scores.filter((x) => x.s >= 3).sort((a, b) => b.s - a.s).slice(0, 2);
  const lean = (answers.p1 || 0) - (answers.p2 || 0);
  const leanKey = lean >= 2 ? 'pursue' : lean <= -2 ? 'withdraw' : null;
  return (
    <>
      <div className="card">
        <h3 className="card-title">{t('us.styleResult')}</h3>
        {scores.map(({ h, s }) => (
          <div key={h.id} className="bar-row">
            <span className="bar-label">{h.icon} {c(h)} <small className="muted">· {t(`us.${level(s)}`)}</small></span>
            <div className="bars"><i className="bar me" style={{ '--w': `${Math.max(4, (s / 9) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
      {focus.map(({ h }) => (
        <div key={h.id} className="card antidote">
          <div className="antidote-from"><span aria-hidden="true">{h.icon}</span> <s>{c(h)}</s><small className="muted"> — {c(h.what)}</small></div>
          <div className="antidote-arrow" aria-hidden="true">↓</div>
          <div className="antidote-to"><strong>{c(h.antidote)}</strong><p>{c(h.antidoteHow)}</p></div>
          <p className="reflection-line">{c(h.reflection)}</p>
        </div>
      ))}
      <div className="card cycle-card">
        <h3 className="card-title">↻ {t('us.styleLean')}</h3>
        <p><strong>{t(leanKey === 'pursue' ? 'us.leanPursue' : leanKey === 'withdraw' ? 'us.leanWithdraw' : 'us.leanBoth')}</strong></p>
        {leanKey && <p className="cycle-text">{c(PATTERN_BY_ID[leanKey].cycle)}</p>}
        {leanKey && <p className="guidance"><Icon.sparkle width="15" height="15" /> {c(PATTERN_BY_ID[leanKey].breaker)}</p>}
      </div>
    </>
  );
}

// ───────────────────────── Relationship pulse (private, this device only) ─────────────────────────

export function Pulse() {
  const { t, c, me, fmtDate, num } = useApp();
  const [history, setHistory] = useState(() => deviceGet(me.user.id, 'pulse', []));
  const [v, setV] = useState([null, null, null]);
  const [saved, setSaved] = useState(false);
  const save = () => {
    const next = [...history, { at: Date.now(), v }].slice(-24);
    deviceSet(me.user.id, 'pulse', next);
    setHistory(next); setV([null, null, null]); setSaved(true); chime('soft');
    setTimeout(() => setSaved(false), 1800);
  };
  return (
    <div className="private-page insight-page">
      <BackBar title={t('us.pulseT')} />
      <p className="only-you"><Icon.lock width="14" height="14" /> {t('us.pulseIntro')}</p>
      <div className="card">
        {PULSE_ITEMS.map((q, i) => (
          <div key={i} className="pulse-q">
            <p>{c(q)}</p>
            <div className="scale7">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button key={n} className={`s7 ${v[i] === n ? 'is-on' : ''}`} onClick={() => setV((x) => x.map((y, j) => (j === i ? n : y)))}>{num(n)}</button>
              ))}
            </div>
            <div className="scale-ends"><span>{c(PULSE_ENDS[0])}</span><span>{c(PULSE_ENDS[1])}</span></div>
          </div>
        ))}
        <Button onClick={save} disabled={v.includes(null)}>{saved ? t('us.pulseSaved') : t('us.pulseSave')}</Button>
      </div>
      {history.length > 0 && (
        <div className="card">
          <h3 className="card-title">{t('us.pulseHistory')}</h3>
          <div className="pulse-chart">
            {history.slice(-8).map((h) => {
              const avg = h.v.reduce((a, b) => a + b, 0) / 3;
              return (
                <div key={h.at} className="pc-col">
                  <span className="pc-val">{num(Math.round(avg * 10) / 10)}</span>
                  <i style={{ '--h': `${(avg / 7) * 100}%` }} />
                  <span className="pc-date">{fmtDate(h.at, { day: 'numeric', month: 'short' })}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
