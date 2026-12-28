import {
  addDays as addDaysToDate,
  addMonths,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfWeek,
  subHours,
} from 'date-fns';

import type { DayKey, IntervalUnit, Weekday } from './types';

export function toDayKey(date: Date, rolloverHour: number): DayKey {
  return format(subHours(date, rolloverHour), 'yyyy-MM-dd');
}

export function parseDayKey(day: DayKey): Date {
  return parseISO(day);
}

export function addDays(day: DayKey, count: number): DayKey {
  return format(addDaysToDate(parseDayKey(day), count), 'yyyy-MM-dd');
}

export function addInterval(day: DayKey, count: number, unit: IntervalUnit): DayKey {
  const date = parseDayKey(day);

  switch (unit) {
    case 'day':
      return format(addDaysToDate(date, count), 'yyyy-MM-dd');
    case 'week':
      return format(addDaysToDate(date, count * 7), 'yyyy-MM-dd');
    case 'month':
      return format(addMonths(date, count), 'yyyy-MM-dd');
  }
}

/** The Monday that starts the week containing day. */
export function weekStart(day: DayKey): DayKey {
  return format(startOfWeek(parseDayKey(day), { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

export function weekdayOf(day: DayKey): Weekday {
  return parseDayKey(day).getDay() as Weekday;
}

export function laterOf(a: DayKey, b: DayKey): DayKey {
  return a > b ? a : b;
}

export function daysBetween(from: DayKey, to: DayKey): number {
  return differenceInCalendarDays(parseDayKey(to), parseDayKey(from));
}
