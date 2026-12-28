import { addDays } from './day';
import type { DayKey } from './types';

const UPCOMING_DAYS = 7;

interface Schedulable {
  nextDueDay: DayKey | null;
}

export interface TodayGroups<T> {
  overdue: T[];
  dueToday: T[];
  upcoming: T[];
  anytime: T[];
}

export function groupTasksForToday<T extends Schedulable>(
  tasks: T[],
  today: DayKey,
): TodayGroups<T> {
  const upcomingUntil = addDays(today, UPCOMING_DAYS);
  const groups: TodayGroups<T> = { overdue: [], dueToday: [], upcoming: [], anytime: [] };

  for (const task of tasks) {
    const due = task.nextDueDay;
    if (due === null) groups.anytime.push(task);
    else if (due < today) groups.overdue.push(task);
    else if (due === today) groups.dueToday.push(task);
    else if (due <= upcomingUntil) groups.upcoming.push(task);
  }

  const byDueDay = (a: T, b: T) => (a.nextDueDay ?? '').localeCompare(b.nextDueDay ?? '');
  groups.overdue.sort(byDueDay);
  groups.upcoming.sort(byDueDay);
  return groups;
}
