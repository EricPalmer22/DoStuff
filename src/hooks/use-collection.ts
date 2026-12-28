import { count, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { DAILY_GOAL_POINTS } from '@/config/balance';
import { db } from '@/db/client';
import { categories, taskEvents, tasks } from '@/db/schema';

import { useInventory } from './use-inventory';
import { useProgress } from './use-progress';
import { useToday } from './use-today';

/** Completed task counts keyed by category name, for category unlocks. */
export function useCompletedByCategory(): Map<string, number> {
  const rows = useLiveQuery(
    db
      .select({ category: categories.name, completed: count() })
      .from(taskEvents)
      .innerJoin(tasks, eq(taskEvents.taskId, tasks.id))
      .innerJoin(categories, eq(tasks.categoryId, categories.id))
      .where(eq(taskEvents.type, 'complete'))
      .groupBy(categories.name),
  ).data;
  return new Map(rows.map((row) => [row.category, row.completed]));
}

/** True when today's goal is hit and today's gift hasn't been opened yet. */
export function useGiftAvailable(): boolean {
  const today = useToday();
  const { todayPoints } = useProgress();
  const items = useInventory();
  const openedToday = items.some((item) => item.source === 'gift' && item.acquiredDay === today);
  return todayPoints >= DAILY_GOAL_POINTS && !openedToday;
}
