import { and, asc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { taskEvents, tasks } from '@/db/schema';

import { useToday } from './use-today';

/** Tasks completed today, in the order they were done. */
export function useDoneToday() {
  const today = useToday();
  return useLiveQuery(
    db
      .select({ eventId: taskEvents.id, effort: taskEvents.effort, task: tasks })
      .from(taskEvents)
      .innerJoin(tasks, eq(taskEvents.taskId, tasks.id))
      .where(and(eq(taskEvents.type, 'complete'), eq(taskEvents.day, today)))
      .orderBy(asc(taskEvents.id)),
    [today],
  ).data;
}
