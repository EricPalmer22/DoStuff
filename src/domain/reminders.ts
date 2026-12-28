import { addDays, parseDayKey } from './day';
import type { DayKey } from './types';

const DAYS_AHEAD = 7;
const TITLES_IN_BODY = 3;

export interface ReminderSettings {
  morningReminder: boolean;
  morningMinutes: number;
  eveningReminder: boolean;
  eveningMinutes: number;
}

interface ReminderInput {
  settings: ReminderSettings;
  tasks: { title: string; nextDueDay: DayKey | null }[];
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
        title: `${due.length} task${due.length === 1 ? '' : 's'} on today's plan`,
        body: listTitles(due.map((task) => task.title)),
      });
    }

    const evening = timeOnDay(day, settings.eveningMinutes);
    const alreadyDone = offset === 0 && doneToday;
    if (settings.eveningReminder && evening > now.getTime() && !alreadyDone) {
      reminders.push({
        time: evening,
        title:
          offset === 0 && streak > 0
            ? `Your ${streak}-day streak is at risk 🔥`
            : 'Nothing done yet today',
        body: `${companionName ?? 'Your egg'} is waiting. One task keeps the streak alive.`,
      });
    }
  }
  return reminders;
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
