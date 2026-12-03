// In-browser backend for the preview build: the real server routes and game engine
// (server/routes.js) running against sql.js, behind a tiny Express-compatible router.
// Data lives only in this browser (localStorage), nothing is sent anywhere.
import initSqlJs from 'sql.js/dist/sql-asm.js';
import { setSQL } from './sqlite.js';
import { openDb } from '../../server/db.js';
import { registerRoutes } from '../../server/routes.js';
import { COOKIE } from '../../server/auth.js';

const DB_KEY = 'mawadda.preview.db';
const TOKEN_KEY = 'mawadda.preview.sid';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* memory only */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
let memToken = store.get(TOKEN_KEY);

function compile(path) {
  const keys = [];
  const re = path.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; });
  return { re: new RegExp(`^${re}$`), keys };
}

function makeApp() {
  const layers = [];
  const add = (method) => (path, ...fns) => {
    if (typeof path === 'function') { fns.unshift(path); path = '/'; }
    const prefix = method === 'USE';
    layers.push({ method, path, fns, ...(prefix ? {} : compile(path)) });
  };
  const app = { use: add('USE'), get: add('GET'), post: add('POST'), put: add('PUT'), patch: add('PATCH'), delete: add('DELETE') };
  app.handle = (req, res) => {
    const stack = [];
    for (const l of layers) {
      if (l.method === 'USE') { if (req.path.startsWith(l.path)) stack.push(...l.fns.map((fn) => ({ fn }))); continue; }
      if (l.method !== req.method) continue;
      const m = l.re.exec(req.path);
      if (!m) continue;
      const params = Object.fromEntries(l.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      stack.push(...l.fns.map((fn) => ({ fn, params })));
    }
    let i = 0;
    const next = () => {
      if (res.headersSent) return;
      const layer = stack[i++];
      if (!layer) return;
      if (layer.params) req.params = layer.params;
      layer.fn(req, res, next);
    };
    next();
  };
  return app;
}

function makeRes() {
  const res = {
    statusCode: 200, body: null, headersSent: false,
    status(c) { res.statusCode = c; return res; },
    json(o) { res.body = o === undefined ? null : JSON.parse(JSON.stringify(o)); res.headersSent = true; return res; },
    set() { return res; },
    cookie(name, value) { if (name === COOKIE) { memToken = value; store.set(TOKEN_KEY, value); } return res; },
    clearCookie(name) { if (name === COOKIE) { memToken = null; store.del(TOKEN_KEY); } return res; },
  };
  return res;
}

function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }

const ready = (async () => {
  const SQL = await initSqlJs();
  setSQL(SQL);
  let db;
  const saved = store.get(DB_KEY);
  if (saved) {
    try {
      const { DatabaseSync } = await import('./sqlite.js');
      const raw = new DatabaseSync(':memory:', { data: unb64(saved) });
      raw.exec('PRAGMA foreign_keys = ON;');
      db = raw;
    } catch { db = null; }
  }
  if (!db) db = openDb(':memory:');
  const app = makeApp();
  registerRoutes(app, db);
  let timer = null;
  const persist = () => { clearTimeout(timer); timer = setTimeout(() => store.set(DB_KEY, b64(db.export())), 250); };
  return { app, persist };
})();

export async function handle(method, url, body) {
  const { app, persist } = await ready;
  const u = new URL(url, 'http://local');
  const req = {
    method, path: u.pathname, query: Object.fromEntries(u.searchParams), params: {},
    body: body === undefined ? {} : JSON.parse(JSON.stringify(body)),
    cookies: memToken ? { [COOKIE]: memToken } : {}, ip: 'local', headers: {},
  };
  const res = makeRes();
  app.handle(req, res);
  if (!res.headersSent) res.status(404).json({ error: 'not_found' });
  persist();
  return { status: res.statusCode, data: res.body };
}
