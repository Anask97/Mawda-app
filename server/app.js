import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { registerRoutes } from './routes.js';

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

  registerRoutes(app, db);

  // ───────── static client ─────────
  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir, { index: false, maxAge: '7d' }));
    app.get('*', (_req, res) => res.sendFile(path.join(staticDir, 'index.html')));
  }
  return app;
}

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
