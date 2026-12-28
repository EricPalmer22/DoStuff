import { levelFor, pointsByDay, totalXp } from './scoring';

describe('pointsByDay', () => {
  test('adds effort points per day and ignores skips', () => {
    const points = pointsByDay([
      { type: 'complete', day: '2026-12-28', effort: 'small' },
      { type: 'complete', day: '2026-12-28', effort: 'medium' },
      { type: 'skip', day: '2026-12-28', effort: 'epic' },
      { type: 'complete', day: '2026-12-29', effort: 'trivial' },
    ]);

    expect(points.get('2026-12-28')).toBe(30);
    expect(points.get('2026-12-29')).toBe(5);
  });
});

test('totalXp adds a bonus on days that hit the goal', () => {
  const xp = totalXp(
    new Map([
      ['2026-12-28', 30],
      ['2026-12-29', 60],
    ]),
  );

  expect(xp).toBe(30 + 60 + 25);
});

test('levelFor gets more expensive each level', () => {
  expect(levelFor(0)).toEqual({ level: 1, xpIntoLevel: 0, xpForNextLevel: 100 });
  expect(levelFor(99).level).toBe(1);
  expect(levelFor(100)).toEqual({ level: 2, xpIntoLevel: 0, xpForNextLevel: 200 });
  expect(levelFor(350)).toEqual({ level: 3, xpIntoLevel: 50, xpForNextLevel: 300 });
});
