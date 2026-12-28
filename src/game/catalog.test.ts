import { CATALOG, catalogItem, isExpired, isUnlocked } from './catalog';

test('item ids are unique', () => {
  const ids = CATALOG.map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('isUnlocked checks the category milestone', () => {
  const easel = catalogItem('easel')!;

  expect(isUnlocked(easel, new Map([['Hobby', 9]]))).toBe(false);
  expect(isUnlocked(easel, new Map([['Hobby', 10]]))).toBe(true);
  expect(isUnlocked(catalogItem('plant')!, new Map())).toBe(true);
});

test('temporary items expire after their days are up', () => {
  const pizza = catalogItem('pizza')!;
  const bouquet = catalogItem('bouquet')!;

  expect(isExpired(pizza, '2026-12-28', '2026-12-28')).toBe(false);
  expect(isExpired(pizza, '2026-12-28', '2026-12-29')).toBe(true);
  expect(isExpired(bouquet, '2026-12-28', '2026-12-31')).toBe(false);
  expect(isExpired(bouquet, '2026-12-28', '2027-01-01')).toBe(true);
  expect(isExpired(catalogItem('couch')!, '2020-01-01', '2026-12-28')).toBe(false);
});
