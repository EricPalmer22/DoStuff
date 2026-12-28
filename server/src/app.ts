import express from 'express';
import type { Db } from './db/index.ts';
import { errorHandler, notFound } from './errors.ts';
import { cheersRouter } from './routes/cheers.ts';
import { groupsRouter } from './routes/groups.ts';
import { linksRouter } from './routes/links.ts';
import { meRouter } from './routes/me.ts';
import { usersRouter } from './routes/users.ts';

export function createApp(db: Db) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use(linksRouter());
  app.use(usersRouter(db));
  app.use(meRouter(db));
  app.use(groupsRouter(db));
  app.use(cheersRouter(db));

  app.use(() => {
    throw notFound();
  });
  app.use(errorHandler);
  return app;
}
