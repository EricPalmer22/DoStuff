import { differenceInCalendarDays, format } from 'date-fns';

import { parseDayKey } from './day';
import type { DayKey, IntervalUnit, Recurrence, Weekday } from './types';

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function describeDueDay(day: DayKey, today: DayKey): string {
  const daysAway = differenceInCalendarDays(parseDayKey(day), parseDayKey(today));

  if (daysAway === 0) return 'Today';
  if (daysAway === 1) return 'Tomorrow';
  if (daysAway === -1) return 'Yesterday';
  if (daysAway < 0) return `${-daysAway} days overdue`;
  if (daysAway < 7) return format(parseDayKey(day), 'EEEE');
  return format(parseDayKey(day), 'MMM d');
}

export function describeRecurrence(recurrence: Recurrence): string {
  switch (recurrence.type) {
    case 'once':
      return 'Once';
    case 'fixedSchedule':
      return describeInterval(recurrence.every, recurrence.unit);
    case 'weekdays':
      return `Every ${describeWeekdays(recurrence.days)}`;
    case 'afterCompletion':
      return `${describeInterval(recurrence.every, recurrence.unit)} after done`;
    case 'timesPerWeek':
      return `${recurrence.times}× a week`;
  }
}

function describeInterval(every: number, unit: IntervalUnit): string {
  return every === 1 ? `Every ${unit}` : `Every ${every} ${unit}s`;
}

function describeWeekdays(days: Weekday[]): string {
  return [...days]
    .sort()
    .map((day) => WEEKDAY_NAMES[day])
    .join(', ');
}
