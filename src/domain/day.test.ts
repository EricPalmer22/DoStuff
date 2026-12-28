import { addInterval, toDayKey, weekdayOf, weekStart } from './day';

describe('toDayKey', () => {
  test('counts times before the rollover hour as the previous day', () => {
    expect(toDayKey(new Date(2026, 0, 15, 2, 30), 4)).toBe('2026-01-14');
    expect(toDayKey(new Date(2026, 0, 15, 4, 0), 4)).toBe('2026-01-15');
  });
});

describe('addInterval', () => {
  test('adds days, weeks and months', () => {
    expect(addInterval('2026-01-30', 3, 'day')).toBe('2026-02-02');
    expect(addInterval('2026-01-30', 2, 'week')).toBe('2026-02-13');
    expect(addInterval('2026-01-15', 3, 'month')).toBe('2026-04-15');
  });

  test('clamps to the end of shorter months', () => {
    expect(addInterval('2026-01-31', 1, 'month')).toBe('2026-02-28');
  });
});

test('weekdayOf', () => {
  expect(weekdayOf('2026-12-28')).toBe(1);
});

test('weekStart is the Monday of that week', () => {
  expect(weekStart('2026-12-28')).toBe('2026-12-28');
  expect(weekStart('2027-01-03')).toBe('2026-12-28');
  expect(weekStart('2027-01-04')).toBe('2027-01-04');
});
