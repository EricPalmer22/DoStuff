import { say } from '@/copy/say';
import {
  choreBodies,
  choreTitles,
  eveningBodies,
  morningTitles,
  nothingDoneTitles,
  streakAtRiskTitles,
} from '@/copy/voice';

import { addDays, parseDayKey } from './day';
import { describeRecurrence } from './describe';
import type { DayKey, IntervalUnit, Recurrence } from './types';

const DAYS_AHEAD = 7;
const TITLES_IN_BODY = 3;
const LONG_INTERVAL_DAYS = 14;
const UNIT_DAYS: Record<IntervalUnit, number> = { day: 1, week: 7, month: 30 };

export interface ReminderSettings {
  morningReminder: boolean;
  morningMinutes: number;
  eveningReminder: boolean;
  eveningMinutes: number;
  choreReminders: boolean;
}

interface ReminderInput {
  settings: ReminderSettings;
  tasks: { title: string; nextDueDay: DayKey | null; recurrence: Recurrence }[];
  today: DayKey;
  now: Date;
  doneToday: boolean;
  streak: number;
  companionName: string | undefined;
}

export interface PlannedReminder {
  /** Unix timestamp in milliseconds. */
  time: number;
  title: string;
  body: string;
}

/**
 * Plans the next week of reminders from what is known now. The app replans whenever the data
 * changes, so a day's evening nudge disappears once something gets done that day.
 */
export function planReminders(input: ReminderInput): PlannedReminder[] {
  const { settings, tasks, today, now, doneToday, streak, companionName } = input;
  const reminders: PlannedReminder[] = [];

  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    const day = addDays(today, offset);

    const morning = timeOnDay(day, settings.morningMinutes);
    const due = tasks.filter((task) => task.nextDueDay !== null && task.nextDueDay <= day);
    if (settings.morningReminder && morning > now.getTime() && due.length > 0) {
      reminders.push({
        time: morning,
        title: say(morningTitles, day, {
          count: due.length,
          tasks: due.length === 1 ? 'task' : 'tasks',
        }),
        body: listTitles(due.map((task) => task.title)),
      });
    }

    if (settings.choreReminders && morning > now.getTime()) {
      for (const task of tasks) {
        if (task.nextDueDay !== day || !isLongInterval(task.recurrence)) continue;
        reminders.push({
          time: morning,
          title: say(choreTitles, `${day}:${task.title}`, { task: task.title }),
          body: say(choreBodies, `${day}:${task.title}`, {
            schedule: describeRecurrence(task.recurrence),
          }),
        });
      }
    }

    const evening = timeOnDay(day, settings.eveningMinutes);
    const alreadyDone = offset === 0 && doneToday;
    if (settings.eveningReminder && evening > now.getTime() && !alreadyDone) {
      reminders.push({
        time: evening,
        title:
          offset === 0 && streak > 0
            ? say(streakAtRiskTitles, day, { days: streak })
            : say(nothingDoneTitles, day),
        body: say(eveningBodies, day, { name: companionName ?? 'Your egg' }),
      });
    }
  }
  return reminders;
}

/** Chores that come up every couple of weeks or less often, the ones easy to forget. */
function isLongInterval(recurrence: Recurrence): boolean {
  if (recurrence.type !== 'fixedSchedule' && recurrence.type !== 'afterCompletion') return false;
  return recurrence.every * UNIT_DAYS[recurrence.unit] >= LONG_INTERVAL_DAYS;
}

function timeOnDay(day: DayKey, minutesAfterMidnight: number): number {
  const date = parseDayKey(day);
  date.setHours(0, minutesAfterMidnight, 0, 0);
  return date.getTime();
}

function listTitles(titles: string[]): string {
  const shown = titles.slice(0, TITLES_IN_BODY).join(', ');
  const hidden = titles.length - TITLES_IN_BODY;
  return hidden > 0 ? `${shown} and ${hidden} more` : shown;
}
