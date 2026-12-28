import { and, eq, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/sqlite-core';
import type { Member } from '../../shared/social.ts';
import type { Db } from './db/index.ts';
import { memberships, snapshots, users } from './db/schema.ts';

const otherMembership = alias(memberships, 'other_membership');

export function isMember(db: Db, groupId: string, userId: string) {
  const row = db
    .select()
    .from(memberships)
    .where(and(eq(memberships.groupId, groupId), eq(memberships.userId, userId)))
    .get();
  return row !== undefined;
}

export function sharesGroup(db: Db, userId: string, otherUserId: string) {
  const row = db
    .select({ groupId: memberships.groupId })
    .from(memberships)
    .innerJoin(otherMembership, eq(otherMembership.groupId, memberships.groupId))
    .where(and(eq(memberships.userId, userId), eq(otherMembership.userId, otherUserId)))
    .get();
  return row !== undefined;
}

const memberColumns = {
  userId: users.id,
  displayName: users.displayName,
  snapshot: snapshots.data,
  snapshotUpdatedAt: snapshots.updatedAt,
};

export function getMember(db: Db, userId: string): Member | undefined {
  return db
    .select(memberColumns)
    .from(users)
    .leftJoin(snapshots, eq(snapshots.userId, users.id))
    .where(eq(users.id, userId))
    .get();
}

export function getGroupMembers(db: Db, groupId: string): Member[] {
  return db
    .select(memberColumns)
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .leftJoin(snapshots, eq(snapshots.userId, users.id))
    .where(eq(memberships.groupId, groupId))
    .orderBy(memberships.joinedAt, sql`memberships.rowid`)
    .all();
}
