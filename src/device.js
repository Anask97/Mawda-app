// Things that stay on this device only (never sent to the server): private mirrors,
// drafts, the conflict-style reflection and the relationship pulse. Keyed per user.
// Storage can be unavailable (private mode, blocked site data): fall back to memory.
const mem = new Map();
const k = (uid, name) => `mawadda.u${uid}.${name}`;

export function deviceGet(uid, name, fallback) {
  const key = k(uid, name);
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) return JSON.parse(raw);
  } catch { /* fall through */ }
  return mem.has(key) ? mem.get(key) : fallback;
}

export function deviceSet(uid, name, value) {
  const key = k(uid, name);
  mem.set(key, value);
  try {
    if (value === undefined || value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* memory only */ }
}
