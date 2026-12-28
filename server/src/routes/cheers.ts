import { and, eq } from 'drizzle-orm';
import { Router } from 'express';
import { requireAuth } from '../auth.ts';
import type { Db } from '../db/index.ts';
import { activities, cheers } from '../db/schema.ts';
import { HttpError, notFound } from '../errors.ts';
import { sharesGroup } from '../members.ts';

export function cheersRouter(db: Db) {
  const router = Router();
  router.use('/activity', requireAuth(db));

  router.put('/activity/:id/cheer', (req, res) => {
    const userId = res.locals.user.id;
    findCheerableActivity(db, req.params.id, userId);
    db.insert(cheers)
      .values({ activityId: req.params.id, userId, createdAt: new Date().toISOString() })
      .onConflictDoNothing()
      .run();
    res.status(204).end();
  });

  router.delete('/activity/:id/cheer', (req, res) => {
    const userId = res.locals.user.id;
    findCheerableActivity(db, req.params.id, userId);
    db.delete(cheers)
      .where(and(eq(cheers.activityId, req.params.id), eq(cheers.userId, userId)))
      .run();
    res.status(204).end();
  });

  return router;
}

function findCheerableActivity(db: Db, activityId: string, userId: string) {
  const activity = db.select().from(activities).where(eq(activities.id, activityId)).get();
  if (!activity || !sharesGroup(db, userId, activity.userId)) throw notFound();
  if (activity.userId === userId) throw new HttpError(400, "You can't cheer your own activity");
}
