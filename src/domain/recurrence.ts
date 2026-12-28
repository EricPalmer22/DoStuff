import { addDays, addInterval, laterOf, weekdayOf, weekStart } from './day';
import type { DayKey, IntervalUnit, Recurrence, Weekday } from './types';

/** The first due day of a newly scheduled task, given the day the user picked. */
export function firstDueDay(recurrence: Recurrence, startDay: DayKey): DayKey {
  if (recurrence.type === 'weekdays') {
    return firstWeekdayOnOrAfter(recurrence.days, startDay);
  }
  return startDay;
}

/**
 * When the task is due next after being completed or skipped on resolvedDay.
 * Returns null when the task is finished for good. timesDoneThisWeek, including this time,
 * matters only for 'timesPerWeek' tasks.
 */
export function nextDueDay(
  recurrence: Recurrence,
  dueDay: DayKey | null,
  resolvedDay: DayKey,
  timesDoneThisWeek = 0,
): DayKey | null {
  // Finishing a scheduled task early still uses up that occurrence.
  const occurrenceDay = dueDay ? laterOf(dueDay, resolvedDay) : resolvedDay;

  switch (recurrence.type) {
    case 'once':
      return null;
    case 'afterCompletion':
      return addInterval(resolvedDay, recurrence.every, recurrence.unit);
    case 'fixedSchedule':
      return firstScheduledAfter(recurrence, occurrenceDay);
    case 'weekdays':
      return firstWeekdayOnOrAfter(recurrence.days, addDays(occurrenceDay, 1));
    case 'timesPerWeek':
      // Available again tomorrow until the week's target is met, then from next Monday.
      return timesDoneThisWeek >= recurrence.times
        ? addDays(weekStart(resolvedDay), 7)
        : addDays(resolvedDay, 1);
  }
}

function firstScheduledAfter(
  schedule: { every: number; unit: IntervalUnit; anchorDay: DayKey },
  day: DayKey,
): DayKey {
  // Always step from the anchor so month-end clamping doesn't drift (Jan 31 -> Feb 28 -> Mar 31).
  let step = 0;
  let candidate = schedule.anchorDay;
  while (candidate <= day) {
    step += 1;
    candidate = addInterval(schedule.anchorDay, step * schedule.every, schedule.unit);
  }
  return candidate;
}

function firstWeekdayOnOrAfter(days: Weekday[], day: DayKey): DayKey {
  let candidate = day;
  while (!days.includes(weekdayOf(candidate))) {
    candidate = addDays(candidate, 1);
  }
  return candidate;
}
