import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { Button, Icon, Sky } from '../components/ui.jsx';
import { DUA_STARTERS, GUIDANCE_BY_ID, ITEMS, ROUND_TYPES } from '../../shared/content.js';
import { chime, haptic } from '../fx.js';
import { usePoll } from '../usePoll.js';
import { ChapterChip } from './Tonight.jsx';

export default function Play({ id }) {
  const { t, c } = useApp();
  const [round, setRound] = useState(null);
  const [phase, setPhase] = useState('play'); // play | sealing | sealed | wrapped
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await api(`/rounds/${id}`);
      setRound(r);
      return r;
    } catch { go('tonight', { replace: true }); return null; }
  }, [id]);

  useEffect(() => {
    load().then((r) => {
      if (!r) return;
      if (r.status === 'revealed') go(`reveal/${id}`, { replace: true });
      else if (r.status === 'sealed') setPhase(r.type === 'appreciation' || r.type === 'dua' ? 'wrapped' : 'sealed');
    });
  }, [load, id]);

  // While sealed, notice the reveal the moment it's ready.
  usePoll(async () => {
    const r = await load();
    if (r?.status === 'revealed') { chime('soft'); haptic('seal'); }
  }, 6000, phase === 'sealed' || phase === 'wrapped');

  const submit = async (payload) => {
    setErr('');
    const gift = round.type === 'appreciation' || round.type === 'dua';
    setPhase('sealing');
    chime(gift ? 'gift' : 'seal');
    haptic('seal');
    try {
      const [r] = await Promise.all([
        api(`/rounds/${id}/entry`, { method: 'POST', body: payload }),
        new Promise((res) => setTimeout(res, gift ? 2000 : 1900)),
      ]);
      setRound(r);
      if (r.status === 'revealed' && !gift) go(`reveal/${id}`, { replace: true });
      else setPhase(gift ? 'wrapped' : 'sealed');
    } catch (e) {
      setPhase('play');
      setErr(t(`errors.${e.code}`) || t('errors.generic'));
    }
  };

  if (!round) return <div className="play-page"><Sky stars={40} className="play-sky" /></div>;
  const type = ROUND_TYPES[round.type];
  const tip = GUIDANCE_BY_ID[round.tip];
  const gift = round.type === 'appreciation' || round.type === 'dua';

  return (
    <div className="play-page">
      <Sky stars={40} className="play-sky" moon={false}>
        <div className="play-top">
          <button className="icon-btn light" onClick={() => go('tonight')} aria-label={t('backHome')}><Icon.close width="22" height="22" /></button>
          <div className="play-type"><span>{type.icon}</span> {c(type)}</div>
          <ChapterChip id={round.chapter} />
        </div>

        {phase === 'play' && (
          <div className="play-stage">
            {round.type === 'guess' && <GuessPlay round={round} onSubmit={submit} tip={tip} />}
            {round.type === 'quickfire' && <QuickPlay round={round} onSubmit={submit} tip={tip} />}
            {round.type === 'scenario' && <ScenarioPlay round={round} onSubmit={submit} tip={tip} />}
            {round.type === 'memory' && <MemoryPlay round={round} onSubmit={submit} tip={tip} />}
            {gift && <GiftPlay round={round} onSubmit={submit} tip={tip} />}
            {err && <p className="form-error light">{err}</p>}
            <p className="privacy-note"><Icon.lock width="13" height="13" /> {t('privacyNote')}</p>
          </div>
        )}

        {phase === 'sealing' && (gift ? <WrapAnimation dua={round.type === 'dua'} /> : <SealAnimation />)}

        {phase === 'sealed' && (
          <AfterSeal round={round} title={t('sealedEnvelope')} body={t('sealedEnvelopeSub')} icon={<div className="wax-seal">م</div>} />
        )}
        {phase === 'wrapped' && (
          <AfterSeal
            round={round}
            icon={round.type === 'dua' ? <div className="dua-glow">🤲</div> : <div className="gift-big closed"><span className="ribbon" /></div>}
            title={round.type === 'dua' ? t('duaSentTitle') : t('wrappedTitle')}
            body={(round.myGiftArrivesAt && round.myGiftArrivesAt > round.now)
              ? (round.type === 'dua' ? t('duaSentBody') : t('wrappedEvening'))
              : (round.type === 'dua' ? t('duaSentNow') : t('wrappedNow'))}
          />
        )}
      </Sky>
    </div>
  );
}

