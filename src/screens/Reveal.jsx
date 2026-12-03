import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../ctx.js';
import { api } from '../api.js';
import { go } from '../router.js';
import { Button, GoldBloom, Icon, Sky } from '../components/ui.jsx';
import { ITEMS, NUDGE_BY_ID, ROUND_TYPES } from '../../shared/content.js';
import { chime, haptic } from '../fx.js';
import { usePoll } from '../usePoll.js';
import { ChapterChip } from './Tonight.jsx';

export default function Reveal({ id }) {
  const { t, c } = useApp();
  const [round, setRound] = useState(null);
  const [finished, setFinished] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api(`/rounds/${id}`);
      if (r.status !== 'revealed') { go(`play/${id}`, { replace: true }); return; }
      setRound(r);
    } catch { go('tonight', { replace: true }); }
  }, [id]);
  useEffect(() => { load(); api('/seen', { method: 'POST', body: { key: `reveal:${id}` } }).catch(() => {}); }, [load, id]);
  // Their verdict on my guess may arrive a little later.
  usePoll(load, 6000, !!round && round.type === 'guess' && !round.theirVerdict && !ITEMS[round.items[0]].opts);

  if (!round) return <div className="play-page"><Sky className="play-sky" /></div>;
  const type = ROUND_TYPES[round.type];
  const nudge = NUDGE_BY_ID[round.nudge];
  const onDone = () => setFinished(true);

  return (
    <div className="play-page reveal-page">
      <Sky stars={50} className="play-sky" moon={false}>
        <div className="play-top">
          <button className="icon-btn light" onClick={() => go('tonight')} aria-label={t('backHome')}><Icon.close width="22" height="22" /></button>
          <div className="play-type"><span>{type.icon}</span> {t('revealTitle')}</div>
          <ChapterChip id={round.chapter} />
        </div>
        <div className="play-stage">
          <RoundReplay round={round} onDone={onDone} onChange={setRound} />
          {(finished || round.type === 'memory' || round.type === 'appreciation' || round.type === 'dua') && (
            <div className="after-reveal fade-up">
              {nudge && (
                <div className="nudge-card">
                  <div className="nudge-icon"><Icon.tea width="26" height="26" /></div>
                  <div>
                    <p className="eyebrow">{t('offScreen')}</p>
                    <p className="nudge-sub">{t('offScreenSub')}</p>
                    <p className="nudge-text">{c(nudge)}</p>
                  </div>
                </div>
              )}
              <div className="bloom-added">
                <span className="bloom-dot" /> {t('bloomAdded')}
              </div>
              {round.welcomeBack && <p className="welcome-back-garden">{t('welcomeBackGarden')}</p>}
              <div className="row gap">
                <Button variant="ghost-light" onClick={() => go('tonight')}>{t('backHome')}</Button>
                <Button onClick={() => go('garden')}>{t('seeGarden')}</Button>
              </div>
            </div>
          )}
        </div>
      </Sky>
    </div>
  );
}

// Shared by the live reveal and by garden keepsakes (keepsake = no suspense).
export function RoundReplay({ round, onDone, onChange, keepsake = false }) {
  switch (round.type) {
    case 'guess': return <GuessReveal round={round} onDone={onDone} onChange={onChange} keepsake={keepsake} />;
    case 'quickfire': return <QuickReveal round={round} onDone={onDone} keepsake={keepsake} />;
    case 'scenario': return <ScenarioReveal round={round} onDone={onDone} keepsake={keepsake} />;
    case 'memory': return <MemoryReveal round={round} keepsake={keepsake} />;
    default: return <GiftReveal round={round} keepsake={keepsake} />;
  }
}

function useCelebrate(keepsake) {
  const [bloom, setBloom] = useState(false);
  const fire = useCallback((kind) => {
    if (keepsake) return;
    if (kind === 'match') {
      setBloom(true);
      chime('bloom');
      haptic('bloom');
      setTimeout(() => setBloom(false), 2600);
    } else {
      chime('soft');
      haptic('tap');
    }
  }, [keepsake]);
  return [bloom, fire];
}

