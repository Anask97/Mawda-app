import path from 'node:path';
import { openDb } from './db.js';
import { createApp, ROOT } from './app.js';

const PORT = Number(process.env.PORT || 8787);
const DB_FILE = process.env.MAWADDA_DB || path.join(ROOT, 'data', 'mawadda.db');

const db = openDb(DB_FILE);
const app = createApp(db, { staticDir: path.join(ROOT, 'dist') });
app.listen(PORT, () => {
  console.log(`🌙 Mawadda is listening on http://localhost:${PORT}`);
});
