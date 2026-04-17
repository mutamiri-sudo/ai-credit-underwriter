import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { creditRouter } from './routes/credit.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestId } from './middleware/requestId.js';
import { rateLimit } from './middleware/rateLimit.js';
import { logger } from './utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function buildApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const corsOrigin = allowedOrigin
    ? allowedOrigin.split(',').map(s => s.trim())
    : true;
  app.use(cors({ origin: corsOrigin }));

  app.use(requestId);
  app.use(express.json({ limit: '2mb' }));

  app.use((req, _res, next) => {
    logger.debug('http.request', { id: req.id, method: req.method, url: req.url });
    next();
  });

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use(
    '/api/credit',
    rateLimit({ windowMs: 60_000, max: Number(process.env.RATE_LIMIT_MAX) || 20 }),
    creditRouter,
  );

  const staticDir = path.resolve(__dirname, '../../web/dist');
  const hasBuiltWeb = fs.existsSync(path.join(staticDir, 'index.html'));
  if (hasBuiltWeb) {
    app.use(express.static(staticDir));
    app.get(/^\/(?!api|health).*/, (_req, res) => res.sendFile(path.join(staticDir, 'index.html')));
    logger.info('static.serving', { dir: staticDir });
  } else {
    app.use((req, res) => res.status(404).json({ error: 'NotFound', path: req.path, requestId: req.id }));
  }

  app.use(errorHandler);
  return app;
}
