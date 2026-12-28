import { eq } from 'drizzle-orm';

import { nextDueDay } from '@/domain/recurrence';
import type { DayKey, TaskEventType } from '@/domain/types';

import { db } from './client';
import { taskEvents, tasks, type NewTask, type Task } from './schema';

export function createTask(values: NewTask) {
  db.insert(tasks).values(values).run();
}

export function updateTask(id: number, values: Partial<NewTask>) {
  db.update(tasks).set(values).where(eq(tasks.id, id)).run();
}

export function archiveTask(id: number) {
  updateTask(id, { active: false });
}

export function snoozeTask(id: number, day: DayKey) {
  updateTask(id, { nextDueDay: day });
}

export function completeTask(task: Task, today: DayKey) {
  resolveTask(task, 'complete', today);
}

export function skipTask(task: Task, today: DayKey) {
  resolveTask(task, 'skip', today);
}

function resolveTask(task: Task, type: TaskEventType, today: DayKey) {
  const next = nextDueDay(task.recurrence, task.nextDueDay, today);

  db.transaction((tx) => {
    tx.insert(taskEvents).values({ taskId: task.id, type, day: today, effort: task.effort }).run();
    tx.update(tasks)
      .set(next === null ? { active: false } : { nextDueDay: next })
      .where(eq(tasks.id, task.id))
      .run();
  });
}
