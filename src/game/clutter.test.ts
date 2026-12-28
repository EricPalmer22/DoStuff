import { clutterFor } from './clutter';

test('clutter stays on the floor and in the same place each time', () => {
  const first = clutterFor([1, 2, 3]);

  expect(clutterFor([1, 2, 3])).toEqual(first);
  for (const piece of first) {
    expect(piece.x).toBeGreaterThanOrEqual(0.1);
    expect(piece.x).toBeLessThanOrEqual(0.9);
    expect(piece.y).toBeGreaterThanOrEqual(0.65);
    expect(piece.y).toBeLessThanOrEqual(0.9);
  }
});
