import { EFFORT_POINTS } from './balance';

test('bigger efforts are worth more points', () => {
  const points = Object.values(EFFORT_POINTS);
  const sorted = [...points].sort((a, b) => a - b);

  expect(points).toEqual(sorted);
});
