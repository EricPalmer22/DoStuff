import { and, count, eq, gte } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { taskEvents } from '@/db/schema';
import { weekStart } from '@/domain/day';

import { useToday } from './use-today';

/** How many times each task has been completed this week, keyed by task id. */
export function useWeekCompletions(): Map<number, number> {
  const thisWeek = weekStart(useToday());
  const rows = useLiveQuery(
    db
      .select({ taskId: taskEvents.taskId, completed: count() })
      .from(taskEvents)
      .where(and(eq(taskEvents.type, 'complete'), gte(taskEvents.day, thisWeek)))
      .groupBy(taskEvents.taskId),
    [thisWeek],
  ).data;
  return new Map(rows.map((row) => [row.taskId, row.completed]));
}
