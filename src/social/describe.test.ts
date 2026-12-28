import { describeActivity, pointsToday } from './describe';

test('activity reads naturally, hiding titles that were not shared', () => {
  const task = { clientId: 'task:1', kind: 'task' as const, day: '2026-12-28' };

  expect(describeActivity({ ...task, category: 'Household' })).toBe('finished a Household task');
  expect(describeActivity({ ...task, category: 'Household', title: 'Dishes' })).toBe(
    'finished “Dishes”',
  );
  expect(describeActivity({ ...task, kind: 'trophy', itemId: 'medal30' })).toBe(
    'earned the 30-day medal 🥉',
  );
});

test("yesterday's snapshot shows no points for today", () => {
  const snapshot = {
    day: '2026-12-27',
    companion: null,
    room: [],
    clutter: 0,
    streak: 3,
    longestStreak: 3,
    level: 2,
    todayPoints: 40,
    dailyGoal: 50,
  };
  expect(pointsToday(snapshot, '2026-12-28')).toBe(0);
  expect(pointsToday(snapshot, '2026-12-27')).toBe(40);
});
