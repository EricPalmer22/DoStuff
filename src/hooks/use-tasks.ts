import { asc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { categories, tasks } from '@/db/schema';

export function useActiveTasks() {
  return useLiveQuery(
    db.select().from(tasks).where(eq(tasks.active, true)).orderBy(asc(tasks.title)),
  ).data;
}

export function useTask(id: number) {
  return useLiveQuery(db.select().from(tasks).where(eq(tasks.id, id)), [id]).data[0];
}

export function useCategories() {
  return useLiveQuery(db.select().from(categories).orderBy(asc(categories.id))).data;
}
