// The game engine: daily rounds, sealed entries, reveals, the never-dying
// garden, and gentle chapter progression.
//
// Privacy rules enforced HERE (never trust the client for these):
//  • A partner's entry is only ever returned once BOTH have played.
//  • Nothing in any response says whether the partner has or hasn't played.
//  • Private reflections / gratitude are owner-only (see app.js).

import {
  BANK, CHAPTERS, CHAPTER_BY_ID, CHAPTER_SIZE, GUIDANCE, ITEMS, NUDGES, QUICKFIRE_COUNT,
} from '../shared/content.js';
import { q, tx } from './db.js';
import { addDays, clock, dayKey, daysBetween, eveningDeliveryTime } from './time.js';

export const CATCH_UP_DAYS = 2;
const MAX_TEXT = 600;

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export class GameError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

// ───────────────────────── couples ─────────────────────────

export function getCouple(db, user) {
  if (!user?.couple_id) return null;
  return q.get(db, 'SELECT * FROM couples WHERE id = ?', user.couple_id) || null;
}

export function partnerId(couple, userId) {
  return couple.user_a === userId ? couple.user_b : couple.user_a;
}

export function today(couple) {
  return dayKey(couple.tz);
}

// ───────────────────────── content selection ─────────────────────────

function usage(db, coupleId) {
  // item id → most recent day it was used
  const rows = q.all(db, 'SELECT day_key, items, tip, nudge FROM rounds WHERE couple_id = ? ORDER BY day_key', coupleId);
  const items = new Map();
  const tips = new Map();
  const nudges = new Map();
  for (const r of rows) {
    for (const id of JSON.parse(r.items)) items.set(id, r.day_key);
    tips.set(r.tip, r.day_key);
    nudges.set(r.nudge, r.day_key);
  }
  return { items, tips, nudges };
}

// Prefer: unused in this chapter → unused generic → unused anywhere → least recently used.
function choose(pool, chapter, used, n = 1) {
  const fresh = pool.filter((x) => !used.has(x.id));
  const tiers = [
    fresh.filter((x) => x.ch === chapter),
    fresh.filter((x) => x.ch === 'any'),
    fresh,
    [...pool].sort((a, b) => String(used.get(a.id)).localeCompare(String(used.get(b.id)))),
  ];
  const out = [];
  for (const tier of tiers) {
    const candidates = tier === tiers[3] ? tier : shuffle(tier);
    for (const c of candidates) {
      if (out.length >= n) break;
      if (!out.includes(c)) out.push(c);
    }
    if (out.length >= n) break;
  }
  return out;
}

function chooseQuickfire(chapter, used) {
  const likely = BANK.quickfire.filter((x) => x.kind === 'likely');
  const tot = BANK.quickfire.filter((x) => x.kind === 'tot');
  const nLikely = Math.random() < 0.5 ? 3 : 2;
  const a = choose(likely, chapter, used, nLikely);
  const b = choose(tot, chapter, used, QUICKFIRE_COUNT - nLikely);
  // interleave so it feels like a quick back-and-forth
  const out = [];
  while (a.length || b.length) {
    if (a.length) out.push(a.shift());
    if (b.length) out.push(b.shift());
  }
  return out;
}

function chooseLeastRecent(pool, used) {
  const fresh = pool.filter((x) => !used.has(x.id));
  if (fresh.length) return rand(fresh);
  return [...pool].sort((a, b) => String(used.get(a.id)).localeCompare(String(used.get(b.id))))[0];
}

export function chapterProgress(db, coupleId) {
  const rows = q.all(db, `SELECT chapter, COUNT(*) AS n FROM rounds
                          WHERE couple_id = ? AND completed_at IS NOT NULL GROUP BY chapter`, coupleId);
  const out = Object.fromEntries(CHAPTERS.map((c) => [c.id, 0]));
  for (const r of rows) out[r.chapter] = r.n;
  return out;
}

