import { describeDueDay, describeRecurrence } from './describe';

const TODAY = '2026-12-28';

test('describeDueDay', () => {
  expect(describeDueDay(TODAY, TODAY)).toBe('Today');
  expect(describeDueDay('2026-12-29', TODAY)).toBe('Tomorrow');
  expect(describeDueDay('2026-12-25', TODAY)).toBe('3 days overdue');
  expect(describeDueDay('2027-01-01', TODAY)).toBe('Friday');
  expect(describeDueDay('2027-03-01', TODAY)).toBe('Mar 1');
});

test('describeRecurrence', () => {
  expect(describeRecurrence({ type: 'once' })).toBe('Once');
  expect(describeRecurrence({ type: 'timesPerWeek', times: 3 })).toBe('3× a week');
  expect(describeRecurrence({ type: 'weekdays', days: [5, 2] })).toBe('Every Tue, Fri');
  expect(describeRecurrence({ type: 'afterCompletion', every: 3, unit: 'month' })).toBe(
    'Every 3 months after done',
  );
  expect(
    describeRecurrence({ type: 'fixedSchedule', every: 1, unit: 'week', anchorDay: TODAY }),
  ).toBe('Every week');
});