function AfterSeal({ round, icon, title, body }) {
  const { t } = useApp();
  return (
    <div className="after-seal fade-up">
      {icon}
      <h2 className="display light">{title}</h2>
      <p className="light-muted">{body}</p>
      {round.status === 'revealed' && round.type !== 'appreciation' && round.type !== 'dua' && (
        <Button className="cta-glow" onClick={() => go(`reveal/${round.id}`)}>{t('openReveal')}</Button>
      )}
      {round.status === 'revealed' && (round.type === 'appreciation' || round.type === 'dua') && (
        <Button className="cta-glow" onClick={() => go(`reveal/${round.id}`)}>{t('revealReady')}</Button>
      )}
      <p className="light-muted small mt">{t('meanwhile')}</p>
      <div className="tiles tiles-dark">
        <button className="tile" onClick={() => go('me/muhasabah')}><span className="tile-emoji">⏳</span><strong>{t('muhasabah')}</strong></button>
        <button className="tile" onClick={() => go('me/gratitude')}><span className="tile-emoji">🤍</span><strong>{t('gratitude')}</strong></button>
        <button className="tile" onClick={() => go('me/rewrite')}><span className="tile-emoji">✍️</span><strong>{t('rewrite')}</strong></button>
      </div>
      <Button variant="ghost-light" onClick={() => go('tonight')}>{t('backHome')}</Button>
    </div>
  );
}

// ───────────────────────── shared bits ─────────────────────────

function Steps({ n, at }) {
  return <div className="steps" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} className={i <= at ? 'on' : ''} />)}</div>;
}

function Tip({ tip }) {
  const { c } = useApp();
  if (!tip) return null;
  return <p className="guidance"><Icon.sparkle width="15" height="15" /> {c(tip)}</p>;
}

function Options({ opts, value, onPick, render }) {
  return (
    <div className="options">
      {opts.map((o, i) => (
        <button key={i} className={`option ${value === i ? 'is-on' : ''}`} onClick={() => { haptic('tap'); onPick(i); }}>
          <span className="option-dot" />{render(o)}
        </button>
      ))}
    </div>
  );
}

function TheySee({ text }) {
  const { t } = useApp();
  return (
    <div className="they-see">
      <span className="they-see-label">{t('theySee')}</span>
      <q>{text}</q>
    </div>
  );
}

// ───────────────────────── Guess Me ─────────────────────────

function GuessPlay({ round, onSubmit, tip }) {
  const { t, c, cp } = useApp();
  const item = ITEMS[round.items[0]];
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(item.opts ? null : '');
  const [guess, setGuess] = useState(item.opts ? null : '');
  const okA = item.opts ? answer !== null : answer.trim().length > 0;
  const okG = item.opts ? guess !== null : guess.trim().length > 0;

  return (
    <div className="card play-card slide-in" key={step}>
      <Steps n={2} at={step} />
      {step === 0 ? (
        <>
          <p className="prompt">{c(item)}</p>
          <Tip tip={tip} />
          <p className="field-label">{item.opts ? t('pickYours') : t('yourAnswer')}</p>
          {item.opts
            ? <Options opts={item.opts} value={answer} onPick={setAnswer} render={c} />
            : <textarea className="input textarea" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={t('yourAnswerPh')} maxLength={600} rows={4} autoFocus />}
          <Button disabled={!okA} onClick={() => setStep(1)}>{t('next')}</Button>
        </>
      ) : (
        <>
          <p className="prompt prompt-guess">{t('nowGuess')}</p>
          <TheySee text={cp(item)} />
          {item.opts
            ? <Options opts={item.opts} value={guess} onPick={setGuess} render={cp} />
            : <textarea className="input textarea" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder={t('guessPh')} maxLength={600} rows={4} autoFocus />}
          <div className="row gap">
            <Button variant="soft" onClick={() => setStep(0)}>{t('back')}</Button>
            <Button disabled={!okG} onClick={() => onSubmit({ answer, guess })}>{t('sealIt')}</Button>
          </div>
        </>
      )}
    </div>
  );
}