export function planRound(db, couple, forced = {}) {
  const use = usage(db, couple.id);
  let chapter = forced.chapter || couple.chapter;
  let contentChapter = chapter;
  let type = forced.type;
  if (chapter === 'open') {
    const c = rand(CHAPTERS);
    contentChapter = c.id;
    type = type || rand(c.sequence);
  } else if (!type) {
    const def = CHAPTER_BY_ID[chapter] || CHAPTERS[0];
    const created = q.get(db, 'SELECT COUNT(*) AS n FROM rounds WHERE couple_id = ? AND chapter = ?', couple.id, chapter).n;
    type = def.sequence[created % def.sequence.length];
  }
  let items;
  if (forced.items) items = forced.items;
  else if (type === 'quickfire') items = chooseQuickfire(contentChapter, use.items).map((x) => x.id);
  else items = choose(BANK[type], contentChapter, use.items, 1).map((x) => x.id);

  const tipPool = GUIDANCE.filter((g) => g.ch === contentChapter);
  const tip = forced.tip || chooseLeastRecent(tipPool.length ? tipPool : GUIDANCE, use.tips).id;
  const nudge = chooseLeastRecent(NUDGES.filter((n) => n.types.includes(type)), use.nudges).id;
  return { chapter, type, items, tip, nudge };
}

export function ensureRound(db, couple, key = today(couple)) {
  const existing = q.get(db, 'SELECT * FROM rounds WHERE couple_id = ? AND day_key = ?', couple.id, key);
  if (existing) return existing;
  const p = planRound(db, couple);
  q.run(db, `INSERT OR IGNORE INTO rounds (couple_id, day_key, chapter, type, items, tip, nudge, created_at)
             VALUES (?,?,?,?,?,?,?,?)`, couple.id, key, p.chapter, p.type, JSON.stringify(p.items), p.tip, p.nudge, clock.now());
  return q.get(db, 'SELECT * FROM rounds WHERE couple_id = ? AND day_key = ?', couple.id, key);
}

// ───────────────────────── entries ─────────────────────────

const isStr = (s, max = MAX_TEXT) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
const isIdx = (n, len) => Number.isInteger(n) && n >= 0 && n < len;

export function validatePayload(round, raw) {
  const items = JSON.parse(round.items);
  const p = raw && typeof raw === 'object' ? raw : {};
  switch (round.type) {
    case 'guess': {
      const item = ITEMS[items[0]];
      if (item.opts) {
        if (!isIdx(p.answer, item.opts.length) || !isIdx(p.guess, item.opts.length)) return null;
        return { answer: p.answer, guess: p.guess };
      }
      if (!isStr(p.answer) || !isStr(p.guess)) return null;
      return { answer: p.answer.trim(), guess: p.guess.trim() };
    }
    case 'scenario': {
      const item = ITEMS[items[0]];
      if (!isIdx(p.answer, item.opts.length) || !isIdx(p.guess, item.opts.length)) return null;
      const note = typeof p.note === 'string' ? p.note.trim().slice(0, 300) : '';
      return { answer: p.answer, guess: p.guess, note };
    }
    case 'quickfire': {
      if (!Array.isArray(p.picks) || p.picks.length !== items.length) return null;
      const picks = [];
      for (let i = 0; i < items.length; i++) {
        const it = ITEMS[items[i]];
        const x = p.picks[i] || {};
        if (it.kind === 'likely') {
          if (!['me', 'partner'].includes(x.who)) return null;
          picks.push({ who: x.who });
        } else {
          if (!['a', 'b'].includes(x.mine) || !['a', 'b'].includes(x.guess)) return null;
          picks.push({ mine: x.mine, guess: x.guess });
        }
      }
      return { picks };
    }
    case 'memory':
      if (!isStr(p.text, 800)) return null;
      return { text: p.text.trim(), story: p.story !== false };
    case 'appreciation':
    case 'dua':
      if (!isStr(p.text)) return null;
      return { text: p.text.trim() };
    default:
      return null;
  }
}

