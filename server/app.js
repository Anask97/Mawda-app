import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { q, tx } from './db.js';
import {
  COOKIE, createSession, destroySession, hashPassword, newInviteCode, setSessionCookie, userFromToken, verifyPassword,
} from './auth.js';
import {
  GameError, getCouple, journeyView, partnerId, roundView, setChapter, setVerdict, storyView, submitEntry,
  todayView, gardenSummary,
} from './game.js';
import { clock, validTz, dayKey } from './time.js';
import { createDemoCouple } from './demo.js';

const INVITE_DAYS = 7;

export function createApp(db, { staticDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use(cookieParser());
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('X-Frame-Options', 'DENY');
    if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
    next();
  });

  // ───────── auth middleware ─────────
  app.use('/api', (req, _res, next) => {
    req.user = userFromToken(db, req.cookies?.[COOKIE]);
    next();
  });
  const auth = (req, res, next) => (req.user ? next() : res.status(401).json({ error: 'unauthorized' }));
  const paired = (req, res, next) => {
    req.couple = getCouple(db, req.user);
    return req.couple ? next() : res.status(409).json({ error: 'not_paired' });
  };
  const wrap = (fn) => (req, res) => {
    try {
      const out = fn(req, res);
      if (out !== undefined && out !== res && !res.headersSent) res.json(out);
    } catch (e) {
      if (e instanceof GameError) return res.status(e.status).json({ error: e.code });
      console.error(e);
      res.status(500).json({ error: 'server' });
    }
  };

  // Gentle brute-force protection for sign-in.
  const attempts = new Map();
  const tooMany = (key) => {
    const now = clock.now();
    const a = (attempts.get(key) || []).filter((t) => now - t < 15 * 60000);
    attempts.set(key, a);
    return a.length >= 10;
  };

  const meView = (user) => {
    const couple = getCouple(db, user);
    let partner = null;
    if (couple) {
      const p = q.get(db, 'SELECT name, gender FROM users WHERE id = ?', partnerId(couple, user.id));
      partner = p ? { name: p.name, gender: p.gender } : null;
    }
    return {
      user: { id: user.id, name: user.name, gender: user.gender, lang: user.lang, username: user.username, isDemo: !!user.is_demo },
      partner,
      couple: couple ? { id: couple.id, tz: couple.tz, chapter: couple.chapter, since: couple.created_at } : null,
    };
  };

  // ───────── account ─────────
  app.post('/api/auth/signup', wrap((req, res) => {
    const { name, username, password, gender, lang } = req.body || {};
    const n = String(name || '').trim();
    const u = String(username || '').trim().toLowerCase();
    if (!n || n.length > 40) return res.status(400).json({ error: 'name' });
    if (!/^[a-z0-9_.-]{3,24}$/.test(u)) return res.status(400).json({ error: 'username' });
    if (typeof password !== 'string' || password.length < 8 || password.length > 200) return res.status(400).json({ error: 'password' });
    if (!['m', 'f'].includes(gender)) return res.status(400).json({ error: 'gender' });
    if (q.get(db, 'SELECT 1 FROM users WHERE username = ?', u)) return res.status(409).json({ error: 'taken' });
    const r = q.run(db, 'INSERT INTO users (username, name, gender, pass_hash, lang, created_at) VALUES (?,?,?,?,?,?)',
      u, n, gender, hashPassword(password), lang === 'en' ? 'en' : 'ar', clock.now());
    setSessionCookie(res, createSession(db, Number(r.lastInsertRowid)));
    return meView(q.get(db, 'SELECT * FROM users WHERE id = ?', r.lastInsertRowid));
  }));

  app.post('/api/auth/login', wrap((req, res) => {
    const u = String(req.body?.username || '').trim().toLowerCase();
    const key = `${req.ip}|${u}`;
    if (tooMany(key)) return res.status(429).json({ error: 'slow_down' });
    const user = q.get(db, 'SELECT * FROM users WHERE username = ?', u);
    if (!user || !verifyPassword(String(req.body?.password || ''), user.pass_hash)) {
      attempts.get(key).push(clock.now());
      return res.status(401).json({ error: 'credentials' });
    }
    attempts.delete(key);
    setSessionCookie(res, createSession(db, user.id));
    return meView(user);
  }));

  app.post('/api/auth/logout', wrap((req, res) => {
    destroySession(db, req.cookies?.[COOKIE]);
    res.clearCookie(COOKIE, { path: '/' });
    return { ok: true };
  }));

  app.get('/api/me', auth, wrap((req) => meView(req.user)));

  app.patch('/api/me', auth, wrap((req) => {
    const { lang } = req.body || {};
    if (lang === 'ar' || lang === 'en') q.run(db, 'UPDATE users SET lang = ? WHERE id = ?', lang, req.user.id);
    return meView(q.get(db, 'SELECT * FROM users WHERE id = ?', req.user.id));
  }));

  // Delete everything that belongs to me. Minimal data, fully removable.
  app.delete('/api/account', auth, wrap((req, res) => {
    const user = req.user;
    if (!user.is_demo && !verifyPassword(String(req.body?.password || ''), user.pass_hash)) {
      return res.status(401).json({ error: 'credentials' });
    }
    tx(db, () => {
      const couple = getCouple(db, user);
      if (couple) {
        q.run(db, 'UPDATE users SET couple_id = NULL WHERE couple_id = ?', couple.id);
        q.run(db, 'DELETE FROM couples WHERE id = ?', couple.id);
      }
      q.run(db, 'DELETE FROM users WHERE id = ?', user.id);
    });
    res.clearCookie(COOKIE, { path: '/' });
    return { ok: true };
  }));

  // ───────── pairing ─────────
  app.post('/api/pair/invite', auth, wrap((req, res) => {
    if (req.user.couple_id) return res.status(409).json({ error: 'already_paired' });
    const existing = q.get(db, 'SELECT * FROM invites WHERE user_id = ? AND expires_at > ?', req.user.id, clock.now());
    if (existing) return { code: existing.code, expiresAt: existing.expires_at };
    q.run(db, 'DELETE FROM invites WHERE user_id = ?', req.user.id);
    let code;
    do code = newInviteCode(); while (q.get(db, 'SELECT 1 FROM invites WHERE code = ?', code));
    const expiresAt = clock.now() + INVITE_DAYS * 86400000;
    q.run(db, 'INSERT INTO invites (code, user_id, expires_at) VALUES (?,?,?)', code, req.user.id, expiresAt);
    return { code, expiresAt };
  }));

  app.post('/api/pair/join', auth, wrap((req, res) => {
    if (req.user.couple_id) return res.status(409).json({ error: 'already_paired' });
    const code = String(req.body?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const inv = q.get(db, 'SELECT * FROM invites WHERE code = ? AND expires_at > ?', code, clock.now());
    if (!inv) return res.status(404).json({ error: 'code' });
    if (inv.user_id === req.user.id) return res.status(400).json({ error: 'own_code' });
    const inviter = q.get(db, 'SELECT * FROM users WHERE id = ?', inv.user_id);
    if (!inviter || inviter.couple_id) return res.status(404).json({ error: 'code' });
    const tz = validTz(req.body?.tz);
    tx(db, () => {
      const r = q.run(db, 'INSERT INTO couples (user_a, user_b, tz, created_at) VALUES (?,?,?,?)', inviter.id, req.user.id, tz, clock.now());
      const cid = Number(r.lastInsertRowid);
      q.run(db, 'UPDATE users SET couple_id = ? WHERE id IN (?, ?)', cid, inviter.id, req.user.id);
      q.run(db, 'DELETE FROM invites WHERE user_id IN (?, ?)', inviter.id, req.user.id);
    });
    return meView(q.get(db, 'SELECT * FROM users WHERE id = ?', req.user.id));
  }));

  // ───────── the evening ─────────
  app.get('/api/today', auth, paired, wrap((req) => todayView(db, req.user)));
  app.get('/api/rounds/:id', auth, paired, wrap((req) => roundView(db, req.user, Number(req.params.id))));
  app.post('/api/rounds/:id/entry', auth, paired, wrap((req) => submitEntry(db, req.user, Number(req.params.id), req.body)));
  app.post('/api/rounds/:id/verdict', auth, paired, wrap((req) => setVerdict(db, req.user, Number(req.params.id), req.body?.verdict)));

  app.post('/api/seen', auth, wrap((req) => {
    const key = String(req.body?.key || '').slice(0, 64);
    if (key) q.run(db, 'INSERT OR IGNORE INTO seen (user_id, key) VALUES (?,?)', req.user.id, key);
    return { ok: true };
  }));

  app.get('/api/garden', auth, paired, wrap((req) => gardenSummary(db, req.couple)));
  app.get('/api/journey', auth, paired, wrap((req) => journeyView(db, req.couple)));
  app.post('/api/journey/chapter', auth, paired, wrap((req) => {
    setChapter(db, req.couple, String(req.body?.chapter || ''));
    return journeyView(db, getCouple(db, req.user));
  }));
  app.get('/api/story', auth, paired, wrap((req) => storyView(db, req.user)));

  // ───────── gifts (appreciation, du'a, shared gratitude) ─────────
  app.get('/api/gifts', auth, paired, wrap((req) => {
    const now = clock.now();
    const received = q.all(db, `SELECT id, kind, text, deliver_at AS deliverAt, opened_at AS openedAt FROM gifts
                                WHERE to_user = ? AND deliver_at <= ? ORDER BY deliver_at DESC LIMIT 100`, req.user.id, now);
    // Unopened gifts keep their words hidden until the moment of unwrapping.
    for (const g of received) if (!g.openedAt) g.text = null;
    const sent = q.all(db, `SELECT id, kind, text, deliver_at AS deliverAt FROM gifts
                            WHERE from_user = ? ORDER BY created_at DESC LIMIT 100`, req.user.id);
    return { received, sent, now };
  }));
  app.post('/api/gifts/:id/open', auth, paired, wrap((req, res) => {
    const g = q.get(db, 'SELECT * FROM gifts WHERE id = ? AND to_user = ? AND deliver_at <= ?', Number(req.params.id), req.user.id, clock.now());
    if (!g) return res.status(404).json({ error: 'not_found' });
    if (!g.opened_at) q.run(db, 'UPDATE gifts SET opened_at = ? WHERE id = ?', clock.now(), g.id);
    return { id: g.id, kind: g.kind, text: g.text, deliverAt: g.deliver_at, openedAt: g.opened_at || clock.now() };
  }));

  // ───────── private space (owner-only, never shared unless the author chooses) ─────────
  const myDay = (req) => {
    const couple = getCouple(db, req.user);
    return dayKey(couple ? couple.tz : validTz(req.query.tz));
  };
  app.get('/api/private/reflection', auth, wrap((req) => {
    const key = myDay(req);
    const r = q.get(db, 'SELECT did_well AS didWell, repair FROM reflections WHERE user_id = ? AND day_key = ?', req.user.id, key);
    const history = q.all(db, `SELECT day_key AS dayKey, did_well AS didWell, repair FROM reflections
                               WHERE user_id = ? AND day_key < ? ORDER BY day_key DESC LIMIT 30`, req.user.id, key);
    return { dayKey: key, today: r || null, history };
  }));
  app.put('/api/private/reflection', auth, wrap((req) => {
    const key = myDay(req);
    const didWell = String(req.body?.didWell || '').slice(0, 500);
    const repair = String(req.body?.repair || '').slice(0, 500);
    q.run(db, `INSERT INTO reflections (user_id, day_key, did_well, repair, updated_at) VALUES (?,?,?,?,?)
               ON CONFLICT(user_id, day_key) DO UPDATE SET did_well = excluded.did_well, repair = excluded.repair, updated_at = excluded.updated_at`,
    req.user.id, key, didWell, repair, clock.now());
    return { ok: true, dayKey: key };
  }));
  app.get('/api/private/gratitude', auth, wrap((req) => q.all(db,
    'SELECT id, text, created_at AS createdAt, shared_at AS sharedAt FROM gratitude WHERE user_id = ? ORDER BY created_at DESC LIMIT 200', req.user.id)));
  app.post('/api/private/gratitude', auth, wrap((req, res) => {
    const text = String(req.body?.text || '').trim();
    if (!text || text.length > 500) return res.status(400).json({ error: 'invalid' });
    const r = q.run(db, 'INSERT INTO gratitude (user_id, text, created_at) VALUES (?,?,?)', req.user.id, text, clock.now());
    return { id: Number(r.lastInsertRowid), text, createdAt: clock.now(), sharedAt: null };
  }));
  app.post('/api/private/gratitude/:id/share', auth, paired, wrap((req, res) => {
    const g = q.get(db, 'SELECT * FROM gratitude WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
    if (!g) return res.status(404).json({ error: 'not_found' });
    if (g.shared_at) return { ok: true };
    const now = clock.now();
    tx(db, () => {
      q.run(db, 'UPDATE gratitude SET shared_at = ? WHERE id = ?', now, g.id);
      q.run(db, `INSERT INTO gifts (couple_id, from_user, to_user, kind, text, deliver_at, created_at) VALUES (?,?,?,?,?,?,?)`,
        req.couple.id, req.user.id, partnerId(req.couple, req.user.id), 'gratitude', g.text, now, now);
    });
    return { ok: true };
  }));
  app.delete('/api/private/gratitude/:id', auth, wrap((req) => {
    q.run(db, 'DELETE FROM gratitude WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
    return { ok: true };
  }));

  // ───────── demo couple (try it alone, switch sides) ─────────
  app.post('/api/demo', wrap((req, res) => {
    const lang = req.body?.lang === 'en' ? 'en' : 'ar';
    const { meId } = createDemoCouple(db, { lang, tz: validTz(req.body?.tz) });
    setSessionCookie(res, createSession(db, meId));
    return meView(q.get(db, 'SELECT * FROM users WHERE id = ?', meId));
  }));
  app.post('/api/demo/switch', auth, paired, wrap((req, res) => {
    if (!req.user.is_demo || !req.couple.is_demo) return res.status(403).json({ error: 'forbidden' });
    destroySession(db, req.cookies?.[COOKIE]);
    const other = partnerId(req.couple, req.user.id);
    setSessionCookie(res, createSession(db, other));
    return meView(q.get(db, 'SELECT * FROM users WHERE id = ?', other));
  }));

  app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));

  // ───────── static client ─────────
  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir, { index: false, maxAge: '7d' }));
    app.get('*', (_req, res) => res.sendFile(path.join(staticDir, 'index.html')));
  }
  return app;
}

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
