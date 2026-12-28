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
  source: text('source').$type<'shop' | 'gift'>().notNull().default('shop'),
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
});

export type Category = typeof categories.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type TaskEvent = typeof taskEvents.$inferSelect;
export type InventoryItem = typeof inventory.$inferSelect;
export type Settings = typeof settings.$inferSelect;
