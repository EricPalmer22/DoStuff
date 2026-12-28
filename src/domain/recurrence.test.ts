import { firstDueDay, nextDueDay } from './recurrence';
import type { Recurrence } from './types';

// 2026-12-28 is a Monday.
const MONDAY = '2026-12-28';

describe('nextDueDay', () => {
  test('once tasks are finished after one completion', () => {
    expect(nextDueDay({ type: 'once' }, MONDAY, MONDAY)).toBeNull();
  });

  describe('afterCompletion', () => {
    const everyTwoWeeks: Recurrence = { type: 'afterCompletion', every: 2, unit: 'week' };

    test('counts from the day it was actually done', () => {
      expect(nextDueDay(everyTwoWeeks, '2026-12-20', MONDAY)).toBe('2027-01-11');
    });

    test('doing it early also counts from that day', () => {
      expect(nextDueDay(everyTwoWeeks, '2027-01-05', MONDAY)).toBe('2027-01-11');
    });
  });

  describe('fixedSchedule', () => {
    const monthlyOn31st: Recurrence = {
      type: 'fixedSchedule',
      every: 1,
      unit: 'month',
      anchorDay: '2026-01-31',
    };

    test('moves to the next date on the schedule', () => {
      expect(nextDueDay(monthlyOn31st, '2026-01-31', '2026-01-31')).toBe('2026-02-28');
    });

    test('does not drift after a short month', () => {
      expect(nextDueDay(monthlyOn31st, '2026-02-28', '2026-02-28')).toBe('2026-03-31');
    });

    test('skips missed dates when done late', () => {
      expect(nextDueDay(monthlyOn31st, '2026-01-31', '2026-04-02')).toBe('2026-04-30');
    });

    test('doing it early uses up the current occurrence', () => {
      expect(nextDueDay(monthlyOn31st, '2026-03-31', '2026-03-25')).toBe('2026-04-30');
    });
  });

  describe('weekdays', () => {
    const tuesdaysAndFridays: Recurrence = { type: 'weekdays', days: [2, 5] };

    test('moves to the next listed weekday', () => {
      expect(nextDueDay(tuesdaysAndFridays, '2026-12-29', '2026-12-29')).toBe('2027-01-01');
    });

    test('doing it early uses up the current occurrence', () => {
      expect(nextDueDay(tuesdaysAndFridays, '2026-12-29', MONDAY)).toBe('2027-01-01');
    });

    test('done late moves to the first listed weekday after today', () => {
      expect(nextDueDay(tuesdaysAndFridays, '2026-12-25', MONDAY)).toBe('2026-12-29');
    });
  });
});

describe('timesPerWeek', () => {
  const threeTimes: Recurrence = { type: 'timesPerWeek', times: 3 };

  test('stays available from tomorrow until the target is met', () => {
    expect(nextDueDay(threeTimes, MONDAY, MONDAY, 1)).toBe('2026-12-29');
    expect(nextDueDay(threeTimes, MONDAY, MONDAY, 2)).toBe('2026-12-29');
  });

  test('meeting the target hides it until next Monday', () => {
    expect(nextDueDay(threeTimes, '2026-12-30', '2026-12-30', 3)).toBe('2027-01-04');
  });

  test('a Sunday completion rolls into the new week', () => {
    expect(nextDueDay(threeTimes, '2027-01-03', '2027-01-03', 1)).toBe('2027-01-04');
  });
});

describe('firstDueDay', () => {
  test('weekdays start on the first matching day', () => {
    expect(firstDueDay({ type: 'weekdays', days: [5] }, MONDAY)).toBe('2027-01-01');
    expect(firstDueDay({ type: 'weekdays', days: [1] }, MONDAY)).toBe(MONDAY);
  });

  test('other types start on the picked day', () => {
    expect(firstDueDay({ type: 'afterCompletion', every: 3, unit: 'month' }, MONDAY)).toBe(MONDAY);
  });
});
