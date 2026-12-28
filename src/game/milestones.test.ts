import { fill, levelTitle } from '@/copy/say';
import {
  dailyGoalToasts,
  grewToasts,
  levelUpToasts,
  stageNames,
  streakToasts,
  trophyToasts,
  weeklyTargetToasts,
} from '@/copy/voice';

import { milestonesBetween, vibrationFor, type ProgressSnapshot } from './milestones';

/** Every way a voice line can come out with these values. */
const anyOf = (lines: string[], values: Record<string, string | number> = {}) =>
  lines.map((line) => fill(line, values));

const START: ProgressSnapshot = {
  xp: 80,
  level: 1,
  todayPoints: 40,
  streak: 2,
  longestStreak: 2,
  doneToday: false,
  targetsHit: 0,
};

describe('milestonesBetween', () => {
  test('nothing to celebrate when nothing changed', () => {
    expect(milestonesBetween(START, START, 'Pip')).toEqual([]);
  });

  test('a completion that keeps the streak, hits the goal and levels up', () => {
    const after = { ...START, xp: 120, level: 2, todayPoints: 80, streak: 3, doneToday: true };

    const milestones = milestonesBetween(START, after, 'Pip');

    expect(milestones.map((m) => m.kind)).toEqual(['xp', 'streak', 'goal', 'level']);
    expect(milestones[0].message).toBe('+40 XP');
    expect(anyOf(streakToasts, { days: 3 })).toContain(milestones[1].message);
    expect(anyOf(dailyGoalToasts)).toContain(milestones[2].message);
    expect(anyOf(levelUpToasts, { level: 2, title: levelTitle(2) })).toContain(
      milestones[3].message,
    );
  });

  test('the companion growing a stage is celebrated too', () => {
    const before = { ...START, xp: 590, level: 3 };
    const after = { ...START, xp: 610, level: 4 };

    const grew = milestonesBetween(before, after, 'Pip').find((m) => m.kind === 'grew');

    expect(anyOf(grewToasts, { name: 'Pip', stage: stageNames[1] })).toContain(grew?.message);
  });

  test('losses, like a new day starting, are not celebrated', () => {
    const nextDay = { ...START, todayPoints: 0, doneToday: false };

    expect(milestonesBetween(START, nextDay, 'Pip')).toEqual([]);
  });

  test('a met weekly target and a streak trophy are celebrated', () => {
    const before = { ...START, streak: 29, longestStreak: 29 };
    const after = { ...before, streak: 30, longestStreak: 30, doneToday: true, targetsHit: 1 };
    const messages = milestonesBetween(before, after, 'Pip').map((m) => m.message);

    expect(messages.some((m) => anyOf(weeklyTargetToasts).includes(m))).toBe(true);
    expect(
      messages.some((m) =>
        anyOf(trophyToasts, { emoji: '🥉', trophy: 'Freakishly Consistent' }).includes(m),
      ),
    ).toBe(true);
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
