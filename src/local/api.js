// Preview-build replacement for src/api.js: same interface, served by the in-browser backend.
import { handle } from './backend.js';

export async function api(path, { method = 'GET', body } = {}) {
  const { status, data } = await handle(method, `/api${path}`, body);
  await new Promise((r) => setTimeout(r, 30));
  if (status >= 400) {
    const err = new Error(data?.error || 'generic');
    err.status = status;
    err.code = data?.error || 'generic';
    throw err;
  }
  return data;
}

export const tz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
};