export function roundForUser(db, user, roundId) {
  const couple = getCouple(db, user);
  if (!couple) throw new GameError(403, 'not_paired');
  const round = q.get(db, 'SELECT * FROM rounds WHERE id = ? AND couple_id = ?', roundId, couple.id);
  if (!round) throw new GameError(404, 'not_found');
  return { couple, round };
}

export function submitEntry(db, user, roundId, raw) {
  return tx(db, () => {
    const { couple, round } = roundForUser(db, user, roundId);
    if (daysBetween(round.day_key, today(couple)) > CATCH_UP_DAYS) throw new GameError(410, 'drifted');
    const mine = q.get(db, 'SELECT 1 FROM entries WHERE round_id = ? AND user_id = ?', round.id, user.id);
    if (mine) throw new GameError(409, 'already_played');
    const payload = validatePayload(round, raw);
    if (!payload) throw new GameError(400, 'invalid');
    const now = clock.now();
    q.run(db, 'INSERT INTO entries (round_id, user_id, payload, created_at) VALUES (?,?,?,?)',
      round.id, user.id, JSON.stringify(payload), now);

    // Appreciation & du'a become wrapped gifts that arrive this evening.
    if (round.type === 'appreciation' || round.type === 'dua') {
      q.run(db, `INSERT INTO gifts (couple_id, from_user, to_user, kind, text, round_id, deliver_at, created_at)
                 VALUES (?,?,?,?,?,?,?,?)`, couple.id, user.id, partnerId(couple, user.id), round.type,
        payload.text, round.id, eveningDeliveryTime(couple.tz, now), now);
    }

    const count = q.get(db, 'SELECT COUNT(*) AS n FROM entries WHERE round_id = ?', round.id).n;
    if (count >= 2) completeRound(db, couple, round);
    return roundView(db, user, round.id);
  });
}

export function setVerdict(db, user, roundId, verdict) {
  if (!['yes', 'close', 'new'].includes(verdict)) throw new GameError(400, 'invalid');
  const { round } = roundForUser(db, user, roundId);
  if (!round.completed_at || round.type !== 'guess') throw new GameError(409, 'not_revealed');
  if (ITEMS[JSON.parse(round.items)[0]].opts) throw new GameError(400, 'auto_matched');
  q.run(db, 'UPDATE entries SET verdict = ? WHERE round_id = ? AND user_id = ?', verdict, round.id, user.id);
  return roundView(db, user, round.id);
}

function completeRound(db, couple, round) {
  const now = clock.now();
  q.run(db, 'UPDATE rounds SET completed_at = ? WHERE id = ? AND completed_at IS NULL', now, round.id);
  const key = today(couple);
  const total = q.get(db, 'SELECT COUNT(*) AS n FROM rounds WHERE couple_id = ? AND completed_at IS NOT NULL', couple.id).n;
  for (const m of [1, 10, 30, 50, 100, 200, 365]) {
    if (total === m) addMilestone(db, couple.id, 'blooms', String(m), key);
  }
  if (round.chapter === 'open') return;
  const progress = chapterProgress(db, couple.id);
  if (progress[round.chapter] >= CHAPTER_SIZE) {
    const added = addMilestone(db, couple.id, 'chapter', round.chapter, key);
    const fresh = q.get(db, 'SELECT chapter FROM couples WHERE id = ?', couple.id);
    if (added && fresh.chapter === round.chapter) {
      const next = CHAPTERS.find((c) => progress[c.id] < CHAPTER_SIZE);
      q.run(db, 'UPDATE couples SET chapter = ? WHERE id = ?', next ? next.id : 'open', couple.id);
    }
  }
}

function addMilestone(db, coupleId, kind, ref, key) {
  const r = q.run(db, 'INSERT OR IGNORE INTO milestones (couple_id, kind, ref, day_key, created_at) VALUES (?,?,?,?,?)',
    coupleId, kind, ref, key, clock.now());
  return r.changes > 0;
}

// ───────────────────────── views ─────────────────────────

