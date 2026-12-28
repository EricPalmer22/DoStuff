import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Activity, Group, GroupDetail } from '../../../shared/social.ts';
import { randomCode, requireAuth } from '../auth.ts';
import type { Db } from '../db/index.ts';
import { activities, cheers, groups, memberships, users } from '../db/schema.ts';
import { notFound } from '../errors.ts';
import { getGroupMembers, isMember } from '../members.ts';
import { groupName } from '../validation.ts';

const FEED_DAYS = 7;

const groupColumns = {
  id: groups.id,
  name: groups.name,
  inviteCode: groups.inviteCode,
  memberCount: sql<number>`(select count(*) from ${memberships} where ${memberships.groupId} = ${groups.id})`,
};

export function groupsRouter(db: Db) {
  const router = Router();
  router.use('/groups', requireAuth(db));

  router.get('/groups', (_req, res) => {
    const list: Group[] = db
      .select(groupColumns)
      .from(groups)
      .innerJoin(memberships, eq(memberships.groupId, groups.id))
      .where(eq(memberships.userId, res.locals.user.id))
      .orderBy(memberships.joinedAt, sql`memberships.rowid`)
      .all();
    res.json(list);
  });

  router.post('/groups', (req, res) => {
    const body = z.object({ name: groupName }).parse(req.body);
    const now = new Date().toISOString();
    const group = {
      id: randomUUID(),
      name: body.name,
      inviteCode: newInviteCode(db),
      createdAt: now,
    };
    db.transaction((tx) => {
      tx.insert(groups).values(group).run();
      tx.insert(memberships)
        .values({ groupId: group.id, userId: res.locals.user.id, joinedAt: now })
        .run();
    });
    res.status(201).json(getGroup(db, group.id));
  });

  router.post('/groups/join', (req, res) => {
    const body = z.object({ inviteCode: z.string() }).parse(req.body);
    const inviteCode = body.inviteCode.trim().toUpperCase();
    const group = db.select().from(groups).where(eq(groups.inviteCode, inviteCode)).get();
    if (!group) throw notFound();
    db.insert(memberships)
      .values({ groupId: group.id, userId: res.locals.user.id, joinedAt: new Date().toISOString() })
      .onConflictDoNothing()
      .run();
    res.json(getGroup(db, group.id));
  });

  router.get('/groups/:id', (req, res) => {
    if (!isMember(db, req.params.id, res.locals.user.id)) throw notFound();
    const detail: GroupDetail = {
      group: getGroup(db, req.params.id),
      members: getGroupMembers(db, req.params.id),
    };
    res.json(detail);
  });

  router.get('/groups/:id/feed', (req, res) => {
    if (!isMember(db, req.params.id, res.locals.user.id)) throw notFound();
    res.json(getFeed(db, req.params.id, res.locals.user.id));
  });

  router.delete('/groups/:id/members/me', (req, res) => {
    const groupId = req.params.id;
    db.transaction((tx) => {
      tx.delete(memberships)
        .where(and(eq(memberships.groupId, groupId), eq(memberships.userId, res.locals.user.id)))
        .run();
      const remaining = tx.select().from(memberships).where(eq(memberships.groupId, groupId)).get();
      if (!remaining) tx.delete(groups).where(eq(groups.id, groupId)).run();
    });
    res.status(204).end();
  });

  return router;
}

function newInviteCode(db: Db) {
  while (true) {
    const code = randomCode(6);
    const taken = db.select().from(groups).where(eq(groups.inviteCode, code)).get();
    if (!taken) return code;
  }
}

function getGroup(db: Db, id: string): Group {
  return db.select(groupColumns).from(groups).where(eq(groups.id, id)).get()!;
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** The group members' activity from the last week, newest first, with the caller's cheer state. */
function getFeed(db: Db, groupId: string, viewerId: string): Activity[] {
  const rows = db
    .select({
      id: activities.id,
      userId: activities.userId,
      displayName: users.displayName,
      clientId: activities.clientId,
      kind: activities.kind,
      day: activities.day,
      category: activities.category,
      title: activities.title,
      effort: activities.effort,
      level: activities.level,
      itemId: activities.itemId,
      createdAt: activities.createdAt,
      cheerCount: sql<number>`(select count(*) from ${cheers} where ${cheers.activityId} = ${activities.id})`,
      cheeredByMe: sql<number>`exists(select 1 from ${cheers} where ${cheers.activityId} = ${activities.id} and ${cheers.userId} = ${viewerId})`,
    })
    .from(activities)
    .innerJoin(users, eq(users.id, activities.userId))
    .innerJoin(
      memberships,
      and(eq(memberships.userId, activities.userId), eq(memberships.groupId, groupId)),
    )
    .where(gte(activities.day, daysAgo(FEED_DAYS)))
    .orderBy(desc(activities.day), desc(activities.createdAt), desc(sql`activities.rowid`))
    .all();

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    displayName: row.displayName,
    clientId: row.clientId,
    kind: row.kind,
    day: row.day,
    category: row.category ?? undefined,
    title: row.title ?? undefined,
    effort: row.effort ?? undefined,
    level: row.level ?? undefined,
    itemId: row.itemId ?? undefined,
    createdAt: row.createdAt,
    cheerCount: row.cheerCount,
    cheeredByMe: row.cheeredByMe === 1,
  }));
}
