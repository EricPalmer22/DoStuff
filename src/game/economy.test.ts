import { coinsEarned } from './economy';

test('coins match points, with a thriving bonus on goal days', () => {
  const coins = coinsEarned(
    new Map([
      ['2026-12-28', 30],
      ['2026-12-29', 60],
    ]),
  );

  expect(coins).toBe(30 + Math.round((60 + 25) * 1.1));
});