// The only function that ever serializes a round for a user.
export function roundView(db, user, roundId) {
  const { couple, round } = roundForUser(db, user, roundId);
  const other = partnerId(couple, user.id);
  const mine = q.get(db, 'SELECT payload, verdict FROM entries WHERE round_id = ? AND user_id = ?', round.id, user.id);
  const revealed = !!round.completed_at;
  const view = {
    id: round.id,
    dayKey: round.day_key,
    chapter: round.chapter,
    type: round.type,
    items: JSON.parse(round.items),
    tip: round.tip,
    nudge: round.nudge,
    mine: mine ? JSON.parse(mine.payload) : null,
    status: revealed ? 'revealed' : mine ? 'sealed' : 'open',
    playable: !mine && daysBetween(round.day_key, today(couple)) <= CATCH_UP_DAYS,
  };
  if (mine && (round.type === 'appreciation' || round.type === 'dua')) {
    const sent = q.get(db, 'SELECT deliver_at FROM gifts WHERE round_id = ? AND from_user = ?', round.id, user.id);
    view.myGiftArrivesAt = sent?.deliver_at ?? null;
    view.now = clock.now();
  }
  if (revealed) {
    const theirs = q.get(db, 'SELECT payload, verdict FROM entries WHERE round_id = ? AND user_id = ?', round.id, other);
    view.theirs = theirs ? JSON.parse(theirs.payload) : null;
    // Gifts keep their words wrapped until the recipient unwraps them in the gift box.
    if (round.type === 'appreciation' || round.type === 'dua') {
      const gift = q.get(db, 'SELECT id, opened_at, deliver_at FROM gifts WHERE round_id = ? AND to_user = ?', round.id, user.id);
      view.giftId = gift?.id ?? null;
      view.giftArrived = !!gift && gift.deliver_at <= clock.now();
      if (!gift?.opened_at) view.theirs = null;
    }
    view.myVerdict = mine?.verdict || null; // what I said about their guess of me
    view.theirVerdict = theirs?.verdict || null; // what they said about my guess of them
    view.welcomeBack = welcomeBackFor(db, couple.id, round.day_key);
  }
  return view;
}

function welcomeBackFor(db, coupleId, key) {
  const prev = q.get(db, `SELECT day_key FROM rounds WHERE couple_id = ? AND completed_at IS NOT NULL
                          AND day_key < ? ORDER BY day_key DESC LIMIT 1`, coupleId, key);
  return !!prev && daysBetween(prev.day_key, key) >= 3;
}

export function gardenSummary(db, couple) {
  const key = today(couple);
  const blooms = q.all(db, `SELECT id, day_key AS dayKey, type, chapter FROM rounds
                            WHERE couple_id = ? AND completed_at IS NOT NULL ORDER BY day_key`, couple.id);
  const last = blooms.at(-1)?.dayKey;
  let state = 'seedling';
  if (last) state = daysBetween(last, key) <= 1 ? 'growing' : 'resting';
  return { total: blooms.length, state, blooms, lastBloom: last || null, since: couple.created_at };
}

