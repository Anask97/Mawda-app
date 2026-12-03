// The depth layer on the server: shared repairs ("something happened between us") and
// two-sided understanding exercises. Same rule as the evening rounds: a spouse's words are
// returned only once BOTH have shared, and nothing ever says whether the other has.
//
// The private mirror itself (safety answers, the four-horsemen self-check, unshared notes)
// never reaches the server — it stays on the author's device.
import { q, tx } from './db.js';
import { GameError, partnerId } from './game.js';
import { clock } from './time.js';
import { TOPIC_BY_ID, EXERCISE_KINDS, cleanShare, cleanExercise } from '../shared/depth.js';

const MAX_OPEN_REPAIRS = 5;

function repairRow(db, couple, id) {
  const r = q.get(db, 'SELECT * FROM repairs WHERE id = ? AND couple_id = ?', id, couple.id);
  if (!r) throw new GameError(404, 'not_found');
  return r;
}

function repairView(db, user, couple, r) {
  const shares = q.all(db, 'SELECT user_id, payload FROM repair_shares WHERE repair_id = ?', r.id);
  const mine = shares.find((s) => s.user_id === user.id);
  const theirs = shares.find((s) => s.user_id === partnerId(couple, user.id));
  const revealed = !!(mine && theirs);
  return {
    id: r.id,
    topic: r.topic,
    openedByMe: r.opener_id === user.id,
    createdAt: r.created_at,
    status: revealed ? 'revealed' : mine ? 'sealed' : 'open',
    closed: !!r.closed_at,
    mine: mine ? JSON.parse(mine.payload) : null,
    theirs: revealed ? JSON.parse(theirs.payload) : null,
  };
}

export function listRepairs(db, user, couple) {
  return q.all(db, 'SELECT * FROM repairs WHERE couple_id = ? ORDER BY id DESC LIMIT 30', couple.id)
    .map((r) => repairView(db, user, couple, r));
}

export function getRepair(db, user, couple, id) {
  return repairView(db, user, couple, repairRow(db, couple, id));
}

// Opening a repair always carries the opener's own shared reflection: an invitation is an act
// its author chooses, and it brings something to the table.
export function openRepair(db, user, couple, body) {
  const topic = body?.topic;
  if (!TOPIC_BY_ID[topic]) throw new GameError(400, 'invalid');
  const share = cleanShare(body?.share);
  if (!share) throw new GameError(400, 'invalid');
  const open = q.get(db, 'SELECT COUNT(*) AS n FROM repairs WHERE couple_id = ? AND closed_at IS NULL', couple.id).n;
  if (open >= MAX_OPEN_REPAIRS) throw new GameError(409, 'too_many');
  const id = tx(db, () => {
    const now = clock.now();
    const rid = Number(q.run(db, 'INSERT INTO repairs (couple_id, opener_id, topic, created_at) VALUES (?,?,?,?)',
      couple.id, user.id, topic, now).lastInsertRowid);
    q.run(db, 'INSERT INTO repair_shares (repair_id, user_id, payload, created_at) VALUES (?,?,?,?)', rid, user.id, JSON.stringify(share), now);
    return rid;
  });
  return getRepair(db, user, couple, id);
}

export function shareRepair(db, user, couple, id, body) {
  const r = repairRow(db, couple, id);
  if (r.closed_at) throw new GameError(409, 'closed');
  const share = cleanShare(body);
  if (!share) throw new GameError(400, 'invalid');
  if (q.get(db, 'SELECT 1 FROM repair_shares WHERE repair_id = ? AND user_id = ?', id, user.id)) throw new GameError(409, 'already');
  q.run(db, 'INSERT INTO repair_shares (repair_id, user_id, payload, created_at) VALUES (?,?,?,?)', id, user.id, JSON.stringify(share), clock.now());
  return getRepair(db, user, couple, id);
}

export function closeRepair(db, user, couple, id) {
  const r = repairRow(db, couple, id);
  if (repairView(db, user, couple, r).status !== 'revealed') throw new GameError(409, 'not_ready');
  if (!r.closed_at) q.run(db, 'UPDATE repairs SET closed_at = ? WHERE id = ?', clock.now(), id);
  return getRepair(db, user, couple, id);
}

// The opener may withdraw an invitation that hasn't been revealed yet.
export function withdrawRepair(db, user, couple, id) {
  const r = repairRow(db, couple, id);
  if (r.opener_id !== user.id) throw new GameError(403, 'forbidden');
  if (repairView(db, user, couple, r).status === 'revealed') throw new GameError(409, 'revealed');
  q.run(db, 'DELETE FROM repairs WHERE id = ?', id);
  return { ok: true };
}

