// Browser stand-in for `node:sqlite` (preview build only): a DatabaseSync-like
// wrapper over sql.js, so the server's game engine runs unchanged in the page.
let SQL = null;
export function setSQL(s) { SQL = s; }

const norm = (a) => a.map((v) => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));

class Statement {
  constructor(db, sql) { this.db = db; this.sql = sql; }
  _each(args, cb) {
    const st = this.db._raw.prepare(this.sql);
    try {
      st.bind(norm(args));
      while (st.step()) { if (cb(st.getAsObject()) === false) break; }
    } finally { st.free(); }
  }
  get(...args) { let row; this._each(args, (r) => { row = r; return false; }); return row; }
  all(...args) { const rows = []; this._each(args, (r) => { rows.push(r); }); return rows; }
  run(...args) {
    const raw = this.db._raw;
    raw.run(this.sql, norm(args));
    const changes = raw.getRowsModified();
    const id = raw.exec('SELECT last_insert_rowid()')[0]?.values[0][0] ?? 0;
    return { changes, lastInsertRowid: id };
  }
}

export class DatabaseSync {
  constructor(_file, { data } = {}) {
    if (!SQL) throw new Error('sql.js not initialised');
    this._raw = data ? new SQL.Database(data) : new SQL.Database();
  }
  exec(sql) { this._raw.exec(sql); }
  prepare(sql) { return new Statement(this, sql); }
  export() { const out = this._raw.export(); this._raw.exec('PRAGMA foreign_keys = ON;'); return out; }
  close() { this._raw.close(); }
}
