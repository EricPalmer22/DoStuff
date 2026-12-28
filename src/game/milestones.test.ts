import { milestonesBetween, vibrationFor, type ProgressSnapshot } from './milestones';

const START: ProgressSnapshot = { xp: 80, level: 1, todayPoints: 40, streak: 2, doneToday: false };

describe('milestonesBetween', () => {
  test('nothing to celebrate when nothing changed', () => {
    expect(milestonesBetween(START, START, 'Pip')).toEqual([]);
  });

  test('a completion that keeps the streak, hits the goal and levels up', () => {
    const after = { xp: 120, level: 2, todayPoints: 80, streak: 3, doneToday: true };

    expect(milestonesBetween(START, after, 'Pip').map((m) => m.message)).toEqual([
      '+40 XP',
      '🔥 3-day streak!',
      'Daily goal hit! 🎁 Your gift is ready',
      'Level 2! 🎉',
    ]);
  });

  test('the companion growing a stage is celebrated too', () => {
    const before = { ...START, xp: 590, level: 3 };
    const after = { ...START, xp: 610, level: 4 };

    expect(milestonesBetween(before, after, 'Pip')).toContainEqual({
      kind: 'grew',
      message: 'Pip grew into a Kid!',
    });
  });

  test('losses, like a new day starting, are not celebrated', () => {
    const nextDay = { ...START, todayPoints: 0, doneToday: false };

    expect(milestonesBetween(START, nextDay, 'Pip')).toEqual([]);
  });
});

describe('vibrationFor', () => {
  const xp = { kind: 'xp', message: '' } as const;
  const goal = { kind: 'goal', message: '' } as const;
  const level = { kind: 'level', message: '' } as const;

  test('the biggest milestone decides the vibration', () => {
    expect(vibrationFor([xp], 'all')).toBe('tap');
    expect(vibrationFor([xp, goal], 'all')).toBe('celebrate');
    expect(vibrationFor([xp, goal, level], 'all')).toBe('big');
  });

  test('"milestones" skips plain task completions', () => {
    expect(vibrationFor([xp], 'milestones')).toBe('none');
    expect(vibrationFor([xp, goal], 'milestones')).toBe('celebrate');
  });

  test('"off" never vibrates', () => {
    expect(vibrationFor([xp, goal, level], 'off')).toBe('none');
  });
});