function FlipCard({ label, children, flipped, onFlip, tone = 'gold' }) {
  const { t } = useApp();
  return (
    <button className={`flip ${flipped ? 'is-flipped' : ''} flip-${tone}`} onClick={() => !flipped && onFlip()} aria-pressed={flipped}>
      <span className="flip-inner">
        <span className="flip-face flip-front">
          <span className="flip-pattern" aria-hidden="true" />
          <span className="flip-label">{label}</span>
          <span className="flip-hint">{t('tapToFlip')}</span>
        </span>
        <span className="flip-face flip-back">
          <span className="flip-label small">{label}</span>
          <span className="flip-content">{children}</span>
        </span>
      </span>
    </button>
  );
}

function Plain({ label, children }) {
  return (
    <div className="plain-card">
      <span className="flip-label small">{label}</span>
      <span className="flip-content">{children}</span>
    </div>
  );
}

function Verdict({ kind, by }) {
  const { t } = useApp();
  if (!kind) return null;
  const text = kind === 'match' ? (by === 'them' ? t('matchByThem') : t('match')) : kind === 'close' ? t('close') : t('newToLearn');
  return <p className={`verdict verdict-${kind} pop-in`}>{text}</p>;
}

// ───────────────────────── Guess Me ─────────────────────────

function GuessReveal({ round, onDone, onChange, keepsake }) {
  const { t, c, cp } = useApp();
  const item = ITEMS[round.items[0]];
  const mine = round.mine;
  const theirs = round.theirs;
  const [flip1, setFlip1] = useState(keepsake);
  const [flip2, setFlip2] = useState(keepsake);
  const [bloom, fire] = useCelebrate(keepsake);
  const step2 = useRef(null);
  const fmt = (v, viewerIsMe) => (item.opts ? (viewerIsMe ? c(item.opts[v]) : cp(item.opts[v])) : v);

  // Section 1 — what my spouse guessed about me.
  const auto1 = item.opts ? (theirs.guess === mine.answer ? 'match' : 'new') : null;
  const k1 = item.opts ? auto1 : (round.myVerdict === 'yes' ? 'match' : round.myVerdict);
  // Section 2 — what my spouse answered vs my guess.
  const auto2 = item.opts ? (mine.guess === theirs.answer ? 'match' : 'new') : null;
  const k2 = item.opts ? auto2 : (round.theirVerdict === 'yes' ? 'match' : round.theirVerdict);

  useEffect(() => { if (flip1 && flip2) onDone?.(); }, [flip1, flip2, onDone]);
  const prevK2 = useRef(k2);
  useEffect(() => {
    if (!keepsake && flip2 && k2 && prevK2.current !== k2) fire(k2 === 'match' ? 'match' : 'soft');
    prevK2.current = k2;
  }, [k2, flip2, fire, keepsake]);

  const doFlip1 = () => {
    setFlip1(true);
    if (auto1) setTimeout(() => fire(auto1 === 'match' ? 'match' : 'soft'), 650);
    setTimeout(() => step2.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 1400);
  };
  const doFlip2 = () => {
    setFlip2(true);
    if (k2) setTimeout(() => fire(k2 === 'match' ? 'match' : 'soft'), 650);
  };
  const giveVerdict = async (v) => {
    const r = await api(`/rounds/${round.id}/verdict`, { method: 'POST', body: { verdict: v } });
    onChange?.(r);
    fire(v === 'yes' ? 'match' : 'soft');
  };

  const F = keepsake ? Plain : FlipCard;
  return (
    <div className="card reveal-card">
      <GoldBloom show={bloom} />
      <p className="prompt prompt-reveal">{c(item)}</p>

      <div className="reveal-section">
        <h3 className="reveal-h">{t('aboutYou')}</h3>
        <div className="pair-cards">
          <Plain label={t('youAnswered')}>{fmt(mine.answer, true)}</Plain>
          <F label={t('theyGuessed')} flipped={flip1} onFlip={doFlip1}>{fmt(theirs.guess, true)}</F>
        </div>
        {flip1 && !item.opts && !round.myVerdict && !keepsake && (
          <div className="verdict-ask fade-up">
            <p>{t('didTheyKnow')}</p>
            <div className="verdict-btns">
              <button onClick={() => giveVerdict('yes')}>{t('vYes')}</button>
              <button onClick={() => giveVerdict('close')}>{t('vClose')}</button>
              <button onClick={() => giveVerdict('new')}>{t('vNew')}</button>
            </div>
          </div>
        )}
        {flip1 && <Verdict kind={k1} by="them" />}
      </div>

      <div className={`reveal-section ${flip1 ? '' : 'is-dim'}`} ref={step2}>
        <h3 className="reveal-h">{t('aboutThem')}</h3>
        <div className="pair-cards">
          <F label={t('theyAnswered')} flipped={flip2} onFlip={() => flip1 && doFlip2()} tone="green">{fmt(theirs.answer, true)}</F>
          <Plain label={t('youGuessed')}>{fmt(mine.guess, true)}</Plain>
        </div>
        {flip2 && (k2 ? <Verdict kind={k2} by="me" /> : <p className="muted center small pop-in">{t('waitingVerdict')}</p>)}
      </div>
    </div>
  );
}

