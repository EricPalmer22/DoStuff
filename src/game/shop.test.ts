import { catalogItem } from './catalog';
import {
  daysLeftInSeason,
  daysUntilRestock,
  giftPool,
  monthOf,
  priceOn,
  seasonalItems,
  weeklyStock,
} from './shop';

test('weekly stock is the same all week and changes between weeks', () => {
  const monday = weeklyStock('2026-12-28');
  expect(weeklyStock('2027-01-03')).toEqual(monday);

  const weeks = ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'].map((day) =>
    weeklyStock(day)
      .map((item) => item.id)
      .join(),
  );
  expect(new Set(weeks).size).toBeGreaterThan(1);
});

test('weekly stock mixes permanent and temporary everyday items', () => {
  const stock = weeklyStock('2026-12-28');

  expect(stock.filter((item) => !item.lastsDays)).toHaveLength(4);
  expect(stock.filter((item) => item.lastsDays)).toHaveLength(3);
  expect(stock.every((item) => !item.month && !item.unlock)).toBe(true);
  expect(new Set(stock).size).toBe(stock.length);
});

test('every month has its own seasonal collection', () => {
  for (let month = 1; month <= 12; month++) {
    expect(seasonalItems(month).length).toBeGreaterThanOrEqual(5);
  }
  expect(monthOf('2026-10-31')).toBe(10);
});

test('gift pool skips temporary items and other months', () => {
  const ids = giftPool('2026-10-15', new Map()).map((item) => item.id);

  expect(ids).toContain('ghost');
  expect(ids).not.toContain('tree');
  expect(ids).not.toContain('jackolantern');
  expect(ids).not.toContain('bouquet');
  expect(ids).not.toContain('easel');
  expect(ids).not.toContain('medal30');
  expect(catalogItem('ghost')?.month).toBe(10);
});

test('countdowns to the next restock and the end of the season', () => {
  expect(daysUntilRestock('2026-12-28')).toBe(7);
  expect(daysUntilRestock('2027-01-03')).toBe(1);
  expect(daysLeftInSeason('2026-12-28')).toBe(4);
  expect(daysLeftInSeason('2027-02-01')).toBe(28);
});

test('prices stay within 10% of the base, hold all day and change between days', () => {
  const days = Array.from(
    { length: 60 },
    (_, i) =>
      `2026-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`,
  );
  const prices = days.map((day) => priceOn('couch', 200, day));
  for (const price of prices) {
    expect(price).toBeGreaterThanOrEqual(180);
    expect(price).toBeLessThanOrEqual(220);
  }
  expect(new Set(prices).size).toBeGreaterThan(10);
  expect(priceOn('couch', 200, '2026-12-28')).toBe(priceOn('couch', 200, '2026-12-28'));
  expect(priceOn('plant', 0, '2026-12-28')).toBe(0);
});
