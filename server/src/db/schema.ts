import { index, integer, primaryKey, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';
import type { ActivityKind, ProfileSnapshot } from '../../../shared/social.ts';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  displayName: text('display_name').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  recoveryHash: text('recovery_hash').notNull().unique(),
  createdAt: text('created_at').notNull(),
});

export const groups = sqliteTable('groups', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  inviteCode: text('invite_code').notNull().unique(),
  createdAt: text('created_at').notNull(),
});

export const memberships = sqliteTable(
  'memberships',
  {
    groupId: text('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    joinedAt: text('joined_at').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.groupId, t.userId] }),
    index('memberships_user_idx').on(t.userId),
  ],
);

export const snapshots = sqliteTable('snapshots', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  data: text('data', { mode: 'json' }).$type<ProfileSnapshot>().notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const activities = sqliteTable(
  'activities',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    clientId: text('client_id').notNull(),
    kind: text('kind').$type<ActivityKind>().notNull(),
    day: text('day').notNull(),
    category: text('category'),
    title: text('title'),
    effort: text('effort'),
    level: integer('level'),
    itemId: text('item_id'),
    createdAt: text('created_at').notNull(),
  },
  (t) => [unique().on(t.userId, t.clientId), index('activities_user_day_idx').on(t.userId, t.day)],
);

export const cheers = sqliteTable(
  'cheers',
  {
    activityId: text('activity_id')
      .notNull()
      .references(() => activities.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: text('created_at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.activityId, t.userId] })],
);