// ───────── exercises ─────────

function entriesOf(db, user, couple, ex) {
  const rows = q.all(db, 'SELECT user_id, payload FROM exercise_entries WHERE exercise_id = ?', ex.id);
  const mine = rows.find((e) => e.user_id === user.id);
  const theirs = rows.find((e) => e.user_id === partnerId(couple, user.id));
  return { mine: mine ? JSON.parse(mine.payload) : null, theirs: theirs ? JSON.parse(theirs.payload) : null };
}

export function exerciseView(db, user, couple, kind) {
  if (!EXERCISE_KINDS.includes(kind)) throw new GameError(404, 'not_found');
  const ex = q.get(db, 'SELECT * FROM exercises WHERE couple_id = ? AND kind = ? ORDER BY id DESC LIMIT 1', couple.id, kind);
  const out = { kind, status: 'new', mine: null, theirs: null, revealedAt: null, last: null };
  if (ex) {
    const e = entriesOf(db, user, couple, ex);
    out.mine = e.mine;
    if (ex.revealed_at) { out.status = 'revealed'; out.theirs = e.theirs; out.revealedAt = ex.revealed_at; }
    else if (e.mine) out.status = 'sealed';
  }
  if (out.status !== 'revealed') {
    const prev = q.get(db, 'SELECT * FROM exercises WHERE couple_id = ? AND kind = ? AND revealed_at IS NOT NULL ORDER BY id DESC LIMIT 1', couple.id, kind);
    if (prev) out.last = { ...entriesOf(db, user, couple, prev), revealedAt: prev.revealed_at };
  }
  return out;
}

export function insightSummary(db, user, couple) {
  return Object.fromEntries(EXERCISE_KINDS.map((k) => [k, exerciseView(db, user, couple, k).status]));
}

export function submitExercise(db, user, couple, kind, body) {
  if (!EXERCISE_KINDS.includes(kind)) throw new GameError(404, 'not_found');
  const payload = cleanExercise(kind, body);
  if (!payload) throw new GameError(400, 'invalid');
  tx(db, () => {
    const now = clock.now();
    let ex = q.get(db, 'SELECT * FROM exercises WHERE couple_id = ? AND kind = ? ORDER BY id DESC LIMIT 1', couple.id, kind);
    if (!ex || ex.revealed_at) {
      const id = q.run(db, 'INSERT INTO exercises (couple_id, kind, created_at) VALUES (?,?,?)', couple.id, kind, now).lastInsertRowid;
      ex = { id: Number(id) };
    }
    if (q.get(db, 'SELECT 1 FROM exercise_entries WHERE exercise_id = ? AND user_id = ?', ex.id, user.id)) throw new GameError(409, 'already');
    q.run(db, 'INSERT INTO exercise_entries (exercise_id, user_id, payload, created_at) VALUES (?,?,?,?)', ex.id, user.id, JSON.stringify(payload), now);
    const n = q.get(db, 'SELECT COUNT(*) AS n FROM exercise_entries WHERE exercise_id = ?', ex.id).n;
    if (n >= 2) q.run(db, 'UPDATE exercises SET revealed_at = ? WHERE id = ?', now, ex.id);
  });
  return exerciseView(db, user, couple, kind);
}

export function registerDepthRoutes(app, db, { auth, paired, wrap }) {
  app.get('/api/repairs', auth, paired, wrap((req) => listRepairs(db, req.user, req.couple)));
  app.post('/api/repairs', auth, paired, wrap((req) => openRepair(db, req.user, req.couple, req.body)));
  app.get('/api/repairs/:id', auth, paired, wrap((req) => getRepair(db, req.user, req.couple, Number(req.params.id))));
  app.post('/api/repairs/:id/share', auth, paired, wrap((req) => shareRepair(db, req.user, req.couple, Number(req.params.id), req.body)));
  app.post('/api/repairs/:id/close', auth, paired, wrap((req) => closeRepair(db, req.user, req.couple, Number(req.params.id))));
  app.delete('/api/repairs/:id', auth, paired, wrap((req) => withdrawRepair(db, req.user, req.couple, Number(req.params.id))));

  app.get('/api/insight', auth, paired, wrap((req) => insightSummary(db, req.user, req.couple)));
  app.get('/api/insight/:kind', auth, paired, wrap((req) => exerciseView(db, req.user, req.couple, req.params.kind)));
  app.post('/api/insight/:kind', auth, paired, wrap((req) => submitExercise(db, req.user, req.couple, req.params.kind, req.body)));
}
