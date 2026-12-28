import { buildHeatmap } from './heatmap';

// 2026-12-28 is a Monday, so its week starts on Sunday 2026-12-27.
const TODAY = '2026-12-28';

test('builds whole weeks ending with the current one', () => {
  const weeks = buildHeatmap(new Map(), [], TODAY, 2);

  expect(weeks).toHaveLength(2);
  expect(weeks[0][0].day).toBe('2026-12-20');
  expect(weeks[1][0].day).toBe('2026-12-27');
  expect(weeks[1][1].future).toBe(false);
  expect(weeks[1][2].future).toBe(true);
});

test('shades days by how close they came to the goal and marks freezes', () => {
  const points = new Map([
    ['2026-12-21', 10],
    ['2026-12-22', 30],
    ['2026-12-23', 50],
    ['2026-12-24', 120],
  ]);
  const [lastWeek] = buildHeatmap(points, ['2026-12-25'], TODAY, 2);

  expect(lastWeek.map((d) => d.intensity)).toEqual([0, 1, 2, 3, 4, 0, 0]);
  expect(lastWeek[5].frozen).toBe(true);
});
