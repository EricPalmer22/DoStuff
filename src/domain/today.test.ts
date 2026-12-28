import { groupTasksForToday, isOverdue } from './today';
import type { Recurrence } from './types';

const TODAY = '2026-12-28';
const WEEKLY: Recurrence = { type: 'afterCompletion', every: 1, unit: 'week' };
const THREE_TIMES_A_WEEK: Recurrence = { type: 'timesPerWeek', times: 3 };

test('sorts tasks into overdue, today, upcoming and anytime', () => {
  const tasks = [
    { title: 'filter', nextDueDay: '2027-03-01', recurrence: WEEKLY },
    { title: 'bedding', nextDueDay: '2026-12-30', recurrence: WEEKLY },
    { title: 'trash', nextDueDay: TODAY, recurrence: WEEKLY },
    { title: 'dishes', nextDueDay: '2026-12-27', recurrence: WEEKLY },
    { title: 'oldest', nextDueDay: '2026-12-01', recurrence: WEEKLY },
    { title: 'paint', nextDueDay: null, recurrence: WEEKLY },
    { title: 'exercise', nextDueDay: '2026-12-26', recurrence: THREE_TIMES_A_WEEK },
  ];

  const groups = groupTasksForToday(tasks, TODAY);
  const titles = (list: typeof tasks) => list.map((t) => t.title);

  expect(titles(groups.overdue)).toEqual(['oldest', 'dishes']);
  expect(titles(groups.dueToday)).toEqual(['trash', 'exercise']);
  expect(titles(groups.upcoming)).toEqual(['bedding']);
  expect(titles(groups.anytime)).toEqual(['paint']);
});

test('weekly-target tasks are never overdue', () => {
  expect(isOverdue({ nextDueDay: '2026-12-20', recurrence: THREE_TIMES_A_WEEK }, TODAY)).toBe(
    false,
  );
  expect(isOverdue({ nextDueDay: '2026-12-20', recurrence: WEEKLY }, TODAY)).toBe(true);
});
