import { fill, levelTitle, pick, say } from './say';

test('pick is random across seeds but stable for the same seed', () => {
  const lines = ['a', 'b', 'c', 'd'];
  const picks = Array.from({ length: 40 }, (_, i) => pick(lines, `day-${i}`));

  expect(new Set(picks).size).toBeGreaterThan(1);
  expect(pick(lines, 'day-1')).toBe(pick(lines, 'day-1'));
});

test('fill replaces known placeholders and leaves unknown ones alone', () => {
  expect(fill('{name} has {count} {thing}', { name: 'Pip', count: 2 })).toBe('Pip has 2 {thing}');
  expect(say(['Hi {name}'], 'seed', { name: 'Pip' })).toBe('Hi Pip');
});

test('level titles apply from their level up', () => {
  expect(levelTitle(1)).toBe('Barely Upright');
  expect(levelTitle(4)).toBe('Technically Trying');
  expect(levelTitle(999)).toBe('Ascended Beyond Laundry');
});
