import crypto from 'node:crypto';
import { q } from './db.js';
import { clock } from './time.js';

const SESSION_DAYS = 60;
export const COOKIE = 'mawadda_sid';

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export function verifyPassword(pw, stored) {
  const [alg, saltB64, keyB64] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const key = Buffer.from(keyB64, 'base64');
  const test = crypto.scryptSync(pw, Buffer.from(saltB64, 'base64'), key.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(key, test);
}

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

export function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  q.run(db, 'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)',
    sha(token), userId, clock.now() + SESSION_DAYS * 86400000);
  return token;
}

export function destroySession(db, token) {
  if (token) q.run(db, 'DELETE FROM sessions WHERE token_hash = ?', sha(token));
}

export function userFromToken(db, token) {
  if (!token) return null;
  const row = q.get(db, `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
                         WHERE s.token_hash = ? AND s.expires_at > ?`, sha(token), clock.now());
  return row || null;
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 86400000, path: '/',
  });
}

// Unambiguous alphabet for invite codes (no 0/O, 1/I/L).
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newInviteCode() {
  const bytes = crypto.randomBytes(6);
  return Array.from(bytes, (b) => ALPHA[b % ALPHA.length]).join('');
}
