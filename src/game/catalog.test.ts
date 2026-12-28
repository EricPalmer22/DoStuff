import { CATALOG, catalogItem, isUnlocked } from './catalog';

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
