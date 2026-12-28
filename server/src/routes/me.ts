import { and, eq, gte, notInArray } from 'drizzle-orm';
import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { ActivityInput } from '../../../shared/social.ts';
import { requireAuth } from '../auth.ts';
import type { Db } from '../db/index.ts';
import { activities, snapshots, users } from '../db/schema.ts';
import { displayName, replaceActivitySchema, snapshotSchema } from '../validation.ts';

export function meRouter(db: Db) {
  const router = Router();
  router.use('/me', requireAuth(db));

  router.patch('/me', (req, res) => {
    const body = z.object({ displayName }).parse(req.body);
    db.update(users)
      .set({ displayName: body.displayName })
      .where(eq(users.id, res.locals.user.id))
      .run();
    res.status(204).end();
  });

  router.put('/me/snapshot', (req, res) => {
    const data = snapshotSchema.parse(req.body);
    const row = { userId: res.locals.user.id, data, updatedAt: new Date().toISOString() };
    db.insert(snapshots)
      .values(row)
      .onConflictDoUpdate({ target: snapshots.userId, set: row })
      .run();
    res.status(204).end();
  });

  router.put('/me/activity', (req, res) => {
    const body = replaceActivitySchema.parse(req.body);
    replaceActivity(db, res.locals.user.id, body.since, body.activities);
    res.status(204).end();
  });

  return router;
}

/** Upserts by clientId so kept rows keep their id and cheers; deleting a row cascades to its cheers. */
function replaceActivity(db: Db, userId: string, since: string, list: ActivityInput[]) {
  const createdAt = new Date().toISOString();
  db.transaction((tx) => {
    for (const activity of list) {
      const fields = {
        kind: activity.kind,
        day: activity.day,
        category: activity.category ?? null,
        title: activity.title ?? null,
        effort: activity.effort ?? null,
        level: activity.level ?? null,
        itemId: activity.itemId ?? null,
      };
      tx.insert(activities)
        .values({ id: randomUUID(), userId, clientId: activity.clientId, createdAt, ...fields })
        .onConflictDoUpdate({ target: [activities.userId, activities.clientId], set: fields })
        .run();
    }
    tx.delete(activities)
      .where(
        and(
          eq(activities.userId, userId),
          gte(activities.day, since),
          notInArray(
            activities.clientId,
            list.map((a) => a.clientId),
          ),
        ),
      )
      .run();
  });
}
