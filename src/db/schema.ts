import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { CategoryKind, DayKey, Effort, Recurrence, TaskEventType } from '@/domain/types';
import type { SpeciesId } from '@/game/companion';
import type { VibrationSetting } from '@/game/milestones';

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  kind: text('kind').$type<CategoryKind>().notNull(),
});

export const tasks = sqliteTable('tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  notes: text('notes').notNull().default(''),
  categoryId: integer('category_id')
    .notNull()
    .references(() => categories.id),
  effort: text('effort').$type<Effort>().notNull(),
  recurrence: text('recurrence', { mode: 'json' }).$type<Recurrence>().notNull(),
  nextDueDay: text('next_due_day').$type<DayKey>(),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const taskEvents = sqliteTable('task_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  taskId: integer('task_id')
    .notNull()
    .references(() => tasks.id),
  type: text('type').$type<TaskEventType>().notNull(),
  day: text('day').$type<DayKey>().notNull(),
  effort: text('effort').$type<Effort>().notNull().default('small'),
  /** True for the completion that met a "times a week" target. */
  targetReached: integer('target_reached', { mode: 'boolean' }).notNull().default(false),
  /** The task's due day before this event, so a completion can be undone. */
  previousDueDay: text('previous_due_day').$type<DayKey>(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Holds at most one row: the user's companion. */
export const companions = sqliteTable('companions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  species: text('species').$type<SpeciesId>().notNull(),
  name: text('name').notNull(),
  hatchedDay: text('hatched_day').$type<DayKey>().notNull(),
});

/** Items the user owns. x and y are the item's spot in the room (0-1), or null when put away. */
export const inventory = sqliteTable('inventory', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  itemId: text('item_id').notNull(),
  source: text('source').$type<'shop' | 'gift' | 'trophy'>().notNull().default('shop'),
  pricePaid: integer('price_paid').notNull(),
  acquiredDay: text('acquired_day').$type<DayKey>().notNull(),
  x: real('x'),
  y: real('y'),
});

/** A single row of user preferences. Reminder times are minutes after midnight. */
export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey(),
  morningReminder: integer('morning_reminder', { mode: 'boolean' }).notNull().default(false),
  morningMinutes: integer('morning_minutes')
    .notNull()
    .default(8 * 60),
  eveningReminder: integer('evening_reminder', { mode: 'boolean' }).notNull().default(false),
  eveningMinutes: integer('evening_minutes')
    .notNull()
    .default(20 * 60),
  onboarded: integer('onboarded', { mode: 'boolean' }).notNull().default(false),
  vibration: text('vibration').$type<VibrationSetting>().notNull().default('all'),
  /** A morning alert on the day a long-interval chore (every 2+ weeks) comes due. */
  choreReminders: integer('chore_reminders', { mode: 'boolean' }).notNull().default(false),
  /** Friends see task titles only when this is on; otherwise just the category. */
  shareTaskTitles: integer('share_task_titles', { mode: 'boolean' }).notNull().default(false),
  roomWall: text('room_wall').notNull().default('wall-midnight'),
  roomFloor: text('room_floor').notNull().default('floor-oak'),
  roomRug: text('room_rug').notNull().default('rug-plum'),
});

/** The social account on this phone, if one has been made. A single row. */
export const account = sqliteTable('account', {
  id: integer('id').primaryKey(),
  userId: text('user_id').notNull(),
  token: text('token').notNull(),
  displayName: text('display_name').notNull(),
  recoveryCode: text('recovery_code'),
});

export type Category = typeof categories.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type TaskEvent = typeof taskEvents.$inferSelect;
export type Companion = typeof companions.$inferSelect;
export type Account = typeof account.$inferSelect;
export type InventoryItem = typeof inventory.$inferSelect;
export type Settings = typeof settings.$inferSelect;
