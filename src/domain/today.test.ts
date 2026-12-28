import { groupTasksForToday } from './today';

const TODAY = '2026-12-28';

test('sorts tasks into overdue, today, upcoming and anytime', () => {
  const tasks = [
    { title: 'filter', nextDueDay: '2027-03-01' },
    { title: 'bedding', nextDueDay: '2026-12-30' },
    { title: 'trash', nextDueDay: TODAY },
    { title: 'dishes', nextDueDay: '2026-12-27' },
    { title: 'oldest', nextDueDay: '2026-12-01' },
    { title: 'paint', nextDueDay: null },
  ];

  const groups = groupTasksForToday(tasks, TODAY);
  const titles = (list: typeof tasks) => list.map((t) => t.title);

  expect(titles(groups.overdue)).toEqual(['oldest', 'dishes']);
  expect(titles(groups.dueToday)).toEqual(['trash']);
  expect(titles(groups.upcoming)).toEqual(['bedding']);
  expect(titles(groups.anytime)).toEqual(['paint']);
});
