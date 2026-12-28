import { and, count, eq, gt, gte } from 'drizzle-orm';

import type { TaskTemplate } from '@/config/task-templates';
import { weekStart } from '@/domain/day';
import { nextDueDay } from '@/domain/recurrence';
import type { DayKey, TaskEventType } from '@/domain/types';

import { db } from './client';
import { taskEvents, tasks, type NewTask, type Task } from './schema';

export function createTask(values: NewTask) {
  db.insert(tasks).values(values).run();
}

/** Adds a task from a template, due today. */
export function createTaskFromTemplate(template: TaskTemplate, categoryId: number, today: DayKey) {
  createTask({
    title: template.title,
    categoryId,
    effort: template.effort,
    recurrence: template.recurrence,
    nextDueDay: today,
  });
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
  const timesDoneThisWeek = completionsThisWeek(task.id, today) + (type === 'complete' ? 1 : 0);
  const next = nextDueDay(task.recurrence, task.nextDueDay, today, timesDoneThisWeek);
  const targetReached =
    type === 'complete' &&
    task.recurrence.type === 'timesPerWeek' &&
    timesDoneThisWeek === task.recurrence.times;

  db.transaction((tx) => {
    tx.insert(taskEvents)
      .values({
        taskId: task.id,
        type,
        day: today,
        effort: task.effort,
        targetReached,
        previousDueDay: task.nextDueDay,
      })
      .run();
    tx.update(tasks)
      .set(next === null ? { active: false } : { nextDueDay: next })
      .where(eq(tasks.id, task.id))
      .run();
  });
}

/**
 * Takes back a completion: deletes its event and, if it was the task's latest event, puts the
 * task back the way it was (due again, and active if it was a one-off).
 */
export function undoCompletion(eventId: number) {
  const event = db.select().from(taskEvents).where(eq(taskEvents.id, eventId)).get();
  if (!event) return;

  const laterEvent = db
    .select({ id: taskEvents.id })
    .from(taskEvents)
    .where(and(eq(taskEvents.taskId, event.taskId), gt(taskEvents.id, event.id)))
    .get();

  db.transaction((tx) => {
    tx.delete(taskEvents).where(eq(taskEvents.id, eventId)).run();
    if (!laterEvent) {
      tx.update(tasks)
        .set({ active: true, nextDueDay: event.previousDueDay })
        .where(eq(tasks.id, event.taskId))
        .run();
    }
  });
}

function completionsThisWeek(taskId: number, today: DayKey): number {
  const row = db
    .select({ completed: count() })
    .from(taskEvents)
    .where(
      and(
        eq(taskEvents.taskId, taskId),
        eq(taskEvents.type, 'complete'),
        gte(taskEvents.day, weekStart(today)),
      ),
    )
    .get();
  return row?.completed ?? 0;
}