// ───────────────────────── This or That ─────────────────────────

function QuickReveal({ round, onDone, keepsake }) {
  const { t, c, me } = useApp();
  const items = round.items.map((id) => ITEMS[id]);
  const [shown, setShown] = useState(keepsake ? items.length : 0);
  const [bloom, fire] = useCelebrate(keepsake);

  useEffect(() => {
    if (keepsake) { onDone?.(); return undefined; }
    if (shown >= items.length) { onDone?.(); return undefined; }
    const id = setTimeout(() => {
      const i = shown;
      const it = items[i];
      const a = round.mine.picks[i];
      const b = round.theirs.picks[i];
      const agree = it.kind === 'likely'
        ? (a.who === 'me') === (b.who === 'partner')
        : (a.guess === b.mine || b.guess === a.mine);
      fire(agree ? 'match' : 'soft');
      setShown((s) => s + 1);
    }, shown === 0 ? 500 : 1300);
    return () => clearTimeout(id);
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  const nameOf = (who, fromMe) => {
    const isMe = fromMe ? who === 'me' : who === 'partner';
    return isMe ? me.user.name : me.partner.name;
  };

  return (
    <div className="card reveal-card">
      <GoldBloom show={bloom} />
      <div className="quick-list">
        {items.map((it, i) => {
          if (i >= shown) return <div key={it.id} className="quick-row is-hidden"><span className="q-text">{c(it)}</span><span className="q-wait">···</span></div>;
          const a = round.mine.picks[i];
          const b = round.theirs.picks[i];
          if (it.kind === 'likely') {
            const same = (a.who === 'me') === (b.who === 'partner');
            return (
              <div key={it.id} className={`quick-row pop-in ${same ? 'is-same' : ''}`}>
                <span className="q-text">{c(it)}</span>
                <span className="q-answers">
                  <span><small>{t('youSaid')}</small> <b>{nameOf(a.who, true)}</b></span>
                  <span><small>{t('theySaid')}</small> <b>{nameOf(b.who, false)}</b></span>
                </span>
                <span className="q-react">{same ? t('sameMind') : t('differentMind')}</span>
              </div>
            );
          }
          const iGotThem = a.guess === b.mine;
          const theyGotMe = b.guess === a.mine;
          return (
            <div key={it.id} className={`quick-row pop-in ${iGotThem || theyGotMe ? 'is-same' : ''}`}>
              <span className="q-text">{c(it)}</span>
              <span className="q-answers">
                <span><small>{t('you')}</small> <b>{c(it[a.mine])}</b> {theyGotMe && <i className="spark" title={t('theyGuessedRight')}>✨</i>}</span>
                <span><small>{me.partner.name}</small> <b>{c(it[b.mine])}</b> {iGotThem && <i className="spark" title={t('guessedRight')}>✨</i>}</span>
              </span>
              {(iGotThem || theyGotMe) && <span className="q-react">{iGotThem ? t('guessedRight') : t('theyGuessedRight')}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ───────────────────────── Scenario ─────────────────────────

function ScenarioReveal({ round, onDone, keepsake }) {
  const { t, c, cp, me } = useApp();
  const item = ITEMS[round.items[0]];
  const [flipped, setFlipped] = useState(keepsake);
  const [bloom, fire] = useCelebrate(keepsake);
  const same = round.mine.answer === round.theirs.answer;
  const iGot = round.mine.guess === round.theirs.answer;
  const theyGot = round.theirs.guess === round.mine.answer;
  useEffect(() => { if (flipped) onDone?.(); }, [flipped, onDone]);
  const F = keepsake ? Plain : FlipCard;
  return (
    <div className="card reveal-card scenario-card">
      <GoldBloom show={bloom} />
      <p className="prompt prompt-reveal">{c(item)}</p>
      <div className="pair-cards">
        <Plain label={me.user.name}>
          {c(item.opts[round.mine.answer])}
          {round.mine.note && <em className="note">“{round.mine.note}”</em>}
        </Plain>
        <F label={me.partner.name} flipped={flipped} tone="green" onFlip={() => { setFlipped(true); setTimeout(() => fire(same || iGot ? 'match' : 'soft'), 650); }}>
          {cp(item.opts[round.theirs.answer])}
          {round.theirs.note && <em className="note">“{round.theirs.note}”</em>}
        </F>
      </div>
      {flipped && (
        <div className="fade-up">
          <p className={`verdict ${same ? 'verdict-match' : 'verdict-new'}`}>{same ? t('sameChoice') : t('diffChoice')}</p>
          {iGot && <p className="mini-win">{t('guessedRight')}</p>}
          {theyGot && <p className="mini-win">{t('theyGuessedRight')}</p>}
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Memory Lane ─────────────────────────

function MemoryReveal({ round }) {
  const { t, c, me } = useApp();
  const item = ITEMS[round.items[0]];
  const saved = round.mine?.story !== false || round.theirs?.story !== false;
  return (
    <div className="card reveal-card memory-card">
      <p className="prompt prompt-reveal">{c(item)}</p>
      <div className="notes">
        <div className="note-paper n1 drift-in"><span className="note-who">{me.user.name}</span><p>{round.mine.text}</p></div>
        <div className="note-paper n2 drift-in d2"><span className="note-who">{me.partner.name}</span><p>{round.theirs.text}</p></div>
      </div>
      {saved && <p className="verdict verdict-match">{t('storySaved')}</p>}
    </div>
  );
}

// ───────────────────────── Appreciation & Du'a ─────────────────────────

function GiftReveal({ round, keepsake }) {
  const { t, c, me } = useApp();
  const item = ITEMS[round.items[0]];
  return (
    <div className={`card reveal-card ${round.type === 'dua' ? 'dua-card' : 'gift-card'}`}>
      <div className="gift-ornament">{round.type === 'dua' ? '🤲' : '🎁'}</div>
      {!keepsake && <h3 className="reveal-h center">{t('giftExchange')}</h3>}
      <p className="prompt prompt-reveal">{c(item)}</p>
      <div className="notes">
        <div className="note-paper n1"><span className="note-who">{t('yourWords')}</span><p>{round.mine.text}</p></div>
        {round.theirs
          ? <div className="note-paper n2"><span className="note-who">{me.partner.name}</span><p>{round.theirs.text}</p></div>
          : (
            <div className="note-paper wrapped-note">
              <div className="gift-mini closed"><span className="ribbon" /></div>
              <p>{t('theirWordsWrapped')}</p>
              {round.giftArrived
                ? <Button onClick={() => go('gifts')}>{t('openYourGift')}</Button>
                : <p className="muted small">{t('giftLater')}</p>}
            </div>
          )}
      </div>
    </div>
  );
}
