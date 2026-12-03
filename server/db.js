import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT NOT NULL,
  gender        TEXT NOT NULL CHECK (gender IN ('m','f')),
  pass_hash     TEXT NOT NULL,
  lang          TEXT NOT NULL DEFAULT 'ar',
  couple_id     INTEGER,
  is_demo       INTEGER NOT NULL DEFAULT 0,
  last_seen_day TEXT,
  created_at    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS invites (
  code       TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS couples (
  id         INTEGER PRIMARY KEY,
  user_a     INTEGER NOT NULL,
  user_b     INTEGER NOT NULL,
  tz         TEXT NOT NULL DEFAULT 'UTC',
  chapter    TEXT NOT NULL DEFAULT 'communication',
  is_demo    INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rounds (
  id           INTEGER PRIMARY KEY,
  couple_id    INTEGER NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  day_key      TEXT NOT NULL,
  chapter      TEXT NOT NULL,
  type         TEXT NOT NULL,
  items        TEXT NOT NULL,
  tip          TEXT NOT NULL,
  nudge        TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  completed_at INTEGER,
  UNIQUE (couple_id, day_key)
);
CREATE TABLE IF NOT EXISTS entries (
  round_id   INTEGER NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL,
  payload    TEXT NOT NULL,
  verdict    TEXT,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (round_id, user_id)
);
CREATE TABLE IF NOT EXISTS gifts (
  id         INTEGER PRIMARY KEY,
  couple_id  INTEGER NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  from_user  INTEGER NOT NULL,
  to_user    INTEGER NOT NULL,
  kind       TEXT NOT NULL,
  text       TEXT NOT NULL,
  round_id   INTEGER,
  deliver_at INTEGER NOT NULL,
  opened_at  INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reflections (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day_key    TEXT NOT NULL,
  did_well   TEXT NOT NULL DEFAULT '',
  repair     TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day_key)
);
CREATE TABLE IF NOT EXISTS gratitude (
  id         INTEGER PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  shared_at  INTEGER
);
CREATE TABLE IF NOT EXISTS milestones (
  id         INTEGER PRIMARY KEY,
  couple_id  INTEGER NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,
  ref        TEXT NOT NULL,
  day_key    TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (couple_id, kind, ref)
);
CREATE TABLE IF NOT EXISTS seen (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key     TEXT NOT NULL,
  PRIMARY KEY (user_id, key)
);
CREATE INDEX IF NOT EXISTS idx_rounds_couple ON rounds(couple_id, day_key);
CREATE INDEX IF NOT EXISTS idx_gifts_to ON gifts(to_user, deliver_at);
CREATE TABLE IF NOT EXISTS repairs (
  id         INTEGER PRIMARY KEY,
  couple_id  INTEGER NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  opener_id  INTEGER NOT NULL,
  topic      TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  closed_at  INTEGER
);
CREATE TABLE IF NOT EXISTS repair_shares (
  repair_id  INTEGER NOT NULL REFERENCES repairs(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL,
  payload    TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (repair_id, user_id)
);
CREATE TABLE IF NOT EXISTS exercises (
  id          INTEGER PRIMARY KEY,
  couple_id   INTEGER NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  revealed_at INTEGER
);
CREATE TABLE IF NOT EXISTS exercise_entries (
  exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL,
  payload     TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  PRIMARY KEY (exercise_id, user_id)
);
`;

export function openDb(file = ':memory:') {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON;');
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');
  db.exec(SCHEMA);
  return db;
}

// Small helpers so call sites stay readable.
export const q = {
  get: (db, sql, ...a) => db.prepare(sql).get(...a),
  all: (db, sql, ...a) => db.prepare(sql).all(...a),
  run: (db, sql, ...a) => db.prepare(sql).run(...a),
};

export function tx(db, fn) {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