// ───────────────────────── This or That / Who's more likely ─────────────────────────

function QuickPlay({ round, onSubmit, tip }) {
  const { t, c, me } = useApp();
  const items = round.items.map((id) => ITEMS[id]);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState(() => items.map(() => ({})));
  const done = i >= items.length;

  const update = (patch, advanceWhen) => {
    const next = picks.map((p, k) => (k === i ? { ...p, ...patch } : p));
    setPicks(next);
    if (advanceWhen(next[i])) setTimeout(() => setI((x) => x + 1), 320);
  };

  if (done) {
    return (
      <div className="card play-card slide-in center">
        <Steps n={items.length} at={items.length} />
        <div className="quick-done">⚡</div>
        <Tip tip={tip} />
        <div className="row gap">
          <Button variant="soft" onClick={() => setI(items.length - 1)}>{t('back')}</Button>
          <Button onClick={() => onSubmit({ picks })}>{t('sealIt')}</Button>
        </div>
      </div>
    );
  }
  const it = items[i];
  const p = picks[i];
  return (
    <div className="card play-card slide-in" key={i}>
      <Steps n={items.length} at={i} />
      <p className="eyebrow center">{it.kind === 'likely' ? t('whoMoreLikely') : t('thisOrThat')}</p>
      <p className="prompt center">{c(it)}</p>
      {it.kind === 'likely' ? (
        <div className="duo">
          <button className={`duo-btn ${p.who === 'me' ? 'is-on' : ''}`} onClick={() => { haptic('tap'); update({ who: 'me' }, () => true); }}>
            <span className="avatar">{me.user.name.slice(0, 1)}</span>{t('me')}
          </button>
          <button className={`duo-btn ${p.who === 'partner' ? 'is-on' : ''}`} onClick={() => { haptic('tap'); update({ who: 'partner' }, () => true); }}>
            <span className="avatar alt">{me.partner.name.slice(0, 1)}</span>{me.partner.name}
          </button>
        </div>
      ) : (
        <div className="tot">
          {[['mine', t('you')], ['guess', t('yourGuessFor')]].map(([k, label]) => (
            <div className="tot-row" key={k}>
              <span className="tot-label">{label}</span>
              <div className="tot-pair">
                {['a', 'b'].map((side) => (
                  <button key={side} className={`tot-btn ${p[k] === side ? 'is-on' : ''}`}
                    onClick={() => { haptic('tap'); update({ [k]: side }, (n) => n.mine && n.guess); }}>{c(it[side])}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {i > 0 && <button className="link" onClick={() => setI(i - 1)}>{t('back')}</button>}
    </div>
  );
}

// ───────────────────────── Scenario Card ─────────────────────────

function ScenarioPlay({ round, onSubmit, tip }) {
  const { t, c, cp } = useApp();
  const item = ITEMS[round.items[0]];
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [guess, setGuess] = useState(null);
  const [note, setNote] = useState('');
  return (
    <div className="card play-card slide-in scenario-card" key={step}>
      <Steps n={2} at={step} />
      <div className="scenario-tag">🃏</div>
      {step === 0 ? (
        <>
          <p className="prompt">{c(item)}</p>
          <Tip tip={tip} />
          <p className="field-label">{t('scenarioYou')}</p>
          <Options opts={item.opts} value={answer} onPick={setAnswer} render={c} />
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('notePh')} maxLength={300} />
          <Button disabled={answer === null} onClick={() => setStep(1)}>{t('next')}</Button>
        </>
      ) : (
        <>
          <p className="prompt prompt-guess">{t('scenarioGuess')}</p>
          <TheySee text={cp(item)} />
          <Options opts={item.opts} value={guess} onPick={setGuess} render={cp} />
          <div className="row gap">
            <Button variant="soft" onClick={() => setStep(0)}>{t('back')}</Button>
            <Button disabled={guess === null} onClick={() => onSubmit({ answer, guess, note })}>{t('sealIt')}</Button>
          </div>
        </>
      )}
    </div>
  );
}

// ───────────────────────── Memory Lane ─────────────────────────

function MemoryPlay({ round, onSubmit, tip }) {
  const { t, c } = useApp();
  const item = ITEMS[round.items[0]];
  const [text, setText] = useState('');
  const [story, setStory] = useState(true);
  return (
    <div className="card play-card slide-in memory-card">
      <div className="memory-ornament">📜</div>
      <p className="prompt">{c(item)}</p>
      <Tip tip={tip} />
      <textarea className="input textarea parchment" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('memoryPh')} maxLength={800} rows={5} autoFocus />
      <label className="toggle-row">
        <input type="checkbox" checked={story} onChange={(e) => setStory(e.target.checked)} />
        <span className="toggle" aria-hidden="true" />
        <span><strong>{t('addToStory')}</strong><small>{t('addToStorySub')}</small></span>
      </label>
      <Button disabled={!text.trim()} onClick={() => onSubmit({ text, story })}>{t('sealIt')}</Button>
    </div>
  );
}

// ───────────────────────── Appreciation Toss & Du'a Exchange ─────────────────────────

function GiftPlay({ round, onSubmit, tip }) {
  const { t, c } = useApp();
  const item = ITEMS[round.items[0]];
  const dua = round.type === 'dua';
  const [text, setText] = useState('');
  return (
    <div className={`card play-card slide-in ${dua ? 'dua-card' : 'gift-card'}`}>
      <div className="gift-ornament">{dua ? '🤲' : '🎁'}</div>
      <p className="prompt">{c(item)}</p>
      <Tip tip={tip} />
      {dua && (
        <div className="starters">
          <span className="field-hint">{t('duaStarters')}</span>
          <div className="chips">
            {DUA_STARTERS.map((s, i) => (
              <button key={i} className="chip chip-soft" onClick={() => setText((x) => (x ? `${x} ` : '') + c(s).replace(/…$/, ' '))}>{c(s)}</button>
            ))}
          </div>
        </div>
      )}
      <textarea className="input textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder={dua ? t('duaPh') : t('appreciationPh')} maxLength={600} rows={5} autoFocus={!dua} />
      <Button disabled={!text.trim()} onClick={() => onSubmit({ text })}>{dua ? t('sendDua') : t('wrapIt')}</Button>
    </div>
  );
}

// ───────────────────────── animations ─────────────────────────

function SealAnimation() {
  const { t } = useApp();
  return (
    <div className="seal-anim" aria-live="polite">
      <div className="envelope">
        <div className="env-back" />
        <div className="env-letter"><span /><span /><span /></div>
        <div className="env-front" />
        <div className="env-flap" />
        <div className="wax-seal stamp">م</div>
      </div>
      <p className="light-muted">{t('sealing')}</p>
    </div>
  );
}

function WrapAnimation({ dua }) {
  if (dua) {
    return (
      <div className="seal-anim dua-anim" aria-live="polite">
        <div className="dua-light"><span /><span /><span /><span /><span /></div>
        <div className="dua-glow big">🤲</div>
      </div>
    );
  }
  return (
    <div className="seal-anim" aria-live="polite">
      <div className="wrap-box">
        <div className="wrap-note" />
        <div className="gift-big wrapping"><span className="ribbon" /><span className="bow" /></div>
      </div>
    </div>
  );
}