export function todayView(db, user) {
  const couple = getCouple(db, user);
  const key = today(couple);
  const round = ensureRound(db, couple, key);

  // Catch-up cards: past rounds *I* haven't played. Shown regardless of the
  // partner's state, so it never leaks whether they played.
  const catchUp = q.all(db, `SELECT r.id FROM rounds r
      WHERE r.couple_id = ? AND r.day_key < ? AND r.day_key >= ? AND r.completed_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM entries e WHERE e.round_id = r.id AND e.user_id = ?)
      ORDER BY r.day_key DESC`, couple.id, key, addDays(key, -CATCH_UP_DAYS), user.id)
    .map((r) => roundView(db, user, r.id));

  // Recently revealed earlier cards (e.g. a catch-up the partner finished later)
  const recentReveals = q.all(db, `SELECT r.id FROM rounds r WHERE r.couple_id = ? AND r.day_key < ? AND r.day_key >= ?
      AND r.completed_at IS NOT NULL AND NOT EXISTS (SELECT 1 FROM seen s WHERE s.user_id = ? AND s.key = 'reveal:' || r.id)
      ORDER BY r.day_key DESC`, couple.id, key, addDays(key, -CATCH_UP_DAYS), user.id).map((r) => r.id);

  const gifts = q.get(db, `SELECT COUNT(*) AS n FROM gifts WHERE to_user = ? AND deliver_at <= ? AND opened_at IS NULL`,
    user.id, clock.now()).n;

  const progress = chapterProgress(db, couple.id);
  const celebrations = q.all(db, `SELECT kind, ref, day_key AS dayKey FROM milestones m WHERE couple_id = ? AND kind = 'chapter'
      AND NOT EXISTS (SELECT 1 FROM seen s WHERE s.user_id = ? AND s.key = 'm:' || m.kind || ':' || m.ref)`, couple.id, user.id);

  const lastSeen = user.last_seen_day;
  const welcomeBack = !!lastSeen && daysBetween(lastSeen, key) >= 3;
  if (lastSeen !== key) q.run(db, 'UPDATE users SET last_seen_day = ? WHERE id = ?', key, user.id);

  return {
    dayKey: key,
    round: roundView(db, user, round.id),
    catchUp,
    recentReveals,
    giftsWaiting: gifts,
    garden: gardenSummary(db, couple),
    chapter: { id: couple.chapter, done: progress[couple.chapter] ?? 0, size: CHAPTER_SIZE },
    celebrations,
    welcomeBack,
  };
}

export function journeyView(db, couple) {
  const progress = chapterProgress(db, couple.id);
  const done = q.all(db, `SELECT ref, day_key FROM milestones WHERE couple_id = ? AND kind = 'chapter'`, couple.id);
  const doneSet = new Set(done.map((d) => d.ref));
  return {
    current: couple.chapter,
    size: CHAPTER_SIZE,
    chapters: CHAPTERS.map((c, i) => ({
      id: c.id,
      done: Math.min(progress[c.id], CHAPTER_SIZE),
      complete: doneSet.has(c.id),
      // "Unlocked" = the path has reached it. Locked chapters can still be
      // opened early — nothing is ever walled off.
      unlocked: i === 0 || doneSet.has(CHAPTERS[i - 1].id) || doneSet.has(c.id) || couple.chapter === c.id,
    })),
    open: CHAPTERS.every((c) => doneSet.has(c.id)),
  };
}

export function setChapter(db, couple, chapterId) {
  if (chapterId !== 'open' && !CHAPTERS.some((c) => c.id === chapterId)) throw new GameError(400, 'invalid');
  q.run(db, 'UPDATE couples SET chapter = ? WHERE id = ?', chapterId, couple.id);
}

export function storyView(db, user) {
  const couple = getCouple(db, user);
  const other = partnerId(couple, user.id);
  const rounds = q.all(db, `SELECT id, day_key, items FROM rounds WHERE couple_id = ? AND type = 'memory'
                            AND completed_at IS NOT NULL ORDER BY day_key DESC`, couple.id);
  const memories = [];
  for (const r of rounds) {
    const es = q.all(db, 'SELECT user_id, payload FROM entries WHERE round_id = ?', r.id);
    const get = (uid) => {
      const e = es.find((x) => x.user_id === uid);
      if (!e) return null;
      const p = JSON.parse(e.payload);
      return p.story === false ? null : p.text; // each author decides
    };
    const mine = get(user.id);
    const theirs = get(other);
    if (mine || theirs) memories.push({ roundId: r.id, dayKey: r.day_key, item: JSON.parse(r.items)[0], mine, theirs });
  }
  const milestones = q.all(db, 'SELECT kind, ref, day_key AS dayKey FROM milestones WHERE couple_id = ? ORDER BY day_key DESC, id DESC', couple.id);
  return { memories, milestones, pairedOn: couple.created_at };
}
