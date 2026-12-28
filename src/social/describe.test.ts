import { fill } from '@/copy/say';
import { feedTask, feedTaskTitled, feedTrophy } from '@/copy/voice';

import { describeActivity, pointsToday } from './describe';

/** Every way a voice line can come out with these values. */
const anyOf = (lines: string[], values: Record<string, string | number>) =>
  lines.map((line) => fill(line, values));

test('activity reads naturally, hiding titles that were not shared', () => {
  const task = { clientId: 'task:1', kind: 'task' as const, day: '2026-12-28' };

  expect(anyOf(feedTask, { category: 'Household' })).toContain(
    describeActivity({ ...task, category: 'Household' }),
  );
  expect(anyOf(feedTaskTitled, { title: 'Dishes' })).toContain(
    describeActivity({ ...task, category: 'Household', title: 'Dishes' }),
  );
  expect(anyOf(feedTrophy, { trophy: 'Freakishly Consistent', emoji: '🥉' })).toContain(
    describeActivity({ ...task, kind: 'trophy', itemId: 'medal30' }),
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
